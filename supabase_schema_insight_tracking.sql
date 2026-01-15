-- SQL Migration: Create insight_tracking table
-- Description: Tracks user-facing status for IntegratedInsights (addressed, archived)

CREATE TABLE IF NOT EXISTS insight_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  insight_id UUID NOT NULL REFERENCES integrated_insights(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'addressed', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, insight_id)
);

-- Enable RLS
ALTER TABLE insight_tracking ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see and modify their own tracking data
CREATE POLICY insight_tracking_user_access ON insight_tracking 
  FOR ALL USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_insight_tracking_user_status
  ON insight_tracking(user_id, status, created_at DESC);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_insight_tracking_updated_at
    BEFORE UPDATE ON insight_tracking
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
