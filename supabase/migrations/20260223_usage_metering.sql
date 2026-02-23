-- =====================================================
-- Migration: Usage Metering & Subscription Tiers
-- Date: 2026-02-23
-- Description: Implements freemium subscription tiers and per-user
--              usage metering for LLM calls, insights, and guidance.
-- =====================================================

-- ========================================
-- 1. SUBSCRIPTION_TIERS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS public.subscription_tiers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  max_llm_calls_per_month INT NOT NULL,
  max_insights_stored INT NOT NULL,
  max_wizards INT NOT NULL,
  price_monthly_usd NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.subscription_tiers ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Anyone (authenticated or anon) can read tiers
CREATE POLICY "Anyone can view subscription tiers"
  ON public.subscription_tiers FOR SELECT
  TO authenticated, anon
  USING (true);

-- Seed tier data
INSERT INTO public.subscription_tiers (id, name, max_llm_calls_per_month, max_insights_stored, max_wizards, price_monthly_usd)
VALUES
  ('free',    'Free',    3,      20,     5,      0),
  ('premium', 'Premium', 999999, 999999, 999999, 9.99)
ON CONFLICT (id) DO NOTHING;

COMMENT ON TABLE public.subscription_tiers IS 'Freemium plan definitions with usage limits';
COMMENT ON COLUMN public.subscription_tiers.max_llm_calls_per_month IS 'Monthly LLM call quota (999999 = effectively unlimited)';
COMMENT ON COLUMN public.subscription_tiers.max_wizards IS 'Number of distinct wizards accessible on this tier';

-- ========================================
-- 2. USER_SUBSCRIPTIONS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tier_id TEXT NOT NULL REFERENCES public.subscription_tiers(id) DEFAULT 'free',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id),
  CONSTRAINT chk_subscription_status CHECK (status IN ('active', 'canceled', 'past_due'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id
  ON public.user_subscriptions(user_id);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_customer_id
  ON public.user_subscriptions(stripe_customer_id)
  WHERE stripe_customer_id IS NOT NULL;

-- Enable RLS
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own subscription
CREATE POLICY "Users can view their own subscription"
  ON public.user_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription"
  ON public.user_subscriptions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TABLE public.user_subscriptions IS 'Per-user subscription state, linked to Stripe and a subscription tier';
COMMENT ON COLUMN public.user_subscriptions.status IS 'active | canceled | past_due';
COMMENT ON COLUMN public.user_subscriptions.stripe_customer_id IS 'Stripe Customer ID — null for free users who never upgraded';

-- ========================================
-- 3. USER_USAGE TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS public.user_usage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  llm_calls_used INT NOT NULL DEFAULT 0,
  insights_generated INT NOT NULL DEFAULT 0,
  guidance_requests_used INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, month),
  CONSTRAINT chk_usage_month_format CHECK (month ~ '^\d{4}-\d{2}$')
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_usage_user_id_month
  ON public.user_usage(user_id, month);

-- Enable RLS
ALTER TABLE public.user_usage ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own usage rows
CREATE POLICY "Users can view their own usage"
  ON public.user_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own usage"
  ON public.user_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own usage"
  ON public.user_usage FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_user_usage_updated_at
  BEFORE UPDATE ON public.user_usage
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TABLE public.user_usage IS 'Monthly usage counters per user for metering against tier limits';
COMMENT ON COLUMN public.user_usage.month IS 'Calendar month in YYYY-MM format (e.g. 2026-02)';

-- ========================================
-- 4. HELPER FUNCTION
-- ========================================

-- Upserts a usage row for the given user+month, returning it.
-- SECURITY DEFINER so it can be called from client without needing direct INSERT permission.
CREATE OR REPLACE FUNCTION public.get_or_create_user_usage(p_user_id UUID, p_month TEXT)
RETURNS public.user_usage AS $$
  INSERT INTO public.user_usage (user_id, month)
  VALUES (p_user_id, p_month)
  ON CONFLICT (user_id, month) DO UPDATE SET updated_at = NOW()
  RETURNING *;
$$ LANGUAGE sql SECURITY DEFINER;

COMMENT ON FUNCTION public.get_or_create_user_usage IS 'Idempotently creates or touches the usage row for (user, month), returning it';

-- ========================================
-- 5. GRANT PERMISSIONS
-- ========================================

GRANT SELECT ON public.subscription_tiers TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE ON public.user_subscriptions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_usage TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_or_create_user_usage TO authenticated;

-- ========================================
-- MIGRATION COMPLETE
-- ========================================
-- This migration enables:
-- ✅ Freemium subscription_tiers with free and premium plans seeded
-- ✅ user_subscriptions tracking tier, Stripe IDs, and billing period
-- ✅ user_usage monthly counters (LLM calls, insights, guidance)
-- ✅ RLS policies scoped to each user's own rows
-- ✅ Public read access on subscription_tiers (authenticated + anon)
-- ✅ get_or_create_user_usage() helper for safe upsert from the client
