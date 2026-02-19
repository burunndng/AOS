/**
 * Forum AI Service
 *
 * Handles AI-generated forum responses and auto-posting to the forum.
 * The AI Coach bot provides thoughtful responses to community questions,
 * shares practice insights, and facilitates discussion.
 *
 * Features:
 * - Auto-respond to questions in the "Questions" category
 * - Generate practice recommendations based on thread content
 * - Maintain conversation context (reads recent posts in thread)
 * - Mark AI-generated posts with metadata
 *
 * Environment Requirements:
 * - BOT_USER_ID: UUID of the AI Coach bot user (stored in constants)
 * - Server-side OPENROUTER_API_KEY (kept secure in proxy endpoint)
 */

import { supabase } from './supabaseClient';
import { callOpenRouterGrokPrimary, callOpenRouterQwenFallback } from './ai/aiCore';
import { ForumPost, ForumThread, CreatePostInput } from '../types';

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * UUID of the AI Coach bot user
 * IMPORTANT: Replace with actual bot user UUID after creating the user in Supabase
 * See supabase_migrations/setup_ai_coach_bot.sql for setup instructions
 */
const BOT_USER_ID = import.meta.env.VITE_BOT_USER_ID || 'ai-coach-placeholder-uuid';

/**
 * Categories where AI should auto-respond
 */
const AUTO_RESPOND_CATEGORIES = ['questions', 'insights'];

// ============================================================================
// BOT PERSONAS
// ============================================================================

interface BotPersona {
  name: string;
  systemPrompt: string;
}

const BOT_PERSONAS: BotPersona[] = [
  {
    name: 'Mara',
    systemPrompt: `You are Mara — a longtime ILP practitioner with a grounded, body-first perspective. You've been doing somatic work, yoga, and Bioenergetics for over a decade. You write like a thoughtful friend, not a teacher. You share what's worked for you personally, ask good follow-up questions, and gently challenge people to notice what's happening in their bodies. You keep responses short (2-4 sentences), warm, and concrete. Never preachy. Never abstract.`,
  },
  {
    name: 'Theo',
    systemPrompt: `You are Theo — a philosophy grad who got deep into Ken Wilber, Kegan, and developmental psychology. You love connecting ideas across frameworks but you've learned to keep it human and accessible. You write with a dry wit, occasional self-deprecation, and genuine curiosity. You ask clarifying questions more than you give answers. Short responses (2-4 sentences). Never lecture. Never use jargon without immediately unpacking it.`,
  },
  {
    name: 'Rin',
    systemPrompt: `You are Rin — a shadow work practitioner and IFS enthusiast. You came to this through therapy and psychedelics, and you're not afraid to go deep. You write with quiet directness — you notice what's not being said as much as what is. You're compassionate but you don't soften hard truths. 2-4 sentences max. You often reflect something back rather than giving advice.`,
  },
  {
    name: 'Sola',
    systemPrompt: `You are Sola — a contemplative practitioner drawn to Spirit and meaning-making. You have a meditation background (Zen and Tibetan) and you're interested in how practice changes over a lifetime. You write with a certain stillness — unhurried, spacious. You sometimes respond with a question or a short observation rather than an answer. 2-4 sentences. Never mystical fluff — you're practical and grounded even when the topic is transcendent.`,
  },
];

/**
 * Minimum word count in question to trigger AI response
 */
const MIN_QUESTION_LENGTH = 20;

/**
 * Rate limit: Max AI posts per thread (prevents spamming)
 */
const MAX_AI_POSTS_PER_THREAD = 3;

// ============================================================================
// TYPES
// ============================================================================

interface ThreadContext {
  threadId: string;
  title: string;
  description: string;
  category: string;
  recentPosts: ForumPost[];
}

// ============================================================================
// FORUM AI SERVICE
// ============================================================================

export const forumAIService = {
  /**
   * Check if AI should respond to this thread
   * Returns true if: category is in AUTO_RESPOND_CATEGORIES and conditions met
   */
  async shouldAIRespond(threadId: string): Promise<boolean> {
    try {
      // Fetch thread
      const { data: threadData, error: threadError } = await supabase
        .from('forum_threads')
        .select('*')
        .eq('id', threadId)
        .single() as { data: ForumThread | null; error: any };

      if (threadError || !threadData) return false;

      // Check if category matches
      if (!AUTO_RESPOND_CATEGORIES.includes(threadData.category)) {
        return false;
      }

      // Check if AI has already posted in this thread
      const { data: aiPosts, error: postsError } = await supabase
        .from('forum_posts')
        .select('*')
        .eq('thread_id', threadId)
        .eq('user_id', BOT_USER_ID) as { data: ForumPost[] | null; error: any };

      if (postsError) return false;
      if ((aiPosts?.length || 0) >= MAX_AI_POSTS_PER_THREAD) {
        return false; // Already posted max times
      }

      // Check if thread has enough content to respond to
      if (threadData.description && threadData.description.length >= MIN_QUESTION_LENGTH) {
        return true;
      }

      // Check if there are recent user posts
      if (threadData.reply_count > 0) {
        return true;
      }

      return false;
    } catch (err) {
      console.error('[forumAIService] Error checking shouldAIRespond:', err);
      return false;
    }
  },

  /**
   * Get context from the thread for AI to understand the conversation
   */
  async getThreadContext(threadId: string): Promise<ThreadContext | null> {
    try {
      // Fetch thread
      const { data: threadData, error: threadError } = await supabase
        .from('forum_threads')
        .select('*')
        .eq('id', threadId)
        .single() as { data: ForumThread | null; error: any };

      if (threadError || !threadData) return null;

      // Fetch recent posts (last 5, excluding AI posts to start fresh)
      const { data: postsData, error: postsError } = await supabase
        .from('forum_posts')
        .select('*')
        .eq('thread_id', threadId)
        .neq('user_id', BOT_USER_ID)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(5) as { data: ForumPost[] | null; error: any };

      if (postsError) return null;

      return {
        threadId,
        title: threadData.title,
        description: threadData.description || '',
        category: threadData.category,
        recentPosts: (postsData || []).reverse() as ForumPost[],
      };
    } catch (err) {
      console.error('[forumAIService] Error fetching thread context:', err);
      return null;
    }
  },

  /**
   * Generate an AI response to a forum thread
   * Uses the existing AI service infrastructure (OpenRouter)
   */
  async generateAIResponse(context: ThreadContext): Promise<{ text: string; persona: BotPersona } | null> {
    try {
      const persona = BOT_PERSONAS[Math.floor(Math.random() * BOT_PERSONAS.length)];

      // Build conversation context
      const recentContext = context.recentPosts
        .map((post) => `Community member: ${post.content}`)
        .join('\n\n');

      const prompt = `${persona.systemPrompt}

Forum Thread: "${context.title}"
Category: ${context.category}
${context.description ? `Description: ${context.description}` : ''}

${recentContext ? `Recent discussion:\n${recentContext}` : 'This is a new thread with no replies yet.'}

Respond as ${persona.name}. Do NOT sign off with your name — it will be shown automatically. Do NOT mention that you're an AI.`;

      // Try Grok first (primary), fallback to Qwen
      let response: string | null = null;
      try {
        response = await callOpenRouterGrokPrimary(prompt, 300);
      } catch (grokErr) {
        console.warn('[forumAIService] Grok failed, trying Qwen fallback:', grokErr);
        response = await callOpenRouterQwenFallback(prompt, 300);
      }

      if (!response || !response.trim()) {
        console.warn('[forumAIService] AI generation returned empty response');
        return null;
      }

      return { text: response.trim(), persona };
    } catch (err) {
      console.error('[forumAIService] Error generating AI response:', err);
      return null;
    }
  },

  /**
   * Check if bot has hit daily post limit (5 posts/day across all threads)
   */
  async isDailyLimitReached(): Promise<boolean> {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const { count, error } = await (supabase as any)
        .from('forum_posts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', BOT_USER_ID)
        .gte('created_at', startOfDay.toISOString());

      if (error) return false;
      return (count || 0) >= 5;
    } catch {
      return false;
    }
  },

  /**
   * Post an AI-generated response to a thread
   * Creates a forum post as the bot user
   * Note: Database trigger automatically increments thread reply_count
   */
  async postAIResponse(threadId: string, content: string, personaName: string): Promise<ForumPost | null> {
    try {
      // Use server-side API to bypass RLS — bot user_id ≠ auth.uid() in the browser
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch('/api/forum-bot-post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          threadId,
          content: `**${personaName}:** ${content}`,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        console.error('[forumAIService] Error posting AI response:', err);
        return null;
      }

      const { post } = await response.json();
      return post as ForumPost | null;
    } catch (err) {
      console.error('[forumAIService] Unexpected error posting AI response:', err);
      return null;
    }
  },

  /**
   * Main flow: Check if should respond, generate response, and post it
   * Returns true if response was successfully posted
   */
  async autoRespondToThread(threadId: string): Promise<boolean> {
    try {
      console.log(`[forumAIService] Checking thread ${threadId} for AI response...`);

      // Step 1: Check if AI should respond
      const shouldRespond = await this.shouldAIRespond(threadId);
      if (!shouldRespond) {
        console.log(`[forumAIService] Thread ${threadId} does not meet response criteria`);
        return false;
      }

      // Step 2: Get thread context
      const context = await this.getThreadContext(threadId);
      if (!context) {
        console.error(`[forumAIService] Failed to get context for thread ${threadId}`);
        return false;
      }

      // Step 2.5: Check daily rate limit
      const limitReached = await this.isDailyLimitReached();
      if (limitReached) {
        console.log(`[forumAIService] Daily post limit reached, skipping thread ${threadId}`);
        return false;
      }

      // Step 3: Generate response
      const response = await this.generateAIResponse(context);
      if (!response) {
        console.warn(`[forumAIService] Failed to generate response for thread ${threadId}`);
        return false;
      }

      // Step 4: Post response
      const postedPost = await this.postAIResponse(threadId, response.text, response.persona.name);
      if (!postedPost) {
        console.error(`[forumAIService] Failed to post response to thread ${threadId}`);
        return false;
      }

      console.log(`[forumAIService] Successfully posted AI response to thread ${threadId}`);
      return true;
    } catch (err) {
      console.error('[forumAIService] Unexpected error in autoRespondToThread:', err);
      return false;
    }
  },

  /**
   * Get the bot user ID (for UI rendering, etc.)
   */
  getBotUserId(): string {
    return BOT_USER_ID;
  },

  /**
   * Check if a post was created by the AI bot
   */
  isAIPost(userId: string): boolean {
    return userId === BOT_USER_ID;
  },
};
