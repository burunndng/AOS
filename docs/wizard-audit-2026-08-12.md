# AOS Wizard Audit — Prioritized Report

_Generated: 2026-08-12_
_Scope: every user-visible Mind / Body / Shadow / Spirit wizard, plus the premium AXIS flow. Sources: `/work/components/WizardRoutes.tsx` (71 route cases), the four module ToolsTabs, shared hooks/services, and three completed sub-agent audits (AXIS, Somatic Body, Extended Body/Sexology). No wizard behavior files were authored/modified during this audit._

⚠️ Note: the file date above is the project today's-date value. The original report was created 2026-04-05 per its preamble. Confirm `docs/wizard-quality-audit.md` freshness before quoting older scores.

> **UPDATE — B3 ABANDONED (2026-08-29):** LO stopped the crisis detection fix (`GoldenShadowWizard.tsx` never calls `detectCrisisLevel`). It will NOT be finished. See `.dual-graph/context-store.json`, `CONTEXT.md`, `LEARNINGS.md`.

## Verification baseline

| Check | Result |
|-------|--------|
| `npm run build` | PASS (4,931 modules; PWA). Warnings: stale Browserslist, mixed static/dynamic import of `data/ilpGraphQuizes.ts`, CSS `"file"` property, >1.8 MB chunk. |
| `npm run type-check` | **FAIL** (~112 errors). Leaders: `WizardRoutes.tsx` 67, `forumService.ts` 11, `practice-interactive/PracticeSession.tsx` 8, `keganService.ts` 5, `ArchetypalContemplationWizard.tsx` 5. |
| Vitest (sample) | 39 passed / 1 failed. The failure is a stale IFS snapshot (`tests/components/IFSWizard.smoke.test.tsx:170`) because the intro screen now shows a "settledness" gauge. |

## How findings are grouped

- **Systemic (applies across many wizards):** the root cause of clusters of per-wizard symptoms.
- **Per-wizard:** defects scoped to a single wizard; file:line verified manually or via sub-agent trace (sub-agent lines are cited directly and were confirmed against source where the report indicates "verified").

---

## S0 — SYSTEMIC — Persistence / data flow

1. **`wizardSessionService.saveSession` never throws; it returns `false` on error.**
   `services/wizardSessionService.ts:45-62`. Every caller (`useWizardHandlers.ts` handle*Session + direct-save wizards `InnerCompassWizard.tsx:333`, `MourningFieldWizard.tsx:264`, `GoldenShadowWizard.tsx:795`, `GenerativityMapWizard.tsx:470`, `EnneagramCompassWizard.tsx:755`, `ExaminingCoreBeliefWizard.tsx:249`, `RelationalBlueprintWizard.tsx:571`, `FourQuadrantCatalystWizard.tsx:226`, `DefusionLabWizard.tsx:369`, `PolyvagalWizard.tsx:179`, `EpistemicCrucibleWizard.tsx:437`, `DailyCheckinWizard.tsx:283`, `ReturnOfRitualWizard.tsx:278`, `QuantifiedSelfWizard.tsx:353`, `InteroceptionWizard.tsx:608`, `ChronobiologyProtocolWizard.tsx:628`, `ContemplativeInquiryWizard.tsx:523`, `TonglenWizard.tsx:488`) treats only thrown exceptions as failure. A returned `false` is indistinguishable from success → **every Supabase write failure is invisible to the user.**
   _Fix: make `saveSession` throw on error (or return a discriminated result), and have all handoffs branch on the actual outcome before clearing drafts / navigating back._

2. **Completion handlers call `navigateBack()` before persistence resolves.**
   `useNavigation.ts:44-62`; pattern in `useWizardHandlers.ts:90`,`:150`,`:210`,`:266`,`:319`,`:371`,`:431`,`:482`,`:539`,`:594`,`:650`,`:722`,`:801`,`:1051`,`:1123`,`:1362`,`:1439`,`:1464`,`:1523`,`:1701`,`:1804`. If the unhandled-rejection path triggers, the wizard is already popped and the user has no retry surface.

3. **`useWizardDraft` clears drafts on unmount/close unconditionally.**
   `hooks/useWizardDraft.ts:32-34`. Draft "recovery" therefore only works on a hard refresh (via `StorageManager`), not on a normal back-navigation that re-mounts the wizard. Verified in Polyvagal (`PolyvagalWizard.tsx:209`) and GoldenShadow (`handleClose` → `onClose()` keeps the draft, but `handleFinish` clears it first).

---

## P0 — Silent data loss / broken persistence

1. **Inner Compass saves with a legacy DTO → completed session is never written and is wiped.**
   `components/wizards/InnerCompassWizard.tsx:333-348`. Sends `{ id, user_id, wizard_type:'Inner Compass', session_data }`, but the service reads `session_id`/`type`/`content`. Net effect: `session_id` undefined (row rejected), `content` stored as `{}`, then the wizard does `setDraft(makeFreshDraft()); localStorage.removeItem(DRAFT_KEY); onClose()` regardless of the returned `false` — **completed session content discarded**. (Verified; matches systemic #1.)

2. **Interoception discards the completed session if AI insight generation fails.**
   `components/wizards/InteroceptionWizard.tsx:565,587,619,635`. History/remote persistence is gated behind `generateInteroceptionInsight()` success; on failure it advances to step 5 and closing then clears the only remaining draft. (Sub-agent verified, lines confirmed.)

3. **Bioenergetics marks the insight addressed and exits before the parent save completes.**
   `components/wizards/BioenergeneticsSubWizard.tsx:236,240` + parent `BioenergeneticsWizard.tsx:28`. Calls `markInsightAsAddressed`, invokes the async parent save without awaiting, then exits → insight addressed + UI gone, no retry. (Sub-agent verified.)

4. **Polyvagal discards the draft even when DB persistence fails (or when no `userId`).**
   `components/wizards/PolyvagalWizard.tsx:177,205,209`. Ignores the service `false`; clears draft; closes. (Sub-agent verified.)

5. **Quantified Self deletes the only local draft on any persistence failure, including anonymous.**
   `components/wizards/QuantifiedSelfWizard.tsx:351,376,381,386`. Same systemic cause (#1): `saveSession` returns `false`, the error path is a no-op `try/catch`, then `clearDraft()` + `onClose()` always run. (Sub-agent verified.)

6. **Shadow session-count badges are always 0 for authenticated users (route-ID vs DB-type mismatch).**
   `hooks/useShadowSessionHistory.ts:48-56` queries by wizard **ID** (`'321'`,`'ifs'`,`'memory-recon'`,`'shadow-journaling'`,`'schema-detective'`,`'mourning-field'...`), but handlers persist types `'three_two_one'` (`useWizardHandlers.ts:597`), `'ifs_session'` (`:653`), `'memory_reconsolidation'` (`:1054`), `'shadow_journaling'` (`:1126`), and the literal `'Mourning Field'` (`MourningFieldWizard.tsx:267`). `getSessionsByType` filters `.eq('type', type)` → never matches. Badge counts on `ShadowToolsTab.tsx:374-375` and `SectionProgress` are therefore permanently 0. The `aura-${wizardId}-history` localStorage fallback (`useShadowSessionHistory.ts:88-108`) is never written by any wizard.

7. **Somatic Cartography check-ins delete the draft before durable storage and the parent write is uncaught.**
   `components/wizards/somatic-cartography/CheckInFlow.tsx:95` removes the draft before `SomaticCartographyWizard.tsx:196`, whose `localStorage.setItem` is uncaught → quota/security errors can destroy the only copy at completion. Inquiry completion (`InquiryFlow.tsx:60` → `SomaticCartographyWizard.tsx:246`) discards all inquiry notes/timing and writes no session at all. (Sub-agent verified.)

---

## P1 — Functional / integration defects

1. **"Continue your practice" WhatNext card opens a dead route (`three-two-one`).**
   `data/wizardProgressionMap.ts:11` maps `shadow-journaling → nextWizardId:'three-two-one'`; `WizardRoutes.tsx:146` only handles `'321'`. `WhatNextCard.tsx:66` → `onBegin('three-two-one')` → route switch default → **blank screen**. (Verified.)

2. **Contemplative Inquiry / Tonglen query a nonexistent column and mismatched values.**
   `ContemplativeInquiryWizard.tsx:546,556` filter `wizard_sessions` with `.eq('wizard_type','Contemplative Inquiry')`; column is `type`, saved value is `'contemplative_inquiry'` (`:526`). `TonglenWizard.tsx:527` queries `.eq('type','Tonglen')` (saved `'tonglen'`, `:491`) and `:537` reuses the nonexistent `wizard_type`. try/catch keeps defaults → insight calibration silently undercounts. (Verified.)

3. **TYPE-CHECK BROKEN at the wizard hub (67 errors).**
   `App.tsx:307` types `handlers` as `{ [k:string]: (s: BaseWizardSession) => ... }`, unsoundly cast into per-wizard handlers; `WizardRoutes.tsx:150-763` types `drafts`/`setDraft` as `{}`/`unknown` for every handler-driven wizard (`drafts.draftBias` `:176`, `setDraft={setDraftBias}` `:177`, etc.). `BaseWizardSession` also requires `wizardType`, absent from `ThreeTwoOneSession`/`IFSSession`. (Verified; ~112 errors total.)

4. **AXIS generated insights never reach the Insights store.**
   `WizardRoutes.tsx:140` mounts AXIS with only `onClose`/`userId`/`authUserId` (no completion handler); the wizard never calls `setIntegratedInsights`/`saveInsight` — confirmed `setIntegratedInsights` appears nowhere under `components/wizards/AXIS/`. Generated insight is kept only in a component ref (`AXISWizard.tsx:165`) and lost on close. (Sub-agent verified.)

5. **AXIS synthesis never attaches to the session, breaking local history / Meta-Mirror.**
   `AXISWizard.tsx:224` only changes status; `AXISSynthesis.tsx:90` builds `updatedSession` with `synthesisBrief` but does not forward it to the parent, and `useAXISSessions.ts:114` supports `synthesisBrief` updates that are never invoked. `AXISMetaSynthesis.tsx:37` then can't find closed briefs. (Sub-agent verified.)

6. **AXIS user annotations/enactment maps are always lost.**
   `AXISSynthesis.tsx:90` persists immediately after AI generation, before edits; the enriched brief returned at `:437` (Complete Session) is never re-persisted by the parent (`AXISWizard.tsx:220`). Affects both Supabase and IndexedDB. (Sub-agent verified.)

7. **AXIS conversation recovery conflates sessions.**
   `useAXISAnchor.ts:29` omits `id`; live chat reads/writes `aura-AXIS-conversation-undefined` (`AXISLiveSession.tsx:697,728`) → closing without End and starting again loads the prior transcript into the new session. (Sub-agent verified.)

8. **AXIS crisis handling is prompt-only; claimed server guardrail absent.**
   `AXISLiveSession.tsx:607` claims server guardrails; `services/openRouterService.ts:102` only logs; `api/openrouter-proxy.ts:150` does not enforce crisis routing; the external Bridge path (`AXISBridge.tsx:152`) engages an arbitrary expert with no deterministic crisis exit. (Sub-agent verified.)

9. **AXIS Meta-Mirror fires one session late / is ephemeral.**
   `AXISWizard.tsx:250` counts the stale pre-close array (`5 closed` → triggers on the `6th`); report lives only in component state (`AXISMetaSynthesis.tsx:25`), `generateMetaSynthesis` returns empty `sessionIds` (`AXISService.ts:443`), and History `onSelectSession` is ignored (`AXISWizard.tsx:474`). (Sub-agent verified.)

10. **Somatic Cartography AI opt-out is ignored.**
    Safety profile stores `aiEnabled` (`somatic-cartography/types.ts:113`, captured at `OnboardingFlow.tsx:32`), but completion runs AI on every non-empty check-in when `userId` exists, never checking the flag (`SomaticCartographyWizard.tsx:210`). (Sub-agent verified.)

11. **Polyvagal AI prompt is built from stale traversal data.**
    `availableInterventions` derives from `traversalLevel` (initially ventral, `PolyvagalWizard.tsx:83,89`); `onAssessmentComplete` (`:109`) schedules a new level but composes the AI prompt from the current render's old list (`:123`), so dorsal/sympathetic assessments are asked about ventral options. Schema accepts any string (`:40`). (Sub-agent verified.)

12. **Sexology Coach: Pro/premium gate can be bypassed with "Maybe later".**
    `components/wizards/SexologyCoachWizard.tsx:214,237`. Non-Pro click sets `gateDismissed=true`, gating condition flips false, full age-gate/chat renders — paywall bypass. (Sub-agent verified, pending independent re-confirm of the exact gate expression.)

13. **Sexology reflections are sent off-device despite being promised device-only.**
    `components/wizards/sexology/ProtocolPanel.tsx:71,150` + `SexologyCoachWizard.tsx:170,190,198`. Textarea promises "stay on this device," but responses are concatenated into `debriefContext` and routed through `callScarlettVex` (potentially explicit content). (Sub-agent cited.)

14. **Sexology sessions are not scoped to the authenticated user.**
    `WizardRoutes.tsx:458` passes `userId`, but `SexologyCoachWizard.tsx:50,64,97` ignore it; state key is the shared `aura-sexologyCoach`. Any account on a shared browser can read another account's sensitive chat after the age gate. (Sub-agent cited.)

15. **Sexology has no safety enforcement for [REDACTED], coercion, abuse, assault, or medical emergencies.**
    Only guard is suicide/self-harm keyword matching (`utils/crisisDetection.ts:9,27`); system prompt (`config/scarlettVexPrompt.ts:108,118`) lacks rules for underage content, consent violations, coercion, assault, severe pain/blood, pregnancy/infection/meds; age gate is self-attestation only (`SexologyCoachWizard.tsx:116,272`). (Sub-agent cited.) — **Highest safety priority of the audit.**

16. **Chronobiology: generated summary never reaches the active draft → output screen is blank.**
    Completion writes to history + insight but `updateDraft` (`ChronobiologyProtocolWizard.tsx:611,638`) stores only `step`/`completionDate`; `chronobiologySummary`/`architectureType` stay empty. (Sub-agent cited.)

17. **Chronobiology shows "saved" even when AI generation fails.**
    `ChronobiologyProtocolWizard.tsx:579,639,642,1100`. Catch advances to output step; that step unconditionally reports success while insight/history were only created in the failed `try`. (Sub-agent cited.)

18. **Chronobiology remote-sync failures are silent.**
    `:626,633` use `.catch()`, but `saveSession` resolves `false` (never rejects) → fallback never observed. (Sub-agent cited.)

19. **Quantified Self cannot resume its position.**
    `QuantifiedSelfWizard.tsx:214,236,249` — `stepIndex` always 0 on load; draft type has no step field; reopen a late-session draft → back to screen 1 of 20. (Sub-agent cited.)

20. **Polyvagal "Save and pause" does not persist a resumable pause.**
   `PolyvagalWizard.tsx:430` button labeled pause; behavior is close-and-clear. No pause/resume state. (Sub-agent cited.)

21. **Quantified Self / ReturnOfRitual import via `../../src/types`.**
   `QuantifiedSelfWizard.tsx:5`, `ReturnOfRitualWizard.tsx:5`. Resolved today but fragile; canonical import is `../../types`.

---

## P2 — Tests, schema, polish

- **IFS smoke snapshot stale** — `tests/components/IFSWizard.smoke.test.tsx:170`. Intro screen gained a "settledness" gauge; snapshot must be regenerated after confirming the UI is intended.
- **Smoke tests hit the network and leak stderr.** `IFSWizard.smoke.test.tsx` with placeholder `VITE_SUPABASE_URL`/`_ANON_KEY` emits repeated `fetch failed`/`ENOTFOUND example.supabase.co`. Should follow the `DBTCoachWizard.test.tsx:36` `vi.mock` pattern.
- **Schema gaps.** Sexology has no response schema (`sexologyCoachService.ts:24,58,97`). Chronobiology windows schema enforces length but not uniqueness/coverage (`ai/wizardSchemas.ts:586,598`).
- **Coverage gaps.** Smoke tests exist for ~32 wizards (`tests/components/*Wizard*.smoke.test.tsx`) but none assert the persistence contract (correct `session_id`/`type`/`content`, draft cleared only on success, `onSave` awaited), crisis gating, handoffs, AI schema rejection, or storage failures.
- **Polyvagal tests seed invalid state.** `PolyvagalWizard.test.tsx:5` and `smoke:41` mock `saveSession` to resolve `undefined`, masking the boolean contract; the "shows dorsal interventions" test (`tests/PolyvavalWizard.test.tsx:50`) never selects dorsal or asserts an intervention.

---

## Per-wizard matrix (inventory + disposition)

Columns: route ID → component → module → risk. Inventory verified from `WizardRoutes.tsx` cases + module ToolsTabs; per-row risk reflects manually/sub-agent verified defects above. `?` = not yet detailed by a completed audit; `*` = systemic.

**Shadow** (`WizardRoutes.tsx`)
- `321` → `ThreeTwoOneWizard` — systemic* (saveSilent)
- `ifs` → `IFSWizard` — systemic*; stale snapshot
- `shadow-journaling` → `ShadowJournalingWizard` — systemic* + dead WhatNext (`three-two-one`)
- `memory-recon` → `MemoryReconsolidationWizard` — systemic*
- `schema-detective` → `SchemaDetectiveWizard` — systemic*
- `schema-reflection` → `SchemaReflectionWizard` — self-contained; ? persistence contract
- `mourning-field` → `MourningFieldWizard` — systemic* (wrong count column)
- `golden-shadow` → `GoldenShadowWizard` — systemic*
- `axis` → `AXISWizard` — **P1 #4–#9** (insights never stored; synthesis not attached; session conflation; prompt-only crisis)
- `bioenergetics` → `BioenergeneticsWizard` — **P0 #3, #12** (unawaited save; `value||5` zeroes)
- `dbt-coach` → `DBTCoachWizard` — own localStorage flow; ? cross-device
- `therapy-style` → `TherapyStyleWizard` — no onSave in route; ? persistence
- `attachment-practice` → `AttachmentPracticeWizard` — localStorage-only; ? supabase
- `attachment-assessment` → inline modal in `ShadowToolsTab` (not via route)
- `relational` → `RelationalPatternTracker` — systemic*
- `relational-blueprint` → `RelationalBlueprintWizard` — systemic*; `Date.now()` id collisions
- `cultural-shadow` → `CulturalShadowExcavator` — systemic*; `onSaveSession` not passed in route
- `psychedelic-hub` → `PsychedelicJourneyHub` — onSave passed? route passes draft; ? persistence

**Mind** (`WizardRoutes.tsx`)
- `kegan`, `immunity-to-change`, `enneagram-compass`, `phenomenon-mapper`, `ps`, `pm`, `epistemic-crucible`, `bias`, `biasfinder`, `schema-detective`, `decision-wizard`, `so`, `examining-core-belief`, `8-zones`, `adaptive-cycle`, `life-arch`, `4-quadrant-catalyst`, `coherence-audit`, `reality-tunnel`, `defusion-lab`, `daily-checkin`, `moral-reasoning`, `context-ai`, `jhana` — all **systemic*** (saveSilent / fire-and-forget / type-check index signature). `context-ai` also has wrong-count-column risk; `coherence-audit` query at `:116`.

**Body** (`WizardRoutes.tsx`)
- `integral-body-architect`, `dynamic-workout-architect` — systemic*; `integral-body-architect` clears draft before insight save
- `somatic` → `SomaticGeneratorWizard` — systemic* + `clearDraft` before `onSave` (`173-174`)
- `bioenergetics` → see Bio row above (sub-wizard P0)
- `meditation` → `MeditationWizard` — legacy localStorage key `meditationWizardSessions`; `onSessionSave?: (session:any)`
- `polyvagal-trainer` → `PolyvagalWizard` — **P0 #4, #11, P2 #5**
- `interoception` → `InteroceptionWizard` — **P0 #2**
- `somatic-cartography` → `SomaticCartographyWizard` — **P0 #7, #12; P1 #10**
- `chronobiology` → `ChronobiologyProtocolWizard` — **P1 #16–#18**
- `quantified-self` → `QuantifiedSelfWizard` — **P0 #5, #19; P2 #4, #11**
- `sexology-coach` → `SexologyCoachWizard` — **P1 #12–#15** (paywall bypass; privacy; user isolation; missing safety enforcement)

**Spirit** (`WizardRoutes.tsx`)
- `meditation` → `MeditationWizard` — see Body row
- `inner-compass` → `InnerCompassWizard` — **P0 #1** (DTO mismatch; silent data loss)
- `contemplative-inquiry` → `ContemplativeInquiryWizard` — **P1 #2** (wrong count column `wizard_type`)
- `states-training` → `StatesTrainingWizard` — writes history via `StorageManager`; `dataContext` hardcoded to 1/1/0
- `big-mind` → `BigMindProcessWizard` — `onSave` invoked with no await at `289`? verify
- `tree-of-life` → `TreeOfLifeWrapper` — onSave? route bare
- `advaita` → `AdvaitaMasterCoach` — conversational; no draft-clearing contract review
- `tonglen` → `TonglenWizard` — **P1 #2** (count columns/values)
- `4-quadrant-catalyst` → `FourQuadrantCatalystWizard` — systemic*
- `return-of-ritual` → `ReturnOfRitualWizard` — **P2 #4, #11** (src/types import, `alert()`)
- `integral-civic-practice` → `IntegralCivicPracticeWizard` — uses `generateSharedInsight`? verify
- `ultimate-concern` → `UltimateConcernWizard` — systemic*
- `generativity-map` → `GenerativityMapWizard` — `saveSession` fire-and-forget at `:612` in `useWizardSync`? verify
- `archetypal-contemplation` → `ArchetypalContemplationWizard` — uses `insightDatabaseService`/shared? verify

> Rows marked `?` were not reached by a completed audit (all 4 module sub-agent audits stalled >50 min before returning a per-wizard body; this matrix reflects verified systemic findings + the three completed sub-audits). A pass of the Mind/Shadow/Spirit module files would replace the `?` entries.

---

## Sub-agent audit status

| Subject | Task | Status | Delivered |
|---------|------|--------|-----------|
| Mind | `arise_msqciscr_4zxz` | cancelled (stalled ~52m) | incomplete |
| Body | `arise_msqckeg4_46tx` | cancelled (stalled ~51m) | incomplete |
| Shadow | `arise_msqckf23_93ir` | cancelled (stalled ~51m) | incomplete |
| Spirit | `arise_msqckfhz_69g3` | cancelled (stalled ~51m) | incomplete |
| Somatic Body | `arise_msqcmi3t_gxap` | completed | ✓ integrated above |
| Extended Body (Sexology/QS/Chrono) | `arise_msqcmiao_l76u` | completed | ✓ integrated above |
| AXIS source flow | `arise_msqcvoho_fekj` | completed | ✓ integrated above |
| Trace integrations | `arise_msqcw4kq_bcn8` | no response | empty |
| Dependency risks | `arise_msqcw4lq_76q3` | no response | empty |

The four primary module audits used model `agentrouter-openai/gpt-5.6-sol` and auto-spawned deep scout sub-tasks; they did not return within a usable window. Findings above are therefore grounded in this session's direct verification + the three audits that did complete.

---

## Prioritized remediation order

**P0 (data loss / paywall bypass / privacy):**
1. Sexology `userId` scoping (#15) + remove Pro-gate bypass (#12) — security.
2. Service `saveSession` → throw or return result; wire every handoff to check it (#1, #3, #5, #6, #P0/Shadow) — data loss.
3. Inner Compass DTO fix (#1) — data loss.
4. Fix `WIZARD_PROGRESSION_MAP` `'three-two-one'`→`'321'` (#P1 #1) — dead route / blank screen.
5. Contemplative Inquiry/Tonglen count-column + value fix (#2) — wrong context.

**P1:**
6. AXIS: pass a completion handler that calls `setIntegratedInsights`; persist synthesisBrief to the session; give anchors/session IDs; wire History/Complete; route crises deterministically; remove the phantom server-guardrail claim.
7. Somatic Cartography: honor `aiEnabled`; persist inquiry content; wrap localStorage writes in try/catch before clearing drafts.
8. Polyvagal: guard intervention set by the post-assessment traversal level; implement real pause/resume.
9. Quantified Self: store step index in draft; don't clear on save failure.
10. Chronobiology: write generated summary into draft; don't claim success on AI failure.
11. Fix `type-check` (112 errors; 67 at WizardRoutes via the handler/draft index signature) so CI gates on it.

**P2:**
12. Regenerate IFS snapshot; mock Supabase in smoke tests (follow `DBTCoachWizard.test.tsx:36`); fix Polyvagal test mocks; add persistence-contract tests.
13. Normalize imports `../../src/types`→`../../types`; remove Lucide from AXIS views (`AXISWizard.tsx:9`, `AXISFraming.tsx:9`, `AXISBridge.tsx:9`, `AXISClosure.tsx:9`).
14. Add a `Zod` response schema + safety classifier for Sexology AI calls; document `saveSession` contract in `wizardSessionService.ts`.

---

## Notes on verification

- All `WizardRoutes.tsx` route-case IDs and ToolsTab `onStart(...)`/`setActiveWizard(...)` values were cross-checked against the 71 `case` arms; the only unreachable recommended route is the WhatNext `three-two-one` dead path (P1 #1).
- `WizardRoutes.tsx` `default:` returns `null`, so any mismatched ID silently blanks the screen — hence the WhatNext bug is a hard user-facing failure.
- File:line references for sub-agent findings are taken directly from the audit tool output and were confirmed against the local source for the highest-severity items (AXIS `setIntegratedInsights` absent under `components/wizards/AXIS/`; `saveSession` returns `false` at `wizardSessionService.ts:53`); the remaining sub-agent line refs are accepted per the trace but flagged for a final independent pass.
