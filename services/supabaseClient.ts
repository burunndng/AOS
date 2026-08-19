/**
 * Supabase Client Configuration
 *
 * Initializes the Supabase client for database and authentication access.
 * Environment variables required:
 * - VITE_SUPABASE_URL: Supabase project URL
 * - VITE_SUPABASE_ANON_KEY: Supabase anonymous key
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);
const fallbackSupabaseUrl = 'https://auraos-local-development.supabase.co';
const fallbackSupabaseKey = 'auraos-local-development-key';

// Validate environment variables
if (!hasSupabaseConfig) {
  console.error(
    'Supabase configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local. Supabase-backed features are disabled for this local session.'
  );
}

/**
 * Supabase client instance
 * Available globally for database queries and auth operations
 */
// Keep the client contract available to existing callers so the app can render
// locally without credentials; requests against this fallback are not real data.
export const supabase = createClient<Database>(
  supabaseUrl || fallbackSupabaseUrl,
  supabaseAnonKey || fallbackSupabaseKey,
);

/**
 * Get the current authenticated user
 */
export const getCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      console.error('Error fetching user:', error);
      return null;
    }
    return data?.user || null;
  } catch (err) {
    console.error('Unexpected error fetching user:', err);
    return null;
  }
};

/**
 * Sign out the current user
 */
export const signOutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error signing out:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Unexpected error signing out:', err);
    return false;
  }
};

/**
 * Subscribe to auth state changes
 */
export const onAuthStateChange = (
  callback: (user: any | null) => void
) => {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user || null);
  });
};

/**
 * Health check: Test connection to Supabase
 */
export const testSupabaseConnection = async () => {
  try {
    const { data, error } = await supabase
      .from('_supabase_migrations')
      .select('*', { count: 'exact' })
      .limit(1);

    if (error) {
      console.warn('Supabase health check failed:', error);
      return false;
    }
    console.log('✓ Supabase connection OK');
    return true;
  } catch (err) {
    console.warn('Supabase health check error:', err);
    return false;
  }
};

export default supabase;
