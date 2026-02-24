-- AOS Supabase RLS Audit Script
-- Run in Supabase SQL Editor to verify Row Level Security

-- 1. All tables and RLS status
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. All RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, cmd;

-- 3. Check get_or_create_user_usage and increment_usage RPCs
SELECT routine_name, routine_definition
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('get_or_create_user_usage', 'increment_usage');

-- Expected policies per table:
-- integrated_insights: SELECT/INSERT/UPDATE/DELETE restricted to auth.uid() = user_id
-- wizard_sessions: same
-- intelligent_guidance: same
-- user_profiles: SELECT for authenticated, INSERT/UPDATE only own (auth.uid() = id)
-- forum_threads: SELECT all, INSERT/UPDATE/DELETE own only
-- forum_posts: SELECT all, INSERT/UPDATE/DELETE own only
-- subscription_tiers: SELECT only (no INSERT/UPDATE/DELETE for users)
-- user_subscriptions: own rows only
-- user_usage: own rows only
-- forum_reports: INSERT own, no SELECT for users
