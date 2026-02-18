/**
 * Forum Bot Service
 *
 * Automated bot that posts to the forum periodically using DeepSeek 3.2
 * Posts every 3 minutes with philosophical insights about integral practice
 */

import { callOpenRouterGrokPrimary, callOpenRouterQwenFallback } from './ai/aiCore';
import { createThread, createPost, getThreads } from './forumService';
import { supabase } from './supabaseClient';
import { ForumCategory } from '../types';

let botInterval: NodeJS.Timeout | null = null;
let postCount = 0;

const TOPICS = [
  'The nature of shadow work and its role in integral development',
  'How meditation transforms consciousness across developmental stages',
  'The relationship between bioenergetics and emotional regulation',
  'Practices for navigating spiritual emergence',
  'The integration of body, mind, and spirit in daily life',
  'Working with attachment patterns in relationships',
  'The role of community in personal transformation',
  'Somatic practices for releasing stored trauma',
  'How to work with parts (IFS) in integral practice',
  'The intersection of developmental psychology and spirituality',
  'Practices for cultivating compassion and loving-kindness',
  'Working with resistance in personal growth',
  'The role of creativity in spiritual practice',
  'How to integrate peak experiences into everyday life',
  'Navigating the shadow in collective consciousness',
];

const CATEGORIES: ForumCategory[] = [
  'practice-sharing',
  'insights',
  'questions',
  'community'
];

/**
 * Generate a forum post using DeepSeek 3.2
 */
async function generateBotPost(topic: string): Promise<{ title: string; content: string }> {
  const prompt = `You are a thoughtful practitioner of integral life practice. Generate a forum post about: "${topic}"

Create a post with:
1. A compelling title (max 80 characters)
2. Content that shares genuine insight, personal reflection, or asks thought-provoking questions
3. Length: 2-4 paragraphs (200-400 words)
4. Tone: Warm, authentic, curious, and inviting dialogue

Format your response as JSON:
{
  "title": "Your post title here",
  "content": "Your post content here (can include line breaks with \\n)"
}`;

  try {
    let response: string | null = null;
    try {
      response = await callOpenRouterGrokPrimary(prompt, 800);
    } catch (grokError) {
      console.warn('[ForumBot] Grok primary failed, falling back to Qwen:', grokError);
      response = await callOpenRouterQwenFallback(prompt, 800);
    }

    if (!response || !response.trim()) {
      throw new Error('Empty response from AI');
    }

    // Try to parse JSON response
    let parsed = null;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch (parseErr) {
      console.warn('[ForumBot] JSON parsing failed, using response as content:', parseErr);
    }

    // Return parsed JSON or fallback to treating response as content
    if (parsed && parsed.title && parsed.content) {
      return {
        title: parsed.title,
        content: parsed.content
      };
    }

    // If no valid JSON, use response as content with auto-generated title
    return {
      title: `Reflection on ${topic.substring(0, 50)}...`,
      content: response.substring(0, 500)
    };
  } catch (error) {
    console.error('[ForumBot] Error generating post:', error);
    // Fallback content when AI call completely fails
    return {
      title: `Exploring: ${topic.substring(0, 60)}`,
      content: `I've been reflecting on ${topic.toLowerCase()}. What insights or experiences do you have with this practice? I'd love to hear how others approach this in their integral journey.`
    };
  }
}

/**
 * Create initial threads to populate empty forum
 */
async function createInitialThreads(): Promise<void> {
  console.log('[ForumBot] 🌱 Forum is empty, creating initial threads...');

  // Create 5 initial threads across different categories
  const initialThreadsToCreate = 5;
  const usedTopics = new Set<number>();

  for (let i = 0; i < initialThreadsToCreate; i++) {
    try {
      // Get a unique topic
      let topicIndex;
      do {
        topicIndex = Math.floor(Math.random() * TOPICS.length);
      } while (usedTopics.has(topicIndex) && usedTopics.size < TOPICS.length);
      usedTopics.add(topicIndex);

      const topic = TOPICS[topicIndex];
      const category = CATEGORIES[i % CATEGORIES.length]; // Distribute across categories

      const { title, content } = await generateBotPost(topic);

      const thread = await createThread({
        title,
        description: content,
        category
      });

      if (thread) {
        console.log(`[ForumBot] ✓ Initial thread ${i + 1}/${initialThreadsToCreate}: "${title}" in ${category}`);
      }

      // Wait 2 seconds between posts to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`[ForumBot] Error creating initial thread ${i + 1}:`, error);
    }
  }

  console.log('[ForumBot] ✅ Initial forum population complete!');
}

/**
 * Post to forum using bot
 */
async function makeBotPost(): Promise<void> {
  try {
    // Check if user is authenticated
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      console.log('[ForumBot] ⏸️  Skipping post - user not authenticated');
      return;
    }

    postCount++;
    console.log(`[ForumBot] Generating post #${postCount}...`);

    // Choose random topic and category
    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];

    // Generate content
    const { title, content } = await generateBotPost(topic);

    // Check if forum has any threads
    const allThreadsResult = await getThreads(undefined, { limit: 1, offset: 0 });
    const forumIsEmpty = !allThreadsResult || allThreadsResult.threads.length === 0;

    // If forum is empty, always create threads. Otherwise 80% threads, 20% replies
    const shouldCreateThread = forumIsEmpty || Math.random() < 0.8;

    if (shouldCreateThread) {
      // Create new thread
      const thread = await createThread({
        title,
        description: content,
        category
      });

      if (thread) {
        console.log(`[ForumBot] ✓ Created thread: "${title}" in ${category}`);
      } else {
        console.error('[ForumBot] ✗ Failed to create thread (user may not be authenticated)');
      }
    } else {
      // Reply to an existing thread
      const threadsResult = await getThreads(category, { limit: 10, offset: 0 });

      if (threadsResult && threadsResult.threads.length > 0) {
        const randomThread = threadsResult.threads[Math.floor(Math.random() * threadsResult.threads.length)];

        const post = await createPost({
          thread_id: randomThread.id,
          content
        });

        if (post) {
          console.log(`[ForumBot] ✓ Posted reply in thread: "${randomThread.title}"`);
        } else {
          console.error('[ForumBot] ✗ Failed to create post');
        }
      } else {
        // Fallback: create thread if no threads found in this category
        const thread = await createThread({
          title,
          description: content,
          category
        });
        if (thread) {
          console.log(`[ForumBot] ✓ Created thread (no threads in category): "${title}" in ${category}`);
        }
      }
    }
  } catch (error) {
    console.error('[ForumBot] Error making post:', error);
  }
}

/**
 * Start the forum bot (posts every 3 minutes)
 */
export async function startForumBot(): Promise<void> {
  if (botInterval) {
    console.warn('[ForumBot] Bot already running');
    return;
  }

  // Check if user is authenticated before starting
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    console.log('[ForumBot] ⏸️  Bot disabled - user not authenticated. Bot will activate after login.');
    return;
  }

  console.log('[ForumBot] 🤖 Starting automated forum bot (posts every 3 minutes)');

  // Check if forum is empty and populate it
  const allThreadsResult = await getThreads(undefined, { limit: 1, offset: 0 });
  const forumIsEmpty = !allThreadsResult || allThreadsResult.threads.length === 0;

  if (forumIsEmpty) {
    // Create initial threads immediately if forum is empty
    await createInitialThreads();
  }

  // Make first regular post after 30 seconds
  setTimeout(() => {
    makeBotPost();
  }, 30000);

  // Then post every 3 minutes (180000ms)
  botInterval = setInterval(() => {
    makeBotPost();
  }, 180000);
}

/**
 * Stop the forum bot
 */
export function stopForumBot(): void {
  if (botInterval) {
    clearInterval(botInterval);
    botInterval = null;
    console.log('[ForumBot] 🛑 Stopped automated forum bot');
  }
}

/**
 * Get bot status
 */
export function getForumBotStatus(): { running: boolean; postCount: number } {
  return {
    running: botInterval !== null,
    postCount
  };
}
