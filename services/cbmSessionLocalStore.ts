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

export async function readSessionsForUser(userId: string): Promise<CbmSession[]> {
  try {
    return (await sessionStore.getItem<CbmSession[]>(userKey(userId))) ?? [];
  } catch (e) {
    console.error('[cbmSessionLocalStore] readSessionsForUser failed:', e);
    return [];
  }
}

export async function upsertLocalSession(
  userId: string,
  session: CbmSession,
  completionId: string,
): Promise<boolean> {
  try {
    const sessions = await readSessionsForUser(userId);
    const existing = sessions.findIndex(s => s.completionId === completionId || s.id === session.id);
    if (existing >= 0) sessions[existing] = session;
    else sessions.push(session);
    await sessionStore.setItem(userKey(userId), sessions);
    return true;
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
