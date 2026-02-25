import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Tier } from '../config/freemiumConfig';

interface SubscriptionContextValue {
  showUpgradeModal: () => void;
  hideUpgradeModal: () => void;
  isUpgradeModalOpen: boolean;
  isPremium: boolean;
  isTrialing: boolean;
  tier: Tier;
  remainingWizardSessions: number;
  remainingCoachMessages: number;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // TODO(known): Wire to real subscription data from Supabase user_subscriptions table
  const tier: Tier = 'free';
  const isPremium = false;
  const isTrialing = false;
  const remainingWizardSessions = 10;
  const remainingCoachMessages = 10;

  const showUpgradeModal = useCallback(() => setIsUpgradeModalOpen(true), []);
  const hideUpgradeModal = useCallback(() => setIsUpgradeModalOpen(false), []);

  return (
    <SubscriptionContext.Provider value={{
      showUpgradeModal, hideUpgradeModal, isUpgradeModalOpen,
      isPremium, isTrialing, tier, remainingWizardSessions, remainingCoachMessages
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscriptionContext() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscriptionContext must be used within SubscriptionProvider');
  return ctx;
}
