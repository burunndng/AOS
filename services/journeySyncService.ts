import { supabase } from './supabaseClient';
import { normalizeJourneyState } from './journeyOrchestrator';
import type { JourneyState } from './journeyOrchestrator';
import type { Database } from './database.types';

/**
 * Optional cloud sync for the local journey state.
 *
 * Local-first: the hook always persists to localStorage first; this service
 * pushes/pulls best-effort and never blocks the UI on failure.
 */

type JourneyStateRow = Database['public']['Tables']['journey_state']['Row'];

export const journeySyncService = {
  /**
   * Push the current journey state to Supabase (fire-and-forget by caller).
   * Sanitizes via JSON round-trip to strip `undefined` values Supabase rejects.
   */
  async saveState(userId: string, state: JourneyState): Promise<boolean> {
    if (!userId) return false;
    try {
      const sanitized = JSON.parse(JSON.stringify(state ?? {}));
      const { error } = await (supabase
        .from('journey_state') as any)
        .upsert(
          [{ user_id: userId, state: sanitized, updated_at: new Date().toISOString() } as any],
          { onConflict: 'user_id', ignoreDuplicates: false }
        );
      if (error) {
        console.warn('[journeySyncService] Error saving journey state:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.warn('[journeySyncService] Unexpected error saving journey state:', err);
      return false;
    }
  },

  /**
   * Load the cloud journey state, if any. Returns null when absent/unreadable.
   */
  async loadState(userId: string): Promise<JourneyState | null> {
    if (!userId) return null;
    try {
      const { data, error } = await (supabase
        .from('journey_state') as any)
        .select('state')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) {
        console.warn('[journeySyncService] Error loading journey state:', error);
        return null;
      }
      if (!data || !(data as JourneyStateRow).state) return null;
      return normalizeJourneyState((data as JourneyStateRow).state);
    } catch (err) {
      console.warn('[journeySyncService] Unexpected error loading journey state:', err);
      return null;
    }
  },
};
