import { supabase } from '../src/services/supabaseClient';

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
 * Service for managing Wizard Sessions in Supabase PostgreSQL
 */
export const wizardSessionService = {
  /**
   * Save a single wizard session to Supabase
   */
  async saveSession(session: WizardSessionDTO): Promise<boolean> {
    try {
      const dbRow = {
        user_id: session.user_id,
        session_id: session.session_id,
        type: session.type,
        content: session.content,
        insights: session.insights || [],
        created_at: session.created_at || new Date().toISOString(),
        completed_at: session.completed_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Use upsert with onConflict on id (primary key)
      const { error } = await supabase
        .from('wizard_sessions')
        .upsert([dbRow], { onConflict: 'id' });

      if (error) {
        console.error('[wizardSessionService] Error saving session:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('[wizardSessionService] Unexpected error saving session:', err);
      return false;
    }
  },

  /**
   * Fetch all sessions of a specific type for a user
   */
  async getSessionsByType(userId: string, type: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('wizard_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[wizardSessionService] Error fetching sessions:', error);
        return [];
      }

      // Map back to application format (extract content and merge metadata)
      return (data || []).map(row => ({
        ...row.content,
        id: row.session_id, // Ensure ID consistency
        date: row.created_at,
        // We preserve other fields from content, but row metadata (created_at) is authoritative
      }));
    } catch (err) {
      console.error('[wizardSessionService] Unexpected error fetching sessions:', err);
      return [];
    }
  },

  /**
   * Delete a session
   */
  async deleteSession(sessionId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('wizard_sessions')
        .delete()
        .eq('session_id', sessionId);

      if (error) {
        console.error('[wizardSessionService] Error deleting session:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('[wizardSessionService] Unexpected error deleting session:', err);
      return false;
    }
  }
};
