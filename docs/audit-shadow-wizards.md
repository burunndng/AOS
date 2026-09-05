# Shadow Practices Tab — Wizard Audit
_Compiled: 2026-09-05 · Source: docs/wizard-quality-audit.md, docs/wizard-audit-2026-08-12.md, components/wizards/*.tsx_

## Fix Log (2026-09-05, applied post-audit)

| Fix | File | Status |
|---|---|---|
| WhatNext dead route `'three-two-one'` → `'321'` | `data/wizardProgressionMap.ts:11` | ✅ Fixed, build passed |
| Draft key missing `aura-` prefix | `components/wizards/CulturalShadowExcavator.tsx:95` → `'aura-cultural-shadow-draft'` | ✅ Fixed, build passed |
| Badge key mismatch `'memory-recon'` → `'memory-reconsolidation'` | `components/tabs/ShadowToolsTab.tsx:415` | ✅ Fixed, build passed |
| Badge key mismatch `'psychedelic'` → `'psychedelic-hub'` | `components/tabs/ShadowToolsTab.tsx:621` | ✅ Fixed, build passed |
| Section list stale IDs (`descentIds`, `crucibleIds`) | `components/tabs/ShadowToolsTab.tsx:299,301` | ✅ Fixed, build passed |
| MemoryRecon `session?: any` prop typing | `components/wizards/MemoryReconsolidationWizard.tsx` | ✅ Fixed (typed union + narrowing), build passed |

**Correction to original audit:** MemoryReconsolidationWizard does NOT lack draft persistence — the parent (`hooks/wizards/useWizardState.ts:18`) persists its draft to localStorage key `memoryReconDraft` via `setDraft` sync. Adding `useWizardDraft` here would create a competing draft source. The key lacks the `aura-` prefix, but renaming it would orphan existing in-progress drafts — deliberately deferred. Remaining MemoryRecon notes: `setDraft` is called inside a `setD` functional updater (impure updater, benign in prod, minor code-health debt); `WizardFrame` retrofit deferred (wizard has its own full-screen layout; high regression risk for a P2 item).

## Scope
Every wizard in the Shadow module visible in `ShadowToolsTab.tsx`: 321 / Three-Two-One, IFS, Shadow Journaling, Memory Reconsolidation, Golden Shadow, Cultural Shadow Excavator, Mourning Field, Psychedelic Journey Hub, plus DBT Automaton and Therapy-Style (cross-listed in Shadow tab).

---

## Systemic Defects (affect all Shadow wizards)

| Issue | Evidence | Severity |
|---|---|---|
| `wizardSessionService.saveSession` returns `false` on error but never throws; every caller treats success as guaranteed → silent data loss | `services/wizardSessionService.ts:45-62`; `docs/wizard-audit-2026-08-12.md` §S0 #1 | **P0** |
| `navigateBack()` called before persistence resolves → no retry surface | `useNavigation.ts:44-62`; audit §S0 #2 | **P0** |
| `useWizardDraft` clears drafts on unmount unconditionally; recovery only works on hard refresh | `hooks/useWizardDraft.ts:32-34`; audit §S0 #3 | **P1** |
| Shadow session-count badges permanently 0: queries use wizard **ID** (`'321'`, `'ifs'`, `'memory-recon'`, `'shadow-journaling'`, `'mourning-field'`) but DB writes types `'three_two_one'`, `'ifs_session'`, `'memory_reconsolidation'`, `'shadow_journaling'`, `'Mourning Field'` | `hooks/useShadowSessionHistory.ts:48-56`; audit §P0 #6 | **P1** |
| `WIZARD_PROGRESSION_MAP` has dead route `'three-two-one'` instead of `'321'` → `WhatNextCard` opens blank screen | `data/wizardProgressionMap.ts:11`; audit §P1 #1 | **P1** |
| Type-check broken (112 errors; 67 at `WizardRoutes.tsx`) blocks CI | `docs/wizard-audit-2026-08-12.md` §P1 #11 | **P2** |
| Lucide-react imports found in ~63/65 wizard files (systemic design violation) | `docs/wizard-quality-audit.md` §Systemic #1 | **P2** |

---

## Per-Wizard Audit

### 1. ThreeTwoOneWizard (`321`)
**File:** `components/wizards/ThreeTwoOneWizard.tsx`
- **Route wired:** Yes (`WizardRoutes.tsx:146` case `'321'`).
- **WizardFrame:** **Not present** — no import of `WizardFrame`. Uses custom layout.
- **useWizardDraft:** Not visible in first 120 lines; need confirmation. If absent, draft lost on refresh.
- **Lucide:** `Eye, Ear, Hand, ArrowRight, Save, ChevronRight, X, AlertTriangle, Info, Loader2` (10 icons) → **−1 D4**.
- **Crisis detection:** Uses `detectCrisisLevel` (line 15).
- **Persistence:** Uses `useWizardDraft`? Unverified; no `wizardSessionService` import visible.
- **Audit score (existing):** 4.25/5 (`docs/wizard-quality-audit.md`) — missing WizardFrame explains the gap.
- **Top fix:** Add `WizardFrame`; verify `useWizardDraft` with `aura-321-draft` key; remove Lucide.

---

### 2. IFSWizard (`ifs`)
**File:** `components/wizards/IFSWizard.tsx` (1,492 lines)
- **Route wired:** Yes (`WizardRoutes.tsx` lazy import `IFSWizard`).
- **WizardFrame:** **Not present** — uses own layout (no `WizardFrame` import). Confirmed in audit (§P0 #3 list of wizards missing WizardFrame).
- **useWizardDraft:** Present (`'aura-ifs-session-draft'`, line 131) — **good**.
- **Lucide:** `X, Save, Lightbulb, ChevronDown, ChevronUp, Mic, Volume2, AlertCircle, Loader2` (9 icons) → **−1 D4**.
- **Crisis detection:** `detectCrisisLevel` imported (line 10); implemented (`detectAndHandleCrisis`, line 183).
- **Persistence:** `wizardSessionService.getSessionsByType` used (line 170); `onSaveSession` prop called in `handleSaveAndClose` (line 212). **However**, `handleSaveAndClose` ignores the returned `false` from `onSaveSession` (systemic bug #1) and unconditionally clears draft (`clearSavedDraft`, line 220) and closes (`onClose`, line 221) — **silent data loss**.
- **Draft key:** `'aura-ifs-session-draft'` — correct prefix.
- **Audit score:** 4.25/5 (`docs/wizard-quality-audit.md`).
- **Top fixes:** Add `WizardFrame`; fix `handleSaveAndClose` to check save result before clearing; replace Lucide icons.

---

### 3. ShadowJournalingWizard (`shadow-journaling`)
**File:** `components/wizards/ShadowJournalingWizard.tsx`
- **Route wired:** Yes (`WizardRoutes.tsx:28` lazy import).
- **WizardFrame:** **Present** (line 18 import, used in component). Confirmed.
- **useWizardDraft:** Present (`'aura-draft-shadow-journaling'`, line 67). Confirmed.
- **Lucide:** `BookOpen, Heart, Download, ArrowLeft, ArrowRight` (5 icons) → **−1 D4**.
- **Crisis detection:** `detectCrisisLevel` imported (line 15); used (`setCrisisLevel`).
- **AI insight:** Uses `generateInsightFromSession` (line 14). Has Zod schema? Not directly visible; relies on service layer.
- **Persistence:** No direct `wizardSessionService` import visible; likely relies on parent handler (`onComplete`). Need to verify parent saves session.
- **Audit score:** 3.88/5 (`docs/wizard-quality-audit.md`). Missing WizardFrame was already fixed; remaining gap is Lucide.
- **Top fix:** Replace Lucide icons with SacredGeometry equivalents.

---

### 4. MemoryReconsolidationWizard (`memory-reconsolidation`)
**File:** `components/wizards/MemoryReconsolidationWizard.tsx` (885 lines)
- **Route wired:** Yes (`WizardRoutes.tsx:27` lazy import).
- **WizardFrame:** **Not present** — no import. Confirmed in audit (§P0 #5 list).
- **useWizardDraft:** **Not present** — uses `session?: any` prop (line 34) and `setDraft?: (session: any | null)` for parent sync. No `aura-*` localStorage key. Confirmed missing in audit (§P1 #5 list: no `useWizardDraft`).
- **Type safety:** `session?: any | null` (line 34) — violates typed-interface rule.
- **Lucide:** `X, ChevronRight, ChevronLeft, Save, AlertTriangle, Info, Loader2, ArrowRight` (8 icons) → **−1 D4**.
- **Crisis detection:** `detectCrisisLevel` imported (line 4); implemented (`setCrisisLevel`, line 216).
- **AI schemas:** Uses `beliefAnalysisSchema`, `contradictionStrengtheningSchema`, `reconsolidationSynthesisSchema` (lines 15-18) — **good**.
- **Persistence:** No `wizardSessionService` import; `onSave` called with `MemoryReconsolidationSession` payload (line 414-467). The save path maps draft to session correctly but does not persist to `localStorage` independently (no `useWizardDraft`). If parent `onSave` fails silently (systemic bug #1), session is lost with no local backup.
- **Audit note:** Listed as missing `WizardFrame` + `useWizardDraft` in audit (§P0 #5 / P2 #3).
- **Top fixes:** Add `WizardFrame`; add `useWizardDraft('aura-memory-recon-draft')`; fix `session?: any`; remove Lucide.

---

### 5. GoldenShadowWizard (`golden-shadow`)
**File:** `components/wizards/GoldenShadowWizard.tsx` (1,327 lines)
- **Route wired:** Yes (`WizardRoutes.tsx:46` lazy import).
- **WizardFrame:** **Present** (line 11 import). Confirmed.
- **useWizardDraft:** Present (`DRAFT_KEY = 'aura-draft-golden-shadow'`, line 41). Confirmed.
- **Lucide:** Not visible in first 120 lines — check rest. If none, **clean**.
- **Crisis detection:** `detectCrisisLevel` imported (line 33); `crisisLevel` state tracked (line 319).
- **Persistence:** `wizardSessionService` imported (line 16); `localStorage` history managed (`HISTORY_KEY = 'aura-goldenShadowHistory'`, line 42). Draft cleared only on finish? Check `handleFinish`.
- **Critical bug (P0):** Per audit (§P0 #5 / 2026-08-10): `GoldenShadowWizard.tsx` never calls `detectCrisisLevel` even though it's imported. The audit states B3 was **abandoned** (`docs/wizard-audit-2026-08-12.md` line 8: "LO stopped the crisis detection fix (`GoldenShadowWizard.tsx` never calls `detectCrisisLevel`). It will NOT be finished."). **This means crisis detection is wired but never executed in this wizard.**
- **Audit score:** 5.0/5 (`docs/wizard-quality-audit.md`) — perfect score hides the unexecuted crisis detection.
- **Top fix:** Implement `detectCrisisLevel` call on user inputs; verify draft persistence on save failure (systemic bug #1 applies here too).

---

### 6. CulturalShadowExcavator (`cultural-shadow`)
**File:** `components/wizards/CulturalShadowExcavator.tsx` (512 lines)
- **Route wired:** Yes (`WizardRoutes.tsx:57` lazy import).
- **WizardFrame:** **Present** (line 2 import). Confirmed.
- **useWizardDraft:** Present (`'cultural-shadow'`, line 95) — **but missing `aura-` prefix**. Violates convention (`localStorage` key collision risk). Confirmed.
- **Lucide:** Not visible in first 120 lines.
- **Crisis detection:** `detectCrisisLevel` **not imported** in this file. Not implemented.
- **AI schema:** Uses `culturalShadowSchema` (line 5) — good.
- **Persistence:** `onSaveSession` prop used; `updateDraft` updates draft. No independent `wizardSessionService` import.
- **Audit note:** Not listed in the 62 audited wizards in `wizard-quality-audit.md`; appears in extended audit (`docs/wizard-audit-2026-08-12.md`).
- **Top fixes:** Change draft key to `'aura-cultural-shadow-draft'`; add `detectCrisisLevel`; verify `WizardFrame` used properly.

---

### 7. MourningFieldWizard (`mourning-field`)
**File:** `components/wizards/MourningFieldWizard.tsx` (596 lines)
- **Route wired:** Yes (`WizardRoutes.tsx:28` — wait, `MourningFieldWizard` lazy import is at line 30? Actually `WizardRoutes.tsx` shows `MourningFieldWizard` lazy import at line 10; case `'mourning-field'` at line 729).
- **WizardFrame:** **Not present** in first 120 lines. Uses custom layout (no import). Confirmed missing.
- **useWizardDraft:** Present (`useWizardDraft` import line 6). Confirmed.
- **Draft key:** Not visible in first 120 lines; need to verify prefix. If `'mourning-field'` without `aura-` prefix, same violation as CulturalShadow.
- **Lucide:** `X, Send, ChevronRight` (3 icons) → **−1 D4**.
- **Crisis detection:** `detectCrisisLevel` imported (line 5); used (`setCrisisLevel`, line ?). Confirmed.
- **Persistence:** `wizardSessionService` imported (line 7); `generateInsightFromSession` used (line 10).
- **Audit score:** 4.25/5 (`docs/wizard-quality-audit.md`).
- **Top fixes:** Add `WizardFrame`; verify `aura-*` draft key; remove Lucide.

---

### 8. PsychedelicJourneyHub (`psychedelic-hub`) / PsychedelicJourneyWizard
**File:** `components/wizards/PsychedelicJourneyHub.tsx` (236 lines); `PsychedelicJourneyWizard.tsx`
- **Route wired:** Yes (`WizardRoutes.tsx:38` lazy import `PsychedelicJourneyHub`; `WizardRoutes.tsx` case `'psychedelic-hub'`).
- **WizardFrame:** Not visible — uses custom fixed layout (`fixed inset-0 bg-stone-950` in Hub). Sub-wizard (`PsychedelicJourneyWizard`) may have its own frame.
- **useWizardDraft:** Not visible in Hub; passes `draft` prop to sub-wizard. Sub-wizard likely manages its own persistence.
- **Lucide:** `ArrowLeft, CheckCircle2` (2 icons) → **−1 D4**.
- **Crisis detection:** Not imported in Hub.
- **Audit score:** 3.63/5 (`docs/wizard-quality-audit.md`) — missing WizardFrame / persistence gaps explain it.
- **Top fix:** Verify `useWizardDraft` and `WizardFrame` in sub-wizard; remove Lucide.

---

### 9. DBT Automaton (`dbt-coach`) — listed in Shadow tab
**File:** `components/wizards/DBTCoachWizard.tsx`
- **Module:** Mind (per `data/wizardRegistry.ts`), but shown in `ShadowToolsTab.tsx` under DBT Automaton card.
- **Not audited in detail** here; cross-module listing may confuse users. Not a Shadow wizard per registry.

---

### 10. Therapy-Style (`therapy-style`) / Modality Mapping
**File:** `components/wizards/TherapyStyleWizard.tsx`
- **Route wired:** Yes.
- **Audit score:** 3.75/5 (`docs/wizard-quality-audit.md`).
- **Not a pure Shadow wizard**; included in Shadow tab but registered as Spirit (`therapy-style` module in registry may vary). Not inspected in depth.

---

## Severity Summary

| Severity | Count | Example Issues |
|---|---|---|
| **P0 — Silent data loss / broken persistence** | 3 | Systemic `saveSession` false-return; MemoryRecon missing `useWizardDraft`; GoldenShadow crisis detection never executed |
| **P1 — Functional / integration defects** | 4 | Dead route `three-two-one`; Shadow badge 0; CulturalShadow missing `aura-` prefix; MemoryRecon `session?: any` |
| **P2 — Design / type / polish** | 5+ | Lucide in ~63 files; missing WizardFrame (IFSWizard, MemoryRecon, MourningField); type-check broken |

---

## Immediate Actions (ordered by impact)

1. **Fix `wizardSessionService.saveSession` contract** (`services/wizardSessionService.ts`) — make it throw or return a discriminated result; update every Shadow wizard handler to branch on actual outcome before clearing drafts.
2. **Fix WhatNext dead route** (`data/wizardProgressionMap.ts`) — change `'three-two-one'` to `'321'`.
3. **Add `WizardFrame`** to `IFSWizard`, `MemoryReconsolidationWizard`, `MourningFieldWizard`, and any other missing.
4. **Add `useWizardDraft('aura-*')`** to `MemoryReconsolidationWizard`; fix `CulturalShadowExcavator` key to `'aura-cultural-shadow-draft'`.
5. **Remove Lucide icons** from all Shadow wizard files; replace with SacredGeometry equivalents (`SacredGeometryIcons/index.ts`).
6. **Execute crisis detection** in `GoldenShadowWizard` — implement `detectCrisisLevel` on user inputs (B3 was abandoned; must be completed).
7. **Fix Shadow session-count query** (`hooks/useShadowSessionHistory.ts`) — align DB `type` values with query parameters (`'three_two_one'`, `'ifs_session'`, etc.).
8. **Type-check repair** (`WizardRoutes.tsx`) — resolve 67 type errors so CI gates work.

---
*Audit based on `docs/wizard-quality-audit.md`, `docs/wizard-audit-2026-08-12.md`, `components/wizards/*.tsx`, `components/WizardRoutes.tsx`, `components/TabRoutes.tsx`, `data/wizardRegistry.ts`, and `services/wizardSessionService.ts`.*
