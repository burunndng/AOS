# AuraOS — Context

## Current Task
Second-pass documentation audit completed: current architecture, model routing, design tokens, and historical-document labels were aligned.

## Key Decisions
- WizardFrame takes optional `loadingMessage`/`loadingSubmessage` but never invents draft state — persistence stays wizard-owned
- Shared `AiCard` keeps per-wizard label copy (`MIRROR` in 3-2-1, `Guide` elsewhere); consolidation must not silently rewrite ritual language
- ESLint Lucide rule is `warn` until historical debt migrates; `lint:strict` (zero warnings) is the WS3 gate
- CLAUDE.md now documents current source-of-truth files, Supabase/local fallback boundaries, route registries, and model routing
- README.md and docs/README.md provide the current repository/documentation map
- PRODUCT.md and DESIGN.md now avoid stale wizard counts and use the current Mind/Spirit accent system
- Historical audit/proposal documents are explicitly labeled and no longer present old constraints as current architecture
- CheckoutReturn payment-verification spinner fixed: replaced `border-t-2` CSS spinner with `AOSClockIcon` + `animate-pulse-gentle` per AuraOS contemplative motion spec (1.5px stroke, currentColor, module accent)
- EmptyState component created at `components/shared/EmptyState.tsx` with sacred geometry icons, module accent glow, useReducedMotion guard
- Catbox.moe URLs migrated to Supabase Storage with env-var override pattern across 8 files
- PRODUCT.md and DESIGN.md created as canonical design system documentation
- Icon mapping document created at `docs/icon-mapping.md` (100+ entries) for the remaining icon sweep batches

## Next Steps
- Continue code cleanup only when behavior changes are requested; documentation now has a defined source-of-truth hierarchy
- Remaining icon sweep: historical `lucide-react` imports still exist; use `docs/icon-mapping.md` for migration batches
- Keep historical audits under `docs/` and label future snapshots with their date and status
