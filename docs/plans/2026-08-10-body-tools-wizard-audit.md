# Body Tools Wizard Audit — Plan

> **For the auditor:** Execute task-by-task. Each wizard task produces a findings block (evidence with `file:line`) that feeds the synthesis report. Checkbox syntax tracks progress.

**Goal:** Audit every wizard surfaced by `BodyToolsTab.tsx` ("body tools") across six axes — theory/practice, content, implementation, user gains, whether it works, UX — and produce a ranked, evidence-backed audit report.

**Scope authority:** `components/tabs/BodyToolsTab.tsx` is the source of truth for what counts as a Body tool. Ten unique wizards launch from it:

| # | Wizard ID (route) | Component | Est. size |
|---|-------------------|-----------|-----------|
| 1 | `integral-body-architect` | `components/wizards/IntegralBodyArchitectWizard.tsx` | 1,822 ln |
| 2 | `somatic` | `components/wizards/SomaticGeneratorWizard.tsx` | ? |
| 3 | `polyvagal-trainer` | `components/wizards/PolyvagalWizard.tsx` | ? |
| 4 | `dynamic-workout-architect` | `components/wizards/DynamicWorkoutArchitectWizard.tsx` | ? |
| 5 | `bioenergetics` | `components/wizards/BioenergeneticsWizard.tsx` (+ `BioenergeneticsSubWizard.tsx`) | ? |
| 6 | `sexology-coach` | `components/wizards/SexologyCoachWizard.tsx` (+ `sexology/` folder) | ? |
| 7 | `interoception` | `components/wizards/InteroceptionWizard.tsx` | ? |
| 8 | `somatic-cartography` | `components/wizards/SomaticCartographyWizard.tsx` (+ `somatic-cartography/` folder) | ? |
| 9 | `chronobiology` | `components/wizards/ChronobiologyProtocolWizard.tsx` | ? |
| 10 | `quantified-self` | `components/wizards/QuantifiedSelfWizard.tsx` | ? |

**Context notes (from recon):**
- Prior audit exists at `docs/wizard-quality-audit.md` (2026-04-05, D1–D4 rubric). Its module labels disagree with BodyToolsTab in places (ChronobiologyProtocolWizard → "Spirit", SexologyCoachWizard → "Spirit", PolyvagalWizard + InteroceptionWizard absent, MeditationWizard/AttachmentAssessmentWizard classified "Body" but not launched from BodyToolsTab). This audit treats BodyToolsTab as authoritative and flags discrepancies.
- A redesign plan exists for IBA: `docs/plans/2026-02-28-integral-body-architect-redesign.md` (INTAKE→BLUEPRINT_YANG→BLUEPRINT_YIN→SYNTHESIS→DELIVERY→REFLECTION→HANDOFF). Verify whether it was implemented.
- Shared infra: `hooks/useWizardDraft.ts`, `components/shared/WizardFrame` (per prior audit ~27 files missing it), `services/wizardSessionService.ts`, `services/ai/wizardPrompts.ts` + `wizardSchemas.ts`, `data/wizardProgressionMap.ts`, `constants.ts` `WIZARD_INSIGHT_POLICY`, `services/insightGenerator.ts`.

**Audit rubric (0–5 per axis; verdicts match prior doc scale: ≥4.5 Excellent · 3.5–4.4 Ship-ready · 2.5–3.4 Needs work · <2.5 Block):**

- **T — Theory/Practice:** Coherent, correctly-applied theory (ILP-aligned: distinct developmental function, practice arc grounding→core→integration, "what changes?" test). Grounded in legitimate tradition/research. No pseudoscience-as-fact slippage.
- **C — Content:** Depth and accuracy of copy, prompts, steps, educational material. Personalization quality. Specificity of AI prompts/schemas.
- **I — Implementation:** Flow completeness, TypeScript strictness, error handling, draft persistence (useWizardDraft), AI schema+prompt wiring, service-layer correctness, session save/load, insight generation registration.
- **G — User Gains:** What the user actually leaves with — artifact (plan, map, heatmap), awareness, habit, insight. Does the output feed the Intelligence Hub?
- **W — Works:** End-to-end function: launch wiring (BodyToolsTab → WizardRoutes → component), build health, tests, AI call path, persistence round-trip, history retrieval.
- **X — UX:** Ceremonial pacing (wizards are rituals, not forms), step navigation, clarity, mobile/responsive, a11y, Alchemical Void design integration (module accent OKLCH emerald, sacred geometry icons, no Lucide, dvh not vh).

**Systemic checks (apply to every wizard):** WizardFrame wrapper? useWizardDraft? Lucide imports? hard-coded hex? vh vs dvh? session saved via handler? insight registered in WIZARD_INSIGHT_POLICY? entry in WIZARD_PROGRESSION_MAP with moduleKey 'body'?

---

### Task 0: Inventory lock + support-file map

- [ ] Confirm the 10-wizard list against `BodyToolsTab.tsx` (done in recon).
- [ ] Map supporting services/types/tests per wizard (service file, types block, AI prompt/schema, data file, test file).
- [ ] Verify wiring: `WizardRoutes.tsx` case per wizard ID; handlers in parent hub; progression-map entries; insight-policy entries.

### Tasks 1–10: Per-wizard deep audit

For each wizard, gather evidence (with `file:line`) on:
1. Step flow and what each step does (quote the flow constants).
2. Theory/practice: what tradition/research underlies it; ILP arc present?
3. Content: read key copy/prompts; assess depth/accuracy; note generic or stale content.
4. Implementation: hooks, persistence, AI wiring, error handling, TODOs/stubs, session save path.
5. Works: build/test status, wiring completeness, AI call path, data round-trip.
6. UX: pacing, nav, mobile, a11y, design tokens, icons.
7. Cross-check prior audit score (if listed) + redesign plan status (IBA).

- [ ] Task 1: IntegralBodyArchitectWizard (+ `integralBodyArchitectService.ts`, `integralBodyPersonalization.ts`, `.integration.test.ts`, `tests/components/IntegralBodyArchitectWizard.smoke.test.tsx`, redesign plan verification)
- [ ] Task 2: SomaticGeneratorWizard (+ somatic service / prompt wiring)
- [ ] Task 3: PolyvagalWizard (+ `services/bodySafety.ts`, polyvagal service)
- [ ] Task 4: DynamicWorkoutArchitectWizard (+ `dynamicWorkoutArchitectService.ts`, smoke test)
- [ ] Task 5: BioenergeneticsWizard + BioenergeneticsSubWizard (+ `bioenergeneticsChatbotService.ts`, `bioenergeneticsSessionService.ts`)
- [ ] Task 6: SexologyCoachWizard + `sexology/` (+ `sexologyCoachService.ts`)
- [ ] Task 7: InteroceptionWizard (+ interoception service if any)
- [ ] Task 8: SomaticCartographyWizard + `somatic-cartography/` (OnboardingFlow, CheckInFlow, InquiryFlow, PatternJournal, GroundingPractice, BodyMapHeatMap, ZoneDetailPanel, OfflineTimer, constants, types)
- [ ] Task 9: ChronobiologyProtocolWizard (+ chronobiology service if any)
- [ ] Task 10: QuantifiedSelfWizard (+ `QuantifiedSelfDraft` types, service)

### Task 11: Empirical verification

- [ ] Run available smoke tests for IBA + DynamicWorkoutArchitect (`npm test` scoped or vitest on `tests/components/*.smoke.test.tsx`).
- [ ] Run `npm run build` (or type-check if build too heavy) — capture pass/fail per touched wizard.
- [ ] Note AI endpoint wiring status (openRouterService / aiCore) for AI-driven wizards.

### Task 12: Synthesis report

- [ ] Write `docs/2026-08-10-body-tools-wizard-audit.md` containing:
  1. Scope + method + rubric.
  2. Per-wizard section: six sub-scores, verdict, evidence, top issues (severity-tagged).
  3. Ranking table (avg score, ascending = priority).
  4. User-gains matrix (what each wizard gives the user).
  5. Cross-cutting findings (shared infra, systemic issues).
  6. Prioritized recommendations (P0/P1/P2).
  7. Discrepancy notes vs 2026-04-05 audit and vs IBA redesign plan.
- [ ] Keep the report self-contained; do NOT modify wizard code (audit only).

## Global Constraints

- Audit only — no code changes unless LO explicitly asks for fixes afterward.
- Evidence-first: every claim carries a `file:line` citation.
- Source of truth for scope: `BodyToolsTab.tsx`.
- Target repo: `AOS-auraos-next-audit` (sibling copy `AOS-claude-audit-prisma-...` exists; note drift if observed, don't audit it).
- Respect module boundaries per CLAUDE.md: do not propose moving tools across Shadow/Mind/Body/Spirit categories without explicit approval.
