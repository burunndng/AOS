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
    updated_at TIMESTAMPTZ DEFAULT NOW()
    -- removed duplicate created_at column to avoid confusion
);

-- 2. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_insights_user_id ON public.integrated_insights(user_id);
CREATE INDEX IF NOT EXISTS idx_insights_tool_type ON public.integrated_insights(mind_tool_type);
CREATE INDEX IF NOT EXISTS idx_insights_status ON public.integrated_insights(status);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.integrated_insights ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies (Anonymous / No-Auth Mode)
-- These allow the frontend to manage data using the local userId
-- Note: Security depends on the VITE_SUPABASE_ANON_KEY remaining private.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'integrated_insights'
      AND policyname = 'Anonymous access - select'
  ) THEN
    CREATE POLICY "Anonymous access - select"
      ON public.integrated_insights
      FOR SELECT
      USING (true); 
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'integrated_insights'
      AND policyname = 'Anonymous access - insert'
  ) THEN
    CREATE POLICY "Anonymous access - insert"
      ON public.integrated_insights
      FOR INSERT
      WITH CHECK (true);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'integrated_insights'
      AND policyname = 'Anonymous access - update'
  ) THEN
    CREATE POLICY "Anonymous access - update"
      ON public.integrated_insights
      FOR UPDATE
      USING (true)
      WITH CHECK (true);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'integrated_insights'
      AND policyname = 'Anonymous access - delete'
  ) THEN
    CREATE POLICY "Anonymous access - delete"
      ON public.integrated_insights
      FOR DELETE
      USING (true);
  END IF;
END$$;

-- 5. Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger only if it doesn't already exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'update_integrated_insights_updated_at'
      AND tgrelid = 'public.integrated_insights'::regclass
  ) THEN
    CREATE TRIGGER update_integrated_insights_updated_at
      BEFORE UPDATE ON public.integrated_insights
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END$$;