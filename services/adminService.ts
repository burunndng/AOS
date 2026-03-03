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

const BOT_CONFIG_KEY = 'aura-admin-bot-config';

export interface BotConfig {
  posts_per_day: number;
  active_persona_ids: string[];
}

export function fetchBotConfig(): BotConfig {
  try {
    const raw = localStorage.getItem(BOT_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { posts_per_day: 5, active_persona_ids: ['Mara', 'Theo', 'Rin', 'Sola'] };
}

export function updateBotConfig(config: BotConfig): void {
  localStorage.setItem(BOT_CONFIG_KEY, JSON.stringify(config));
}
