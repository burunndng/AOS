/**
 * Coach Database Service
 * Stores Coach conversations, unlock states, and analytics in Supabase
 */

import { supabase } from './supabaseClient';

export interface CoachConversation {
  id?: string;
  user_id: string;
  role: 'user' | 'coach';
  message: string;
  timestamp: string;
  had_action: boolean;
  action_type?: string;
  action_payload?: any;
  session_id?: string; // Optional: group conversations by session
}

export interface CoachUnlock {
  id?: string;
  user_id: string;
  unlock_type: string; // 'flabbergaster', 'hidden_mode', 'achievement', etc.
  unlock_key: string; // Specific identifier
  unlocked_at: string;
  unlocked_via: 'conversation' | 'manual' | 'milestone' | 'easter_egg';
  metadata?: any;
}

export interface CoachAnalytics {
  id?: string;
  user_id: string;
  event_type: string; // 'message_sent', 'action_executed', 'suggestion_shown', etc.
  event_data?: any;
  timestamp: string;
}

/**
 * Initialize database tables (run once)
 * These should be created via Supabase migrations in production
 */
export async function initializeCoachTables() {
  // Note: In production, create these tables via Supabase migrations
  // This is just for reference/documentation
  const schema = `
    -- Coach Conversations Table
    CREATE TABLE IF NOT EXISTS coach_conversations (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'coach')),
      message TEXT NOT NULL,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      had_action BOOLEAN DEFAULT FALSE,
      action_type TEXT,
      action_payload JSONB,
      session_id TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_coach_conversations_user_id ON coach_conversations(user_id);
    CREATE INDEX IF NOT EXISTS idx_coach_conversations_timestamp ON coach_conversations(timestamp DESC);
    CREATE INDEX IF NOT EXISTS idx_coach_conversations_session ON coach_conversations(session_id);

    -- Coach Unlocks Table
    CREATE TABLE IF NOT EXISTS coach_unlocks (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id TEXT NOT NULL,
      unlock_type TEXT NOT NULL,
      unlock_key TEXT NOT NULL,
      unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      unlocked_via TEXT NOT NULL CHECK (unlocked_via IN ('conversation', 'manual', 'milestone', 'easter_egg')),
      metadata JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, unlock_key)
    );

    CREATE INDEX IF NOT EXISTS idx_coach_unlocks_user_id ON coach_unlocks(user_id);
    CREATE INDEX IF NOT EXISTS idx_coach_unlocks_type ON coach_unlocks(unlock_type);

    -- Coach Analytics Table
    CREATE TABLE IF NOT EXISTS coach_analytics (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      event_data JSONB,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_coach_analytics_user_id ON coach_analytics(user_id);
    CREATE INDEX IF NOT EXISTS idx_coach_analytics_timestamp ON coach_analytics(timestamp DESC);
    CREATE INDEX IF NOT EXISTS idx_coach_analytics_event_type ON coach_analytics(event_type);
  `;

  console.log('Coach database schema (run via Supabase migrations):', schema);
}

/**
 * Save a conversation message to Supabase
 */
export async function saveConversation(
  userId: string,
  role: 'user' | 'coach',
  message: string,
  hadAction: boolean = false,
  actionType?: string,
  actionPayload?: any,
  sessionId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('coach_conversations')
      .insert([
        {
          user_id: userId,
          role,
          message,
          timestamp: new Date().toISOString(),
          had_action: hadAction,
          action_type: actionType,
          action_payload: actionPayload,
          session_id: sessionId,
        },
      ])
      .select();

    if (error) {
      console.error('[CoachDB] Error saving conversation:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('[CoachDB] Unexpected error saving conversation:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Get conversation history for a user
 */
export async function getConversationHistory(
  userId: string,
  limit: number = 50,
  sessionId?: string
): Promise<{ success: boolean; conversations: CoachConversation[]; error?: string }> {
  try {
    let query = supabase
      .from('coach_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: true })
      .limit(limit);

    if (sessionId) {
      query = query.eq('session_id', sessionId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[CoachDB] Error fetching conversation history:', error);
      return { success: false, conversations: [], error: error.message };
    }

    return { success: true, conversations: data || [] };
  } catch (err) {
    console.error('[CoachDB] Unexpected error fetching conversation history:', err);
    return { success: false, conversations: [], error: String(err) };
  }
}

/**
 * Save an unlock event
 */
export async function saveUnlock(
  userId: string,
  unlockType: string,
  unlockKey: string,
  unlockedVia: 'conversation' | 'manual' | 'milestone' | 'easter_egg',
  metadata?: any
): Promise<{ success: boolean; error?: string; alreadyUnlocked?: boolean }> {
  try {
    // Check if already unlocked
    const { data: existing, error: checkError } = await supabase
      .from('coach_unlocks')
      .select('id')
      .eq('user_id', userId)
      .eq('unlock_key', unlockKey)
      .single();

    if (existing) {
      return { success: true, alreadyUnlocked: true };
    }

    const { data, error } = await supabase
      .from('coach_unlocks')
      .insert([
        {
          user_id: userId,
          unlock_type: unlockType,
          unlock_key: unlockKey,
          unlocked_at: new Date().toISOString(),
          unlocked_via: unlockedVia,
          metadata,
        },
      ])
      .select();

    if (error) {
      console.error('[CoachDB] Error saving unlock:', error);
      return { success: false, error: error.message };
    }

    return { success: true, alreadyUnlocked: false };
  } catch (err) {
    console.error('[CoachDB] Unexpected error saving unlock:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Check if user has an unlock
 */
export async function hasUnlock(
  userId: string,
  unlockKey: string
): Promise<{ hasUnlock: boolean; unlock?: CoachUnlock }> {
  try {
    const { data, error } = await supabase
      .from('coach_unlocks')
      .select('*')
      .eq('user_id', userId)
      .eq('unlock_key', unlockKey)
      .single();

    if (error || !data) {
      return { hasUnlock: false };
    }

    return { hasUnlock: true, unlock: data };
  } catch (err) {
    console.error('[CoachDB] Error checking unlock:', err);
    return { hasUnlock: false };
  }
}

/**
 * Get all unlocks for a user
 */
export async function getUserUnlocks(
  userId: string
): Promise<{ success: boolean; unlocks: CoachUnlock[]; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('coach_unlocks')
      .select('*')
      .eq('user_id', userId)
      .order('unlocked_at', { ascending: false });

    if (error) {
      console.error('[CoachDB] Error fetching unlocks:', error);
      return { success: false, unlocks: [], error: error.message };
    }

    return { success: true, unlocks: data || [] };
  } catch (err) {
    console.error('[CoachDB] Unexpected error fetching unlocks:', err);
    return { success: false, unlocks: [], error: String(err) };
  }
}

/**
 * Log an analytics event
 */
export async function logAnalyticsEvent(
  userId: string,
  eventType: string,
  eventData?: any
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('coach_analytics')
      .insert([
        {
          user_id: userId,
          event_type: eventType,
          event_data: eventData,
          timestamp: new Date().toISOString(),
        },
      ]);

    if (error) {
      console.error('[CoachDB] Error logging analytics:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('[CoachDB] Unexpected error logging analytics:', err);
    return { success: false, error: String(err) };
  }
}

/**
 * Get analytics summary for a user
 */
export async function getAnalyticsSummary(
  userId: string,
  since?: Date
): Promise<{
  success: boolean;
  summary: {
    totalMessages: number;
    totalActions: number;
    totalUnlocks: number;
    commonEventTypes: Array<{ event_type: string; count: number }>;
  };
  error?: string;
}> {
  try {
    // Total messages
    let messagesQuery = supabase
      .from('coach_conversations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (since) {
      messagesQuery = messagesQuery.gte('timestamp', since.toISOString());
    }

    const { count: totalMessages } = await messagesQuery;

    // Total actions
    const { count: totalActions } = await supabase
      .from('coach_conversations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('had_action', true);

    // Total unlocks
    const { count: totalUnlocks } = await supabase
      .from('coach_unlocks')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    // Common event types
    const { data: events } = await supabase
      .from('coach_analytics')
      .select('event_type')
      .eq('user_id', userId);

    const eventCounts = (events || []).reduce((acc, event) => {
      acc[event.event_type] = (acc[event.event_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const commonEventTypes = Object.entries(eventCounts)
      .map(([event_type, count]) => ({ event_type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      success: true,
      summary: {
        totalMessages: totalMessages || 0,
        totalActions: totalActions || 0,
        totalUnlocks: totalUnlocks || 0,
        commonEventTypes,
      },
    };
  } catch (err) {
    console.error('[CoachDB] Error getting analytics summary:', err);
    return {
      success: false,
      summary: {
        totalMessages: 0,
        totalActions: 0,
        totalUnlocks: 0,
        commonEventTypes: [],
      },
      error: String(err),
    };
  }
}

/**
 * Fallback: Store in localStorage if Supabase unavailable
 */
export function saveConversationLocal(
  userId: string,
  role: 'user' | 'coach',
  message: string
): void {
  try {
    const key = `aura-coach-history-${userId}`;
    const stored = localStorage.getItem(key);
    const history = stored ? JSON.parse(stored) : [];

    history.push({
      role,
      message,
      timestamp: new Date().toISOString(),
    });

    // Keep only last 100 messages
    const trimmed = history.slice(-100);
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch (err) {
    console.error('[CoachDB] Error saving to localStorage:', err);
  }
}

/**
 * Hybrid save: Try Supabase first, fallback to localStorage
 */
export async function saveConversationHybrid(
  userId: string,
  role: 'user' | 'coach',
  message: string,
  hadAction?: boolean,
  actionType?: string,
  actionPayload?: any
): Promise<void> {
  const result = await saveConversation(userId, role, message, hadAction, actionType, actionPayload);

  if (!result.success) {
    // Fallback to localStorage
    console.warn('[CoachDB] Supabase unavailable, using localStorage fallback');
    saveConversationLocal(userId, role, message);
  }
}
