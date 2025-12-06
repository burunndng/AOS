import { ErrorHandler } from '../errorHandler';
import { safeJsonParse, safeJsonStringify } from '../safeJson';

export interface StorageOptions<T> {
  key: string;
  version: number;
  migrate?: (oldData: any, oldVersion: number) => T;
  validate?: (data: any) => data is T;
}

interface StoredData<T> {
  v: number; // version
  d: T;      // data
  ts: number; // timestamp
}

export class StorageManager {
  static get<T>(options: StorageOptions<T>, fallback: T): T {
    try {
      if (typeof window === 'undefined') return fallback;
      
      const raw = localStorage.getItem(options.key);
      if (!raw) return fallback;

      // Try parsing as StoredData structure first
      // We pass null as fallback to safeJsonParse to distinguish between "parsed successfully" and "returned fallback"
      // But safeJsonParse returns fallback if parsing fails.
      // If parsing fails, it's likely corrupt data, return fallback.
      const parsed = safeJsonParse<any>(raw, null, `Storage.get(${options.key})`);
      
      if (parsed === null) return fallback;

      // Check if it matches StoredData structure
      if (this.isStoredData(parsed)) {
        // Handle version mismatch
        if (parsed.v !== options.version) {
          if (options.migrate) {
            try {
              const migrated = options.migrate(parsed.d, parsed.v);
              this.set(options, migrated);
              return migrated;
            } catch (e) {
              ErrorHandler.handle(e, `Storage.migrate(${options.key})`);
              return fallback;
            }
          } else {
            // Version mismatch and no migration: likely breaking change or old format
            // If we treat it as invalid, we lose data.
            // But if schema changed, data might be invalid anyway.
            // For now, return fallback to be safe, or we could try to return parsed.d if strictly compatible
            console.warn(`[Storage] Version mismatch for ${options.key}: got ${parsed.v}, expected ${options.version}`);
            return fallback; 
          }
        }
        return parsed.d;
      }

      // Legacy data handling (plain JSON)
      // If we are here, 'parsed' is the data itself (not wrapped)
      if (options.validate) {
        if (options.validate(parsed)) {
          // Valid legacy data, upgrade it
          this.set(options, parsed);
          return parsed;
        } else {
          console.warn(`[Storage] Validation failed for legacy data in ${options.key}`);
          return fallback;
        }
      }

      // No validation, assume legacy data is valid
      this.set(options, parsed);
      return parsed;

    } catch (e) {
      ErrorHandler.handle(e, `Storage.get(${options.key})`);
      return fallback;
    }
  }

  static set<T>(options: StorageOptions<T>, value: T): void {
    try {
      if (typeof window === 'undefined') return;

      const data: StoredData<T> = {
        v: options.version,
        d: value,
        ts: Date.now(),
      };
      const serialized = safeJsonStringify(data, `Storage.set(${options.key})`);
      if (serialized) {
        localStorage.setItem(options.key, serialized);
      }
    } catch (e) {
      ErrorHandler.handle(e, `Storage.set(${options.key})`);
    }
  }

  static remove(key: string): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  }

  private static isStoredData(data: any): data is StoredData<any> {
    return data && typeof data === 'object' && typeof data.v === 'number' && 'd' in data && typeof data.ts === 'number';
  }
  
  static getSpaceUsage(): { used: number, total: number, percentage: number } {
      if (typeof window === 'undefined') return { used: 0, total: 0, percentage: 0 };
      
      let used = 0;
      for (const key in localStorage) {
          if (localStorage.hasOwnProperty(key)) {
              used += (localStorage[key].length + key.length) * 2; // UTF-16
          }
      }
      const total = 5 * 1024 * 1024; // 5MB approx
      return {
          used,
          total,
          percentage: (used / total) * 100
      };
  }
}
