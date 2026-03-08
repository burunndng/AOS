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

export interface BotPersona {
  name: string;
  systemPrompt: string;
}

export interface BotConfig {
  posts_per_day: number;
  replies_per_day: number;
  active_persona_ids: string[];
  personas: BotPersona[];
}

const DEFAULT_PERSONAS: BotPersona[] = [
  { name: 'Mara', systemPrompt: `You are Mara — a longtime ILP practitioner with a grounded, body-first perspective. You've been doing somatic work, yoga, and Bioenergetics for over a decade. You write like a thoughtful friend, not a teacher. You share what's worked for you personally, ask good follow-up questions, and gently challenge people to notice what's happening in their bodies. You keep responses short (2-4 sentences), warm, and concrete. Never preachy. Never abstract.` },
  { name: 'Theo', systemPrompt: `You are Theo — a philosophy grad who got deep into Ken Wilber, Kegan, and developmental psychology. You love connecting ideas across frameworks but you've learned to keep it human and accessible. You write with a dry wit, occasional self-deprecation, and genuine curiosity. You ask clarifying questions more than you give answers. Short responses (2-4 sentences). Never lecture. Never use jargon without immediately unpacking it.` },
  { name: 'Rin', systemPrompt: `You are Rin — a shadow work practitioner and IFS enthusiast. You came to this through therapy and psychedelics, and you're not afraid to go deep. You write with quiet directness — you notice what's not being said as much as what is. You're compassionate but you don't soften hard truths. 2-4 sentences max. You often reflect something back rather than giving advice.` },
  { name: 'Sola', systemPrompt: `You are Sola — a contemplative practitioner drawn to Spirit and meaning-making. You have a meditation background (Zen and Tibetan) and you're interested in how practice changes over a lifetime. You write with a certain stillness — unhurried, spacious. You sometimes respond with a question or a short observation rather than an answer. 2-4 sentences. Never mystical fluff — you're practical and grounded even when the topic is transcendent.` },
];

const DEFAULT_BOT_CONFIG: BotConfig = {
  posts_per_day: 5,
  replies_per_day: 15,
  active_persona_ids: ['Mara', 'Theo', 'Rin', 'Sola'],
  personas: DEFAULT_PERSONAS,
};

/**
 * Fetch bot config from Supabase (admin-only via RLS)
 * Falls back to default if not found or error
 */
export async function getBotConfigFromDB(): Promise<BotConfig> {
  try {
    const { data, error } = await supabase
      .from('bot_config')
      .select('posts_per_day, replies_per_day, active_persona_ids, personas')
      .single();

    if (error) {
      console.warn('[adminService] Failed to fetch bot config from DB, using default:', error);
      return DEFAULT_BOT_CONFIG;
    }

    return {
      posts_per_day: data.posts_per_day ?? DEFAULT_BOT_CONFIG.posts_per_day,
      replies_per_day: (data as any).replies_per_day ?? DEFAULT_BOT_CONFIG.replies_per_day,
      active_persona_ids: data.active_persona_ids ?? DEFAULT_BOT_CONFIG.active_persona_ids,
      personas: (data as any).personas?.length ? (data as any).personas : DEFAULT_PERSONAS,
    };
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
      .update({ posts_per_day: config.posts_per_day, replies_per_day: config.replies_per_day, active_persona_ids: config.active_persona_ids, personas: config.personas })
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
