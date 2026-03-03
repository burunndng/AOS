# Supabase Migration Guide

## Status

Test results show:
- ✅ `integrated_insights` table: **Created and functional**
- ✅ `wizard_sessions` table: **Created and functional**
- ❌ `intelligent_guidance` table: **Missing** - needs to be created

## Quick Start: Create Missing Table

### Step 1: Open Supabase Dashboard
1. Go to https://app.supabase.com
2. Select your project: `vrrfrceogwjgsuddknjw`
3. Click **SQL Editor** in the left sidebar

### Step 2: Create the intelligent_guidance Table
Copy the SQL below and paste it into the SQL Editor, then click **Run**:

```sql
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
```

### Step 3: Verify Creation
After running the SQL:
1. Go to **Table Editor** in the left sidebar
2. You should see `intelligent_guidance` in the table list
3. Run the test to verify: `VITE_SUPABASE_URL=https://vrrfrceogwjgsuddknjw.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_2dnl62QKux-CIVa5hJ6nFg_bm_nWwuq npx ts-node test-supabase-integration.ts`

## Database Schema Overview

### Table: integrated_insights
- **Purpose**: Store insights generated from wizard sessions
- **Status**: ✅ Created
- **Key Fields**:
  - `id` (TEXT, PRIMARY KEY)
  - `user_id` (TEXT)
  - `mind_tool_type` (TEXT)
  - `detected_pattern` (TEXT)
  - `confidence_score` (FLOAT)

### Table: wizard_sessions
- **Purpose**: Store wizard session data (IFS, bias detective, etc.)
- **Status**: ✅ Created
- **Key Fields**:
  - `id` (UUID, PRIMARY KEY)
  - `user_id` (TEXT)
  - `session_id` (TEXT)
  - `type` (TEXT) - e.g., 'ifs-wizard', 'bias-detective'
  - `content` (JSONB)

### Table: intelligent_guidance
- **Purpose**: Cache AI-generated guidance with context hashing for fast lookups
- **Status**: ❌ Needs creation (run SQL above)
- **Key Fields**:
  - `id` (UUID, PRIMARY KEY)
  - `user_id` (TEXT)
  - `context_hash` (TEXT) - hash of the guidance context
  - `guidance` (JSONB) - the cached guidance data
  - `updated_at` (TIMESTAMPTZ) - 24-hour TTL managed by application

## Next Steps

1. **Create intelligent_guidance table** using the SQL above
2. **Run the test** to verify all three tables are working
3. **Commit the migration** to version control with:
   ```bash
   git add SUPABASE_MIGRATION_GUIDE.md
   git commit -m "docs: add Supabase migration guide for intelligent_guidance table"
   git push
   ```

## Troubleshooting

**Error: "Could not find the table 'public.intelligent_guidance' in the schema cache"**
- The table hasn't been created yet - run the SQL from Step 2 above
- Wait a moment for the schema cache to refresh
- Try the test again

**Error: "Column 'updated_at' doesn't exist"**
- The trigger function `update_updated_at_column()` wasn't created
- Check that the integrated_insights table SQL ran successfully first
- Verify in Supabase: **Functions** → Look for `update_updated_at_column`

**RLS Policies not applying**
- Ensure Row Level Security is ENABLED (you'll see a lock icon on the table in Table Editor)
- Check that at least one policy exists for SELECT, INSERT, UPDATE
