-- SQL Migration: Create AI Coach Bot User
-- Description: Sets up a system bot user for AI-generated forum posts and responses
-- Run this ONCE in Supabase SQL Editor

-- Step 1: Create the bot user in auth.users table
-- Note: You'll need to manually create this in Supabase dashboard:
-- 1. Go to Supabase dashboard → Authentication → Users
-- 2. Click "Add user" → "Create new user"
-- 3. Email: "ai-coach@auraos.local" (or any placeholder)
-- 4. Password: Generate a strong one (user won't need it)
-- 5. Copy the UUID that's generated

-- Step 2: After creating the user, store the UUID in user_profiles
-- Replace 'BOT_USER_UUID_HERE' with the actual UUID from step 1
INSERT INTO public.user_profiles (id, preferences)
VALUES (
  'BOT_USER_UUID_HERE'::uuid,
  jsonb_build_object(
    'migration_completed', true,
    'is_bot', true,
    'bot_type', 'ai_coach',
    'display_name', 'AI Coach',
    'avatar_url', null
  )
)
ON CONFLICT (id) DO UPDATE
SET preferences = jsonb_build_object(
  'migration_completed', true,
  'is_bot', true,
  'bot_type', 'ai_coach',
  'display_name', 'AI Coach',
  'avatar_url', null
);

-- Step 3: Update auth.users user_metadata to mark as bot
-- This requires Supabase Admin API, so we create a helper function
-- In your app code, you'll call updateBotUserMetadata() after setting up the user
-- See services/forumAIService.ts for implementation

-- Step 4: Create a view to easily query the bot user
CREATE OR REPLACE VIEW public.ai_coach_bot AS
SELECT
  up.id as bot_user_id,
  up.preferences->>'display_name' as display_name,
  (up.preferences->>'is_bot')::boolean as is_bot
FROM public.user_profiles up
WHERE (up.preferences->>'is_bot')::boolean = true
  AND up.preferences->>'bot_type' = 'ai_coach'
LIMIT 1;

-- Done! The bot user is now set up.
-- Store the UUID in your app as an environment variable or constant.
