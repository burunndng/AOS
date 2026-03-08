-- Add username field to user_profiles for unique mention support
-- This enables @username mentions instead of non-unique display_name

ALTER TABLE user_profiles ADD COLUMN username TEXT UNIQUE;

-- Create index for mention lookups
CREATE INDEX idx_user_profiles_username ON user_profiles(username);

-- Populate existing usernames from display_name (users can update manually)
UPDATE user_profiles
SET username = LOWER(REPLACE(COALESCE(display_name, 'user'), ' ', '_'))
WHERE username IS NULL;

-- Add not null constraint after populating
ALTER TABLE user_profiles ALTER COLUMN username SET NOT NULL;

-- Update RLS policy to allow users to update their own username
CREATE POLICY "Users can update their own username" ON user_profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
