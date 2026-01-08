-- 1. Create the wizard_sessions table
CREATE TABLE IF NOT EXISTS public.wizard_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL, -- Links to local userId or Supabase auth.uid()
    session_id TEXT NOT NULL, -- The client-generated ID (e.g., 'ifs-17123...')
    type TEXT NOT NULL, -- e.g., 'ifs_work', 'bias_detective', 'kegan_assessment'
    content JSONB NOT NULL DEFAULT '{}'::jsonb, -- The full session payload
    insights JSONB DEFAULT '[]'::jsonb, -- Any insights generated specifically for this session
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.wizard_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_type ON public.wizard_sessions(type);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON public.wizard_sessions(session_id);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.wizard_sessions ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies (Anonymous / No-Auth Mode)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'wizard_sessions'
      AND policyname = 'Anonymous access - select'
  ) THEN
    CREATE POLICY "Anonymous access - select"
      ON public.wizard_sessions
      FOR SELECT
      USING (true);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'wizard_sessions'
      AND policyname = 'Anonymous access - insert'
  ) THEN
    CREATE POLICY "Anonymous access - insert"
      ON public.wizard_sessions
      FOR INSERT
      WITH CHECK (true);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'wizard_sessions'
      AND policyname = 'Anonymous access - update'
  ) THEN
    CREATE POLICY "Anonymous access - update"
      ON public.wizard_sessions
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
      AND tablename = 'wizard_sessions'
      AND policyname = 'Anonymous access - delete'
  ) THEN
    CREATE POLICY "Anonymous access - delete"
      ON public.wizard_sessions
      FOR DELETE
      USING (true);
  END IF;
END$$;

-- 5. Create trigger for updated_at (re-using function if exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'update_wizard_sessions_updated_at'
      AND tgrelid = 'public.wizard_sessions'::regclass
  ) THEN
    CREATE TRIGGER update_wizard_sessions_updated_at
      BEFORE UPDATE ON public.wizard_sessions
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END$$;
