import localforage from 'localforage';
import type { WizardSessionDTO } from './wizardSessionService';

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

const mutations = new Map<string, Promise<unknown>>();

function mutate<T>(userId: string, operation: () => Promise<T>): Promise<T> {
  const key = userKey(userId);
  const previous = mutations.get(key) ?? Promise.resolve();
  const pending = previous.catch(() => undefined).then(() => {
    if (typeof navigator !== 'undefined' && navigator.locks?.request) {
      return navigator.locks.request(key, operation);
    }
    return operation();
  });
  mutations.set(key, pending);
  const cleanup = () => {
    if (mutations.get(key) === pending) mutations.delete(key);
  };
  void pending.then(cleanup, cleanup);
  return pending;
}

export async function readSessionsForUser(
  userId: string,
  options: { throwOnError?: boolean } = {},
): Promise<LocalWizardSession[]> {
  try {
    const data = await sessionStore.getItem<unknown>(userKey(userId));
    if (data === null) return [];
    if (!Array.isArray(data)) throw new Error('Invalid session store');
    return data;
  } catch {
    console.error('[wizardSessionLocalStore] read_failed');
    if (options.throwOnError) throw new Error('Session storage is unavailable.');
    return [];
  }
}

export async function upsertSession(session: WizardSessionDTO): Promise<boolean> {
  try {
    return await mutate(session.user_id, async () => {
      const sessions = await readSessionsForUser(session.user_id, { throwOnError: true });
      const idx = sessions.findIndex(s => s?.session_id === session.session_id);
      const record: LocalWizardSession = {
        ...session,
        updated_at: session.completed_at || new Date().toISOString(),
      };
      if (idx >= 0) sessions[idx] = record;
      else sessions.push(record);
      await sessionStore.setItem(userKey(session.user_id), sessions);
      return true;
    });
  } catch {
    console.error('[wizardSessionLocalStore] write_failed');
    return false;
  }
}

export async function deleteLocalSession(userId: string, sessionId: string): Promise<boolean> {
  try {
    return await mutate(userId, async () => {
      const sessions = await readSessionsForUser(userId, { throwOnError: true });
      await sessionStore.setItem(userKey(userId), sessions.filter(s => s?.session_id !== sessionId));
      return true;
    });
  } catch {
    console.error('[wizardSessionLocalStore] delete_failed');
    return false;
  }
}

export async function clearLocalSessions(userId: string): Promise<void> {
  try {
    await mutate(userId, () => sessionStore.removeItem(userKey(userId)));
  } catch {
    console.error('[wizardSessionLocalStore] clear_failed');
  }
}
