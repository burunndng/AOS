# AuraOS — Context

## Current Task
2026-12-09: Batch 4 implemented on branch `batch4-review-integrity` (from `35c125c8`): CBM weekly review payload/output made honest (descriptive counts, no fabricated quadrant/hardest-scenario, output claim screen), local CBM store no longer overwrites history on a failed read, and isolation/failure-injection test coverage added. Plan: `~/.commandcode/plans/auraos-batch4-wizard-insight-integrity.md`. Type-check, build, changed-file lint and full suite pass (793/794; the 1 dashboard first-session failure is pre-existing order-dependent flakiness, reproduced on the untouched baseline).
Batch 3 (free-only OpenRouter routing) is merged on `batch3-free-chat` (`76757bd8`) but not yet in canonical `main`.

## Key Decisions
- AI review sends only what was observed (choice counts per session, optional reflection), never derived trait-like fields; generated text is screened by a documented heuristic before display; validation failures degrade to the unchanged "review unavailable" copy.
- Local CBM store mirrors Batch 2's strict-read + serialized mutation pattern; a failed read returns false and never writes, so history cannot be collapsed to a singleton.
- `CbmWeeklyReviewAI` is now legacy-read-only; new writes and reads use `ExerciseReviewOutput` via `cbmWeeklyReviewSchema`.

## Next Steps
- Apply/verify `20261209_cbm_session_completion_id.sql` in the deployed Supabase project before wizard deployment (operator); verify deletion with a seeded test account.
- Merge Batch 3 (`batch3-free-chat`) into canonical `main`, then integrate Batch 4 on top and re-run gates.
- Browser automation unavailable: mobile/keyboard/screen-reader and live-auth account-switch checks not verified; human usability pilot remains pending.
- Deployed-schema preflight requires operator access; production-equivalent deletion verification (companion §6.4) still pending.
