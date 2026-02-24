-- =====================================================
-- Migration: RLS for wizard_sessions, forum_threads, forum_posts
-- Date: 2026-02-24
-- Description: Enables Row Level Security on tables that were missing
--              auth-based policies. Follows the same pattern as
--              20260110_user_authentication.sql.
-- =====================================================

-- ========================================
-- 1. WIZARD_SESSIONS TABLE
-- ========================================

-- Enable RLS (idempotent — safe to re-run if already enabled)
ALTER TABLE public.wizard_sessions ENABLE ROW LEVEL SECURITY;

-- Drop any pre-existing policies so this migration is re-runnable
DROP POLICY IF EXISTS "Users can view their own wizard sessions" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Users can insert their own wizard sessions" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Users can update their own wizard sessions" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Users can delete their own wizard sessions" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Anonymous access - select" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Anonymous access - insert" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Anonymous access - update" ON public.wizard_sessions;
DROP POLICY IF EXISTS "Anonymous access - delete" ON public.wizard_sessions;

-- Auth-based RLS policies matching the pattern in 20260110_user_authentication.sql.
-- auth_user_id IS NULL AND auth.uid() IS NULL permits anonymous/localStorage users
-- whose sessions were saved before authentication was introduced.
CREATE POLICY "Users can view their own wizard sessions"
  ON public.wizard_sessions FOR SELECT
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

CREATE POLICY "Users can insert their own wizard sessions"
  ON public.wizard_sessions FOR INSERT
  WITH CHECK (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

CREATE POLICY "Users can update their own wizard sessions"
  ON public.wizard_sessions FOR UPDATE
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  )
  WITH CHECK (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

CREATE POLICY "Users can delete their own wizard sessions"
  ON public.wizard_sessions FOR DELETE
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

-- Grant permissions to match the pattern in 20260110_user_authentication.sql
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wizard_sessions TO authenticated;
GRANT SELECT, INSERT ON public.wizard_sessions TO anon;

COMMENT ON TABLE public.wizard_sessions IS 'Wizard session history — protected by auth-based RLS';

-- ========================================
-- 2. FORUM_THREADS TABLE
-- ========================================

ALTER TABLE public.forum_threads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Forum threads are publicly readable" ON public.forum_threads;
DROP POLICY IF EXISTS "Authenticated users can create forum threads" ON public.forum_threads;
DROP POLICY IF EXISTS "Users can update their own forum threads" ON public.forum_threads;
DROP POLICY IF EXISTS "Users can delete their own forum threads" ON public.forum_threads;
DROP POLICY IF EXISTS "Service role can insert forum threads" ON public.forum_threads;

-- Public read — forum is a community space
CREATE POLICY "Forum threads are publicly readable"
  ON public.forum_threads FOR SELECT
  USING (true);

-- Only authenticated users (and the forum bot via service role) can create threads
CREATE POLICY "Authenticated users can create forum threads"
  ON public.forum_threads FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Owners can edit their own threads
CREATE POLICY "Users can update their own forum threads"
  ON public.forum_threads FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Owners can delete their own threads
CREATE POLICY "Users can delete their own forum threads"
  ON public.forum_threads FOR DELETE
  USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT ON public.forum_threads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forum_threads TO authenticated;

COMMENT ON TABLE public.forum_threads IS 'Forum threads — publicly readable, auth-gated writes';

-- ========================================
-- 3. FORUM_POSTS TABLE
-- ========================================

ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Forum posts are publicly readable" ON public.forum_posts;
DROP POLICY IF EXISTS "Authenticated users can create forum posts" ON public.forum_posts;
DROP POLICY IF EXISTS "Users can update their own forum posts" ON public.forum_posts;
DROP POLICY IF EXISTS "Users can delete their own forum posts" ON public.forum_posts;

-- Public read
CREATE POLICY "Forum posts are publicly readable"
  ON public.forum_posts FOR SELECT
  USING (true);

-- Only authenticated users (and the forum bot via service role) can post
CREATE POLICY "Authenticated users can create forum posts"
  ON public.forum_posts FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Owners can edit their own posts
CREATE POLICY "Users can update their own forum posts"
  ON public.forum_posts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Owners can delete their own posts
CREATE POLICY "Users can delete their own forum posts"
  ON public.forum_posts FOR DELETE
  USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT ON public.forum_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forum_posts TO authenticated;

COMMENT ON TABLE public.forum_posts IS 'Forum posts — publicly readable, auth-gated writes';

-- ========================================
-- NOTE ON FORUM BOT (VITE_BOT_USER_ID)
-- ========================================
-- The forum bot posts via /api/forum-bot-post which uses the Supabase service
-- role key. Service role bypasses RLS entirely, so no special bot policy is
-- needed. The INSERT policies above (auth.uid() IS NOT NULL AND auth.uid() = user_id)
-- are only evaluated for anon/authenticated JWT connections, not service role.

-- ========================================
-- NOTE ON INTELLIGENT_GUIDANCE TABLE
-- ========================================
-- RLS was enabled and auth-based policies were created in migration
-- 20260110_user_authentication.sql (section 3). No changes needed here.

-- ========================================
-- MIGRATION COMPLETE
-- ========================================
-- This migration enables:
-- RLS on wizard_sessions with auth-based owner policies
-- RLS on forum_threads with public read + auth-gated writes
-- RLS on forum_posts with public read + auth-gated writes
-- Forum bot insert path unaffected (uses service role, bypasses RLS)
-- intelligent_guidance already covered by 20260110_user_authentication.sql
