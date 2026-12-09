# AuraOS — Context

## Current Task
2026-12-09: Batch 2 first-session journey implemented (deployment unverified): dashboard example/personal exercise, editable summary, account-scoped browser saves and optional return outcomes. Plan: `~/.commandcode/plans/auraos-batch2-first-session-journey.md`. Build, type-check, changed-file lint and 110 files / 762 tests pass.
Batch 1 remains pushed at `de8abf91`: deletion wiring, idempotent CBM saves, truthful reviews and sign-out draft isolation. Plan: `~/.commandcode/plans/auraos-batch1-trust-data-integrity.md`.

## Key Decisions
- Batch 2 is AI-free and explicitly device-only; anonymous exploration stays in memory, saving requires auth, framework routes remain intact. Versioned records use existing owner-keyed local sessions; strict reads and serialized mutations prevent overwrite-on-read-failure and concurrent data loss.
- Billing remains disabled (`BILLING_ENABLED = false`, tier free, promo endpoint 410); AXIS high-risk input remains blocked before provider calls with persistent purple SafetyBanner.
- Deletion retains verified owner inventory, paginated storage, partial outcomes and bearer verification; auth last. CBM uses completion-ID uniqueness and profile reconciliation; review facts computed or omitted, no trait claims.

## Next Steps
- Apply/verify `20261209_cbm_session_completion_id.sql` in the identified deployed Supabase project before wizard deployment; verify deletion with a seeded test account. No Batch 2 schema migration.
- Browser automation unavailable (`agent-browser` not installed): mobile/keyboard/screen-reader and live-auth account-switch checks not verified; human usability pilot remains pending. Automated save/reload/review and account-isolation tests pass.
- Deployed-schema preflight requires operator access; shared rate limits/model-routing bounds pending schema/config; bundle reduction pending product decision. Cross-device first-session sync is deliberately out of scope.
