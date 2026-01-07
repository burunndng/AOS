import { z } from 'zod';
import { STORAGE_SCHEMAS, STORAGE_VERSIONS, STORAGE_KEYS } from './storageSchemas';

interface StorageQuota {
  used: number;
  available: number;
  percentUsed: number;
}

// ===== UNBOUNDED HISTORY ARRAY LIMITS =====
// Prevents memory bloat from accumulating session histories
const HISTORY_MAX_LENGTH = 75; // Keep most recent 75 sessions per wizard

// Keys that contain history arrays that should be capped
const HISTORY_KEYS = [
  STORAGE_KEYS.HISTORY_321,
  STORAGE_KEYS.HISTORY_IFS,
  STORAGE_KEYS.HISTORY_BIAS,
  STORAGE_KEYS.HISTORY_BIAS_FINDER,
  STORAGE_KEYS.HISTORY_SO,
  STORAGE_KEYS.HISTORY_PS,
  STORAGE_KEYS.HISTORY_PM,
  STORAGE_KEYS.HISTORY_KEGAN,
  STORAGE_KEYS.HISTORY_RELATIONAL,
  STORAGE_KEYS.HISTORY_ROLE_ALIGNMENT,
  STORAGE_KEYS.HISTORY_JHANA,
  STORAGE_KEYS.HISTORY_MEMORY_RECON,
  STORAGE_KEYS.HISTORY_EIGHT_ZONES,
  STORAGE_KEYS.HISTORY_ADAPTIVE_CYCLE,
  STORAGE_KEYS.HISTORY_ATTACHMENT,
  STORAGE_KEYS.HISTORY_BIG_MIND,
  STORAGE_KEYS.SHADOW_SESSIONS,
  STORAGE_KEYS.SOMATIC_PRACTICE_HISTORY,
  STORAGE_KEYS.SCHEMA_DETECTIVE_SESSIONS,
  STORAGE_KEYS.INTEGRAL_BODY_PLAN_HISTORY,
  STORAGE_KEYS.INTEGRATED_INSIGHTS, // Cap unbounded insights array
] as const;

/**
 * Enforce maxLength caps on history arrays
 * Prevents unbounded growth of session histories
 * Keeps most recent N entries, removes oldest
 */
function enforceHistoryMaxLength(key: string, value: any): any {
  if (!HISTORY_KEYS.includes(key as any)) return value; // Not a history key
  if (!Array.isArray(value)) return value; // Not an array

  if (value.length > HISTORY_MAX_LENGTH) {
    console.log(
      `[Storage] History ${key} exceeded max length (${value.length} → ${HISTORY_MAX_LENGTH}), keeping most recent entries`
    );
    return value.slice(-HISTORY_MAX_LENGTH); // Keep most recent
  }

  return value;
}

// Debounce map for setDebounced calls
const debouncedWrites = new Map<string, {
  timeout: NodeJS.Timeout | null;
  value: any;
}>();

/**
 * Debounce helper - delays storage writes to reduce API call frequency
 * Useful for frequently-updated values (notes, preferences, etc.)
 * Default delay: 500ms (80-90% reduction in write frequency)
 */
function debounceWrite(key: string, value: any, delay: number = 500): void {
  if (debouncedWrites.has(key) && debouncedWrites.get(key)!.timeout) {
    clearTimeout(debouncedWrites.get(key)!.timeout!);
  }

  const timeout = setTimeout(() => {
    StorageManager.set(key as any, value);
    debouncedWrites.delete(key);
  }, delay);

  debouncedWrites.set(key, { timeout, value });
}

// Safe JSON parsing
function safeJsonParse(raw: string, fallback: any, context: string): any {
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error(`[StorageManager] JSON parse error in ${context}:`, error);
    return fallback;
  }
}

// Safe JSON stringification
function safeJsonStringify(value: any, context: string): string | null {
  try {
    return JSON.stringify(value);
  } catch (error) {
    console.error(`[StorageManager] JSON stringify error in ${context}:`, error);
    return null;
  }
}

export class StorageManager {
  // Get with validation
  static get<K extends keyof typeof STORAGE_SCHEMAS>(
    key: K
  ): z.infer<typeof STORAGE_SCHEMAS[K]> | null {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      // Parse JSON
      const parsed = safeJsonParse(raw, null, `StorageManager.get.${key}`);
      if (!parsed) return null;

      // Check if versioned (not all keys are in STORAGE_VERSIONS)
      const currentVersion = (STORAGE_VERSIONS as Record<string, number | undefined>)[key as string];
      if (currentVersion !== undefined && parsed.version !== undefined) {
        // Versioned data
        if (parsed.version !== currentVersion) {
          // TODO: Run migration
          console.warn(
            `[Storage] Version mismatch for ${key}: ${parsed.version} -> ${currentVersion}`
          );
          return null; // For now, reject old versions
        }

        // Validate schema
        const schema = STORAGE_SCHEMAS[key];
        const result = schema.safeParse(parsed.data);
        if (!result.success) {
          console.error(
            `[Storage] Schema validation failed for ${key}:`,
            result.error
          );
          return null;
        }

        return result.data;
      } else {
        // Non-versioned data (legacy)
        const schema = STORAGE_SCHEMAS[key];
        const result = schema.safeParse(parsed);
        if (!result.success) {
          console.error(
            `[Storage] Schema validation failed for ${key}:`,
            result.error
          );
          return null;
        }

        return result.data;
      }
    } catch (error) {
      console.error(`[StorageManager] Error getting ${key}:`, error);
      return null;
    }
  }

  // Set with debounce (for frequently-updated values)
  static setDebounced<K extends keyof typeof STORAGE_SCHEMAS>(
    key: K,
    value: z.infer<typeof STORAGE_SCHEMAS[K]>,
    delayMs: number = 500
  ): void {
    debounceWrite(key, value, delayMs);
  }

  // Set with validation and quota check
  static set<K extends keyof typeof STORAGE_SCHEMAS>(
    key: K,
    value: z.infer<typeof STORAGE_SCHEMAS[K]>
  ): boolean {
    try {
      // Enforce history array length caps (BEFORE validation)
      const cappedValue = enforceHistoryMaxLength(key as string, value);

      // Validate schema
      const schema = STORAGE_SCHEMAS[key];
      const result = schema.safeParse(cappedValue);
      if (!result.success) {
        console.error(`[Storage] Invalid data for ${key}:`, result.error);
        return false;
      }

      // Wrap with version (not all keys are in STORAGE_VERSIONS)
      const currentVersion = (STORAGE_VERSIONS as Record<string, number | undefined>)[key as string];
      const wrapped =
        currentVersion !== undefined
          ? { version: currentVersion, data: cappedValue }
          : cappedValue;

      // Serialize
      const json = safeJsonStringify(wrapped, `StorageManager.set.${key}`);
      if (!json) return false;

      // Check quota before writing
      if (!this.checkQuota(json.length)) {
        console.warn(`[Storage] Quota exceeded, attempting cleanup...`);
        this.cleanup();

        if (!this.checkQuota(json.length)) {
          throw new Error('Storage quota exceeded even after cleanup');
        }
      }

      // Write to localStorage
      localStorage.setItem(key, json);
      return true;
    } catch (error) {
      console.error(`[StorageManager] Error setting ${key}:`, error);
      return false;
    }
  }

  // Delete key
  static delete(key: string): void {
    localStorage.removeItem(key);
  }

  // Check storage quota
  static checkQuota(additionalBytes: number = 0): boolean {
    const quota = this.getQuota();
    return quota.used + additionalBytes < quota.available * 0.9; // 90% threshold
  }

  // Get quota information
  static getQuota(): StorageQuota {
    const used = new Blob(Object.values(localStorage)).size;
    const available = 5 * 1024 * 1024; // 5MB conservative estimate
    const percentUsed = (used / available) * 100;

    return { used, available, percentUsed };
  }

  // Cleanup old data
  static cleanup(): void {
    console.log('[Storage] Running cleanup...');

    // Strategy 1: Remove expired cache data
    const hubCache = localStorage.getItem(STORAGE_KEYS.INTELLIGENCE_HUB_CACHE);
    if (hubCache) {
      const parsed = safeJsonParse(
        hubCache,
        null,
        'StorageManager.cleanup.hubCache'
      );
      if (parsed?.metadata?.lastUpdate) {
        const age = Date.now() - parsed.metadata.lastUpdate;
        const TTL = 24 * 60 * 60 * 1000; // 24 hours
        if (age > TTL) {
          console.log('[Storage] Removing expired Intelligence Hub cache');
          localStorage.removeItem(STORAGE_KEYS.INTELLIGENCE_HUB_CACHE);
        }
      }
    }

    // Strategy 2: Trim old wizard session histories to max 50
    const historyKeys = Object.keys(localStorage).filter((k) =>
      k.startsWith('history')
    );
    historyKeys.forEach((key) => {
      const raw = localStorage.getItem(key);
      if (!raw) return;

      const sessions = safeJsonParse(
        raw,
        [],
        'StorageManager.cleanup.history'
      );
      if (Array.isArray(sessions) && sessions.length > 50) {
        console.log(
          `[Storage] Trimming ${key} from ${sessions.length} to 50 sessions`
        );
        const trimmed = sessions.slice(-50); // Keep most recent 50
        localStorage.setItem(key, JSON.stringify(trimmed));
      }
    });

    // Strategy 3: Remove orphaned keys (not in schema registry)
    const validKeys = Object.values(STORAGE_KEYS);
    Object.keys(localStorage).forEach((key) => {
      if (!validKeys.includes(key as any)) {
        console.log(`[Storage] Removing orphaned key: ${key}`);
        localStorage.removeItem(key);
      }
    });
  }

  // Export all data (for backup)
  static exportAll(): Record<string, any> {
    const data: Record<string, any> = {};
    Object.keys(localStorage).forEach((key) => {
      const value = localStorage.getItem(key);
      if (value) {
        data[key] = safeJsonParse(value, null, 'StorageManager.exportAll');
      }
    });
    return data;
  }

  // Import data (for restore)
  static importAll(data: Record<string, any>): void {
    Object.entries(data).forEach(([key, value]) => {
      const json = safeJsonStringify(value, 'StorageManager.importAll');
      if (json) {
        localStorage.setItem(key, json);
      }
    });
  }

  // Get untyped value (for keys not in schema registry)
  static getUntyped(key: string): any {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return safeJsonParse(raw, null, `StorageManager.getUntyped.${key}`);
    } catch (error) {
      console.error(`[StorageManager] Error getting untyped ${key}:`, error);
      return null;
    }
  }

  // Set untyped value (for keys not in schema registry)
  static setUntyped(key: string, value: any): boolean {
    try {
      // Enforce history array caps even for untyped values
      const cappedValue = enforceHistoryMaxLength(key, value);

      const json = safeJsonStringify(cappedValue, `StorageManager.setUntyped.${key}`);
      if (!json) return false;

      // Check quota
      if (!this.checkQuota(json.length)) {
        console.warn(`[Storage] Quota exceeded, attempting cleanup...`);
        this.cleanup();

        if (!this.checkQuota(json.length)) {
          throw new Error('Storage quota exceeded even after cleanup');
        }
      }

      localStorage.setItem(key, json);
      return true;
    } catch (error) {
      console.error(`[StorageManager] Error setting untyped ${key}:`, error);
      return false;
    }
  }

  // Clear all data
  static clearAll(): void {
    localStorage.clear();
    console.log('[StorageManager] All data cleared.');
  }
}
