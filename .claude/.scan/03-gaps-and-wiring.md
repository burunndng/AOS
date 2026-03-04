# Gaps & Wiring Audit — Phase 3

**Scan Date:** 2026-03-03
**Total Issues:** 18 critical gaps + 23 TODO/FIXME markers

## Executive Summary

The AOS codebase is **90% well-wired** but has **critical gaps in 8 wizard handler implementations** and **missing exports of 2 launch handlers**. Most issues are P1–P2.

---

## 1. Missing Wizard Handler Implementations (P1 — Critical)

These wizards are in `WizardRoutes.tsx` but save handlers are **not defined** in `useWizardHandlers.ts`:

| Wizard | Handler Referenced | Defined? | Impact |
|---|---|---|---|
| States Training | `handleSaveStatesTrainingSession` | ❌ | Runtime crash |
| Moral Reasoning | NONE | ❌ | Data lost, no insight |
| 4-Quadrant Catalyst | NONE | ❌ | Data lost |
| Chronobiology Protocol | NONE | ❌ | Data lost |
| Relational Blueprint | NONE | ❌ | Data lost |
| Golden Shadow | NONE | ❌ | Data lost |
| Attachment Practice | NONE | ❌ | Data lost |
| Ultimate Concern | NONE | ❌ | Data lost |
| Contemplative Inquiry | NONE | ❌ | Data lost |

**Location:** `components/WizardRoutes.tsx:437–594`, `hooks/wizards/useWizardHandlers.ts:1614-1623`

**User impact:** Wizard completes → `onClose()` → `navigateBack()` → session never saved → no insight → data lost silently.

---

## 2. Missing Handler Exports (P1)

Referenced in `WizardRoutes.tsx` but not exported from `useWizardHandlers`:

1. **`handleLaunchYangPractice`** — line 338
2. **`handleLaunchYinPractice`** — line 339

**Impact:** `IntegralBodyArchitectWizard` crashes with `TypeError: Cannot read property of undefined`

---

## 3. Empty Stub Handler (P1)

**File:** `components/TabRoutes.tsx:189`

```typescript
const handleSaveAttachmentAssessment = (session: any) => { };
```

Real handler exists in `useWizardHandlers.ts:414` but is **not connected** to MindToolsTab's flow.

**Impact:** User completes Attachment Assessment → data silently discarded.

---

## 4. Crisis Detection Missing — GoldenShadow (P0 — Safety)

**File:** `components/wizards/GoldenShadowWizard.tsx`

- ✅ Imports `detectCrisisLevel` (line 31)
- ✅ Imports `SafetyBanner` (line 32)
- ❌ **Never calls `detectCrisisLevel()`**
- ❌ **Never renders `<SafetyBanner/>`**

**Risk:** User in HIGH crisis can proceed unchecked through shadow work.

**Verified safe:** IFS, BigMind, 3-2-1, MemoryRecon, ShadowJournaling, PsychedelicJourney, RelationalPattern, AttachmentPractice, UltimateConcern all have crisis detection.

---

## 5. Placeholder Handlers in TabRoutes (P2)

**File:** `components/TabRoutes.tsx:186–243`

```typescript
const highlightPracticeId = undefined;          // browse tab can't highlight
const linkedInsightIdForBrowse = undefined;     // insight linking broken
const handleSaveAttachmentAssessment = () => {}; // stub
const personalizationSummary = null;            // personalization disabled
const starterStacks = {};                        // feature non-functional
```

---

## 6. TODO/FIXME Markers (23 total)

### Functional / Blocking (P1–P2)

| File | Marker | Severity |
|---|---|---|
| `components/TabRoutes.tsx:189` | Empty stub handler | P1 |
| `utils/modelFallback.ts:196` | Fallback not implemented for wizard | P1 |
| `components/shared/PremiumPaywallModal.tsx` | TODO Phase 4: Stripe checkout | P2 |
| `services/stripeService.ts` | TODO: Create Supabase table, implement Vercel Function | P2 |
| `services/ragService.ts` | 6× `console.warn('not implemented')` | P2 |
| `src/services/ilpRAGService.ts:49` | TODO: Implement actual API call | P2 |

### Cosmetic / Non-blocking (P3)

- `contexts/UserContext.tsx:20` — Wire up sessionHistory321
- `contexts/SubscriptionContext.tsx:99` — Implement trial tracking
- `components/wizards/VideoMinigame.tsx:79` — "coming soon..." visible to users

---

## 7. Missing Success Feedback (P2)

~35 of 47 wizards (75%) call `navigateBack()` on save with no toast/confirmation.

**User impact:** "Did my session save?"

---

## 8. Missing Empty/Error States (P2)

| Tab | Has Empty State | Has Error State |
|---|---|---|
| My Insights | ✅ | ❌ |
| Shadow Tools | ✅ | ❌ |
| Body Tools | ✅ | ❌ |
| Recommendations | ✅ | ✅ |

---

## 9. Service Export Mismatch (P2)

- `PsychedelicJourney` imports from `aiService.original.ts`
- All other wizards use `aiService.ts`
- Risk of stale/incompatible function signatures

---

## 10. Crisis Detection Summary

| Wizard | Module | Calls detectCrisisLevel | Status |
|---|---|---|---|
| ShadowJournaling | Shadow | ✅ | OK |
| IFS | Shadow | ✅ | OK |
| BigMindProcess | Shadow | ✅ | OK |
| 3-2-1 Reflection | Shadow | ✅ | OK |
| MemoryReconsolidation | Shadow | ✅ | OK |
| PsychedelicJourney | Shadow | ✅ | OK |
| GoldenShadow | Shadow | ❌ | **P0 MISSING** |
| UltimateConcern | Spirit | ✅ | OK |
| ContemplativeInquiry | Spirit | ❓ | UNVERIFIED |

---

## Fix Priority

### Must Fix Before Launch (P0/P1)
1. Add crisis detection to `GoldenShadowWizard.tsx`
2. Add 8+ missing handlers to `useWizardHandlers.ts`
3. Export `handleLaunchYangPractice` + `handleLaunchYinPractice`
4. Wire real `AttachmentAssessment` handler in `TabRoutes.tsx`

### Should Fix (P2)
5. Add success toasts to wizard completions
6. Add error states to tabs
7. Remove/implement RAG service stubs

### Nice-to-Have (P3)
8. Implement Stripe checkout (Phase 4)
9. Consolidate aiService.ts variants
10. Wire `linkedInsightIdForBrowse` in TabRoutes
