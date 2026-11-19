# AuraOS — Context

## Current Task
Re-entry sprint (2026-11-19) complete: canonical checkout confirmed (branch @ `97a9db4d` + 4 new commits), docs refreshed, baseline cataloged, admin test cluster fixed. Full suite green (97 files / 695 tests); build + type-check pass.

## Key Decisions
- Orphaned `components/admin/tabs/` (dead since audit `3a9c54bc`) deleted; `AdminPanel.test.tsx` rewritten against the live monolith; 3 stale wizard snapshots refreshed (cosmetic diffs verified).
- 10 root audit reports now live in `docs/audits/` with historical banners; package name is `auraos`; stale worktree + zip carry OLD markers.
- Remaining red: `lint:strict` = 147 `lucide-react` warnings across 146 files (118 `components/`, 28 `src/`) — sweep vs exception undecided.

## Next Steps
- Owner decision: Lucide icon sweep (146 files, mechanical, `docs/icon-mapping.md` exists) vs documented exception.
- Supabase remote `wizard_sessions` schema drift — coordinate with DB owner (dedup before uniqueness migration).
- Draft-key `aura-*` renames stay deferred pending migration-shim decision.
