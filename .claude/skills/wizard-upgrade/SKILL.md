# Wizard Upgrade Pipeline

Full autonomous audit → plan → implement → build → push cycle for any AOS wizard.

## Usage

```
/wizard-upgrade [WizardName]
```

Example: `/wizard-upgrade DecisionWizard`

---

## Pipeline

### Phase 1 — Audit

Read `src/components/wizards/[WizardName].tsx` plus any related service files, prompt files, and Zod schemas.

Evaluate across these dimensions:

1. **ILP Practice Alignment** — Does the wizard follow genuine Integral Life Practice principles? Are all four quadrants (I/We/It/Its) engaged? Are somatic, shadow, and contemplative elements present where appropriate?
2. **Accessibility** — ARIA labels, keyboard navigation, focus management, color contrast, touch targets (44px min)
3. **UX Flow** — Clear step progression, meaningful transitions, no dead ends, helpful empty/error states
4. **Error Handling** — AI call failures have fallbacks, Zod parse errors are caught, network errors surface gracefully
5. **Code Quality** — No `any` types, no Lucide icons, uses `callGrokThenAIJson` with proper fallback chain, draft persistence via `useWizardDraft`, insight registration in constants.ts + insightGenerator.ts

Output a numbered improvement list sorted by impact (P0 blockers first, then P1 polish, then P2 nice-to-haves).

---

### Phase 2 — Implement

Implement ALL improvements from the audit without asking for approval. Rules:

- **After every file edit**, run `npm run build`. If it fails, fix the error before touching any other file.
- Never use Lucide icons — use `getIconComponent()` from `../../../../.claude/lib/iconMap`
- Match the dark Alchemical Void aesthetic — reference existing wizard styles before writing new CSS
- Do not reorganize the wizard across Spirit/Shadow/Mind/Body category boundaries
- If adding new AI response fields, update all three: Zod schema + JSON template + fallback object
- If registering a new insight type, update both `WIZARD_INSIGHT_POLICY` in constants.ts AND `InsightGenerationInput.wizardType` union in insightGenerator.ts

Use parallel subagents for independent changes (e.g. prompt improvements vs UI fixes vs type fixes) when changes don't share files.

---

### Phase 3 — Ship

1. Run `npm run build` one final time — must pass clean
2. Run `git status` — only stage files related to this wizard
3. Commit with message: `feat([wizard-name]): [summary of improvements]`
4. Push to branch: `improve/[wizard-name]`
5. Output a summary table of all changes made, grouped by audit dimension

---

## Project Conventions (always apply)

- AI calls: `callGrokThenAIJson(name, prompt, undefined, zodSchema)` — Grok → MiMo → Qwen fallback
- Draft hook: `useWizardDraft('aura-draft-[wizard-name]')`
- Icons: `SacredGeometryIcons` only — accepts `size`, `className`, `color` props only
- No crisis/safety banners unless content is Shadow or Spirit category
- Supabase client: `services/supabaseClient.ts` — never Prisma
