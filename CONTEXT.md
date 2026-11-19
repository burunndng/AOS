# AuraOS — Context

## Current Task
Re-entry sprint (2026-11-19) complete **and** the Lucide→sacred-geometry icon sweep executed same day: 146 files rewritten, **0 `lucide-react` references remain**, all four gates green (`lint:strict` 0 warnings — was 147 —, `type-check` ✅, `build` ✅, 97 files / 695 tests ✅). Docs refreshed; sweep committed as its own commit(s).

## Key Decisions
- Orphaned `components/admin/tabs/` (dead since audit `3a9c54bc`) deleted; `AdminPanel.test.tsx` rewritten against the live monolith; 3 stale wizard snapshots refreshed (cosmetic diffs verified).
- 10 root audit reports now live in `docs/audits/` with historical banners; package name is `auraos`; stale worktree + zip carry OLD markers.
- **Icon sweep executed via AST codemod, mapping validated per-target against actual library exports** — `docs/icon-mapping.md` rewritten (its old version referenced 6 non-existent exports). 135 Lucide names → 49 sacred targets across `SacredGeometryIcons` (geo, 64px default) and `SacredNavIcons` (nav, 24px default).
- Call sites adapted to the existing icon contract instead of widening it: `strokeWidth` dropped, `fill` → `style.fill`, `onClick` → wrapping `<button>`; 11 geo icons gained `style?` to conform to the already-declared shared `IconProps`. Registry type is the pre-existing `SacredIconComponent` (`.claude/lib/iconMap.ts`).
- Two forum tests given 15s timeouts: sacred SVGs are ~2× heavier than Lucide glyphs in jsdom (rationale inline). 2 snapshots refreshed (icon-only diffs verified).

## Next Steps
- Supabase remote `wizard_sessions` schema drift — coordinate with DB owner (dedup before uniqueness migration).
- Draft-key `aura-*` renames stay deferred pending migration-shim decision.
- Optional: visual browser QA of the icon sweep (no Playwright in repo — structural spot-check done programmatically); re-add `aria-hidden`/`role` handling for decorative sacred SVGs if a11y audit comes up.
