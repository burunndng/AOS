# 🔍 AOS Ship Readiness Report

**Verdict: 🚫 NO-SHIP — 17 Critical Issues Block Launch**
**Scan Date:** 2026-03-03

## Executive Summary

AOS is 90% feature-complete with excellent wizard architecture but cannot ship due to 17 critical issues: 8 blockers (data loss, safety gaps, broken imports), 10 must-fix (type errors, viewport bugs, broken migrations). The insight pipeline has a 40% silent failure rate — 4 major wizards generate no insights despite registration. Top priority: restore insight generation, seal data loss via missing handlers, then close type/test gaps. 4–5 focused sessions restore readiness.

---

## Snapshot

| Dimension | Status |
|---|---|
| Build | ⚠️ passes, 1,784 KB bundle (limit 1,500 KB) |
| Tests | ❌ 34/429 failed (8%), 8 test files broken |
| Type errors | ❌ 31 real errors beyond known exemptions |
| Routes working | ~85% (ILP modules partial; edge cases broken) |
| Insight pipeline | 🔴 40% silent failure rate |

## ILP Module Health

| Module | Nav | Flow | Insights | Verdict |
|---|---|---|---|---|
| Body | ✅ | 🟡 Bioenergetics broken | 🔴 broken | 🔴 BROKEN |
| Mind | ✅ | 🔴 SubjectObject/DBT broken | 🔴 3/6 broken | 🔴 BROKEN |
| Spirit | ✅ | 🟢 Tree of Life ✅ | 🟢 Tree of Life only | 🟡 PARTIAL |
| Shadow | ✅ | 🟢 Journaling ✅, IFS ✅ | 🟡 3-2-1 broken | 🟢 MOSTLY OK |

---

## 🚫 Ship Blockers (P0)

| # | Issue | File | Impact |
|---|---|---|---|
| B1 | Import of non-existent `getOpenRouterClient` | `services/aiService.ts:18` | Runtime crash |
| B2 | 8 property accesses on undefined (traits, steps, summary…) | `hooks/wizards/useWizardHandlers.ts` | Corrupts insight data |
| B3 | Crisis detection never called in GoldenShadow | `GoldenShadowWizard.tsx:31-32` | Safety liability |
| B4 | Insight generation missing in 4 registered wizards | Completion handlers | 40% insight pipeline failure |
| B5 | 8+ wizard handlers not implemented — silent data loss | `useWizardHandlers.ts` | Data lost per session |
| B6 | handleLaunchYangPractice/Yin not exported | `WizardRoutes.tsx:338-339` | Runtime crash |
| B7 | Main bundle 1,784 KB (limit 1,500 KB) | `vite.config.ts` | Perf warning |
| B8 | 34/429 tests fail, 8 broken test files | `tests/components/` | Quality gate |

---

## ⚠️ Must Fix Before Launch (P1)

| # | Issue | File |
|---|---|---|
| M1 | Wrong function arity (3 args, expects 2) | `StatesTrainingWizard.tsx:460` |
| M2 | Session object missing 4 required fields | `IntegralPracticeDesignerWizard.tsx:465` |
| M3 | Incomplete insert payload in auth migration | `authMigrationService.ts:23` |
| M4 | Unsafe cast to AdminUserRow[] | `adminService.ts:15,28` |
| M5 | is_admin column Supabase type sync | `contexts/AuthContext.tsx:81,121` |
| M6 | min-h-[100vh] instead of [100dvh] in 5 tabs | AQALLearning, Library, Outro, Journey, Forum |
| M7 | Direct Supabase calls bypass service layer | AuthCallback.tsx, ProfileTab.tsx, ThreadView.tsx |
| M8 | Stripe server SDK in browser bundle | package.json |
| M9 | AWS S3 SDK in browser bundle | package.json |
| M10 | Subject-Object crisis detection dead code | `SubjectObjectWizard.tsx:6` |

---

## 🔧 Should Fix (P2)

- Empty stub handler for AttachmentAssessment (TabRoutes.tsx:189)
- Placeholder vars disabling BrowseTab highlight/link
- No success feedback on wizard completion (~35 wizards)
- Missing error states on 3 tabs (My Insights, Shadow Tools, Body Tools)
- Icon library mixing (136 Lucide imports; SacredGeometryIcons required)
- console.log in wizard layer (~50 instances)
- RAG service stubs (6x console.warn not implemented)
- Undocumented env vars (VITE_ENABLE_FORUM_BOT, VITE_IMAGE_API_ENDPOINT)

---

## ✨ Polish (P3)

Draft naming inconsistency | Accessibility: aria-labels, alt text | @types/three duplicated | bd CLI in production deps | Magic number delays | Commented-out code blocks (~8) | Microcopy tone review

---

## Prioritized Fix List

### 1. Restore Insight Generation Pipeline (resolves B3, B4, M10)
- Add generateInsightFromSession() to: Bioenergetics, Subject-Object, DBT Coach, 3-2-1 completion handlers
- Add detectCrisisLevel() + SafetyBanner to GoldenShadow and Subject-Object
- Effort: 1–2 sessions

### 2. Fix Missing Handlers (resolves B5, B6, M1, M2)
- Add 8 handlers to useWizardHandlers.ts: States Training, Moral Reasoning, 4-Quadrant, Chronobiology, Relational Blueprint, Attachment Practice, Ultimate Concern, Contemplative Inquiry
- Export handleLaunchYangPractice + handleLaunchYinPractice
- Wire real AttachmentAssessment handler in TabRoutes.tsx
- Fix StatesTraining arity; fix IntegralPracticeDesigner session fields
- Effort: 1–2 sessions

### 3. Type Errors & Test Failures (resolves B1, B2, B8, M3-M5)
- Remove getOpenRouterClient import from aiService.ts
- Fix Supabase type mismatches (authMigration, adminService, AuthContext)
- Fix Kegan test mock (add importOriginal spread)
- Fix WizardFrame context wrapping in smoke tests
- Effort: 1 session

### 4. Quick wins (30 min)
- Replace 100vh → 100dvh in 5 tab files (M6)
- Remove Stripe/S3 server SDKs from browser bundle (M8, M9)
- Remove direct Supabase calls from components (M7)

---

## Verification Gate

```bash
npm run type-check   # target: 0 errors
npm run test:run     # target: >=420/429 pass
npm run build        # target: 0 errors, bundle <=1,500 KB
```
