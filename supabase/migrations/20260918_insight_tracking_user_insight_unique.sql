DO $$
BEGIN
  IF to_regclass('public.insight_tracking') IS NOT NULL
    AND NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'insight_tracking_user_insight_unique'
        AND conrelid = 'public.insight_tracking'::regclass
    ) THEN
    ALTER TABLE public.insight_tracking
      ADD CONSTRAINT insight_tracking_user_insight_unique
      UNIQUE (user_id, insight_id);
  END IF;
END
$$;
