import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CbmSession } from '@/types';

const memory = new Map<string, unknown>();
const failNextReads = vi.hoisted(() => ({ count: 0 }));

vi.mock('localforage', () => ({
  default: {
    createInstance: () => ({
      getItem: async (key: string) => {
        if (failNextReads.count > 0) {
          failNextReads.count -= 1;
          throw new Error('IndexedDB read failed');
        }
        return memory.has(key) ? memory.get(key) : null;
      },
      setItem: async (key: string, value: unknown) => {
        memory.set(key, structuredClone(value));
      },
      removeItem: async (key: string) => {
        memory.delete(key);
      },
    }),
  },
}));

import {
  readSessionsForUser,
  readSessionsForUserStrict,
  upsertLocalSession,
} from '@/services/cbmSessionLocalStore';

function makeSession(id: string, completionId: string): CbmSession {
  return {
    id,
    completionId,
    userId: 'user-1',
    sessionNumber: 1,
    phase: 1,
    trials: [],
    accuracyScore: 0,
    quadrantScores: {
      UL: { flexScore: 0, trialCount: 0 },
      UR: { flexScore: 0, trialCount: 0 },
      LL: { flexScore: 0, trialCount: 0 },
      LR: { flexScore: 0, trialCount: 0 },
    },
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}

const KEY = 'cbm-sessions:user-1';

describe('cbmSessionLocalStore', () => {
  beforeEach(() => {
    memory.clear();
    failNextReads.count = 0;
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('keeps two upserts with distinct completion IDs', async () => {
    expect(await upsertLocalSession('user-1', makeSession('a', 'c-a'), 'c-a')).toBe(true);
    expect(await upsertLocalSession('user-1', makeSession('b', 'c-b'), 'c-b')).toBe(true);

    const stored = memory.get(KEY) as CbmSession[];
    expect(stored.map(s => s.completionId)).toEqual(['c-a', 'c-b']);
  });

  it('replaces rather than duplicates when the completion ID already exists', async () => {
    await upsertLocalSession('user-1', makeSession('a', 'c-a'), 'c-a');
    await upsertLocalSession('user-1', makeSession('a2', 'c-a'), 'c-a');

    const stored = memory.get(KEY) as CbmSession[];
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe('a2');
  });

  it('does not overwrite history when the read fails', async () => {
    await upsertLocalSession('user-1', makeSession('a', 'c-a'), 'c-a');
    const before = structuredClone(memory.get(KEY));

    failNextReads.count = 1;
    expect(await upsertLocalSession('user-1', makeSession('b', 'c-b'), 'c-b')).toBe(false);

    expect(memory.get(KEY)).toEqual(before);
  });

  it('serializes overlapping upserts so the second sees the first write', async () => {
    const [first, second] = await Promise.all([
      upsertLocalSession('user-1', makeSession('a', 'c-a'), 'c-a'),
      upsertLocalSession('user-1', makeSession('b', 'c-b'), 'c-b'),
    ]);

    expect(first).toBe(true);
    expect(second).toBe(true);
    const stored = memory.get(KEY) as CbmSession[];
    expect(stored.map(s => s.completionId).sort()).toEqual(['c-a', 'c-b']);
  });

  it('tolerant read returns [] on failure while the strict read throws', async () => {
    failNextReads.count = 2;
    expect(await readSessionsForUser('user-1')).toEqual([]);
    await expect(readSessionsForUserStrict('user-1')).rejects.toThrow();
  });

  it('strict read rejects a non-array store instead of treating it as empty', async () => {
    memory.set(KEY, { not: 'an array' });
    await expect(readSessionsForUserStrict('user-1')).rejects.toThrow('Invalid CBM session store');
  });
});
