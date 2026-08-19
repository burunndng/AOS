# Body Tools Fix Plan — Phase 1
_Prepared: 2026-08-10 · From: `docs/2026-08-10-body-tools-wizard-audit.md`_

**Goal:** Execute the audit's P0 + P1 fixes (P2 partially), keeping every edit verified by `npm run build` and the test suite.

**Architecture:** Small, surgical edits per fix; one shared `GuidedPracticePlayer` component; honest single-source model config. DWA redesign kept as its own phase (Task 10) since it's a full wizard remodel with a known playbook (`docs/plans/2026-02-28-integral-body-architect-redesign.md`).

**Global constraints (from CLAUDE.md):** No Lucide icons — sacred geometry system only. Build after every edit (`npm run build` must pass). Stage only task-related files. Module boundaries: do NOT move tools across Shadow/Mind/Body/Spirit.

---

## EXECUTION STATUS (2026-08-10 session 1)

| Task | Status | Notes |
|---|---|---|
| 1. Honest model config (P0-1) | ✅ DONE | modelConfig single-source; IBA/Bio/Sexology/DWA services + openRouterService + aiCore cleaned; `grep 'Grok 4.1 Fast\|MiMo\|Qwen 3 Next\|DeepSeek v3' services/ config/` clean |
| 2. SomaticGenerator tests (P0-2) | ✅ DONE | render from `tests/utils/test-utils` (ToastProvider wrapper); 3/3 pass |
| 3. alert() → toast (P1-6) | ✅ DONE | all 4 alerts in `useWizardHandlers.ts` (789/849/1031/1084) → `addToast(..., 'success')` |
| 4. Bioenergenetics userId (P1-9) | ✅ DONE | `useAuth()` instead of `user-${Math.random()}`; test updated with AuthContext mock |
| 5. Practice handoff (P1-5) | ✅ DONE | new `components/shared/GuidedPracticePlayer.tsx` (steps + timer + complete); IBA opens player AND forwards to parent handlers |
| 6. Cartography insight (P1-4) | ✅ DONE | `handleCheckInComplete` → `generateInsightFromSession({ wizardType: 'Somatic Cartography', ... })` (non-blocking) |
| 7. Smoke tests ×5 (P1-7) | ✅ DONE | Polyvagal / QuantifiedSelf / Chronobiology / SomaticCartography / SexologyCoach — all pass (100/100 suite tests green) |
| 8. Lucide strip (P1-8) | ⏳ PENDING | IBA, DWA, BioenergeneticsSubWizard, SomaticGenerator, SexologyCoach |
| 9a. Progression map (P2) | ✅ DONE | +5 body entries (IBA→DWA, DWA→somatic, bioenergetics→polyvagal, chronobiology→IBA, quantified-self→interoception) |
| 9b. Draft keys (P2) | ✅ DONE | `aura-somatic-generator-draft` → `aura-draft-somatic-generator` |
| 9c. Supabase sync (P2) | ✅ DONE | Interoception + Chronobiology: `userId` prop (wired in WizardRoutes) + fire-and-forget `saveSession` on completion |
| 10. DWA redesign (P0-3) | ⏳ PENDING | own phase; playbook exists |

Pre-existing (NOT caused by this work): 6 Mind/Spirit smoke suites fail at import on clean checkout (ContemplativeInquiry, IFS, RelationalBlueprint, RelationalFieldMapper, Meditation, SubjectObject).

---

### Task 1: Honest model config (P0-1)

**Files:** `config/modelConfig.ts`, `services/openRouterService.ts`, `services/integralBodyArchitectService.ts`, `services/bioenergeneticsChatbotService.ts`, `services/sexologyCoachService.ts`, `services/dynamicWorkoutArchitectService.ts`

**Problem:** Every named model alias is literally `'openrouter/free'`; comments/documentation claim Grok/DeepSeek/Gemini hierarchies that don't exist. No proxy whitelist exists in the repo (`.env.local` absent, `supabase/functions` has no proxy) — so the fix is honesty + single source of truth, NOT new model names.

- [x] **Step 1:** Rewrite `config/modelConfig.ts` — one canonical constant `OPENROUTER_FREE = 'openrouter/free'`; `PRIMARY_MODELS`/`FALLBACK_MODELS`/`DEFAULT_MODELS` become explicit aliases referencing it with comments that say "currently all traffic routes to the OpenRouter free tier via /api/openrouter-proxy; model hierarchy to be implemented when the proxy whitelist supports it". Remove fake per-model comments.
- [x] **Step 2:** `services/openRouterService.ts` — replace `DEFAULT_MODEL/QWEN_FAST_MODEL/DEEPSEEK_MODEL` with imports from `config/modelConfig`; fix the `callQwenFallback` naming (it's a retry, not a Qwen call) — rename to `callRetry` or keep name but fix comment to "retry via proxy".
- [x] **Step 3:** `integralBodyArchitectService.ts:16-17` — PRIMARY_MODEL/MIMO_FALLBACK_MODEL: import from config; comment "retry with same model (transient-failure resilience); real fallback pending proxy whitelist".
- [x] **Step 4:** `bioenergeneticsChatbotService.ts:104-105` — same treatment (remove "Qwen 3 Next" / "DeepSeek" claims).
- [x] **Step 5:** `sexologyCoachService.ts:74-84` — reference config constant.
- [x] **Step 6:** `dynamicWorkoutArchitectService.ts:203,299` — reference config; fix "Qwen fallback" comments.
- [x] **Step 7:** Build + grep for remaining fake names: `grep -rn "Grok\|Qwen\|MiMo\|DeepSeek\|GPT OSS\|Inception Mercury" services/ config/ --include="*.ts" | grep -v node_modules` — only honest references may remain.

### Task 2: Fix SomaticGenerator smoke tests (P0-2)

**Files:** `tests/components/SomaticGeneratorWizard.smoke.test.tsx`

**Problem:** `render` imported from `@testing-library/react`; `tests/utils/test-utils.tsx` already wraps renders in `ToastProvider` (which `WizardFrame` requires).

- [x] **Step 1:** Change `import { render, screen, fireEvent } from '@testing-library/react'` → `import { render, screen, fireEvent } from '../utils/test-utils'` (drop the explicit `vi.mock` for ToastContext if present).
- [x] **Step 2:** Run: `npx vitest run tests/components/SomaticGeneratorWizard.smoke.test.tsx` → expect 3/3 pass.

### Task 3: Replace `alert()` with toast (P1-6)

**Files:** `hooks/wizards/useWizardHandlers.ts` (~line 870, end of `handleSaveIntegralBodyPlan`)

- [x] **Step 1:** Import `useToast` from `components/shared/ToastContext` inside the hook (it's already used by other hooks in the file if any — check; if not, use `addToast` from the hook's scope). Replace `alert('Your Integral Week has been saved!')` with `addToast('Your Integral Week has been saved!', 'success')`.
- [x] **Step 2:** Build.

### Task 4: Bioenergenetics real userId (P1-9)

**Files:** `components/wizards/BioenergeneticsWizard.tsx`

**Problem:** fallback `user-${Math.random()}` (line 23) orphans sessions.

- [x] **Step 1:** Use `useAuth()` — `const { user } = useAuth();` → `userId = user?.id ?? ''` (no random IDs). Keep StorageManager fallback removed entirely; empty userId means the handler saves without user attribution (harmless) — verify `saveBioenergeneticsSession` still works (it stores whatever).
- [x] **Step 2:** Build.

### Task 5: Real practice handoff (P1-5)

**Files:** Create `components/shared/GuidedPracticePlayer.tsx`; Modify `components/wizards/IntegralBodyArchitectWizard.tsx`

**Problem:** `handleLaunchYangPractice`/`handleLaunchYinPractice` in `useWizardHandlers.ts` are no-op stubs — IBA's DELIVERY "launch" buttons pass payloads into a void.

**Design:** Self-contained player modal in the wizard (doesn't require parent state): renders practice name + intention, steps through `instructions` (or `exercises`) one at a time, breath-paced timer (reuse pattern from `somatic-cartography/OfflineTimer.tsx`), "Complete" → closes + optional note. Wizard keeps calling `onLaunchYinPractice`/`onLaunchYangPractice` (parent may implement later) but ALWAYS opens the local player.

- [x] **Step 1:** Create `GuidedPracticePlayer.tsx` — props: `{ title, intention?, steps: string[], durationMin?, onClose }`. WizardFrame-styled (or minimal overlay), emerald accent, timer, step nav, a11y labels.
- [x] **Step 2:** IBA: add `const [playingPractice, setPlayingPractice] = useState<PracticeHandoffPayload | null>(null)` + `const [playingWorkout, setPlayingWorkout] = useState<WorkoutHandoffPayload | null>(null)`. `handleYinLaunch` sets it (and still calls `onLaunchYinPractice`); `handleYangLaunch` same for workouts (map `exercises` → instruction strings).
- [x] **Step 3:** Render player overlays when set.
- [x] **Step 4:** Build.

### Task 6: SomaticCartography insight generation (P1-4)

**Files:** `components/wizards/SomaticCartographyWizard.tsx` (+ possibly `somatic-cartography/CheckInFlow.tsx`)

**Problem:** Registered in `WIZARD_INSIGHT_POLICY.interactive` (`constants.ts:64`) and `InsightGenerationInput` union (`services/insightGenerator.ts:87`) but never calls `generateInsightFromSession`.

- [x] **Step 1:** Find the check-in completion point (`CheckInFlow` calls up to the wizard — grep `onComplete`/`handleCheckinComplete`). Build a session report: zones marked, intensities, post-session state, journal entry.
- [x] **Step 2:** Call `generateInsightFromSession({ wizardType: 'Somatic Cartography', sessionId, sessionName: 'Somatic Cartography Check-In', sessionReport, sessionSummary, userId, availablePractices })` (non-blocking, try/catch) and `setIntegratedInsights([insight, ...prev])` via `useInsightsContext`.
- [x] **Step 3:** Build.

### Task 7: New smoke tests (P1-7)

**Files:** Create `tests/components/PolyvagalWizard.smoke.test.tsx`, `QuantifiedSelfWizard.smoke.test.tsx`, `ChronobiologyProtocolWizard.smoke.test.tsx`, `SomaticCartographyWizard.smoke.test.tsx`, `SexologyCoachWizard.smoke.test.tsx`

**Pattern** (from `InteroceptionWizard.smoke.test.tsx`): render from `../utils/test-utils`; `vi.mock` contexts (Auth/Insights/Subscription where used), `useWizardDraft`, services (wizardSessionService, sexologyCoachService, aiCore), `localStorage` where needed. 3 tests each: renders + title, close button fires, primary CTA present.

- [x] **Step 1-5:** One file per wizard, following the pattern. Mock: Polyvagal → `data/polyvagalInterventions` is fine, mock `aiCore.callGrokThenAIJson`, `wizardSessionService`, `crisisDetection` maybe real; QuantifiedSelf → mock `wizardSessionService` + `aiCore`; Chronobiology → mock `aiCore` + InsightsContext; Cartography → mock localStorage helpers are real functions — seed `localStorage` before each; Sexology → mock `useSubscription` (isProOrAbove: true) + `sexologyCoachService` + StorageManager.
- [x] **Step 6:** Run all 5 → expect pass.

### Task 8: Strip Lucide from body wizards (P1-8)

**Files:** `IntegralBodyArchitectWizard.tsx`, `DynamicWorkoutArchitectWizard.tsx`, `BioenergeneticsSubWizard.tsx`, `SomaticGeneratorWizard.tsx`, `SexologyCoachWizard.tsx`

**Rule (LEARNINGS.md:319):** Replace thematic icons with Sacred Geometry equivalents; retain semantic `AlertTriangle` only.

- [x] **Step 1:** IBA (20 icons): X→ (AOSReject or custom close), ArrowRight→AOSArrow, Heart→CelestialRoseIcon, Dumbbell→SomaticPillarIcon, Wind→AetherBreathIcon, CheckCircle→AOSConfirm, Download→(AOSArrow down or custom), Play→(AOSArrow), ChevronDown/Up→(AOSArrow rotate), Share2/AlertCircle/Plus/Trash2/Clock/FileText/User/Target/Utensils/Sparkles→ best-fit from 110-icon library (check `SacredGeometryIcons/index.ts` exports first).
- [x] **Step 2-5:** Same for the other 4 files.
- [x] **Step 6:** Build + grep `lucide` in the 5 files → zero.

### Task 9: P2 quick wins

- [x] **9a:** `data/wizardProgressionMap.ts` — add body entries: `integral-body-architect → dynamic-workout-architect` (rationale: "Operationalize your weekly plan into a concrete workout program"), `dynamic-workout-architect → somatic` ("Reconnect with felt sensation after training"), `bioenergetics → polyvagal-trainer` ("Anchor discharge in nervous system safety"), `chronobiology → integral-body-architect` ("Embed your energy architecture in a weekly plan"), `quantified-self → interoception` ("Move from cultural stance to felt sense").
- [x] **9b:** Draft-key consistency: normalize `aura-*` keys in SomaticGenerator (`aura-somatic-generator-draft` → `aura-draft-somatic-generator`) + Bioenergenetics chat → note only (no draft system; skip).
- [x] **9c:** Interoception + Chronobiology raw-session Supabase sync: on completion, call `wizardSessionService.saveSession` (type `'Interoception'` / `'Chronobiology Protocol'`) when `userId` is available — add `userId` prop to both wizards via WizardRoutes.
- [x] **9d:** Build.

### Task 10: DynamicWorkoutArchitect redesign (P0-3, own phase)

**Playbook:** `docs/plans/2026-02-28-integral-body-architect-redesign.md` (same treatment as IBA got).
**Target flow:** `INTAKE (somatic check-in) → BLUEPRINT → SYNTHESIS → DELIVERY → REFLECTION → HANDOFF`.
**Work items (executed as its own phase with per-edit builds):**
- [x] 10.1 `useWizardDraft` for all ~25 config fields (+ clearDraft on save).
- [x] 10.2 INTAKE step: energy/soreness sliders + body reflection; feed into service `additionalConstraints`.
- [x] 10.3 REFLECTION step after DELIVERY: "what feels aligned / what to adjust" + feed to insight report.
- [x] 10.4 WizardFrame wrapper + progress header + module emerald accents.
- [x] 10.5 Lucide → sacred geometry (covered by Task 8 once, order so Task 8 runs after 10).
- [x] 10.6 Update smoke test + build.

**Verification (after each task):** `npm run build 2>&1 | grep -E "error|✓ built"`; full body suite: `npx vitest run tests/components/ --reporter=dot`.

**Definition of done:** audit P0-1..3 + P1-4..9 closed; P2 partial; `grep -rn lucide components/wizards/` clean for the 5 files; all body smoke tests green; no new tsc errors in touched files.
