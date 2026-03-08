import { supabase } from './supabaseClient';
import type { AdminUserRow } from '../types';

export async function fetchAllUsers(): Promise<AdminUserRow[]> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, display_name, preferences, is_admin, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[adminService] fetchAllUsers error:', error);
    return [];
  }

  return (data || []) as unknown as AdminUserRow[];
}

export async function updateUserSubscription(
  userId: string,
  tier: 'free' | 'pro' | 'founding'
): Promise<boolean> {
  const { data: existing } = await supabase
    .from('user_profiles')
    .select('preferences')
    .eq('id', userId)
    .single();

  const updatedPrefs = { ...(existing?.preferences as Record<string, unknown> || {}), subscription_tier: tier };

  const { error } = await supabase
    .from('user_profiles')
    .update({ preferences: updatedPrefs })
    .eq('id', userId);

  if (error) {
    console.error('[adminService] updateUserSubscription error:', error);
    return false;
  }
  return true;
}

export async function fetchAppStats(): Promise<{
  totalUsers: number;
  newUsersLast7d: number;
  newUsersLast30d: number;
  totalSessions: number;
  totalInsights: number;
}> {
  const now = new Date();
  const minus7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const minus30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [usersRes, users7dRes, users30dRes, sessionsRes, insightsRes] = await Promise.all([
    supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
    supabase.from('user_profiles').select('id', { count: 'exact', head: true }).gte('created_at', minus7d),
    supabase.from('user_profiles').select('id', { count: 'exact', head: true }).gte('created_at', minus30d),
    supabase.from('wizard_sessions').select('id', { count: 'exact', head: true }),
    supabase.from('integrated_insights').select('id', { count: 'exact', head: true }),
  ]);

  return {
    totalUsers: usersRes.count || 0,
    newUsersLast7d: users7dRes.count || 0,
    newUsersLast30d: users30dRes.count || 0,
    totalSessions: sessionsRes.count || 0,
    totalInsights: insightsRes.count || 0,
  };
}

export async function deleteForumPost(postId: string): Promise<boolean> {
  const { error } = await supabase.from('forum_posts').delete().eq('id', postId);
  if (error) { console.error('[adminService] deleteForumPost error:', error); return false; }
  return true;
}

export async function deleteForumThread(threadId: string): Promise<boolean> {
  const { error } = await supabase.from('forum_threads').delete().eq('id', threadId);
  if (error) { console.error('[adminService] deleteForumThread error:', error); return false; }
  return true;
}

export interface BotConfig {
  posts_per_day: number;
  active_persona_ids: string[];
}

const DEFAULT_BOT_CONFIG: BotConfig = {
  posts_per_day: 5,
  active_persona_ids: ['Mara', 'Theo', 'Rin', 'Sola'],
};

/**
 * Fetch bot config from Supabase (admin-only via RLS)
 * Falls back to default if not found or error
 */
export async function getBotConfigFromDB(): Promise<BotConfig> {
  try {
    const { data, error } = await supabase
      .from('bot_config')
      .select('posts_per_day, active_persona_ids')
      .single();

    if (error) {
      console.warn('[adminService] Failed to fetch bot config from DB, using default:', error);
      return DEFAULT_BOT_CONFIG;
    }

    return data as BotConfig;
  } catch (err) {
    console.error('[adminService] Error fetching bot config:', err);
    return DEFAULT_BOT_CONFIG;
  }
}

/**
 * Update bot config in Supabase (admin-only via RLS)
 */
export async function updateBotConfigInDB(config: BotConfig): Promise<boolean> {
  try {
    // Defense-in-depth: verify admin role in service layer (RLS is primary enforcement)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const { data: profile } = await supabase.from('user_profiles').select('is_admin').eq('id', user.id).single();
    if (!profile?.is_admin) {
      console.warn('[adminService] updateBotConfigInDB blocked: caller is not admin');
      return false;
    }

    const { error } = await supabase
      .from('bot_config')
      .update({ posts_per_day: config.posts_per_day, active_persona_ids: config.active_persona_ids })
      .eq('id', 1); // Single global config row

    if (error) {
      console.error('[adminService] Failed to update bot config:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[adminService] Error updating bot config:', err);
    return false;
  }
}

/**
 * Fetch recent bot posts for admin panel
 */
export async function fetchRecentBotPosts(
  botUserId: string,
  limit: number = 10
): Promise<{ id: string; content: string; created_at: string; thread_id: string }[]> {
  try {
    const { data: posts, error } = await supabase
      .from('forum_posts')
      .select('id, content, created_at, thread_id')
      .eq('user_id', botUserId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('[adminService] Failed to fetch recent bot posts:', error);
      return [];
    }

    return posts || [];
  } catch (err) {
    console.error('[adminService] Error fetching recent bot posts:', err);
    return [];
  }
}

// ============================================================================
// LEGACY: localStorage functions (kept for backward compatibility)
// ============================================================================

const BOT_CONFIG_KEY = 'aura-admin-bot-config';

export function fetchBotConfig(): BotConfig {
  try {
    const raw = localStorage.getItem(BOT_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch (error) {
    console.warn('[adminService] Failed to read bot config from localStorage:', error);
  }
  return DEFAULT_BOT_CONFIG;
}

export function updateBotConfig(config: BotConfig): void {
  localStorage.setItem(BOT_CONFIG_KEY, JSON.stringify(config));
}
