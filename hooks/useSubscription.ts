import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';

export interface SubscriptionTier {
    id: 'free' | 'premium';
    name: string;
    max_llm_calls_per_month: number;
    max_insights_stored: number;
    max_wizards: number;
    price_monthly_usd: number;
}

export interface UserSubscription {
    id: string;
    user_id: string;
    tier_id: 'free' | 'premium';
    stripe_customer_id: string | null;
    stripe_subscription_id: string | null;
    status: 'active' | 'canceled' | 'past_due';
    current_period_start: string | null;
    current_period_end: string | null;
}

export interface UserUsage {
    id: string;
    user_id: string;
    month: string; // YYYY-MM
    llm_calls_used: number;
    insights_generated: number;
    guidance_requests_used: number;
}

export function useSubscription() {
    const { user, isAuthenticated } = useAuth();
    const [tier, setTier] = useState<SubscriptionTier | null>(null);
    const [subscription, setSubscription] = useState<UserSubscription | null>(null);
    const [usage, setUsage] = useState<UserUsage | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [defaultFreeTier, setDefaultFreeTier] = useState<SubscriptionTier | null>(null);

    // Helper to get current YYYY-MM
    const getCurrentMonth = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    // 1. Fetch the default Free tier definition so unauthenticated users still have baseline limits
    useEffect(() => {
        const fetchFreeTier = async () => {
            const { data } = await (supabase as any)
                .from('subscription_tiers')
                .select('*')
                .eq('id', 'free')
                .single();
            if (data) setDefaultFreeTier(data as SubscriptionTier);
        };
        fetchFreeTier();
    }, []);

    // 2. Fetch authenticated user's specific tier, sub, and usage
    const fetchSubscriptionData = useCallback(async () => {
        if (!isAuthenticated || !user) {
            setTier(defaultFreeTier);
            setSubscription(null);
            setUsage(null);
            return;
        }

        setIsLoading(true);
        const month = getCurrentMonth();

        try {
            // 1. Get Subscription (and linked Tier)
            const { data: subData } = await (supabase as any)
                .from('user_subscriptions')
                .select(`
          *,
          subscription_tiers (*)
        `)
                .eq('user_id', user.id)
                .single();

            if (subData) {
                setSubscription(subData as UserSubscription);
                if (subData.subscription_tiers) {
                    setTier(subData.subscription_tiers as SubscriptionTier);
                }
            } else {
                // Fallback to free tier if no subscription row exists yet
                setTier(defaultFreeTier);
            }

            // 2. Get Usage (creates row if missing via RPC)
            const { data: usageData, error: usageErr } = await (supabase as any).rpc('get_or_create_user_usage', {
                p_user_id: user.id,
                p_month: month
            });

            if (!usageErr && usageData) {
                setUsage(usageData as UserUsage);
            }
        } catch (e) {
            console.error('[useSubscription] Error fetching data:', e);
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, user, defaultFreeTier]);

    useEffect(() => {
        fetchSubscriptionData();
    }, [fetchSubscriptionData]);

    // Method to manually re-sync after an action (like generating guidance)
    const refreshUsage = () => fetchSubscriptionData();

    // Utility logic for feature-gating:
    // Note: During the current phase, we treat everyone as "Premium" functionally 
    // until the paywall actually goes live.
    const isPremiumActive = subscription?.tier_id === 'premium' && subscription?.status === 'active';

    // Usage Checkers
    const canMakeLLMCall = () => {
        if (!tier || !usage) return true; // Fail open if data missing
        return usage.llm_calls_used < tier.max_llm_calls_per_month;
    };

    const getRemainingGuidanceRequests = () => {
        if (!tier || !usage) return 3; // Default free fallback
        if (tier.id === 'premium') return 999;
        return Math.max(0, 3 - usage.guidance_requests_used);
    };

    return {
        tier,
        subscription,
        usage,
        isLoading,
        isPremiumActive,
        canMakeLLMCall,
        getRemainingGuidanceRequests,
        refreshUsage
    };
}
