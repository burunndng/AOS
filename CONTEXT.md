# AuraOS — Context

## Current Task
Re-entry after ~2 months idle (2026-11-19): canonical checkout confirmed (this branch @ `97a9db4d`; stale intel-reading worktree renamed `-OLD`, merged via PR #1183). Documentation refresh + baseline catalog complete; no source-code changes yet.

## Key Decisions
- Canonical workspace is this checkout; worktree and Sep-20 zip carry OLD markers; root audits live in `docs/audits/`.
- Baseline recorded in STATUS.md: type-check/build pass; `lint:strict` = 147 Lucide warnings (146 files); 18 failing tests in 9 files (3 stale snapshots + 15 admin).
- `PRODUCT.md` AI row now matches `config/modelConfig.ts` (proxy → DeepSeek V4.1 Flash + free/Zen chain); package name is `auraos`.

## Next Steps
- Phase B: triage 15 admin test failures; refresh 3 wizard snapshots; decide Lucide sweep (146 files) vs documented exception.
- Supabase remote `wizard_sessions` schema drift — coordinate with DB owner after A+B.
- Draft-key `aura-*` renames stay deferred pending migration-shim decision.
