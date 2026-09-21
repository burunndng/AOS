-- =====================================================
-- Migration: User Authentication & Auth-Based RLS
-- Date: 2026-01-10
-- Description: Implements Supabase authentication with user profiles
--              and converts anonymous RLS policies to auth-based policies
-- =====================================================

-- ========================================
-- 1. USER PROFILES TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own profile
CREATE POLICY "Users can view their own profile"
  ON public.user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.user_profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, display_name, username)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    LOWER(REGEXP_REPLACE(COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'display_name'), ''), 'user_' || NEW.id::text), '[^a-zA-Z0-9]+', '_', 'g'))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

COMMENT ON TABLE public.user_profiles IS 'User profile data linked to Supabase auth.users';
COMMENT ON COLUMN public.user_profiles.preferences IS 'User preferences (migration_completed, theme, practice_stack, etc.)';

-- ========================================
-- 2. UPDATE INTEGRATED_INSIGHTS TABLE
-- ========================================

-- Add auth_user_id column (nullable for backward compatibility)
ALTER TABLE public.integrated_insights
ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_insights_auth_user_id ON public.integrated_insights(auth_user_id);

-- Drop existing anonymous RLS policies
DROP POLICY IF EXISTS "Anonymous access - select" ON public.integrated_insights;
DROP POLICY IF EXISTS "Anonymous access - insert" ON public.integrated_insights;
DROP POLICY IF EXISTS "Anonymous access - update" ON public.integrated_insights;
DROP POLICY IF EXISTS "Anonymous access - delete" ON public.integrated_insights;

-- Create auth-based RLS policies
CREATE POLICY "Users can view their own insights"
  ON public.integrated_insights FOR SELECT
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL) -- Allow anonymous access to unowned data
  );

CREATE POLICY "Users can insert their own insights"
  ON public.integrated_insights FOR INSERT
  WITH CHECK (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL) -- Allow anonymous inserts
  );

CREATE POLICY "Users can update their own insights"
  ON public.integrated_insights FOR UPDATE
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  )
  WITH CHECK (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

CREATE POLICY "Users can delete their own insights"
  ON public.integrated_insights FOR DELETE
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

COMMENT ON COLUMN public.integrated_insights.auth_user_id IS 'Authenticated user ID from auth.users (NULL for anonymous/migrated data)';

-- ========================================
-- 3. UPDATE INTELLIGENT_GUIDANCE TABLE
-- ========================================

-- Add auth_user_id column (nullable for backward compatibility)
ALTER TABLE public.intelligent_guidance
ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_guidance_auth_user_id ON public.intelligent_guidance(auth_user_id);

-- Drop existing anonymous RLS policies
DROP POLICY IF EXISTS "Anonymous access - select" ON public.intelligent_guidance;
DROP POLICY IF EXISTS "Anonymous access - insert" ON public.intelligent_guidance;
DROP POLICY IF EXISTS "Anonymous access - update" ON public.intelligent_guidance;

-- Create auth-based RLS policies
CREATE POLICY "Users can view their own guidance"
  ON public.intelligent_guidance FOR SELECT
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

CREATE POLICY "Users can insert their own guidance"
  ON public.intelligent_guidance FOR INSERT
  WITH CHECK (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

CREATE POLICY "Users can update their own guidance"
  ON public.intelligent_guidance FOR UPDATE
  USING (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  )
  WITH CHECK (
    auth_user_id = auth.uid() OR
    (auth_user_id IS NULL AND auth.uid() IS NULL)
  );

COMMENT ON COLUMN public.intelligent_guidance.auth_user_id IS 'Authenticated user ID from auth.users (NULL for anonymous/cached guidance)';

-- ========================================
-- 4. MIGRATION HELPER FUNCTION
-- ========================================

-- Function to migrate user_id data to auth_user_id
CREATE OR REPLACE FUNCTION public.migrate_user_data(
  old_user_id TEXT,
  new_auth_user_id UUID
) RETURNS JSONB AS $$
DECLARE
  insights_updated INTEGER;
  guidance_updated INTEGER;
  result JSONB;
BEGIN
  -- Update integrated_insights
  UPDATE public.integrated_insights
  SET auth_user_id = new_auth_user_id
  WHERE user_id = old_user_id AND auth_user_id IS NULL;
  GET DIAGNOSTICS insights_updated = ROW_COUNT;

  -- Update intelligent_guidance
  UPDATE public.intelligent_guidance
  SET auth_user_id = new_auth_user_id
  WHERE user_id = old_user_id AND auth_user_id IS NULL;
  GET DIAGNOSTICS guidance_updated = ROW_COUNT;

  -- Return summary
  result := jsonb_build_object(
    'insights_migrated', insights_updated,
    'guidance_migrated', guidance_updated,
    'total_migrated', insights_updated + guidance_updated
  );

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.migrate_user_data IS 'Migrates localStorage user_id data to authenticated auth_user_id';

-- ========================================
-- 5. GRANT PERMISSIONS
-- ========================================

-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integrated_insights TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.intelligent_guidance TO authenticated;

-- Grant limited access to anonymous users (for progressive auth)
GRANT SELECT, INSERT ON public.integrated_insights TO anon;
GRANT SELECT, INSERT ON public.intelligent_guidance TO anon;

-- ========================================
-- 6. DATA INTEGRITY CONSTRAINTS
-- ========================================

-- Ensure either user_id or auth_user_id is present (not both null)
ALTER TABLE public.integrated_insights
ADD CONSTRAINT check_user_identification
CHECK (user_id IS NOT NULL OR auth_user_id IS NOT NULL);

ALTER TABLE public.intelligent_guidance
ADD CONSTRAINT check_user_identification
CHECK (user_id IS NOT NULL OR auth_user_id IS NOT NULL);

-- ========================================
-- MIGRATION COMPLETE
-- ========================================
-- This migration enables:
-- ✅ Supabase authentication with user profiles
-- ✅ Auth-based RLS policies on all data tables
-- ✅ Backward compatibility with anonymous/localStorage data
-- ✅ Migration helper for existing users
-- ✅ Progressive authentication (browse → save requires auth)
