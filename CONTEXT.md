# Current Task
Surfaced AXIS IndexedDB write failures to the UI (ticket from last session): `useAXISSessions` now exposes `saveError` + `clearSaveError`, AXISWizard renders a dismissible amber warning banner (EngramArchiveIcon) on all steps, and the mount-time stale-recovery write routes through the same error path. 5 new tests (4 hook + 1 anon synthesis mirror) — all passing. Build clean. Forum/admin test failures confirmed pre-existing via clean-tree stash run.

## Key Decisions
- `persistSessions` clears `saveError` on success — safe because every write persists the full session array, so a later success supersedes a failed snapshot
- Stale-recovery write (`writeSessions(recovered)`) reuses `persistSessions` instead of a silent `.catch(() => {})`
- Banner uses the wizard family's amber warning language (matches AXISSynthesis save-failure + AXISRPLBanner), sacred geometry icon, no new Lucide imports

## Next Steps
- Unify anonymous vs. authenticated synthesis storage paths through `saveSessionToSupabase` with IndexedDB fallback
- Fix `toBeInTheDocument` Jest DOM type resolution for clean `tsc` output
- Pre-existing red suites (forum, admin, PolyvagalWizard, smoke tests) need triage — 49 failures, none AXIS-related

## Relevant Files
- `components/wizards/AXIS/hooks/useAXISSessions.ts` — saveError state, SESSION_SAVE_ERROR export
- `components/wizards/AXIS/hooks/useAXISSessions.test.tsx` — new: error surfacing, recovery, dismiss, stale-write
- `components/wizards/AXIS/AXISWizard.tsx` — storage warning banner
- `components/wizards/AXIS/views/AXISSynthesis.test.tsx` — new anon-path failure mirror test
- `components/wizards/AXIS/AXISWizard.test.tsx` — mock updated with new hook fields
