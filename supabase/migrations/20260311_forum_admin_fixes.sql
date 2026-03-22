-- =====================================================
-- Migration: Forum Admin Fixes + Bot Config Table
-- Date: 2026-03-11
-- Description:
--   1. Ensure forum_posts columns have proper DEFAULT values
--      (fixes INSERT failures when clients omit optional columns)
--   2. Create bot_config table for admin-controlled bot settings
--   3. Add admin SELECT policy on user_profiles (allows admin panel Users tab)
--   4. Add admin UPDATE/DELETE policies on forum_threads (pin/archive ops)
--   5. Add reply_count trigger on forum_posts INSERT/DELETE
--   6. Add increment_thread_reply_count RPC function
--   7. Add admin UPDATE policy on forum_posts (soft-delete from admin panel)
-- =====================================================

-- ========================================
-- 1. ENSURE FORUM_POSTS COLUMN DEFAULTS
-- ========================================
-- Guards against NOT NULL violations when clients omit these fields.
ALTER TABLE public.forum_posts
  ALTER COLUMN is_edited SET DEFAULT false,
  ALTER COLUMN likes_count SET DEFAULT 0,
  ALTER COLUMN is_deleted SET DEFAULT false;

-- ========================================
-- 2. BOT_CONFIG TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS public.bot_config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  posts_per_day INTEGER NOT NULL DEFAULT 12,
  replies_per_day INTEGER NOT NULL DEFAULT 10,
  active_persona_ids JSONB NOT NULL DEFAULT '["Mara","Theo","Rin","Sola","Jules"]'::jsonb,
  personas JSONB DEFAULT NULL,  -- NULL means use hardcoded defaults in adminService
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT bot_config_single_row CHECK (id = 1)  -- enforces at most one row
);

-- Seed the single config row if it doesn't exist
INSERT INTO public.bot_config (id, posts_per_day, replies_per_day, active_persona_ids)
VALUES (1, 12, 10, '["Mara","Theo","Rin","Sola","Jules"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE public.bot_config ENABLE ROW LEVEL SECURITY;

-- Any authenticated user can READ the config (bot service needs it)
CREATE POLICY "Authenticated users can read bot config"
  ON public.bot_config FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can UPDATE
CREATE POLICY "Admins can update bot config"
  ON public.bot_config FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true));

GRANT SELECT, UPDATE ON public.bot_config TO authenticated;

-- ========================================
-- 3. ADMIN SELECT POLICY ON USER_PROFILES
-- ========================================
-- Allows the admin panel UsersTab to see all user profiles.
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;

CREATE POLICY "Admins can view all profiles"
  ON public.user_profiles FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.id = auth.uid() AND up.is_admin = true)
  );

-- ========================================
-- 4. ADMIN POLICIES ON FORUM_THREADS
-- ========================================
-- Allows admins to pin/archive/delete any thread (not just their own).
DROP POLICY IF EXISTS "Admins can update any forum thread" ON public.forum_threads;
DROP POLICY IF EXISTS "Admins can delete any forum thread" ON public.forum_threads;

CREATE POLICY "Admins can update any forum thread"
  ON public.forum_threads FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

CREATE POLICY "Admins can delete any forum thread"
  ON public.forum_threads FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- Drop the old owner-only update policy (replaced above)
DROP POLICY IF EXISTS "Users can update their own forum threads" ON public.forum_threads;
DROP POLICY IF EXISTS "Users can delete their own forum threads" ON public.forum_threads;

-- ========================================
-- 5. ADMIN POLICY ON FORUM_POSTS
-- ========================================
-- Allows admins to soft-delete any post (moderation).
DROP POLICY IF EXISTS "Admins can update any forum post" ON public.forum_posts;

CREATE POLICY "Admins can update any forum post"
  ON public.forum_posts FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

DROP POLICY IF EXISTS "Users can update their own forum posts" ON public.forum_posts;

-- ========================================
-- 6. REPLY_COUNT TRIGGER ON FORUM_POSTS
-- ========================================
-- Automatically maintains thread.reply_count bypassing RLS owner restriction.
-- Uses SECURITY DEFINER so it runs with elevated privileges.

CREATE OR REPLACE FUNCTION public.update_thread_reply_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NOT NEW.is_deleted THEN
    UPDATE public.forum_threads
    SET reply_count = reply_count + 1,
        updated_at = NOW()
    WHERE id = NEW.thread_id;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Post was soft-deleted
    IF OLD.is_deleted = false AND NEW.is_deleted = true THEN
      UPDATE public.forum_threads
      SET reply_count = GREATEST(0, reply_count - 1),
          updated_at = NOW()
      WHERE id = NEW.thread_id;
    END IF;
    -- Post was un-deleted (unlikely but safe)
    IF OLD.is_deleted = true AND NEW.is_deleted = false THEN
      UPDATE public.forum_threads
      SET reply_count = reply_count + 1,
          updated_at = NOW()
      WHERE id = NEW.thread_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_reply_count ON public.forum_posts;
CREATE TRIGGER trigger_update_reply_count
  AFTER INSERT OR UPDATE OF is_deleted ON public.forum_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_thread_reply_count();

-- ========================================
-- 7. RPC: INCREMENT_THREAD_REPLY_COUNT
-- ========================================
-- Called from forumService.ts as a fallback for reply_count increment.
-- SECURITY DEFINER bypasses RLS (service-level operation).
CREATE OR REPLACE FUNCTION public.increment_thread_reply_count(thread_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.forum_threads
  SET reply_count = reply_count + 1,
      updated_at = NOW()
  WHERE id = thread_id_param;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_thread_reply_count(uuid) TO authenticated;

-- ========================================
-- 8. RPC: INCREMENT_THREAD_VIEW_COUNT
-- ========================================
-- Replaces the direct UPDATE that was blocked by RLS for non-owners.
CREATE OR REPLACE FUNCTION public.increment_thread_view_count(thread_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.forum_threads
  SET view_count = view_count + 1
  WHERE id = thread_id_param;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_thread_view_count(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.increment_thread_view_count(uuid) TO anon;

-- ========================================
-- MIGRATION COMPLETE
-- ========================================
-- Apply via Supabase SQL editor or: supabase db push
