# AuraOS — Context

## Current Task
Local persistence hardening is implemented: Reality Tunnel has one draft owner, and stale queued `aura-draft-*` writes are invalidated by cleanup. Remote schema drift remains unresolved.

## Key Decisions
- Reality Tunnel is parent-controlled through `useWizardState`; the child no longer creates a second `useWizardDraft` owner.
- `StorageManager` tracks a draft epoch; `useStorage` skips only stale deferred writes for `aura-draft-*` keys.
- No Supabase DDL was applied; remote `wizard_sessions` still requires schema-owner coordination and deduplication.

## Next Steps
- Review the local persistence diff and regression tests.
- Coordinate schema ownership before constraining remote `session_id`.
- Separate pre-existing full-suite and repository-wide lint failures from this change.
