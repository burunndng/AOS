import { beforeEach, describe, expect, it, vi } from 'vitest';

const storage = vi.hoisted(() => {
  const data = new Map<string, unknown>();
  return { data, getItem: vi.fn(async (key: string) => data.get(key) ?? null), setItem: vi.fn(async (key: string, value: unknown) => { data.set(key, value); return value; }), removeItem: vi.fn(async (key: string) => { data.delete(key); }) };
});
vi.mock('localforage', () => ({ default: { createInstance: () => storage } }));
import { clearLocalSessions, deleteLocalSession, readSessionsForUser, upsertSession } from '../wizardSessionLocalStore';

const row = (id: string) => ({ user_id: 'a', session_id: id, type: 'test', content: { text: id } });
beforeEach(() => { storage.data.clear(); vi.clearAllMocks(); });

describe('local session mutation safety', () => {
  it('serializes overlapping upserts and deletion without losing unrelated rows', async () => {
    await Promise.all([upsertSession(row('1')), upsertSession(row('2')), upsertSession(row('3'))]);
    expect((await readSessionsForUser('a')).map(s => s.session_id)).toEqual(['1', '2', '3']);
    await Promise.all([deleteLocalSession('a', '2'), upsertSession(row('4'))]);
    expect((await readSessionsForUser('a')).map(s => s.session_id)).toEqual(['1', '3', '4']);
  });
  it('does not overwrite history after a failed read and recovers for the next write', async () => {
    await upsertSession(row('old'));
    storage.getItem.mockRejectedValueOnce(new Error('private fixture must not be logged'));
    expect(await upsertSession(row('new'))).toBe(false);
    expect(await upsertSession(row('next'))).toBe(true);
    expect((await readSessionsForUser('a')).map(s => s.session_id)).toEqual(['old', 'next']);
  });
  it('strict reads reject unavailable or malformed storage while default reads stay compatible', async () => {
    storage.getItem.mockRejectedValueOnce(new Error('unavailable'));
    await expect(readSessionsForUser('a', { throwOnError: true })).rejects.toThrow();
    storage.data.set('wizard-sessions:a', { invalid: true });
    await expect(readSessionsForUser('a', { throwOnError: true })).rejects.toThrow();
    expect(await readSessionsForUser('a')).toEqual([]);
  });
  it('queues clearing after pending writes and isolates other accounts', async () => {
    await upsertSession({ ...row('b'), user_id: 'b' });
    const pending = upsertSession(row('a'));
    const clearing = clearLocalSessions('a');
    await Promise.all([pending, clearing]);
    expect(await readSessionsForUser('a')).toEqual([]);
    expect(await readSessionsForUser('b')).toHaveLength(1);
  });
  it('does not claim a failed write succeeded', async () => {
    storage.setItem.mockRejectedValueOnce(new Error('quota'));
    expect(await upsertSession(row('a'))).toBe(false);
    expect(await upsertSession(row('a'))).toBe(true);
  });
});
