/**
 * Data Sanitizer
 *
 * Safely sanitizes sensitive data before sharing/exporting for debugging.
 * Removes:
 * - Authentication tokens
 * - Personal identifiers (emails, phone numbers)
 * - Sensitive session history
 * - API keys and credentials
 */

export interface SanitizationOptions {
  redactEmails?: boolean;
  redactTokens?: boolean;
  redactPersonalData?: boolean;
  summarizeArrays?: boolean;
  maxArrayLength?: number;
}

const DEFAULT_OPTIONS: SanitizationOptions = {
  redactEmails: true,
  redactTokens: true,
  redactPersonalData: true,
  summarizeArrays: true,
  maxArrayLength: 5,
};

// Patterns for sensitive data detection
const SENSITIVE_PATTERNS = {
  authToken: /token|auth|jwt|apikey|api_key|secret|password|passwd|credential/i,
  email: /[^\s@]+@[^\s@]+\.[^\s@]+/,
  uuid: /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
  phoneNumber: /(\+?1)?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/,
  creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/,
};

/**
 * Sanitize a single value based on its key name and content
 */
function sanitizeValue(value: any, key: string, options: SanitizationOptions): any {
  if (value === null || value === undefined) {
    return value;
  }

  // Check key name for sensitive patterns
  if (options.redactTokens && SENSITIVE_PATTERNS.authToken.test(key)) {
    return '[REDACTED]';
  }

  // Handle strings
  if (typeof value === 'string') {
    // Redact emails
    if (options.redactEmails && SENSITIVE_PATTERNS.email.test(value)) {
      return '[EMAIL REDACTED]';
    }

    // Redact tokens/keys (long random strings)
    if (options.redactTokens && value.length > 20 && /^[a-zA-Z0-9\-_.]+$/.test(value)) {
      return '[TOKEN REDACTED]';
    }

    // Redact phone numbers
    if (options.redactPersonalData && SENSITIVE_PATTERNS.phoneNumber.test(value)) {
      return '[PHONE REDACTED]';
    }

    // Redact credit cards
    if (options.redactPersonalData && SENSITIVE_PATTERNS.creditCard.test(value)) {
      return '[CARD REDACTED]';
    }

    return value;
  }

  // Handle objects recursively
  if (typeof value === 'object') {
    return sanitizeObject(value, options);
  }

  return value;
}

/**
 * Recursively sanitize an object or array
 */
function sanitizeObject(data: any, options: SanitizationOptions): any {
  if (Array.isArray(data)) {
    // Optionally summarize large arrays
    if (options.summarizeArrays && data.length > (options.maxArrayLength || 5)) {
      return `[${data.length} items - redacted for brevity]`;
    }
    return data.map(item => sanitizeValue(item, 'item', options));
  }

  if (data === null) {
    return null;
  }

  const sanitized: Record<string, any> = {};

  for (const [key, value] of Object.entries(data)) {
    // Skip known sensitive keys entirely
    if (
      key.toLowerCase().includes('password') ||
      key.toLowerCase().includes('secret') ||
      key.toLowerCase().includes('token') ||
      key.toLowerCase().includes('apikey') ||
      key.toLowerCase().includes('credential')
    ) {
      sanitized[key] = '[REDACTED]';
      continue;
    }

    // Sanitize the value
    sanitized[key] = sanitizeValue(value, key, options);
  }

  return sanitized;
}

/**
 * Safe way to share debug data
 *
 * @param data The data to sanitize
 * @param options Sanitization options
 * @returns Sanitized copy of the data
 */
export function sanitizeForSharing(
  data: any,
  options: Partial<SanitizationOptions> = {}
): any {
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

  // Special handling for localStorage-like objects
  if (typeof data === 'object' && data !== null) {
    // Remove known sensitive localStorage keys
    const sensitiveKeys = [
      'mjw-auth-token',
      'supabase.auth',
      'auth-token',
      'apikey',
    ];

    const sanitized = { ...data };
    for (const key of sensitiveKeys) {
      delete sanitized[key];
    }

    // Summarize history if present
    if (sanitized.historyIFS && Array.isArray(sanitized.historyIFS)) {
      sanitized.historyIFS = `[${sanitized.historyIFS.length} sessions - redacted]`;
    }

    return sanitizeObject(sanitized, mergedOptions);
  }

  return sanitizeObject(data, mergedOptions);
}

/**
 * Sanitize localStorage for sharing
 */
export function sanitizeLocalStorage(
  options: Partial<SanitizationOptions> = {}
): Record<string, any> {
  const sanitized: Record<string, any> = {};

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;

    // Skip sensitive keys entirely
    if (
      key.includes('auth') ||
      key.includes('token') ||
      key.includes('password') ||
      key.includes('secret') ||
      key.includes('apikey')
    ) {
      sanitized[key] = '[REDACTED]';
      continue;
    }

    const value = localStorage.getItem(key);
    try {
      const parsed = value ? JSON.parse(value) : null;
      sanitized[key] = sanitizeForSharing(parsed, options);
    } catch {
      // If not JSON, include as-is but sanitize the string
      sanitized[key] = sanitizeForSharing(value, options);
    }
  }

  return sanitized;
}

/**
 * Create a safe debug report for sharing
 */
export function createDebugReport(options: Partial<SanitizationOptions> = {}) {
  return {
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    localStorage: sanitizeLocalStorage(options),
    // Add more debug info as needed, always sanitized
  };
}
