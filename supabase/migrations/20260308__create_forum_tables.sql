  1. Go to your Supabase project: https://supabase.com/dashboard                                                     
  2. Click SQL Editor (left sidebar)               
  3. Click + New query                                                              
  4. Paste the SQL below and click Run

  -- Create forum_flags table
  CREATE TABLE IF NOT EXISTS forum_flags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    thread_id uuid NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
    reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reason text NOT NULL CHECK (reason IN ('spam', 'harmful', 'off-topic', 'crisis')),
    created_at timestamptz DEFAULT now(),
    resolved boolean DEFAULT false,
    resolved_by uuid REFERENCES auth.users(id),
    UNIQUE(post_id, reporter_id)
  );

  -- Create forum_notifications table
  CREATE TABLE IF NOT EXISTS forum_notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('mention', 'reply_to_thread')),
    thread_id uuid NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
    post_id uuid REFERENCES forum_posts(id) ON DELETE CASCADE,
    actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    read boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    UNIQUE(user_id, post_id, type)
  );

  -- Enable RLS
  ALTER TABLE forum_flags ENABLE ROW LEVEL SECURITY;
  ALTER TABLE forum_notifications ENABLE ROW LEVEL SECURITY;

  -- RLS: forum_flags - admins only can select/update
  CREATE POLICY "admins_view_flags" ON forum_flags
    FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true));

  CREATE POLICY "anyone_can_flag" ON forum_flags
    FOR INSERT TO authenticated
    WITH CHECK (reporter_id = auth.uid());

  CREATE POLICY "admins_resolve_flags" ON forum_flags
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true))
    WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true));

  -- RLS: forum_notifications - users see their own
  CREATE POLICY "users_view_own_notifications" ON forum_notifications
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

  CREATE POLICY "users_create_notifications" ON forum_notifications
    FOR INSERT TO authenticated
    WITH CHECK (actor_id = auth.uid());

  CREATE POLICY "users_mark_own_read" ON forum_notifications
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

  -- Create indexes for performance
  CREATE INDEX idx_forum_flags_unresolved ON forum_flags(resolved) WHERE resolved = false;
  CREATE INDEX idx_forum_flags_thread ON forum_flags(thread_id);
  CREATE INDEX idx_forum_notifications_user ON forum_notifications(user_id, read);
  CREATE INDEX idx_forum_notifications_thread ON forum_notifications(thread_id);


