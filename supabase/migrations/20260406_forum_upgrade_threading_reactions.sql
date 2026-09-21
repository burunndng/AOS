-- Forum Upgrade: Threading, Reactions, and User Profiles
-- This migration adds:
-- 1. Threaded replies support (parent_post_id)
-- 2. Forum reactions table (replaces post_likes)
-- 3. Practice focus on user_profiles

-- ============================================================================
-- A. Add parent_post_id column for threaded replies
-- ============================================================================
ALTER TABLE forum_posts
  ADD COLUMN IF NOT EXISTS parent_post_id uuid REFERENCES forum_posts(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_forum_posts_parent ON forum_posts(parent_post_id)
  WHERE parent_post_id IS NOT NULL;

-- ============================================================================
-- B. Create forum_reactions table (replaces post_likes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS forum_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reaction_type text NOT NULL CHECK (reaction_type IN ('resonates','sits-with-me','challenges-me','grateful')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(post_id, user_id, reaction_type)
);

ALTER TABLE forum_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "forum_reactions_select" ON forum_reactions FOR SELECT USING (true);

CREATE POLICY "forum_reactions_insert" ON forum_reactions FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' AND auth.uid() = user_id);

CREATE POLICY "forum_reactions_delete" ON forum_reactions FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_forum_reactions_post ON forum_reactions(post_id);
CREATE INDEX IF NOT EXISTS idx_forum_reactions_user ON forum_reactions(user_id);

-- Migrate existing likes to reactions (if post_likes table exists)
INSERT INTO forum_reactions (post_id, user_id, reaction_type)
  SELECT post_id, user_id, 'resonates' FROM post_likes ON CONFLICT DO NOTHING;

-- ============================================================================
-- C. Add practice_focus to user_profiles (if not already present)
-- ============================================================================
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS practice_focus text[] DEFAULT '{}';

-- Note: bio column should already exist, but verify in your schema
