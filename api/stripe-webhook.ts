import { VercelRequest, VercelResponse } from '@vercel/node';

// Stripe Webhook Endpoint (Phase 4 - Dormant)
// When activated, this will receive events from Stripe (e.g., checkout.session.completed)
// and update the user_subscriptions table in Supabase securely.

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        // 1. Verify Stripe signature (requires STRIPE_WEBHOOK_SECRET)
        // const sig = req.headers['stripe-signature'];
        // const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);

        // 2. Handle the event
        // switch (event.type) {
        //   case 'checkout.session.completed':
        //     ...
        //     break;
        // }

        // Dormant implementation: just log and return 200
        console.log('[Stripe Webhook] Received payload in dormant mode');
        return res.status(200).json({ received: true, status: 'dormant' });
    } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        console.error('[Stripe Webhook] Error:', errorMessage);
        return res.status(400).send(`Webhook Error: ${errorMessage}`);
    }
}
