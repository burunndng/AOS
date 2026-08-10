# Mind Tools Wizard Audit — Plan

> **For the auditor:** Execute task-by-task. Each wizard task produces a findings block (evidence with `file:line`) that feeds the synthesis report. Checkbox syntax tracks progress.

**Goal:** Audit a randomly-selected half of the wizards surfaced by `MindToolsTab.tsx` ("mind tools") across six axes — theory/practice, content, implementation, user gains, whether it works, UX — and produce a ranked, evidence-backed audit report.

**Scope authority:** `components/tabs/MindToolsTab.tsx` is the source of truth for what counts as a Mind tool. It launches 25 entries: 24 wizards + 1 external link (`cobi4s` "CoBi4s Database" — opens external URL, not a wizard, excluded). **Sampling:** 12 of the 24 wizard IDs were picked via `python3 random.sample(ids, 12)` seeded `'2026-08-10'` (reproducible; excluded half listed below).

| # | Wizard ID (route) | Component | Tab section | Lines |
|---|-------------------|-----------|-------------|-------|
| 1 | `kegan` | `components/wizards/KeganAssessmentWizard.tsx` | Featured ("Begin here") | 561 |
| 2 | `phenomenon-mapper` | `components/wizards/PhenomenonMapperWizard.tsx` | Featured | 912 |
| 3 | `moral-reasoning` | `components/wizards/MoralReasoningWizard.tsx` | Structural Diagnostics | 1,040 |
| 4 | `4-quadrant-catalyst` | `components/wizards/FourQuadrantCatalystWizard.tsx` | Structural archive | 702 |
| 5 | `adaptive-cycle` | `components/wizards/AdaptiveCycleWizard.tsx` | Structural archive | 385 |
| 6 | `coherence-audit` | `components/wizards/CoherenceAuditWizard.tsx` | Structural archive | 488 |
| 7 | `ps` | `components/wizards/PerspectiveShifterWizard.tsx` | Cognitive Tools | 702 |
| 8 | `pm` | `components/wizards/PolarityMapperWizard.tsx` | Cognitive Tools | 993 |
| 9 | `bias` | `components/wizards/BiasDetectiveWizard.tsx` | Cognitive archive | 502 |
| 10 | `decision-wizard` | `components/wizards/DecisionWizard.tsx` | Cognitive archive | 859 |
| 11 | `epistemic-crucible` | `components/wizards/EpistemicCrucibleWizard.tsx` | Cognitive archive | 898 |
| 12 | `life-arch` | `components/wizards/LifeArchitectureWizard.tsx` | Standalone ("Life Architecture") | 1,244 |

**Excluded half (NOT audited by this plan, kept for a future pass):** `immunity-to-change`, `enneagram-compass`, `integral-practice-designer`, `so`, `examining-core-belief`, `role-alignment`, `eight-zones`, `biasfinder`, `defusion-lab`, `cbm-interpretation-lens`, `reality-tunnel`, `structure-of-feeling`.

**Context notes (from recon):**
- Prior audit exists at `docs/wizard-quality-audit.md` (2026-04-05, D1–D4 rubric). It covers 11 of the 12 sampled wizards (all except FourQuadrantCatalystWizard, which is absent). Module-label discrepancies: LifeArchitectureWizard classified "Body" in prior audit but launched from MindToolsTab. Out-of-sample but noted: IntegralPracticeDesignerWizard → "Spirit" and StructureOfFeelingWizard → "Spirit" in prior audit, both launched from MindToolsTab. This audit treats MindToolsTab as authoritative and flags discrepancies.
- Systemic gap observed: `data/wizardProgressionMap.ts` holds only 11 entries total, 2 with `moduleKey: 'mind'` (`bias`, `ps`) — 10 of the 12 sampled wizards have no progression entry.
- Systemic gap observed: `WIZARD_INSIGHT_POLICY` (`constants.ts`) has no entries for `kegan`, `4-quadrant-catalyst`, `adaptive-cycle`, `decision-wizard`, `epistemic-crucible`, `phenomenon-mapper`; entries exist for `ps`, `bias`, `pm`, `moral-reasoning`, `life-arch`, `coherence-audit`.
- `4-quadrant-catalyst` is launched from both MindToolsTab (Structural archive) and SpiritToolsTab — duplicate listing; check for conflicts/ambiguous module identity.
- No prior redesign plans exist for any sampled mind wizard (checked `docs/plans/`).
- Shared infra: `hooks/useWizardDraft.ts`, `components/shared/WizardFrame` (per prior audit ~27 files missing it), `services/wizardSessionService.ts`, `services/ai/wizardPrompts.ts` + `wizardSchemas.ts`, `data/wizardProgressionMap.ts`, `constants.ts` `WIZARD_INSIGHT_POLICY`, `services/insightGenerator.ts`.

**Audit rubric (0–5 per axis; verdicts match prior doc scale: ≥4.5 Excellent · 3.5–4.4 Ship-ready · 2.5–3.4 Needs work · <2.5 Block):**

- **T — Theory/Practice:** Coherent, correctly-applied theory (ILP-aligned: distinct developmental function, practice arc, "what changes?" test). Grounded in legitimate tradition/research (Kegan's constructive-developmental theory, Kohlberg/Gilligan moral development, AQAL, ACT defusion, polarity management, decision science, epistemology). No pseudoscience-as-fact slippage; watch pop-typeology flattening (esp. Kegan stage labels).
- **C — Content:** Depth and accuracy of copy, prompts, steps, educational material. Personalization quality. Specificity of AI prompts/schemas.
- **I — Implementation:** Flow completeness, TypeScript strictness, error handling, draft persistence (useWizardDraft), AI schema+prompt wiring, service-layer correctness, session save/load, insight generation registration.
- **G — User Gains:** What the user actually leaves with — artifact (stage profile, AQAL placement map, polarity chart, decision matrix, belief audit), awareness, habit, insight. Does the output feed the Intelligence Hub?
- **W — Works:** End-to-end function: launch wiring (MindToolsTab → WizardRoutes → component), build health, tests, AI call path, persistence round-trip, history retrieval.
- **X — UX:** Ceremonial pacing (wizards are rituals, not forms), step navigation, clarity, mobile/responsive, a11y, Alchemical Void design integration (module accent OKLCH blue `oklch(0.62 0.16 240deg)`, sacred geometry icons, no Lucide, dvh not vh).

**Systemic checks (apply to every wizard):** WizardFrame wrapper? useWizardDraft? Lucide imports? hard-coded hex? vh vs dvh? session saved via handler? insight registered in WIZARD_INSIGHT_POLICY? entry in WIZARD_PROGRESSION_MAP with moduleKey 'mind'?

---

### Task 0: Inventory lock + support-file map

- [x] Confirm the 12-wizard sample against `MindToolsTab.tsx` (done in recon) and against `WizardRoutes.tsx` case statements.
- [x] Map supporting services/types/tests per wizard (service file, types block, AI prompt/schema, data file, test file). Known so far: `services/keganService.ts`, `services/fourQuadrantService.ts`, `services/adaptiveCycleService.ts`, `services/biasDetectiveService.ts`, `services/perspectiveShifterService.ts`; NO dedicated service files found for `pm`, `moral-reasoning`, `life-arch`, `decision-wizard`, `epistemic-crucible`, `phenomenon-mapper`, `coherence-audit` — verify how they wire AI (generic `wizardPrompts.ts`/`wizardSchemas.ts`? inline?).
- [x] Verify wiring: `WizardRoutes.tsx` case per wizard ID; handlers in parent hub; progression-map entries (expect 2/12 present); insight-policy entries (expect 6/12 present).

### Tasks 1–12: Per-wizard deep audit

For each wizard, gather evidence (with `file:line`) on:
1. Step flow and what each step does (quote the flow constants).
2. Theory/practice: what tradition/research underlies it; ILP arc present?
3. Content: read key copy/prompts; assess depth/accuracy; note generic or stale content.
4. Implementation: hooks, persistence, AI wiring, error handling, TODOs/stubs, session save path.
5. Works: build/test status, wiring completeness, AI call path, data round-trip.
6. UX: pacing, nav, mobile, a11y, design tokens, icons (Mind blue accent system).
7. Cross-check prior audit score (where listed in 2026-04-05 doc).

- [x] Task 1: KeganAssessmentWizard (+ `services/keganService.ts`, `tests/components/KeganAssessmentWizard.fixes.test.tsx`, `tests/components/KeganAssessmentWizard.smoke.test.tsx`; prior audit avg 4.00)
- [x] Task 2: PhenomenonMapperWizard (AI wiring, no dedicated service found; prior audit avg 4.75)
- [x] Task 3: MoralReasoningWizard (+ `tests/components/MoralReasoningWizard.smoke.test.tsx`; prior audit avg 5.00)
- [x] Task 4: FourQuadrantCatalystWizard (+ `services/fourQuadrantService.ts`; flag duplicate listing in SpiritToolsTab; ABSENT from prior audit — score fresh)
- [x] Task 5: AdaptiveCycleWizard (+ `services/adaptiveCycleService.ts`; prior audit avg 4.00)
- [x] Task 6: CoherenceAuditWizard (AI wiring; prior audit avg 3.50)
- [x] Task 7: PerspectiveShifterWizard (+ `services/perspectiveShifterService.ts`; prior audit avg 4.50)
- [x] Task 8: PolarityMapperWizard (+ `tests/components/PolarityMapperWizard.smoke.test.tsx`; prior audit avg 3.75)
- [x] Task 9: BiasDetectiveWizard (+ `services/biasDetectiveService.ts`; prior audit avg 3.25 ⚠️)
- [x] Task 10: DecisionWizard (AI wiring; prior audit avg 4.38)
- [x] Task 11: EpistemicCrucibleWizard (AI wiring; prior audit avg 4.75)
- [x] Task 12: LifeArchitectureWizard (largest sampled file; prior audit avg 3.13 ⚠️ and misclassified "Body" — verify module wiring is actually 'mind' end-to-end)

### Task 13: Empirical verification

- [x] Run available smoke/fix tests for Kegan, MoralReasoning, PolarityMapper (`npm test` scoped or vitest on `tests/components/*.test.tsx`).
- [x] Run `npm run build` (or type-check if build too heavy) — capture pass/fail per touched wizard.
- [x] Note AI endpoint wiring status (openRouterService / aiCore) for AI-driven wizards.

### Task 14: Synthesis report

- [x] Write `docs/2026-08-10-mind-tools-wizard-audit.md` containing:
  1. Scope + method (incl. random-sampling method/seed + excluded half) + rubric.
  2. Per-wizard section: six sub-scores, verdict, evidence, top issues (severity-tagged).
  3. Ranking table (avg score, ascending = priority).
  4. User-gains matrix (what each wizard gives the user).
  5. Cross-cutting findings (shared infra, systemic issues — esp. 10/12 missing progression entries, 6/12 missing insight-policy entries).
  6. Prioritized recommendations (P0/P1/P2).
  7. Discrepancy notes vs 2026-04-05 audit (LifeArchitectureWizard module label, FourQuadrantCatalystWizard absence).
- [x] Keep the report self-contained; do NOT modify wizard code (audit only).

## Global Constraints

- Audit only — no code changes unless LO explicitly asks for fixes afterward.
- Evidence-first: every claim carries a `file:line` citation.
- Source of truth for scope: `MindToolsTab.tsx`; sampling is fixed (seed documented) — do not swap wizards in/out without LO approval.
- Target repo: `AOS-auraos-next-audit` (sibling copy `AOS-claude-audit-prisma-...` exists; note drift if observed, don't audit it).
- Respect module boundaries per CLAUDE.md: do not propose moving tools across Shadow/Mind/Body/Spirit categories without explicit approval (flag the `4-quadrant-catalyst` dual-listing and prior-audit module labels as discrepancies only).
