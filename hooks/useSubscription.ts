/**
 * useSubscription - Freemium tier and quota logic
 *
 * Billing is disabled (see config/freemiumConfig.ts BILLING_ENABLED). While
 * disabled, every feature is free for everyone: no plan-tier quota, no premium
 * wizard gate, no usage counter writes. The displayed account tier stays
 * 'free' (we never mislabel users as paid) and dormant subscription/profile
 * JSON values are ignored so they cannot turn gates on.
 */

import { useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { BILLING_ENABLED } from '../config/freemiumConfig';

export type SubscriptionTierName = 'free' | 'pro' | 'founding';

const FREE_WIZARD_SESSIONS_PER_DAY = 5;

// Wizards behind Pro gate (only meaningful when BILLING_ENABLED)
export const PREMIUM_WIZARD_IDS = [
  'psychedelic-journey',
  'sexology-coach',
] as const;

export interface SubscriptionState {
  tier: SubscriptionTierName;
  isProOrAbove: boolean;
  isFounding: boolean;
  /** Sessions used today (from preferences) */
  sessionsUsedToday: number;
  /** Remaining wizard sessions today (null = unlimited) */
  sessionsRemaining: number | null;
  canRunWizard: () => boolean;
  canUseIntelligenceHub: () => boolean;
  canExportJournal: () => boolean;
  isPremiumWizard: (wizardId: string) => boolean;
  /** Call on wizard completion to increment daily counter (no-op while billing disabled) */
  recordWizardSession: () => Promise<void>;
}

export function useSubscription(): SubscriptionState {
  const { user } = useAuth();

  // Displayed tier: always 'free' while billing is disabled. When enabled,
  // admins get 'founding' and stored prefs may grant 'pro'/'founding'.
  const tier: SubscriptionTierName = useMemo(() => {
    if (!BILLING_ENABLED) return 'free';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((user as any)?.isAdmin) return 'founding';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const prefs = (user as any)?.preferences as Record<string, any> | undefined;
    const t = prefs?.subscription_tier;
    if (t === 'pro' || t === 'founding') return t;
    return 'free';
  }, [user]);

  // Dormant counters are ignored while billing is disabled.
  const sessionsUsedToday: number = useMemo(() => {
    if (!BILLING_ENABLED) return 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const prefs = (user as any)?.preferences as Record<string, any> | undefined;
    return Number(prefs?.wizard_session_count) || 0;
  }, [user]);

  // All features free while billing is disabled.
  const isProOrAbove = !BILLING_ENABLED || tier === 'pro' || tier === 'founding';
  const isFounding = BILLING_ENABLED && tier === 'founding';

  const sessionsRemaining = isProOrAbove
    ? null
    : Math.max(0, FREE_WIZARD_SESSIONS_PER_DAY - sessionsUsedToday);

  const canRunWizard = useCallback(
    () => isProOrAbove || sessionsUsedToday < FREE_WIZARD_SESSIONS_PER_DAY,
    [isProOrAbove, sessionsUsedToday]
  );

  const canUseIntelligenceHub = useCallback(() => isProOrAbove, [isProOrAbove]);

  const canExportJournal = useCallback(() => isProOrAbove, [isProOrAbove]);

  const isPremiumWizard = (wizardId: string) =>
    (PREMIUM_WIZARD_IDS as readonly string[]).includes(wizardId);

  const recordWizardSession = useCallback(async () => {
    if (!BILLING_ENABLED || !user) return;
    await authService.updateProfile({
      preferences: { wizard_session_count: sessionsUsedToday + 1 },
    } as any);
  }, [user, sessionsUsedToday]);

  return {
    tier,
    isProOrAbove,
    isFounding,
    sessionsUsedToday,
    sessionsRemaining,
    canRunWizard,
    canUseIntelligenceHub,
    canExportJournal,
    isPremiumWizard,
    recordWizardSession,
  };
}
