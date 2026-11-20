import React, { createContext, useContext, useCallback } from 'react';
import { BILLING_ENABLED, type Tier } from '../config/freemiumConfig';

interface SubscriptionContextValue {
  showUpgradeModal: () => void;
  hideUpgradeModal: () => void;
  isUpgradeModalOpen: boolean;
  isPremium: boolean;
  isTrialing: boolean;
  tier: Tier;
  remainingWizardSessions: number;
  remainingCoachMessages: number;
  isLoading: boolean;
  currentPeriodEnd: string | null;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

// Default values - always free until user authenticates
const DEFAULT_VALUE: SubscriptionContextValue = {
  showUpgradeModal: () => {},
  hideUpgradeModal: () => {},
  isUpgradeModalOpen: false,
  isPremium: false,
  isTrialing: false,
  tier: 'free',
  remainingWizardSessions: 10,
  remainingCoachMessages: 10,
  isLoading: false,
  currentPeriodEnd: null,
};

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  // FREE LAUNCH: billing is intentionally dormant for v1. All features are
  // free for every user; no Stripe/session polling required. The webhook,
  // stripeService, and redeem-code endpoints remain in place but unused —
  // flip this provider back to the metered version when billing re-launches.
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = React.useState(false);
  const tier: Tier = 'free';
  const isPremium = false;
  const isLoading = false;
  const currentPeriodEnd: string | null = null;

  const showUpgradeModal = useCallback(() => {
    if (!BILLING_ENABLED) return;
    setIsUpgradeModalOpen(true);
  }, []);
  const hideUpgradeModal = useCallback(() => setIsUpgradeModalOpen(false), []);

  const remainingWizardSessions = Infinity;
  const remainingCoachMessages = Infinity;
  const isTrialing = false;

  return (
    <SubscriptionContext.Provider value={{
      showUpgradeModal, hideUpgradeModal, isUpgradeModalOpen,
      isPremium, isTrialing, tier, remainingWizardSessions, remainingCoachMessages,
      isLoading, currentPeriodEnd
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscriptionContext() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    console.warn('[useSubscriptionContext] Used outside SubscriptionProvider, returning defaults');
    return DEFAULT_VALUE;
  }
  return ctx;
}
