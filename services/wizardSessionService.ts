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
  async saveSession(session: WizardSessionDTO): Promise<boolean> {
    // 1. Durable local write (source of truth)
    const localSaved = await upsertSession(session);

    // No Supabase configured → local storage is authoritative.
    if (!hasSupabaseConfig) return localSaved;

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

      // Cloud write succeeded — believe the local store too.
      return true;
    } catch (err) {
      // Cloud failure must not lose data — the session is already saved locally.
      // But if the local write ALSO failed, report the failure so callers retain
      // drafts/navigation instead of silently dropping the session.
      console.warn('[wizardSessionService] Cloud sync failed; session kept locally:', err);
      return localSaved;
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