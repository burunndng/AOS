---
paths:
  - "**/wizards/**"
  - "**/Wizard*.tsx"
  - "**/WizardFrame*"
  - "**/useWizardDraft.ts"
  - "components/shared/**"
---

# Wizard Contracts

Before editing any wizard, open and apply:
- `components/wizards/[Target].tsx` — the actual file
- `components/WizardRoutes.tsx` — registration pattern
- `components/shared/WizardFrame.tsx` — wrapper contract
- `hooks/useWizardDraft.ts` — persistence (`aura-*` keys, 75-session trim)
- `services/ai/wizardSchemas.ts` — Zod shape for insight output

**Property preservation (non-negotiable):**
- `WizardFrame` owns rendering + `loadingMessage`/`loadingSubmessage`; it
  *never* invents draft state — persistence stays wizard-owned.
- All hooks before early returns.
- Shared components keep per-wizard labels: AiCard `MIRROR` in ThreeTwoOne,
  `Guide` elsewhere. Never normalize ritual labels during consolidation.
- AI insight prompts reflect the domain faithfully; JSON outputs always
  Zod-validate; prompts include concrete example values.
- Draft keys follow `aura-*`.

**When a new practice appears:** place it by precedent in
`constants.ts`/`WizardRoutes.tsx`; state the judgment in the response. Then
build only the target wizard; no companion refactors.
