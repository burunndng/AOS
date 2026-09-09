# AuraOS — Context

## Current Task
Shadow wizard audit + Intelligence Hub query fixes complete; type-check restored to 0 errors; committed for push.

## Key Decisions
- saveSession P0 was already fixed (local-first, discriminated result) — verified, not re-implemented
- MemoryRecon draft persistence already exists via parent `memoryReconDraft` key; no second draft source added
- Lucide sweep + WizardFrame retrofits (IFS/MourningField) deferred — need utility-glyph mapping decision first

## Next Steps
- Intel Hub deeper audit: worker fallback, 24h TTL staleness, insight write→read round-trip
- Handlers in `useWizardHandlers.ts` still fire-and-forget saveSession results (low risk, local-first)
- Supabase project still PAUSED — restore from dashboard, paste anon key into `.env.local`, regenerate `database.types.ts`
- **B3 (GoldenShadowWizard crisis detection) — STOPPED by LO decision. Will NOT be finished.**
