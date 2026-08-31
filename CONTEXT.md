# AuraOS — Context

## Current Task
Git lineage rescue complete: orphan `wizard-persistence-fixes` work merged onto the advanced lineage as `rescue/wizard-persistence-v2`.

## Key Decisions
- `wizard-persistence-fixes-on-claude-audit-prisma` was the most advanced branch (all of main + PRs #1151–54 + wizard fixes)
- 7 unique orphan commits cherry-picked onto it with zero conflicts; session work (translation engine, supabase auth) committed in 3 logical commits on top
- `backup/orphan-aug29-session` preserves the pre-rescue state — nothing lost

## Next Steps
- Push `rescue/wizard-persistence-v2` to origin (this box has no GitHub creds — LO pushes)
- Open PR to `main`; after merge, delete `wizard-persistence-fixes`, both `-on-*` siblings, and stale `claude/*` branches
- Supabase project still PAUSED — restore from dashboard, paste anon key into `.env.local`, regenerate `database.types.ts`
- **B3 (GoldenShadowWizard crisis detection) — STOPPED by LO decision. Will NOT be finished. Update docs accordingly.**
