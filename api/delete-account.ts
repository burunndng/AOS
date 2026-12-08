import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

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
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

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

  try {
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Account data cleanup remains dependent on the live database's FK cascades
    // and verified policies. This endpoint never deletes based on a body/userId.
    const { error: deleteAuthError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteAuthError) {
      console.error('[delete-account] account deletion failed');
      return res.status(500).json({
        error: 'Deletion could not be completed. Please try again.',
      });
    }

    return res.status(200).json({ success: true });
  } catch {
    console.error('[delete-account] unexpected account deletion failure');
    return res.status(500).json({
      error: 'Deletion could not be completed. Please try again.',
    });
  }
}
