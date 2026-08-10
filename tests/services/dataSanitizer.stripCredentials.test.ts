import { describe, it, expect, beforeEach } from 'vitest';
import { StorageManager } from '../../.claude/lib/storageManager';
import { stripCredentials, isCredentialKey } from '../../src/services/dataSanitizer';

/**
 * Regression tests for the credential leak in the "Export / backup" flow.
 *
 * StorageManager.exportAll() dumps every localStorage key verbatim, which
 * includes the live Supabase session (access_token + refresh_token). That dump
 * was written straight into the downloaded aura-backup-*.json file.
 *
 * stripCredentials() must remove credential keys while leaving user content
 * byte-for-byte intact, so that re-import still works.
 */

const SUPABASE_SESSION_KEY = 'sb-xyzproject-auth-token';
const ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.REALSESSIONTOKEN.sig';
const REFRESH_TOKEN = 'v1t0k3n-refresh-abcdef';

// A realistic journal entry: long, mixed case, contains digits. The older
// content-heuristic sanitizer (sanitizeForSharing) destroys text like this.
const JOURNAL_ENTRY =
  'I noticed a Part of me that gets anxious around 3pm, especially before meetings with my manager.';

function seedSignedInUser() {
  localStorage.setItem(
    SUPABASE_SESSION_KEY,
    JSON.stringify({
      access_token: ACCESS_TOKEN,
      refresh_token: REFRESH_TOKEN,
      user: { id: 'u-123', email: 'practitioner@example.com' },
    })
  );
  localStorage.setItem('token', JSON.stringify('legacy-jwt-abc123'));
  localStorage.setItem('email', JSON.stringify('practitioner@example.com'));
  localStorage.setItem('userId', JSON.stringify('u-123'));
  localStorage.setItem('historyIFS', JSON.stringify([{ note: JOURNAL_ENTRY }]));
  localStorage.setItem('practiceStack', JSON.stringify([{ name: 'Sitting', module: 'spirit' }]));
}

describe('stripCredentials — export backup sanitization', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('removes the live Supabase session from an exportAll() dump', () => {
    seedSignedInUser();

    const { data, removedKeys } = stripCredentials(StorageManager.exportAll());
    const serialized = JSON.stringify(data);

    expect(serialized).not.toContain(ACCESS_TOKEN);
    expect(serialized).not.toContain(REFRESH_TOKEN);
    expect(serialized).not.toContain('REALSESSIONTOKEN');
    expect(removedKeys).toContain(SUPABASE_SESSION_KEY);
  });

  it('removes legacy token and email keys', () => {
    seedSignedInUser();

    const { data } = stripCredentials(StorageManager.exportAll());

    expect(data).not.toHaveProperty('token');
    expect(data).not.toHaveProperty('email');
    expect(JSON.stringify(data)).not.toContain('practitioner@example.com');
  });

  it('preserves user journal and practice content byte-for-byte', () => {
    seedSignedInUser();

    const { data } = stripCredentials(StorageManager.exportAll());

    // Journal text must survive verbatim — this is what makes re-import usable.
    expect(data.historyIFS).toEqual([{ note: JOURNAL_ENTRY }]);
    expect(data.practiceStack).toEqual([{ name: 'Sitting', module: 'spirit' }]);
  });

  it('keeps session history arrays intact rather than collapsing them to a count', () => {
    const sessions = Array.from({ length: 12 }, (_, i) => ({ id: i, note: JOURNAL_ENTRY }));
    localStorage.setItem('historyIFS', JSON.stringify(sessions));

    const { data } = stripCredentials(StorageManager.exportAll());

    expect(Array.isArray(data.historyIFS)).toBe(true);
    expect(data.historyIFS).toHaveLength(12);
  });

  it('retains userId, which is not a secret and is needed for re-import', () => {
    seedSignedInUser();

    const { data } = stripCredentials(StorageManager.exportAll());

    expect(data).toHaveProperty('userId');
  });

  it('classifies credential keys but not content keys', () => {
    expect(isCredentialKey('sb-anyproject-auth-token')).toBe(true);
    expect(isCredentialKey('supabase.auth.token')).toBe(true);
    expect(isCredentialKey('mjw-auth-token')).toBe(true);
    expect(isCredentialKey('token')).toBe(true);
    expect(isCredentialKey('email')).toBe(true);
    expect(isCredentialKey('OPENROUTER_API_KEY')).toBe(true);

    expect(isCredentialKey('historyIFS')).toBe(false);
    expect(isCredentialKey('practiceStack')).toBe(false);
    expect(isCredentialKey('draftKegan')).toBe(false);
    expect(isCredentialKey('userId')).toBe(false);
  });
});

describe('localStorage test mock fidelity', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('exposes stored keys as enumerable, so exportAll() can walk them', () => {
    localStorage.setItem('alpha', JSON.stringify(1));
    localStorage.setItem('beta', JSON.stringify(2));

    // This is the contract StorageManager.exportAll() depends on.
    expect(Object.keys(localStorage).sort()).toEqual(['alpha', 'beta']);
    expect(localStorage.length).toBe(2);
    expect(StorageManager.exportAll()).toEqual({ alpha: 1, beta: 2 });
  });
});
