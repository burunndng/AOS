/**
 * Supabase Client Configuration
 *
 * Initializes the Supabase client for database and authentication access.
 * Environment variables required:
 * - VITE_SUPABASE_URL: Supabase project URL
 * - VITE_SUPABASE_ANON_KEY: Supabase anonymous (publishable) key
 *
 * When either variable is missing, `hasSupabaseConfig` is false and callers
 * are expected to skip network operations (search for usages). The client
 * instance still exists so imports don't crash local/offline sessions —
 * requests against the fallback host fail fast via DNS.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * True when `id` is a Supabase auth UID (UUID format).
 *
 * The app falls back to a local ID ("user-xxxxxxxx") before auth resolves.
 * Rows written under that fallback ID can never satisfy row-level security
 * policies (auth.uid()::text = user_id), so cloud fan-out must wait until a
 * real auth UID is available. Effects keyed on userId re-run automatically
 * once auth resolves.
 */
const SUPABASE_UID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isSupabaseUserId = (id: string | undefined | null): boolean =>
  typeof id === 'string' && SUPABASE_UID_RE.test(id);
const fallbackSupabaseUrl = 'https://auraos-local-development.supabase.co';
const fallbackSupabaseKey = 'auraos-local-development-key';

// Validate environment variables
if (!hasSupabaseConfig) {
  console.warn(
    '[Supabase] Configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local. Supabase-backed features are disabled for this local session.'
  );
}

/**
 * Supabase client instance
 * Available globally for database queries and auth operations
 */
export const supabase = createClient<Database>(
  supabaseUrl || fallbackSupabaseUrl,
  supabaseAnonKey || fallbackSupabaseKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true, // parses hash tokens from email links (AuthCallback)
    },
  },
);

/**
 * URL used for auth email redirects (confirmation / password recovery links).
 *
 * Inside the Capacitor Android/iOS webview the app origin is https://localhost,
 * which would dead-end email links on the user's device. On native platforms
 * we redirect to the deployed site (VITE_SITE_URL) instead; on web we use the
 * current origin so local dev still round-trips correctly.
 */
export function getAuthRedirectURL(): string {
  const siteURL = import.meta.env.VITE_SITE_URL;
  if (Capacitor.isNativePlatform()) {
    // Fallback to origin if no site URL is configured — same behavior as before
    return siteURL || window.location.origin;
  }
  return window.location.origin;
}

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
 * Health check: test that the Supabase REST API responds.
 *
 * Queries user_profiles with head:true + count — PostgREST responds even
 * under RLS (count is 0 for anon), so this verifies the project is awake,
 * reachable, and the credentials are accepted.
 *
 * Note: _supabase_migrations lives in the supabase_migrations schema and is
 * NOT exposed over PostgREST — querying it always fails. Don't use it here.
 */
export const testSupabaseConnection = async (): Promise<boolean> => {
  if (!hasSupabaseConfig) {
    console.warn('[Supabase] Health check skipped: not configured.');
    return false;
  }
  try {
    const { error } = await supabase
      .from('user_profiles')
      .select('id', { count: 'exact', head: true });

    if (error) {
      // A permission error still proves the API is reachable and auth works
      if (error.code === '42501') {
        console.log('✓ Supabase connection OK (RLS active)');
        return true;
      }
      console.warn('Supabase health check failed:', error.message);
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
