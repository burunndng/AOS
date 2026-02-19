/**
 * Vercel Serverless Function: Forum Bot Post
 *
 * Posts a message as the AI bot user, bypassing RLS using the service role key.
 * The bot user's UUID is not the same as the authenticated user's UUID, so
 * client-side inserts would fail RLS (auth.uid() = user_id check).
 *
 * Endpoint: POST /api/forum-bot-post
 * Request body: { threadId: string, content: string }
 * Response: { success: boolean, post?: object, error?: string }
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Basic auth: require shared secret so arbitrary callers can't post as the bot
  const internalApiKey = process.env.INTERNAL_API_KEY;
  if (internalApiKey && req.headers.authorization !== `Bearer ${internalApiKey}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;
  const botUserId = process.env.VITE_BOT_USER_ID;

  if (!supabaseUrl || !serviceKey || !botUserId) {
    console.error('[forum-bot-post] Missing environment variables');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const { threadId, content } = req.body;
  if (!threadId || typeof threadId !== 'string') {
    return res.status(400).json({ error: 'Missing threadId' });
  }
  if (!content || typeof content !== 'string') {
    return res.status(400).json({ error: 'Missing content' });
  }

  try {
    // Service role client bypasses RLS
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data, error } = await supabase
      .from('forum_posts')
      .insert({
        thread_id: threadId,
        user_id: botUserId,
        content,
        is_edited: false,
        likes_count: 0,
        is_deleted: false,
      })
      .select()
      .single();

    if (error) {
      console.error('[forum-bot-post] Insert error:', error);
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({ success: true, post: data });
  } catch (err) {
    console.error('[forum-bot-post] Unexpected error:', err);
    return res.status(500).json({ error: 'An unexpected server error occurred' });
  }
}
