/**
 * StorageManager tests — focused on the migration logic added in P1 #10
 *
 * Coverage:
 *  - get(): version match → returns data normally
 *  - get(): version mismatch → attempts migration, succeeds → returns data + re-saves
 *  - get(): version mismatch → migration fails schema → returns null
 *  - get(): missing key → returns null
 *  - get(): corrupt JSON → returns null
 *  - set(): enforces history array max length (75 entries)
 *  - set(): schema validation failure → returns false, nothing written
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { StorageManager } from '../storageManager';
import { STORAGE_KEYS } from '../storageSchemas';

// localStorage is mocked globally in tests/setup.ts

const USER_ID_KEY = STORAGE_KEYS.USER_ID;   // 'userId', versioned, schema: z.string()
const ACTIVE_TAB_KEY = STORAGE_KEYS.ACTIVE_TAB; // 'activeTab', versioned
const HISTORY_321_KEY = STORAGE_KEYS.HISTORY_321; // 'history321', array, capped at 75

describe('StorageManager.get', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when key is absent', () => {
    expect(StorageManager.get(USER_ID_KEY)).toBeNull();
  });

  it('returns null on corrupt JSON', () => {
    localStorage.setItem(USER_ID_KEY, 'not-json{{{');
    expect(StorageManager.get(USER_ID_KEY)).toBeNull();
  });

  it('returns data when version matches current version', () => {
    // Write a properly versioned entry (version 1 = current for USER_ID)
    localStorage.setItem(USER_ID_KEY, JSON.stringify({ version: 1, data: 'user-abc-123' }));
    const result = StorageManager.get(USER_ID_KEY);
    expect(result).toBe('user-abc-123');
  });

  it('migrates data and returns it when stored version is older than current', () => {
    // Store a v0 entry — USER_ID_KEY current version is 1
    // migrateData has no special handler for USER_ID, so it returns data as-is.
    // The schema is z.string(), so a bare string should pass validation.
    localStorage.setItem(USER_ID_KEY, JSON.stringify({ version: 0, data: 'legacy-user-id' }));

    const result = StorageManager.get(USER_ID_KEY);

    // Migration should succeed — valid string passes schema
    expect(result).toBe('legacy-user-id');
  });

  it('re-saves migrated data with current version so migration does not re-run', () => {
    localStorage.setItem(USER_ID_KEY, JSON.stringify({ version: 0, data: 'legacy-user-id' }));

    StorageManager.get(USER_ID_KEY);

    // After migration, the stored value should now have version 1
    const stored = JSON.parse(localStorage.getItem(USER_ID_KEY) || '{}');
    expect(stored.version).toBe(1);
    expect(stored.data).toBe('legacy-user-id');
  });

  it('returns null when migration fails schema validation', () => {
    // USER_ID schema is z.string() — supply invalid data (number) in old version
    localStorage.setItem(USER_ID_KEY, JSON.stringify({ version: 0, data: 99999 }));

    const result = StorageManager.get(USER_ID_KEY);

    // Number does not pass z.string() — migration validation fails
    expect(result).toBeNull();
  });

  it('returns non-versioned data directly when key is not in STORAGE_VERSIONS', () => {
    // ACTIVE_WIZARD is in STORAGE_VERSIONS but use it as a proxy for non-versioned test:
    // write raw string without a version wrapper
    const NON_VERSIONED_KEY = 'aura-meta-size'; // known non-schema key, use getUntyped
    localStorage.setItem(NON_VERSIONED_KEY, '12345');
    const raw = StorageManager.getUntyped(NON_VERSIONED_KEY);
    expect(raw).toBe(12345);
  });
});

describe('StorageManager.set', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('writes valid data and returns true', () => {
    const result = StorageManager.set(USER_ID_KEY, 'new-user-xyz');
    expect(result).toBe(true);
    const stored = JSON.parse(localStorage.getItem(USER_ID_KEY)!);
    expect(stored.data).toBe('new-user-xyz');
  });

  it('returns false and writes nothing when data fails schema validation', () => {
    // USER_ID schema is z.string() — pass a number to trigger failure
    const result = StorageManager.set(USER_ID_KEY, 12345 as any);
    expect(result).toBe(false);
    expect(localStorage.getItem(USER_ID_KEY)).toBeNull();
  });

  it('wraps data with current version when key is in STORAGE_VERSIONS', () => {
    StorageManager.set(USER_ID_KEY, 'user-versioned');
    const stored = JSON.parse(localStorage.getItem(USER_ID_KEY)!);
    expect(stored.version).toBe(1);
    expect(stored.data).toBe('user-versioned');
  });
});

describe('StorageManager history cap', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('trims history arrays to 75 entries on set, keeping the most recent', () => {
    // Build 100 valid ThreeTwoOneSession objects
    const sessions = Array.from({ length: 100 }, (_, i) => ({
      id: `session-${i + 1}`,
      date: new Date().toISOString(),
      trigger: `trigger-${i + 1}`,
      triggerDescription: 'Test trigger description',
      dialogue: 'Test dialogue',
      embodiment: 'Test embodiment',
      integration: 'Test integration',
    }));

    const ok = StorageManager.set(HISTORY_321_KEY, sessions as any);
    expect(ok).toBe(true);

    const stored = JSON.parse(localStorage.getItem(HISTORY_321_KEY)!);
    const data = stored.data ?? stored;

    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(75);
    // Should keep the most recent (ids 26–100, i.e. session-26 through session-100)
    expect(data[0].id).toBe('session-26');
    expect(data[74].id).toBe('session-100');
  });
});
