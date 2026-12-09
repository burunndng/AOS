/**
 * IndexedDB-backed local mirror for CBM sessions. Mirrors the local-first
 * pattern used by wizardSessionLocalStore so trials survive an offline save.
 */

import localforage from 'localforage';
import type { CbmSession } from '../types';

const sessionStore = localforage.createInstance({
  name: 'AuraOS',
  storeName: 'cbmSessions',
  description: 'CBM session data (local-first, offline-capable)',
});

function userKey(userId: string): string {
  return `cbm-sessions:${userId}`;
}

const mutations = new Map<string, Promise<unknown>>();

// Serialize read-modify-write per user so overlapping saves cannot clobber
// each other. A failed task must not poison the queue.
function mutate<T>(userId: string, operation: () => Promise<T>): Promise<T> {
  const key = userKey(userId);
  const previous = mutations.get(key) ?? Promise.resolve();
  const pending = previous.catch(() => undefined).then(operation);
  mutations.set(key, pending);
  const cleanup = () => {
    if (mutations.get(key) === pending) mutations.delete(key);
  };
  void pending.then(cleanup, cleanup);
  return pending;
}

export async function readSessionsForUser(userId: string): Promise<CbmSession[]> {
  try {
    return await readSessionsForUserStrict(userId);
  } catch (e) {
    console.error('[cbmSessionLocalStore] readSessionsForUser failed:', e);
    return [];
  }
}

// Strict read for mutations: a storage failure must surface as an error, not
// as "no sessions", or the next write would overwrite real history.
export async function readSessionsForUserStrict(userId: string): Promise<CbmSession[]> {
  const data = await sessionStore.getItem<unknown>(userKey(userId));
  if (data === null || data === undefined) return [];
  if (!Array.isArray(data)) throw new Error('Invalid CBM session store');
  return data as CbmSession[];
}

export async function upsertLocalSession(
  userId: string,
  session: CbmSession,
  completionId: string,
): Promise<boolean> {
  try {
    return await mutate(userId, async () => {
      const sessions = await readSessionsForUserStrict(userId);
      const existing = sessions.findIndex(s => s.completionId === completionId || s.id === session.id);
      if (existing >= 0) sessions[existing] = session;
      else sessions.push(session);
      await sessionStore.setItem(userKey(userId), sessions);
      return true;
    });
  } catch (e) {
    console.error('[cbmSessionLocalStore] upsertLocalSession failed:', e);
    return false;
  }
}

export async function clearLocalSessions(userId: string): Promise<void> {
  try {
    await sessionStore.removeItem(userKey(userId));
  } catch (e) {
    console.error('[cbmSessionLocalStore] clearLocalSessions failed:', e);
  }
}
