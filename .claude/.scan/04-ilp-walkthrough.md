# ILP User Walkthrough — Phase 4 QA Audit

**Report Date:** 2026-03-03
**Scope:** End-to-end wizard flows across Body, Mind, Spirit, Shadow modules

## Executive Summary

The ILP module implementation is **functionally complete** for individual wizard flows, with **strong crisis detection and draft persistence**. However, there are **critical gaps in insight generation** affecting 4+ wizards and **incomplete dashboard integration** that would confuse real users about whether their work is being processed.

**Overall Verdict:** 🟡 **Works with significant gaps** — Individual wizards complete successfully, but ~40% fail to generate insights despite policy registration, and cross-module synthesis is not automatic.

---

## Module-by-Module Walkthroughs

### BODY: Meditation & Bioenergetics

#### Meditation Wizard
- Navigation: ✅ | Steps: ✅ | Session save: ✅ localStorage (75-cap)
- Insight generation: N/A (utility tool, no policy registration)
- **Verdict:** 🟢 works end-to-end

#### Bioenergetics Wizard
- Navigation: ✅ | Steps: ✅ | Session save: ✅ Supabase (bioenergetics_sessions)
- Insight generation: ❌ **P1 BUG** — In WIZARD_INSIGHT_POLICY.interactive but completion handler only calls `saveBioenergeneticsSession()`, NOT `generateInsightFromSession()`
- **Verdict:** 🔴 broken insight flow

---

### MIND: Subject-Object & DBT Coach

#### Subject-Object Explorer
- Navigation: ✅ | Steps: ✅ (11 steps) | Session save: ✅ localStorage + Supabase
- Crisis detection: ❌ **P1 GAP** — `detectCrisisLevel` is imported (line 6) but NEVER CALLED despite emotionally-intensive steps (TRUTH_FEELINGS, COST, ORIGIN)
- Insight generation: ❌ **P1 BUG** — In policy but `onSave()` at INTEGRATION_SHIFT does NOT call `generateInsightFromSession()`
- **Verdict:** 🔴 broken on two fronts

#### DBT Coach
- Navigation: ✅ | Modes: ✅ (learn/diary/sos/urge-surf) | Session save: ✅ localStorage
- Crisis detection: ✅ present and working — `handleSendMessage()` → `detectCrisisLevel()`, HIGH blocks AI response
- Insight generation: ❌ **P1 BUG** — In policy, neither `handleSendMessage()` nor `handleSaveDiary()` call `generateInsightFromSession()`
- **Verdict:** 🟡 partial flow

---

### SPIRIT: Tree of Life & Contemplative Inquiry

#### Tree of Life
- Navigation: ✅ | Steps: ✅ (8 steps) | Session save: ✅ localStorage + Supabase
- Crisis detection: ✅ present, checks after CHALLENGE/GROUNDING/QLIPHOTH/PATHWORKING/EMERGENCE/INTEGRATION
- Insight generation: ✅ **WORKING** — Step 8 explicitly calls `handleGenerateInsight()` → `generateTreeOfLifeInsight()`
- **Verdict:** 🟢 complete end-to-end

---

### SHADOW: Shadow Journaling & 3-2-1 Reflection

#### Shadow Journaling
- Navigation: ✅ | Steps: ✅ | Session save: ✅ localStorage + Supabase (shadow_sessions)
- Crisis detection: ✅ `handleSubmitExercise()` → `detectCrisisLevel()` → `<SafetyBanner>`
- Insight generation: ✅ **WORKING** — explicit `generateInsightFromSession()` call, graceful degradation
- **Verdict:** 🟢 complete end-to-end

#### 3-2-1 Reflection
- Navigation: ✅ | Steps: ✅ (9 steps with breathing phases) | Draft: ✅ useWizardDraft
- Crisis detection: ✅ `handleDialogueSubmit()` → `detectCrisisLevel()`, CONCERN allows continuation
- Insight generation: ❌ **P1 BUG** — In policy, completion path has no `generateInsightFromSession()` call
- **Verdict:** 🔴 broken insight flow

---

## Cross-Module Integration

### My Insights Tab
- ✅ Renders all insights, shows module + tool, next steps
- ⚠️ No cross-modal connections shown between wizards
- ⚠️ No completion feedback — users unsure if work was processed

### Recommendations Tab
- ✅ Shows Intelligence Hub synthesis when triggered
- ❌ NOT auto-triggered on new insight — user must click "Generate AI Guidance"
- ✅ Shows nextWizard + cross-modal patterns when generated

---

## Insight Pipeline Registration Gaps

| Wizard | In Policy | Generates Insight | Status |
|--------|-----------|-------------------|--------|
| Shadow Journaling | ✅ | ✅ | Working |
| Tree of Life | ✅ | ✅ | Working |
| Bioenergetics | ✅ | ❌ | **P1 BUG** |
| Subject-Object | ✅ | ❌ | **P1 BUG** |
| DBT Coach | ✅ | ❌ | **P1 BUG** |
| 3-2-1 Reflection | ✅ | ❌ | **P1 BUG** |

---

## Edge Cases

| Case | Result |
|------|--------|
| Empty form submit | ✅ validated before Next |
| Mid-session abandonment | ✅ draft recovery on reload |
| Crisis HIGH | ✅ blocks AI response |
| Crisis CONCERN | ✅ banner shown, continues |
| No Supabase (offline) | ✅ localStorage fallback |
| Insight generation fails | ✅ non-blocking (logs error) |
| Duplicate insights | ⚠️ no deduplication guard |

---

## Critical Issues Summary

| # | Issue | Wizard | Severity |
|---|-------|--------|----------|
| 1 | Insight generation missing | Bioenergetics | P1 |
| 2 | Insight generation missing | Subject-Object | P1 |
| 3 | Crisis detection imported but never called | Subject-Object | P1 |
| 4 | Insight generation missing | DBT Coach | P1 |
| 5 | Insight generation missing | 3-2-1 Reflection | P1 |
| 6 | No completion feedback on any wizard | All | P2 |
| 7 | Intelligence Hub synthesis not auto-triggered | RecommendationsTab | P2 |
| 8 | No deduplication on insight creation | All | P3 |

---

## What Works ✅
- Shadow Journaling, Tree of Life: full end-to-end including insights
- Crisis detection: Shadow/Spirit wizards correctly wired (except Subject-Object)
- Draft persistence: all wizards recover on reload
- Anonymous + authenticated: both work equally
- DBT Coach: all 4 modes functional, crisis detection working

## What's Broken 🔴
- 4 wizards registered for insights but never generate them
- Subject-Object: crisis detection dead code
- Dashboard: no auto-refresh, no completion acknowledgment
- No cross-module encouragement or practice timeline

---

## Overall Verdict

**🟡 Functionally working but experientially incomplete**

A user completing Subject-Object, DBT Coach, Bioenergetics, or 3-2-1 does valuable work that silently fails to surface in the insight layer. The cross-module synthesis promise is broken for ~40% of interactive wizards.
