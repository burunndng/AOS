-- 1. subscription_tiers (lookup table — seeded with free/premium rows)
CREATE TABLE IF NOT EXISTS public.subscription_tiers (
  id TEXT PRIMARY KEY,              -- 'free' | 'premium'
  name TEXT NOT NULL,
  max_llm_calls_per_month INT NOT NULL DEFAULT 50,
  max_insights_stored INT NOT NULL DEFAULT 20,
  max_wizards INT NOT NULL DEFAULT 5,
  price_monthly_usd NUMERIC(10,2) NOT NULL DEFAULT 0.00
);

-- Seed tiers
INSERT INTO public.subscription_tiers VALUES
  ('free',    'Free',    50,   20,  5,  0.00),
  ('premium', 'Premium', 9999, 999, 99, 9.99)
ON CONFLICT (id) DO NOTHING;

-- 2. user_subscriptions (one row per user)
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tier_id TEXT NOT NULL REFERENCES public.subscription_tiers(id) DEFAULT 'free',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','canceled','past_due')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- 3. user_usage (monthly counters)
CREATE TABLE IF NOT EXISTS public.user_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month TEXT NOT NULL,              -- 'YYYY-MM'
  llm_calls_used INT NOT NULL DEFAULT 0,
  insights_generated INT NOT NULL DEFAULT 0,
  guidance_requests_used INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, month)
);

-- RLS
ALTER TABLE public.subscription_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_usage ENABLE ROW LEVEL SECURITY;

-- subscription_tiers: public read (it's a lookup table)
CREATE POLICY "Tiers are publicly readable" ON public.subscription_tiers FOR SELECT USING (true);

-- user_subscriptions: users see/modify only their own
CREATE POLICY "Users see own subscription" ON public.user_subscriptions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users insert own subscription" ON public.user_subscriptions FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own subscription" ON public.user_subscriptions FOR UPDATE USING (user_id = auth.uid());

-- user_usage: users see/modify only their own
CREATE POLICY "Users see own usage" ON public.user_usage FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users insert own usage" ON public.user_usage FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own usage" ON public.user_usage FOR UPDATE USING (user_id = auth.uid());

-- Grants
GRANT SELECT ON public.subscription_tiers TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_subscriptions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_usage TO authenticated;

-- RPC: get_or_create_user_usage (called by useSubscription hook)
CREATE OR REPLACE FUNCTION public.get_or_create_user_usage(p_user_id UUID, p_month TEXT)
RETURNS public.user_usage
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  result public.user_usage;
BEGIN
  INSERT INTO public.user_usage (user_id, month)
  VALUES (p_user_id, p_month)
  ON CONFLICT (user_id, month) DO NOTHING;

  SELECT * INTO result FROM public.user_usage
  WHERE user_id = p_user_id AND month = p_month;
  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_or_create_user_usage TO authenticated;
