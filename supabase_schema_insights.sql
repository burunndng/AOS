-- SQL for creating the integrated_insights table in Supabase
-- Run this in your Supabase SQL Editor

-- 1. Create the table
CREATE TABLE IF NOT EXISTS public.integrated_insights (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL, -- Links to your local userId or Supabase auth.uid()
    mind_tool_type TEXT NOT NULL,
    mind_tool_session_id TEXT NOT NULL,
    mind_tool_name TEXT NOT NULL,
    mind_tool_report TEXT NOT NULL,
    mind_tool_short_summary TEXT NOT NULL,
    detected_pattern TEXT NOT NULL,
    suggested_shadow_work JSONB DEFAULT '[]'::jsonb,
    suggested_next_steps JSONB DEFAULT '[]'::jsonb,
    date_created TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'pending',
    shadow_work_sessions_addressed JSONB DEFAULT '[]'::jsonb,
    related_practice_sessions JSONB DEFAULT '[]'::jsonb,
    practice_outcome JSONB DEFAULT '[]'::jsonb,
    pattern_evolution_notes TEXT,
    lineage_id TEXT,
    generated_by TEXT,
    confidence_score FLOAT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_insights_user_id ON public.integrated_insights(user_id);
CREATE INDEX IF NOT EXISTS idx_insights_tool_type ON public.integrated_insights(mind_tool_type);
CREATE INDEX IF NOT EXISTS idx_insights_status ON public.integrated_insights(status);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.integrated_insights ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies (assuming you'll use Supabase Auth eventually)
-- For now, if you are using the 'anon' key with the custom userId, you might need broader policies
-- or specific filters in your queries.

-- Allow users to see only their own insights
CREATE POLICY "Users can view their own insights" 
ON public.integrated_insights FOR SELECT 
USING (true); -- In production with auth: USING (auth.uid()::text = user_id)

-- Allow users to insert their own insights
CREATE POLICY "Users can insert their own insights" 
ON public.integrated_insights FOR INSERT 
WITH CHECK (true); -- In production with auth: WITH CHECK (auth.uid()::text = user_id)

-- Allow users to update their own insights
CREATE POLICY "Users can update their own insights" 
ON public.integrated_insights FOR UPDATE 
USING (true); -- In production with auth: USING (auth.uid()::text = user_id)

-- Allow users to delete their own insights
CREATE POLICY "Users can delete their own insights" 
ON public.integrated_insights FOR DELETE 
USING (true); -- In production with auth: USING (auth.uid()::text = user_id)

-- 5. Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_integrated_insights_updated_at
    BEFORE UPDATE ON public.integrated_insights
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
