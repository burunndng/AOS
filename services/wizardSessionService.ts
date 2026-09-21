import { supabase, hasSupabaseConfig } from './supabaseClient';
import { PostgrestError } from '@supabase/supabase-js';
import { Database } from './database.types';
import {
  readSessionsForUser,
  upsertSession,
  deleteLocalSession,
} from './wizardSessionLocalStore';

export interface WizardSessionDTO {
  user_id: string;
  session_id: string;
  type: string;
  content: any;
  insights?: any[];
  created_at?: string;
  completed_at?: string;
}

export type SaveSessionFailureReason =
  | 'validation'
  | 'storage'
  | 'network'
  | 'permission'
  | 'unknown';

export type SaveSessionResult =
  | {
      ok: true;
      sessionId: string;
      persistedTo: 'supabase' | 'local' | 'both';
      warning?: string;
    }
  | {
      ok: false;
      sessionId: string;
      reason: SaveSessionFailureReason;
      message: string;
      retryable: boolean;
    };

function cloudFailureReason(error: unknown): SaveSessionFailureReason {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code ?? '')
    : '';

  if (code.startsWith('22') || code.startsWith('23')) return 'validation';
  if (code === '401' || code === '403' || code === '42501') return 'permission';
  return 'network';
}

function cloudFailureMessage(error: unknown): string {
  const reason = cloudFailureReason(error);
  if (reason === 'permission') {
    return 'Your session is safe on this device, but cloud sync is not authorized.';
  }
  if (reason === 'validation') {
    return 'Your session is safe on this device, but cloud sync rejected its format.';
  }
  return 'Your session is safe on this device, but cloud sync is pending.';
}

/**
 * Service for managing Wizard Sessions.
 *
 * LOCAL-FIRST: every write is persisted to the local IndexedDB store first
 * (durable even when Supabase is unconfigured or offline). Cloud sync on top
 * is best-effort — when unconfigured or the sync fails, data is not lost.
 */
export const wizardSessionService = {
  /**
   * Save a single wizard session. Always durable locally; syncs to Supabase
   * when configured.
   */
  async saveSession(session: WizardSessionDTO): Promise<SaveSessionResult> {
    // 1. Durable local write (source of truth)
    let localSaved = false;
    try {
      localSaved = await upsertSession(session);
    } catch (err) {
      console.error('[wizardSessionService] Local write failed:', err);
    }

    // No Supabase configured → local storage is authoritative.
    if (!hasSupabaseConfig) {
      return localSaved
        ? { ok: true, sessionId: session.session_id, persistedTo: 'local' }
        : {
            ok: false,
            sessionId: session.session_id,
            reason: 'storage',
            message: 'The session could not be saved on this device.',
            retryable: true,
          };
    }

    try {
      // Sanitize content: JSON round-trip strips `undefined` values which Supabase rejects with 400
      const sanitizedContent = JSON.parse(JSON.stringify(session.content ?? {}));
      const sanitizedInsights = JSON.parse(JSON.stringify(session.insights ?? []));

      const dbRow: Database['public']['Tables']['wizard_sessions']['Insert'] = {
        user_id: session.user_id,
        session_id: session.session_id,
        type: session.type,
        content: sanitizedContent,
        insights: sanitizedInsights as any,
        created_at: session.created_at || new Date().toISOString(),
        completed_at: session.completed_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Try upsert first; fall back to insert-only if constraint doesn't exist yet
      let error: PostgrestError | null = null;
      const upsertResult = await (supabase
        .from('wizard_sessions') as any)
        .upsert([dbRow as any], { onConflict: 'session_id', ignoreDuplicates: false });

      if (upsertResult.error?.code === '42P10') {
        // Constraint doesn't exist yet; do plain insert
        const insertResult = await supabase.from('wizard_sessions').insert([dbRow]);
        error = insertResult.error;
      } else {
        error = upsertResult.error;
      }

      if (error) throw error;

       // Cloud write succeeded. Report whether the local durable copy also exists.
       return localSaved
         ? { ok: true, sessionId: session.session_id, persistedTo: 'both' }
         : {
             ok: true,
             sessionId: session.session_id,
             persistedTo: 'supabase',
             warning: 'Cloud saved this session, but the local backup could not be written.',
           };
    } catch (err) {
      // Cloud failure must not lose data — the session is already saved locally.
      console.warn('[wizardSessionService] Cloud sync failed; session kept locally:', err);
      if (localSaved) {
        return {
          ok: true,
          sessionId: session.session_id,
          persistedTo: 'local',
          warning: cloudFailureMessage(err),
        };
      }

      return {
        ok: false,
        sessionId: session.session_id,
        reason: 'storage',
        message: 'The session could not be saved locally or synced to the cloud.',
        retryable: true,
      };
    }
  },

  /**
   * Fetch all sessions of a specific type for a user.
   * Reads local store; merges with Supabase when configured. Local-only
   * sessions are always included (they are the offline source of truth).
   */
  async getSessionsByType(userId: string, type: string): Promise<any[]> {
    const localSessions = await readSessionsForUser(userId);

    const mapRecord = (row: WizardSessionDTO): any => ({
      ...row.content,
      id: row.session_id, // Ensure ID consistency
      date: row.created_at,
      // We preserve other fields from content, but row metadata (created_at) is authoritative
    });

    const localMapped = localSessions
      .filter(s => s.type === type)
      .map(mapRecord);

    if (!hasSupabaseConfig) return localMapped;

    try {
      const { data, error } = await (supabase
        .from('wizard_sessions') as any)
        .select('*')
        .eq('user_id', userId)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[wizardSessionService] Error fetching sessions:', error);
        return localMapped;
      }

      const cloudMapped = (data || []).map(mapRecord);

      // Merge: cloud rows win by id when present, local-only sessions preserved.
      const merged = new Map<string, any>();
      for (const s of localMapped) merged.set(s.id, s);
      for (const s of cloudMapped) merged.set(s.id, s);
      return [...merged.values()]
        .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    } catch (err) {
      console.error('[wizardSessionService] Unexpected error fetching sessions:', err);
      return localMapped;
    }
  },

  /**
   * Get aggregate stats. Local-first when unconfigured.
   */
  async getUserStats(userId: string): Promise<{ sessionCount: number; insightCount: number }> {
    const localSessions = await readSessionsForUser(userId);
    const localStats = {
      sessionCount: localSessions.length,
      insightCount: localSessions.reduce((sum, s) => sum + (s.insights?.length || 0), 0),
    };

    if (!hasSupabaseConfig) return localStats;

    try {
      const [{ count: sessions }, { count: insights }] = await Promise.all([
        supabase.from('wizard_sessions').select('*', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('integrated_insights').select('*', { count: 'exact', head: true }).eq('user_id', userId),
      ]);
      // Report the larger of local/cloud so we never undercount offline work.
      return {
        sessionCount: Math.max(localStats.sessionCount, sessions ?? 0),
        insightCount: Math.max(localStats.insightCount, insights ?? 0),
      };
    } catch {
      return localStats;
    }
  },

  async getTopPractices(userId: string, limit = 5): Promise<{ wizardType: string; count: number }[]> {
    const localSessions = await readSessionsForUser(userId);
    const localCounts: Record<string, number> = {};
    for (const s of localSessions) {
      if (s.type) localCounts[s.type] = (localCounts[s.type] || 0) + 1;
    }

    const combineCounts = (cloudRows: { type?: string }[]): { wizardType: string; count: number }[] => {
      const counts = { ...localCounts };
      for (const row of cloudRows) {
        if (row.type) counts[row.type] = (counts[row.type] || 0) + 1;
      }
      return Object.entries(counts)
        .map(([wizardType, count]) => ({ wizardType, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
    };

    if (!hasSupabaseConfig) {
      return Object.entries(localCounts)
        .map(([wizardType, count]) => ({ wizardType, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
    }

    try {
      const { data, error } = await supabase
        .from('wizard_sessions')
        .select('type')
        .eq('user_id', userId);

      if (error || !data) return combineCounts([]);
      return combineCounts(data as { type?: string }[]);
    } catch {
      return combineCounts([]);
    }
  },

  /**
   * Session/insight counts used to calibrate insight generation.
   * Reads local sessions first so offline work is represented, then layers cloud rows.
   * Falls back to sane defaults on any failure — never blocks insight generation.
   */
  async getInsightDataContext(
    userId: string | undefined,
    sessionType: string,
    mindToolType: string,
  ): Promise<{ totalSessions: number; sessionsInLastWeek: number; existingInsights: number }> {
    const defaults = { totalSessions: 1, sessionsInLastWeek: 1, existingInsights: 0 };
    if (!userId) return defaults;

    let totalSessions = 1;
    let sessionsInLastWeek = 1;
    let existingInsights = 0;

    try {
      const localSessions = await readSessionsForUser(userId);
      const matching = localSessions.filter((s) => s.type === sessionType);
      totalSessions = matching.length + 1;

      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      sessionsInLastWeek =
        matching.filter((s) => {
          const ts = s.created_at ? Date.parse(s.created_at) : NaN;
          return Number.isFinite(ts) && ts >= sevenDaysAgo;
        }).length + 1;

      existingInsights = matching.reduce((sum, s) => sum + (s.insights?.length || 0), 0);
    } catch (err) {
      console.warn('[wizardSessionService] Failed to read local session context:', err);
    }

    if (!hasSupabaseConfig) return { totalSessions, sessionsInLastWeek, existingInsights };

    try {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const [all, recent, insights] = await Promise.all([
        supabase
          .from('wizard_sessions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('type', sessionType),
        supabase
          .from('wizard_sessions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('type', sessionType)
          .gte('created_at', since),
        supabase
          .from('integrated_insights')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('mind_tool_type', mindToolType),
      ]);

      return {
        totalSessions: Math.max(totalSessions, all.count ?? 0),
        sessionsInLastWeek: Math.max(sessionsInLastWeek, recent.count ?? 0),
        existingInsights: Math.max(existingInsights, insights.count ?? 0),
      };
    } catch (err) {
      console.warn('[wizardSessionService] Failed to fetch session context:', err);
      return { totalSessions, sessionsInLastWeek, existingInsights };
    }
  },

  async deleteSession(userId: string, sessionId: string): Promise<boolean> {
    const localDeleted = await deleteLocalSession(userId, sessionId);
    if (!hasSupabaseConfig) return localDeleted;
    try {
      const { error } = await supabase
        .from('wizard_sessions')
        .delete()
        .eq('session_id', sessionId);

      if (error) {
        console.error('[wizardSessionService] Error deleting session:', error);
        return localDeleted;
      }

      return localDeleted;
    } catch (err) {
      console.error('[wizardSessionService] Unexpected error deleting session:', err);
      return localDeleted;
    }
  }
};

export type SuccessfulSaveSessionResult = Extract<SaveSessionResult, { ok: true }>;

/**
 * Compatibility helper for completion flows that must stop on a failed write.
 * The raw result remains available for flows that can continue with a local copy.
 */
export async function saveSessionOrThrow(
  session: WizardSessionDTO,
): Promise<SuccessfulSaveSessionResult> {
  const result = await wizardSessionService.saveSession(session);
  if (result.ok === false) throw new Error(result.message);
  return result;
}
