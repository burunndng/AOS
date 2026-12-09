-- Idempotent CBM session saves: a client-generated completion id makes retries
-- and double-clicks converge on one row instead of duplicating a session.
alter table cbm_sessions add column if not exists completion_id text;
update cbm_sessions set completion_id = gen_random_uuid()::text where completion_id is null;
alter table cbm_sessions alter column completion_id set not null;

create unique index if not exists cbm_sessions_owner_completion_unique
  on cbm_sessions (user_id, completion_id);

-- Rollback:
-- drop index if exists cbm_sessions_owner_completion_unique;
-- alter table cbm_sessions drop column if exists completion_id;
