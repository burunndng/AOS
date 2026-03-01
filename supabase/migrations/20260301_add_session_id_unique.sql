-- Add UNIQUE constraint on session_id to support ON CONFLICT upserts
ALTER TABLE public.wizard_sessions
ADD CONSTRAINT wizard_sessions_session_id_unique UNIQUE (session_id);
