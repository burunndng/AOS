-- 1. Create the intelligent_guidance table
CREATE TABLE IF NOT EXISTS public.intelligent_guidance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    context_hash TEXT NOT NULL,
    guidance JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add indexes
CREATE INDEX IF NOT EXISTS idx_guidance_user_id ON public.intelligent_guidance(user_id);
CREATE INDEX IF NOT EXISTS idx_guidance_context_hash ON public.intelligent_guidance(context_hash);

-- 3. Enable RLS
ALTER TABLE public.intelligent_guidance ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'intelligent_guidance'
      AND policyname = 'Anonymous access - select'
  ) THEN
    CREATE POLICY "Anonymous access - select"
      ON public.intelligent_guidance FOR SELECT USING (true);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'intelligent_guidance'
      AND policyname = 'Anonymous access - insert'
  ) THEN
    CREATE POLICY "Anonymous access - insert"
      ON public.intelligent_guidance FOR INSERT WITH CHECK (true);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'intelligent_guidance'
      AND policyname = 'Anonymous access - update'
  ) THEN
    CREATE POLICY "Anonymous access - update"
      ON public.intelligent_guidance FOR UPDATE USING (true) WITH CHECK (true);
  END IF;
END$$;

-- 5. Trigger for updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'update_intelligent_guidance_updated_at'
      AND tgrelid = 'public.intelligent_guidance'::regclass
  ) THEN
    CREATE TRIGGER update_intelligent_guidance_updated_at
      BEFORE UPDATE ON public.intelligent_guidance
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END$$;
