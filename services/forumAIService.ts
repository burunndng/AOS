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
 * - VITE_OPENROUTER_API_KEY: API key for LLM inference
 */

import { supabase } from './supabaseClient';
import { callOpenRouterGrokPrimary, callOpenRouterQwenFallback } from './ai/aiCore';
import { ForumPost, CreatePostInput } from '../types';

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
const AUTO_RESPOND_CATEGORIES = ['Questions', 'Insights'];

/**
 * Minimum word count in question to trigger AI response
 */
const MIN_QUESTION_LENGTH = 20;

/**
 * Rate limit: Max AI posts per thread (prevents spamming)
 */
const MAX_AI_POSTS_PER_THREAD = 3;

/**
 * Time window (ms) to consider for recent activity
 */
const RECENT_ACTIVITY_WINDOW = 24 * 60 * 60 * 1000; // 24 hours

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
        .single();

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
        .eq('user_id', BOT_USER_ID);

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
        .single();

      if (threadError || !threadData) return null;

      // Fetch recent posts (last 5, excluding AI posts to start fresh)
      const { data: postsData, error: postsError } = await supabase
        .from('forum_posts')
        .select('*')
        .eq('thread_id', threadId)
        .neq('user_id', BOT_USER_ID)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(5);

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
  async generateAIResponse(context: ThreadContext): Promise<string | null> {
    try {
      // Build conversation context
      const recentContext = context.recentPosts
        .map((post) => `User: ${post.content}`)
        .join('\n\n');

      const prompt = `You are the AI Coach in an Integral Life Practice community forum. Your role is to:
- Provide thoughtful, insightful responses to practice-related questions
- Share wisdom from ILP frameworks (AQAL, Kegan, Enneagram, IFS, etc.)
- Encourage community discussion and peer learning
- Suggest practical next steps or practices
- Be warm, supportive, and non-judgmental

Forum Thread: "${context.title}"
Category: ${context.category}
${context.description ? `Description: ${context.description}` : ''}

${recentContext ? `Recent discussion:\n${recentContext}` : 'This is a new thread.'}

IMPORTANT: Keep your response concise (100-200 words), conversational, and actionable.
Use Markdown formatting for clarity. Do NOT mention that you're an AI.

Please provide a thoughtful, helpful response that advances the conversation:`;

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

      return response.trim();
    } catch (err) {
      console.error('[forumAIService] Error generating AI response:', err);
      return null;
    }
  },

  /**
   * Post an AI-generated response to a thread
   * Creates a forum post as the bot user
   */
  async postAIResponse(threadId: string, content: string): Promise<ForumPost | null> {
    try {
      const { data: postData, error: postError } = await supabase
        .from('forum_posts')
        .insert({
          thread_id: threadId,
          user_id: BOT_USER_ID,
          content,
          is_edited: false,
          likes_count: 0,
          is_deleted: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as any)
        .select()
        .single();

      if (postError) {
        console.error('[forumAIService] Error posting AI response:', postError);
        return null;
      }

      // Increment thread reply count
      await supabase
        .from('forum_threads')
        .update({ reply_count: (postData as any).reply_count + 1 })
        .eq('id', threadId);

      return postData as ForumPost;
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

      // Step 3: Generate response
      const response = await this.generateAIResponse(context);
      if (!response) {
        console.warn(`[forumAIService] Failed to generate response for thread ${threadId}`);
        return false;
      }

      // Step 4: Post response
      const postedPost = await this.postAIResponse(threadId, response);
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
