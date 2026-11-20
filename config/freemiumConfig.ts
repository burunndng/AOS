export const TIER_LIMITS = {
  free: {
    wizardSessionsPerMonth: 10,
    hubAnalysesPerMonth: 3,
    coachMessagesPerDay: 10,
  },
  premium: {
    wizardSessionsPerMonth: Infinity,
    hubAnalysesPerMonth: Infinity,
    coachMessagesPerDay: Infinity,
  },
  anonymous: {
    aiCallsPerDay: 3,
  },
} as const;

export type Tier = 'anonymous' | 'free' | 'premium' | 'trialing';

/**
 * Billing is disabled: every product feature is free. This is the single switch
 * all client gates consult. When false, no paywall, plan-tier quota, or
 * upgrade prompt may block access; the displayed account tier stays 'free'.
 * Do NOT flip to true without provider checkout + server-side entitlements.
 */
export const BILLING_ENABLED = false;
