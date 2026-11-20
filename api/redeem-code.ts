import type { VercelRequest, VercelResponse } from '@vercel/node';

const DISABLED_RESPONSE = {
  code: 'BILLING_DISABLED',
  message: 'Access codes are unavailable while all features are free.',
};

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(410).json(DISABLED_RESPONSE);
}
