import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

const createSupabaseVerifier = () => {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error('Supabase authentication configuration is incomplete');
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
};

async function getAuthenticatedUser(req: VercelRequest) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return null;

  const verifier = createSupabaseVerifier();
  const { data, error } = await verifier.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  let user;
  try {
    user = await getAuthenticatedUser(req);
  } catch {
    return res.status(500).json({ error: 'Account service unavailable' });
  }
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const bodyCode = typeof req.body?.code === 'string' ? req.body.code : '';
  const code = bodyCode.trim().toUpperCase();
  if (!code || code.length > 64) return res.status(400).json({ error: 'Invalid access code' });

  // Target user is always the verified bearer-token user. This endpoint
  // intentionally rejects any caller-supplied userId field.
  if (Object.prototype.hasOwnProperty.call(req.body || {}, 'userId')) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return res.status(500).json({ error: 'Access-code service unavailable' });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    // Prefer an atomic RPC if it exists. Its implementation must derive/validate
    // the target from server auth and enforce expiry, one-time status, and rollback.
    const { data: rpcData, error: rpcError } = await (admin as any).rpc('redeem_promo_code', {
      p_code: code,
      p_user_id: user.id,
    });

    if (!rpcError && rpcData) {
      if (rpcData.success === false) {
        return res.status(400).json({ error: rpcData.error || 'Invalid or unavailable access code' });
      }
      return res.status(200).json({ success: true, expiresAt: rpcData.expires_at });
    }

    // Fail closed until an atomic RPC has been deployed. Do not retain the
    // previous read/mark/profile-update sequence, which is client-targetable.
    return res.status(503).json({ error: 'Secure code redemption is not available yet' });
  } catch {
    console.error('[redeem-code] redemption failed');
    return res.status(500).json({ error: 'Unable to redeem access code' });
  }
}
