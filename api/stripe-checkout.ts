import { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-02-25.clover' });

const PRO_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID!;
const APP_URL = process.env.VITE_APP_URL || 'https://auraos.space';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { userId, userEmail } = req.body as { userId?: string; userEmail?: string };

    if (!userId) {
      return res.status(400).json({ error: 'userId required' });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: PRO_PRICE_ID, quantity: 1 }],
      success_url: `${APP_URL}?upgrade=success`,
      cancel_url: `${APP_URL}?upgrade=cancelled`,
      customer_email: userEmail,
      metadata: { userId },
    });

    return res.status(200).json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[stripe-checkout]', message);
    return res.status(500).json({ error: message });
  }
}
