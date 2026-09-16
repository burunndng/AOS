# AuraOS — Context

## Current Task
All tasks from the dual-agent consolidation completed and pushed to `fix/translation-status-supabase-verify`. Build clean, type-check has 1 pre-existing error, 29 targeted tests green.

## Key Decisions
- WizardFrame takes optional `loadingMessage`/`loadingSubmessage` but never invents draft state — persistence stays wizard-owned
- Shared `AiCard` keeps per-wizard label copy (`MIRROR` in 3-2-1, `Guide` elsewhere); consolidation must not silently rewrite ritual language
- ESLint Lucide rule is `warn` until historical debt migrates; `lint:strict` (zero warnings) is the WS3 gate
- CLAUDE.md typography corrected to the real stack: Cormorant Garamond + IBM Plex Sans + JetBrains Mono
- CheckoutReturn payment-verification spinner fixed: replaced `border-t-2` CSS spinner with `AOSClockIcon` + `animate-pulse-gentle` per AuraOS contemplative motion spec (1.5px stroke, currentColor, module accent)
- EmptyState component created at `components/shared/EmptyState.tsx` with sacred geometry icons, module accent glow, useReducedMotion guard
- Catbox.moe URLs migrated to Supabase Storage with env-var override pattern across 8 files
- PRODUCT.md and DESIGN.md created as canonical design system documentation
- Icon mapping document created at `docs/icon-mapping.md` (100+ entries) for the remaining icon sweep batches

## Next Steps
- Browser-verify: Gate invalid-code path, draft resume, AI-failure recovery, reduced motion, 360/800/1440px
- Pre-existing debt untouched: FrameworkEncyclopedia `style`-prop type error, 6 admin test files, Supabase RLS/RPC hardening
- Remaining icon sweep: ~80 files still import lucide-react; eslint.config.js `no-restricted-imports` rule will prevent new violations; batch migration using `docs/icon-mapping.md`
