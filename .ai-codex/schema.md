# Data model and schema reference

> **Status:** generated 2026-09-20 — may lag current code; verify against source before citing.

Aura OS stores app content, practice metadata, user state, and AI insights across local storage, Supabase/Postgres, and service-side persistence.

## Primary schema locations

- `supabase/` — project config and local Supabase assets
- `supabase_migrations/` — SQL migration history for database evolution
- `services/database.types.ts` — generated or hand-maintained database type definitions
- `services/supabaseClient.ts` — Supabase client bootstrap
- `services/schema/README.md` — schema service modularization notes
- `services/schema/` — modularized schema-related logic and service decomposition

## Data domains

- `constants.ts` and `types.ts` — central practice/module/domain model types
- `data/` — large content datasets for assessments, frameworks, journeys, and library material
- `services/insightDatabaseService.ts` — persisted insight storage
- `services/wizardSessionService.ts` — wizard session state persistence
- `services/wizardSessionLocalStore.ts` — local wizard-draft/session caching

## Typical persistence model

- Local storage is used for draft/session continuity and app-cache flows (`useWizardDraft`, `localStorage`, `localforage`)
- Supabase provides remote persistence and auth for higher-level app data
- AI outputs and wizard insights are validated with Zod and stored through service layers

## Schema-related conventions

- Use aligned types in `types.ts` and `services/database.types.ts` before introducing new persisted fields.
- Prefer service-level orchestration around data access rather than embedding database logic directly into UI components.
- Keep migration logic separate from app runtime code in `supabase_migrations/`.
