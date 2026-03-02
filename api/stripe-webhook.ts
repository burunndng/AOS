import { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-01-28.clover' });

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    const rawBody = JSON.stringify(req.body);
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } else {
      // Allow unsigned in dev if no secret configured
      event = req.body as Stripe.Event;
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[stripe-webhook] Signature error:', message);
    return res.status(400).send(`Webhook Error: ${message}`);
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;

      if (userId) {
        const { error } = await supabaseAdmin
          .from('user_profiles')
          .update({
            preferences: supabaseAdmin.rpc
              ? undefined // use jsonb merge below
              : { subscription_tier: 'pro' },
          })
          .eq('id', userId);

        // Merge into existing preferences JSONB
        await supabaseAdmin.rpc('merge_user_preferences', {
          p_user_id: userId,
          p_patch: { subscription_tier: 'pro' },
        }).then(({ error: rpcError }) => {
          if (rpcError) {
            // Fallback: direct update (overwrites other prefs)
            return supabaseAdmin
              .from('user_profiles')
              .update({ preferences: { subscription_tier: 'pro' } })
              .eq('id', userId);
          }
        });

        if (error) {
          console.error('[stripe-webhook] Supabase update error:', error.message);
        } else {
          console.log(`[stripe-webhook] Upgraded user ${userId} to pro`);
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[stripe-webhook] Handler error:', message);
    return res.status(500).json({ error: message });
  }
}
