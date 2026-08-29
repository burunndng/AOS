-- Coach Conversations Table
-- Stores all Coach chat messages with action tracking
CREATE TABLE IF NOT EXISTS coach_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'coach')),
  message TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  had_action BOOLEAN DEFAULT FALSE,
  action_type TEXT,
  action_payload JSONB,
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coach_conversations_user_id ON coach_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_coach_conversations_timestamp ON coach_conversations(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_coach_conversations_session ON coach_conversations(session_id);

COMMENT ON TABLE coach_conversations IS 'Stores AI Coach conversation history with action tracking';
COMMENT ON COLUMN coach_conversations.had_action IS 'Whether this message triggered an app action';
COMMENT ON COLUMN coach_conversations.action_type IS 'Type of action: UNLOCK_FLABBERGASTER, NAVIGATE_TO_TAB, etc.';
COMMENT ON COLUMN coach_conversations.action_payload IS 'JSON payload for the action';

-- Coach Unlocks Table
-- Tracks easter eggs and achievements unlocked via Coach conversations
CREATE TABLE IF NOT EXISTS coach_unlocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  unlock_type TEXT NOT NULL,
  unlock_key TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unlocked_via TEXT NOT NULL CHECK (unlocked_via IN ('conversation', 'manual', 'milestone', 'easter_egg')),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, unlock_key)
);

CREATE INDEX IF NOT EXISTS idx_coach_unlocks_user_id ON coach_unlocks(user_id);
CREATE INDEX IF NOT EXISTS idx_coach_unlocks_type ON coach_unlocks(unlock_type);
CREATE INDEX IF NOT EXISTS idx_coach_unlocks_key ON coach_unlocks(unlock_key);

COMMENT ON TABLE coach_unlocks IS 'Tracks features unlocked via Coach interactions (easter eggs, achievements)';
COMMENT ON COLUMN coach_unlocks.unlock_key IS 'Unique identifier for the unlock (e.g., "flabbergaster", "prismatic-flux")';
COMMENT ON COLUMN coach_unlocks.unlocked_via IS 'How the unlock was triggered';

-- Coach Analytics Table
-- Tracks Coach interaction events for analytics
CREATE TABLE IF NOT EXISTS coach_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_data JSONB,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coach_analytics_user_id ON coach_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_coach_analytics_timestamp ON coach_analytics(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_coach_analytics_event_type ON coach_analytics(event_type);

COMMENT ON TABLE coach_analytics IS 'Tracks Coach interaction events (message_sent, action_executed, suggestion_shown, etc.)';

-- Row Level Security (RLS) Policies
-- Enable RLS on all tables
ALTER TABLE coach_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_analytics ENABLE ROW LEVEL SECURITY;

-- Conversations: Users can only see their own conversations
CREATE POLICY "Users can view their own conversations"
  ON coach_conversations FOR SELECT
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can insert their own conversations"
  ON coach_conversations FOR INSERT
  WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Unlocks: Users can only see their own unlocks
CREATE POLICY "Users can view their own unlocks"
  ON coach_unlocks FOR SELECT
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can insert their own unlocks"
  ON coach_unlocks FOR INSERT
  WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Analytics: Users can only see their own analytics
CREATE POLICY "Users can view their own analytics"
  ON coach_analytics FOR SELECT
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can insert their own analytics"
  ON coach_analytics FOR INSERT
  WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Grant permissions to authenticated users
GRANT SELECT, INSERT ON coach_conversations TO authenticated;
GRANT SELECT, INSERT ON coach_unlocks TO authenticated;
GRANT SELECT, INSERT ON coach_analytics TO authenticated;

-- Optional: Allow anonymous users (for testing/development)
-- Remove these in production if you want auth-only access
GRANT SELECT, INSERT ON coach_conversations TO anon;
GRANT SELECT, INSERT ON coach_unlocks TO anon;
GRANT SELECT, INSERT ON coach_analytics TO anon;
