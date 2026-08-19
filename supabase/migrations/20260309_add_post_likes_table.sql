-- Create post_likes junction table for persistent like tracking
-- Allows users to like/unlike posts and tracks like state across sessions

CREATE TABLE IF NOT EXISTS post_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(post_id, user_id)
);

-- Enable RLS
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

-- RLS: Users can only see their own likes
CREATE POLICY "Users can view their own likes" ON post_likes
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- RLS: Users can only like posts themselves
CREATE POLICY "Users can like posts" ON post_likes
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS: Users can only remove their own likes
CREATE POLICY "Users can unlike posts" ON post_likes
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_post_likes_post ON post_likes(post_id);
CREATE INDEX idx_post_likes_user ON post_likes(user_id);
CREATE INDEX idx_post_likes_user_post ON post_likes(user_id, post_id);

-- Update forum_posts to use triggers for like counting (optional, can also query post_likes table)
-- For now, we'll keep likes_count updated via application logic
