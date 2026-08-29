-- cbm_profiles: one row per user, created on first visit
create table cbm_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade unique,
  bias_fingerprint jsonb not null,   -- BiasFingerprint interface
  current_phase integer not null default 1,
  session_count integer not null default 0,
  last_session_at timestamptz,
  streak integer not null default 0,
  seen_scenario_ids text[] not null default '{}',  -- for repetition prevention
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table cbm_profiles enable row level security;
create policy "Users own their CBM profile"
  on cbm_profiles for all using (auth.uid() = user_id);

-- cbm_sessions: one row per completed training session
create table cbm_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  session_number integer not null,
  phase integer not null default 1,
  trials jsonb not null,             -- TrialMetrics[]
  accuracy_score numeric not null,   -- 0–1, accuracy-only for MVP
  quadrant_scores jsonb not null,    -- QuadrantScores
  reflection_text text,              -- nullable, skippable
  created_at timestamptz default now()
);

alter table cbm_sessions enable row level security;
create policy "Users own their CBM sessions"
  on cbm_sessions for all using (auth.uid() = user_id);

-- cbm_weekly_reviews: one row per completed weekly review
create table cbm_weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  week_number integer not null,
  sessions_included uuid[] not null,
  review_data jsonb not null,        -- WeeklyReviewData
  ai_review jsonb not null,          -- CbmWeeklyReviewAI
  created_at timestamptz default now()
);

alter table cbm_weekly_reviews enable row level security;
create policy "Users own their CBM reviews"
  on cbm_weekly_reviews for all using (auth.uid() = user_id);
