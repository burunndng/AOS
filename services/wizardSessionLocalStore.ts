/**
 * wizardSessionLocalStore — IndexedDB-backed local store for wizard sessions.
 * Local-first pattern (same as AXISStorage): the local copy is the durable
 * source of truth; Supabase sync is best-effort on top when configured.
 */

import localforage from 'localforage';
import type { WizardSessionDTO } from './wizardSessionService';

// Dedicated store instance (isolates wizard session data from other app stores)
const sessionStore = localforage.createInstance({
  name: 'AuraOS',
  storeName: 'wizardSessions',
  description: 'Wizard session data (local-first, offline-capable)',
});

export interface LocalWizardSession extends WizardSessionDTO {
  updated_at?: string;
}

function userKey(userId: string): string {
  return `wizard-sessions:${userId}`;
}

export async function readSessionsForUser(userId: string): Promise<LocalWizardSession[]> {
  try {
    const data = await sessionStore.getItem<LocalWizardSession[]>(userKey(userId));
    return data ?? [];
  } catch (e) {
    console.error('[wizardSessionLocalStore] readSessionsForUser failed:', e);
    return [];
  }
}

export async function upsertSession(session: WizardSessionDTO): Promise<boolean> {
  try {
    const sessions = await readSessionsForUser(session.user_id);
    const idx = sessions.findIndex(s => s.session_id === session.session_id);
    const record: LocalWizardSession = {
      ...session,
      updated_at: session.completed_at || new Date().toISOString(),
    };
    if (idx >= 0) sessions[idx] = record;
    else sessions.push(record);
    await sessionStore.setItem(userKey(session.user_id), sessions);
    return true;
  } catch (e) {
    console.error('[wizardSessionLocalStore] upsertSession failed:', e);
    return false;
  }
}

export async function deleteLocalSession(userId: string, sessionId: string): Promise<boolean> {
  try {
    const sessions = await readSessionsForUser(userId);
    const next = sessions.filter(s => s.session_id !== sessionId);
    await sessionStore.setItem(userKey(userId), next);
    return true;
  } catch (e) {
    console.error('[wizardSessionLocalStore] deleteLocalSession failed:', e);
    return false;
  }
}

export async function clearLocalSessions(userId: string): Promise<void> {
  try {
    await sessionStore.removeItem(userKey(userId));
  } catch (e) {
    console.error('[wizardSessionLocalStore] clearLocalSessions failed:', e);
  }
}