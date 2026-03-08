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

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;
  const botUserId = process.env.VITE_BOT_USER_ID;

  if (!supabaseUrl || !anonKey || !serviceKey || !botUserId) {
    const missing = [
      !supabaseUrl && 'VITE_SUPABASE_URL',
      !anonKey && 'VITE_SUPABASE_ANON_KEY',
      !serviceKey && 'SUPABASE_SERVICE_KEY',
      !botUserId && 'VITE_BOT_USER_ID',
    ].filter(Boolean);
    console.error(`[forum-bot-post] Missing environment variables: ${missing.join(', ')}`);
    return res.status(500).json({ error: 'Server configuration error' });
  }

  // Verify caller is an authenticated Supabase user.
  // auth.getUser() makes a server-side request to Supabase Auth, validating
  // the token's signature, expiration, and revocation status.
  const authHeader = req.headers.authorization;
  const userToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!userToken) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const anonClient = createClient(supabaseUrl, anonKey);
    const { data: { user }, error: authError } = await anonClient.auth.getUser(userToken);
    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  } catch (authErr) {
    console.error('[forum-bot-post] Auth verification error:', authErr);
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { threadId, content, personaName } = req.body;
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
        bot_persona_name: personaName ?? null,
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
