-- =====================================================================
-- Somatic Cartography tables
-- Created: 2026-03-29
-- =====================================================================

-- somatic_user_safety_profile: one row per user
-- Stores access level, silhouette preference, AI toggle, adverse flags, pacing state.

create table if not exists somatic_user_safety_profile (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid references auth.users(id) on delete cascade not null unique,
  access_level            text not null default 'standard'
                            check (access_level in ('standard', 'inquiry_paused', 'support_referred')),
  onboarding_completed_at timestamptz,
  silhouette_preference   text not null default 'front_back'
                            check (silhouette_preference in ('front_only', 'front_back', 'text_list')),
  ai_enabled              boolean not null default true,
  adverse_session_flags   text[] not null default '{}',
  inquiry_dismiss_count   integer not null default 0,
  last_inquiry_at         timestamptz,
  screening_answers       jsonb,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

alter table somatic_user_safety_profile enable row level security;

create policy "Users own their somatic safety profile"
  on somatic_user_safety_profile for all
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------

-- somatic_body_map_entries: one completed daily check-in per row
-- marks column is a JSON array of ZoneMark objects: { zone, intensity, depth, qualities, note? }

create table if not exists somatic_body_map_entries (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references auth.users(id) on delete cascade not null,
  completed_at        timestamptz not null default now(),
  context_tags        text[] not null default '{}',
  overall_intensity   integer check (overall_intensity between 1 and 10),
  marks               jsonb not null default '[]',
  nothing_notable     boolean not null default false,
  free_text           text,
  post_session_state  text
                        check (post_session_state in (
                          'settled', 'energized', 'neutral',
                          'stirred_up', 'foggy', 'disconnected'
                        )),
  linked_insight_id   text,
  created_at          timestamptz not null default now()
);

alter table somatic_body_map_entries enable row level security;

create policy "Users own their somatic body map entries"
  on somatic_body_map_entries for all
  using (auth.uid() = user_id);

create index if not exists somatic_body_map_entries_user_completed
  on somatic_body_map_entries (user_id, completed_at desc);

-- -----------------------------------------------------------------------

-- somatic_inquiry_sessions: one completed/abandoned inquiry session per row

create table if not exists somatic_inquiry_sessions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references auth.users(id) on delete cascade not null,
  started_at          timestamptz not null,
  completed_at        timestamptz,
  anchor_zone         text,
  offline_duration_ms integer,
  completed_here      boolean not null default false,
  post_session_state  text
                        check (post_session_state in (
                          'settled', 'energized', 'neutral',
                          'stirred_up', 'foggy', 'disconnected'
                        )),
  linked_insight_id   text,
  created_at          timestamptz not null default now()
);

alter table somatic_inquiry_sessions enable row level security;

create policy "Users own their somatic inquiry sessions"
  on somatic_inquiry_sessions for all
  using (auth.uid() = user_id);

create index if not exists somatic_inquiry_sessions_user_started
  on somatic_inquiry_sessions (user_id, started_at desc);

-- -----------------------------------------------------------------------

-- somatic_inquiry_steps: step-level content within an inquiry session

create table if not exists somatic_inquiry_steps (
  id                uuid primary key default gen_random_uuid(),
  session_id        uuid references somatic_inquiry_sessions(id) on delete cascade not null,
  user_id           uuid references auth.users(id) on delete cascade not null,
  step_code         text not null check (step_code in ('I1', 'I2', 'I3')),
  notes             text,
  offline_start_at  timestamptz,
  offline_return_at timestamptz,
  created_at        timestamptz not null default now()
);

alter table somatic_inquiry_steps enable row level security;

create policy "Users own their somatic inquiry steps"
  on somatic_inquiry_steps for all
  using (auth.uid() = user_id);
