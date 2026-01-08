import { supabase } from '../src/services/supabaseClient';
import { IntelligentGuidance } from '../types';

/**
 * Service for managing Intelligent Guidance Cache in Supabase PostgreSQL
 */
export const guidanceDatabaseService = {
  /**
   * Save guidance cache to Supabase
   */
  async saveGuidance(userId: string, contextHash: string, guidance: IntelligentGuidance): Promise<boolean> {
    try {
      const dbRow = {
        user_id: userId,
        context_hash: contextHash,
        guidance: guidance,
        updated_at: new Date().toISOString()
      };

      // We use upsert on user_id if we only want ONE cache per user, 
      // but better to allow multiple context hashes and just get the latest matching one.
      // For simplicity, we'll try to find an existing one with same context_hash and update it, or insert new.
      
      const { data: existing } = await supabase
        .from('intelligent_guidance')
        .select('id')
        .eq('user_id', userId)
        .eq('context_hash', contextHash)
        .single();

      if (existing) {
        const { error } = await supabase
          .from('intelligent_guidance')
          .update(dbRow)
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('intelligent_guidance')
          .insert(dbRow);
        if (error) throw error;
      }

      return true;
    } catch (err) {
      console.error('[guidanceDatabaseService] Error saving guidance:', err);
      return false;
    }
  },

  /**
   * Fetch cached guidance for a specific context
   */
  async getGuidance(userId: string, contextHash: string): Promise<IntelligentGuidance | null> {
    try {
      const { data, error } = await supabase
        .from('intelligent_guidance')
        .select('guidance')
        .eq('user_id', userId)
        .eq('context_hash', contextHash)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('[guidanceDatabaseService] Error fetching guidance:', error);
        return null;
      }

      return data?.guidance || null;
    } catch (err) {
      console.error('[guidanceDatabaseService] Unexpected error fetching guidance:', err);
      return null;
    }
  }
};
