/**
 * Stripe Service — Freemium Billing
 *
 * Client-side service that proxies billing operations through
 * Supabase Edge Functions (Phase 2 implementation).
 *
 * All functions that mutate subscription state go through
 * /functions/v1/stripe-* edge functions to keep API keys server-side.
 */

import { supabase } from './supabaseClient';

// Plan definitions
export interface StripePlan {
  id: string;              // Stripe price ID (set via env var)
  tier: 'free' | 'premium';
  name: string;
  priceMonthlyUsd: number;
  features: string[];      // Human-readable feature list for UI
}

export const STRIPE_PLANS: StripePlan[] = [
  {
    id: 'free',
    tier: 'free',
    name: 'Free',
    priceMonthlyUsd: 0,
    features: [
      '5 guided practice wizards',
      'Last 20 insights stored',
      '3 Intelligence Hub requests/month',
      'JSON data export',
      'Basic AI Coach',
      'Forum read access',
    ],
  },
  {
    id: import.meta.env.VITE_STRIPE_PREMIUM_PRICE_ID || 'price_placeholder',
    tier: 'premium',
    name: 'Premium',
    priceMonthlyUsd: 9.99,
    features: [
      'All 36+ guided practice wizards',
      'Unlimited insights',
      'Unlimited Intelligence Hub guidance',
      'Cross-modal pattern analysis',
      'Predictive alerts',
      'JSON + PDF export',
      'Full AI Coach personality',
      'Forum read + write access',
    ],
  },
];

export interface SubscriptionStatus {
  tier: 'free' | 'premium';
  status: 'active' | 'canceled' | 'past_due' | 'none';
  currentPeriodEnd: string | null;
  stripeCustomerId: string | null;
}

const FREE_DEFAULT: SubscriptionStatus = {
  tier: 'free',
  status: 'none',
  currentPeriodEnd: null,
  stripeCustomerId: null,
};

/**
 * Get current subscription status for a user.
 * Reads from Supabase user_subscriptions table (client-safe read).
 * Defaults to free tier if no row found.
 */
export async function getSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('tier, status, current_period_end, stripe_customer_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('[stripeService] getSubscriptionStatus error:', error.message);
    return FREE_DEFAULT;
  }

  if (!data) {
    return FREE_DEFAULT;
  }

  return {
    tier: (data.tier as 'free' | 'premium') ?? 'free',
    status: (data.status as SubscriptionStatus['status']) ?? 'none',
    currentPeriodEnd: (data.current_period_end as string | null) ?? null,
    stripeCustomerId: (data.stripe_customer_id as string | null) ?? null,
  };
}

/**
 * Create a Stripe checkout session for upgrading to premium.
 * Calls Edge Function: /functions/v1/stripe-create-checkout
 * Returns the checkout URL to redirect to.
 *
 * TODO(Phase 2): invoke supabase.functions.invoke('stripe-create-checkout', { body: { userId, priceId } })
 * and return data.checkoutUrl from the response.
 */
export async function createCheckoutSession(
  _userId: string,
  _priceId: string,
): Promise<string> {
  throw new Error('Edge Function not yet deployed. Complete Phase 2 first.');
}

/**
 * Open Stripe customer portal for managing subscription.
 * Calls Edge Function: /functions/v1/stripe-customer-portal
 * Returns the portal URL to redirect to.
 *
 * TODO(Phase 2): invoke supabase.functions.invoke('stripe-customer-portal', { body: { userId } })
 * and return data.portalUrl from the response.
 */
export async function createPortalSession(_userId: string): Promise<string> {
  throw new Error('Edge Function not yet deployed. Complete Phase 2 first.');
}

/**
 * Cancel subscription at period end.
 * Calls Edge Function: /functions/v1/stripe-cancel-subscription
 *
 * TODO(Phase 2): invoke supabase.functions.invoke('stripe-cancel-subscription', { body: { userId } })
 * and confirm data.success === true before returning.
 */
export async function cancelSubscription(_userId: string): Promise<void> {
  throw new Error('Edge Function not yet deployed. Complete Phase 2 first.');
}
