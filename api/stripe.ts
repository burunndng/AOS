import { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-02-25.clover' });

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const PRO_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID!;
const APP_URL = process.env.VITE_APP_URL || 'https://auraos.space';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { action, userId, userEmail } = req.body as {
    action?: string;
    userId?: string;
    userEmail?: string;
  };

  if (!userId) {
    return res.status(400).json({ error: 'userId required' });
  }

  try {
    if (action === 'checkout') {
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
    }

    if (action === 'portal') {
      const { data: subscription, error: subError } = await supabaseAdmin
        .from('user_subscriptions')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (subError) {
        console.error('[stripe] portal Supabase error:', subError.message);
        return res.status(500).json({ error: 'Failed to retrieve subscription' });
      }
      if (!subscription?.stripe_customer_id) {
        return res.status(400).json({ error: 'No active subscription found' });
      }

      const portalSession = await stripe.billingPortal.sessions.create({
        customer: subscription.stripe_customer_id,
        return_url: APP_URL,
      });
      return res.status(200).json({ url: portalSession.url });
    }

    if (action === 'cancel') {
      const { data: subscription, error: subError } = await supabaseAdmin
        .from('user_subscriptions')
        .select('stripe_subscription_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (subError) {
        console.error('[stripe] cancel Supabase error:', subError.message);
        return res.status(500).json({ error: 'Failed to retrieve subscription' });
      }
      if (!subscription?.stripe_subscription_id) {
        return res.status(400).json({ error: 'No active subscription found' });
      }

      await stripe.subscriptions.update(subscription.stripe_subscription_id, {
        cancel_at_period_end: true,
      });
      await supabaseAdmin
        .from('user_subscriptions')
        .update({ status: 'canceled' })
        .eq('user_id', userId);

      console.log(`[stripe] cancel subscription for user ${userId}`);
      return res.status(200).json({ success: true });
    }

    return res.status(400).json({ error: 'Invalid action. Use checkout, portal, or cancel.' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[stripe] ${action}:`, message);
    return res.status(500).json({ error: message });
  }
}
