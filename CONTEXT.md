# Current Task
Audit-fix session complete: P0 credential leak, model fallback, embeddings whitelist, and all 62 pre-existing test failures fixed. Full suite green (632 passed, 13 skipped, 0 failed).

## Key Decisions
- Commits: `d01d5c33` (credential strip), `ee32650e` (model fallback), `842b5d00` (embeddings whitelist), `21e20e31` (23 wizard/insight tests), `1beb09d5` (forum cluster), `6875156c` (admin cluster + ForumTab)
- Model fallback routes through `PRIMARY_MODELS.DEEPSEEK_V3_2`; embeddings locked to `openrouter/free` with proxy whitelist rejection
- Test-utils: never add shared Auth/Insights providers — existing tests use `vi.mock` without default export; fix per-test instead
- user-event v14 `setup()` replaces `navigator.clipboard` unconditionally; `vi.stubEnv` must run in `vi.hoisted` for module-load-time env capture
- ForumTab `loadThreads` gained error state + retry UI (was stuck on loading forever on failure)

## Next Steps
- 13 skipped tests remain `it.skip`-documented (PostCard Like→ReactionBar, ThreadView TiptapEditor, etc.)
- Unrelated pre-existing working-tree changes untouched: TabRoutes.tsx, TrackerTab.tsx, useWizardHandlers.ts, database.types.ts, journey* files
- Earlier IFS wizard follow-ups: surface `adverseFlag` in insights/dashboard; IFS SME review before rollout
