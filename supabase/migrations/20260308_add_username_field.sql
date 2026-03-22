-- Add missing columns to user_profiles and implement username field
-- Fixes: Missing display_name, email, avatar_url columns from initial setup
-- New: Adds username field for unique mention support

-- Add missing columns
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS email TEXT UNIQUE;
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS display_name TEXT;
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Create index on email for lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

-- Add username column for unique mention support
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS username TEXT;

-- Populate usernames from display_name (fallback to user_ID if no display_name)
UPDATE public.user_profiles
SET username = LOWER(REPLACE(COALESCE(display_name, 'user_' || id::text), ' ', '_'))
WHERE username IS NULL;

-- Make username NOT NULL and UNIQUE
ALTER TABLE public.user_profiles ALTER COLUMN username SET NOT NULL;
ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_username_unique UNIQUE(username);

-- Create index for mention lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON public.user_profiles(username);

-- RLS policy to allow users to update their own username
CREATE POLICY "Users can update their own username" ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
