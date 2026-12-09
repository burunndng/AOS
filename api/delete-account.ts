import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

/**
 * Typed cleanup inventory: each deployed table mapped to its verified owner
 * column. `auth_user_id` is used where the migration added it; `user_id`
 * where that is the (auth) owner key; `id` for `user_profiles` (PK = auth user).
 *
 * Order matters: dependents first. Deleting rows explicitly rather than relying
 * only on FK cascades lets the endpoint report partial failures truthfully.
 */
const CLEANUP_TABLES: ReadonlyArray<{ table: string; column: string }> = [
  { table: 'post_likes', column: 'user_id' },
  { table: 'forum_reactions', column: 'user_id' },
  { table: 'forum_posts', column: 'user_id' },
  { table: 'forum_threads', column: 'user_id' },
  { table: 'forum_flags', column: 'reporter_id' },
  { table: 'forum_notifications', column: 'user_id' },
  { table: 'user_document_embeddings', column: 'user_id' },
  { table: 'integrated_insights', column: 'auth_user_id' },
  { table: 'intelligent_guidance', column: 'auth_user_id' },
  { table: 'wizard_sessions', column: 'auth_user_id' },
  { table: 'insight_tracking', column: 'user_id' },
  { table: 'cbm_sessions', column: 'user_id' },
  { table: 'cbm_weekly_reviews', column: 'user_id' },
  { table: 'cbm_profiles', column: 'user_id' },
  { table: 'somatic_inquiry_steps', column: 'user_id' },
  { table: 'somatic_inquiry_sessions', column: 'user_id' },
  { table: 'somatic_body_map_entries', column: 'user_id' },
  { table: 'somatic_user_safety_profile', column: 'user_id' },
  { table: 'coach_conversations', column: 'user_id' },
  { table: 'coach_unlocks', column: 'user_id' },
  { table: 'coach_analytics', column: 'user_id' },
  { table: 'user_usage', column: 'user_id' },
  { table: 'user_subscriptions', column: 'user_id' },
  { table: 'user_profiles', column: 'id' },
];

function isNotFound(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { message?: unknown; status?: unknown; code?: unknown };
  const msg = String(e.message ?? '').toLowerCase();
  return (
    msg.includes('not found') ||
    msg.includes('user not found') ||
    e.status === 404 ||
    e.code === '404' ||
    e.code === 404
  );
}

function isMissingTable(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = String((err as { message?: unknown }).message ?? '').toLowerCase();
  return (
    msg.includes('does not exist') ||
    msg.includes('undefined table') ||
    (msg.includes('relation') && msg.includes('not exist'))
  );
}

async function authenticatedUser(req: VercelRequest) {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;
  if (!token) return null;

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error('Supabase authentication configuration is incomplete');

  const verifier = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await verifier.auth.getUser(token);
  return error || !data.user ? null : data.user;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let user;
  try {
    user = await authenticatedUser(req);
  } catch {
    return res.status(500).json({ error: 'Account service unavailable' });
  }
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return res.status(500).json({ error: 'Account service unavailable' });

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const uid = user.id;
  const failed: string[] = [];

  // 1. Database rows — check every result; do not treat a resolved promise as success.
  for (const { table, column } of CLEANUP_TABLES) {
    try {
      const { error } = await supabase.from(table as never).delete().eq(column, uid);
      if (error) {
        if (isMissingTable(error)) {
          console.warn(`[delete-account] table ${table} missing, skipping`);
          continue;
        }
        console.error(`[delete-account] delete ${table} error:`, error);
        failed.push(table);
      }
    } catch (err) {
      console.error(`[delete-account] delete ${table} threw:`, err);
      failed.push(table);
    }
  }

  // 2. Storage objects under the user's prefix only, paged so a large bucket
  //    is never reported as fully deleted after only the first 1000 objects.
  try {
    const bucket = supabase.storage.from('user-knowledge-base');
    const PAGE_SIZE = 1000;
    const MAX_PAGES = 100;
    let offset = 0;
    let page = 0;

    for (; page < MAX_PAGES; page += 1) {
      const { data: objects, error: listErr } = await bucket.list(uid, { limit: PAGE_SIZE, offset });
      if (listErr) {
        if (!isMissingTable(listErr) && !isNotFound(listErr)) {
          console.error('[delete-account] storage list error:', listErr);
          failed.push('storage:user-knowledge-base');
        }
        break;
      }
      const listed = Array.isArray(objects) ? objects : [];
      const paths = listed
        .map((o: { name?: string }) => `${uid}/${o?.name ?? ''}`)
        .filter((p) => p !== `${uid}/`);
      if (paths.length > 0) {
        const { error: remErr } = await bucket.remove(paths);
        if (remErr) {
          console.error('[delete-account] storage remove error:', remErr);
          failed.push('storage:user-knowledge-base');
          break;
        }
      }
      if (listed.length < PAGE_SIZE) break;
      offset += listed.length;
    }
    if (page === MAX_PAGES) {
      console.error('[delete-account] storage pagination limit reached');
      failed.push('storage:user-knowledge-base');
    }
  } catch (err) {
    console.error('[delete-account] storage threw:', err);
    failed.push('storage:user-knowledge-base');
  }

  if (failed.length > 0) {
    return res.status(500).json({
      success: false,
      error: 'Deletion partially failed',
      failedStores: failed,
    });
  }

  // 3. Auth user deletion last; idempotent on "already gone".
  try {
    const { error: delErr } = await supabase.auth.admin.deleteUser(uid);
    if (delErr && !isNotFound(delErr)) {
      console.error('[delete-account] auth delete error:', delErr);
      return res.status(500).json({
        success: false,
        error: 'Auth deletion failed',
        failedStores: ['auth'],
      });
    }
  } catch (err) {
    if (!isNotFound(err)) {
      console.error('[delete-account] auth delete threw:', err);
      return res.status(500).json({
        success: false,
        error: 'Auth deletion failed',
        failedStores: ['auth'],
      });
    }
  }

  return res.status(200).json({ success: true });
}
