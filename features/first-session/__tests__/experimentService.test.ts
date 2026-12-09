import { beforeEach, describe, expect, it, vi } from 'vitest';
const store = vi.hoisted(() => {
  const data = new Map<string, unknown>();
  return { data, getItem: vi.fn(async (key: string) => data.get(key) ?? null), setItem: vi.fn(async (key: string, value: unknown) => { data.set(key, structuredClone(value)); return value; }), removeItem: vi.fn(async (key: string) => { data.delete(key); }) };
});
vi.mock('localforage', () => ({ default: { createInstance: () => store } }));
import { clearLocalSessions } from '../../../services/wizardSessionLocalStore';
import { listExperiments, saveExperiment } from '../experimentService';
import { emptyAnswers, EXPERIMENT_TYPE, type FirstSessionExperiment } from '../model';

const record = (): FirstSessionExperiment => ({
  version: 1, id: 'd93e9742-8128-4b49-b640-94a32e66ef6b', ownerId: 'a',
  createdAt: '2026-12-09T12:00:00.000Z', updatedAt: '2026-12-09T12:00:00.000Z',
  answers: { ...emptyAnswers, situation: 'BLUE ORCHID SAMPLE 731', prediction: 'I may be interrupted.' },
});
beforeEach(() => { store.data.clear(); vi.clearAllMocks(); });

describe('device experiment service', () => {
  it('saves and updates one stable record while retaining original words and creation time', async () => {
    const original = record();
    expect((await saveExperiment('a', original)).ok).toBe(true);
    const updated = { ...original, updatedAt: '2026-12-10T12:00:00.000Z', review: { whatHappened: '', reflection: 'Unclear.', outcome: 'mixed' as const, recordedAt: '2026-12-10T12:00:00.000Z' } };
    expect((await saveExperiment('a', updated)).ok).toBe(true);
    const result = await listExperiments('a');
    expect(result.experiments).toEqual([updated]);
    expect(result.experiments[0].answers).toEqual(original.answers);
    expect(result.experiments[0].createdAt).toBe(original.createdAt);
  });
  it('rejects owner mismatch, anonymous saves and invalid content without a write', async () => {
    expect(await saveExperiment('b', record())).toMatchObject({ ok: false, reason: 'owner_changed' });
    expect(await saveExperiment('', record())).toMatchObject({ ok: false });
    expect(await saveExperiment('a', { ...record(), version: 2 } as unknown as FirstSessionExperiment)).toMatchObject({ ok: false, reason: 'validation' });
    expect(store.setItem).not.toHaveBeenCalled();
  });
  it('does not expose another account, unrelated records or invalid records', async () => {
    const original = record();
    await saveExperiment('a', original);
    const rows = store.data.get('wizard-sessions:a') as unknown[];
    store.data.set('wizard-sessions:a', [...rows,
      { user_id: 'a', session_id: 'future', type: EXPERIMENT_TYPE, content: { ...original, version: 2 } },
      { user_id: 'b', session_id: original.id, type: EXPERIMENT_TYPE, content: original },
      { user_id: 'a', session_id: 'other', type: 'other', content: {} }, null,
    ]);
    expect(await listExperiments('b')).toEqual({ experiments: [], unreadableCount: 0 });
    expect(await listExperiments('a')).toEqual({ experiments: [original], unreadableCount: 2 });
    expect(store.data.get('wizard-sessions:a')).toHaveLength(5);
  });
  it('distinguishes unavailable reads from an empty list and never claims failed saves succeeded', async () => {
    store.getItem.mockRejectedValueOnce(new Error('blocked'));
    await expect(listExperiments('a')).rejects.toThrow();
    store.setItem.mockRejectedValueOnce(new Error('quota'));
    expect(await saveExperiment('a', record())).toMatchObject({ ok: false, reason: 'storage' });
    expect((await saveExperiment('a', record())).ok).toBe(true);
  });
  it('existing account cleanup removes saved experiments but not another owner', async () => {
    await saveExperiment('a', record());
    await saveExperiment('b', { ...record(), ownerId: 'b' });
    await clearLocalSessions('a');
    expect((await listExperiments('a')).experiments).toEqual([]);
    expect((await listExperiments('b')).experiments).toHaveLength(1);
  });
});
