# Wizard Infrastructure Improvements

## Overview
This document describes a systematic refactoring of AOS wizards to reduce duplication, improve UX, and standardize patterns across all 26 wizards.

## Problem Statement

**Current State:**
- 26 wizards with ~150-500 lines each = 6,000+ lines of repetitive code
- Each wizard reimplements:
  - Modal wrapper & styling (~50 lines)
  - Step navigation logic (~80 lines)
  - Loading states & error handling (~40 lines)
  - Auto-save/draft management (~0 lines - missing!)
  - Session export/normalization (~30 lines)

**Consequences:**
- Users lose progress if wizard closes unexpectedly (no auto-save)
- Inconsistent UX across wizards (different loading spinners, layouts)
- Bug fixes require updating 26 files
- Hard to add features like draft resumption or session comparison

## Solutions Implemented

### 1. **WizardFrame Component** ✅
**File:** `components/shared/WizardFrame.tsx`
**Status:** Operational (Re-integrated after initial removal)

### 2. **useWizardDraft Hook** ✅
**File:** `hooks/useWizardDraft.ts`
**Status:** Operational (Supports auto-save and resumption)

### 3. **WizardLoadingOverlay Component** ✅
**File:** `components/shared/WizardLoadingOverlay.tsx`
**Status:** Operational (Standardized loading states)

### 4. **WizardRoutes Refactor** ✅
**File:** `components/WizardRoutes.tsx`
**Status:** Complete (Prop-grouping implemented to resolve bloat and build errors)

---

### 4. **WizardStepConfig Type** ✅
**File:** `types.ts` (new interfaces)

**What it does:**
- Declares step structure declaratively (not as switch statements)
- Enables validation, conditional routing, skip logic
- Makes step navigation reusable

**Example:**
```tsx
const steps: WizardStepConfig[] = [
  {
    id: 'trigger',
    title: 'Name the Trigger',
    order: 1,
    validation: (data) => ({
      isValid: !!data.trigger,
      errors: !data.trigger ? ['Trigger is required'] : []
    }),
    nextStep: (data) => data.trigger ? 'face-it' : null,
  },
  // ...
];
```

**Benefits:**
- No more switch/case duplication
- Step transitions are validated
- Can skip optional steps programmatically
- Enables future features like step reordering

---

### 5. **Session Normalizer Utility** ✅
**File:** `utils/sessionNormalizer.ts`

**What it does:**
- Standardizes session field names across wizards
- Validates sessions have required fields
- Enables cross-wizard analysis (e.g., "which practices help most?")
- Handles session serialization/deserialization

**Problem it solves:**
```tsx
// Different wizards use different field names for the same concept
Perspective Shifter: synthesis, realityCheckRefinement
Bias Detective: patternSummary
3-2-1: integration, trigger
IFS: parts, agreements
// Can't compare sessions across wizards!
```

**Solution:**
```tsx
const normalized = buildNormalizedSession('3-2-1', state, {
  trigger: 'primaryFocus',
  integration: 'integratedUnderstanding',
});
// Now all wizards export compatible structure
```

**Savings per wizard:** ~30 lines (no more custom export logic)

---

## Proof of Concept

**File:** `components/wizards/ThreeTwoOneWizard.refactored.tsx`

This file shows how a complete wizard refactor looks using the new infrastructure.

**Code reduction:**
- Original: 556 lines
- Refactored: ~400 lines (28% smaller)
- Maintained all functionality

**Key differences:**
1. Step navigation is declarative (`STEPS` array) instead of switch/case in `handleNext` and `handleBack`
2. No modal wrapper boilerplate - delegated to `WizardFrame`
3. Auto-save via `useWizardDraft` hook
4. Loading states via `WizardLoadingOverlay`

---

## Implementation Roadmap

### Phase 1: Quick Refactors (1-2 days)
Apply to wizards with <250 lines, simple step progression:
- Meditation Finder
- Shadow Journaling
- Somatic Generator
- Polarity Mapper

**Expected savings:** 500-1000 lines

### Phase 2: Medium Refactors (2-3 days)
Apply to complex wizards with dialogue/probes:
- 3-2-1 Process
- IFS
- Big Mind Process
- Bias Detective

**Expected savings:** 1500-2000 lines

### Phase 3: Full Rollout (1 week)
Apply to remaining 18 wizards, standardize insight linking

**Expected savings:** 3000+ lines of dead code

---

## Feature Enablement

Once refactoring is complete, these new features become trivial:

### ✅ Auto-Save (via useWizardDraft)
Users can close and resume wizards without losing progress.

### ✅ Session Comparison
Compare which wizard types correlate with user outcomes.

### ✅ Conditional Routing
Skip optional steps based on user's development stage or previous sessions.

### ✅ Wizard Chaining
"Finish 3-2-1, then recommend IFS for deeper parts work."

### ✅ Draft Library
Show users their in-progress wizards, let them resume or discard.

---

## Testing Checklist

Before applying to all wizards, test the refactored ThreeTwoOneWizard:

- [ ] Draft auto-saves every 30 seconds
- [ ] Closing and reopening wizard resumes from same step
- [ ] Progress bar shows accurate progress
- [ ] Back/Next buttons work across all steps
- [ ] Insight context (if provided) links correctly
- [ ] Completion saves to backend and marks insight addressed
- [ ] Loading states show timeout warning after 30s
- [ ] Mobile responsive (max-height [90vh] works on iOS/Android)

---

## Long-term Benefits

| Benefit | Impact |
|---------|--------|
| **Code reduction** | 3000+ lines less code to maintain |
| **Bug fixes** | Fix once in WizardFrame, applies to all wizards |
| **New features** | Add auto-save, resumption, draft library with minimal changes |
| **Consistency** | All wizards have same UX patterns |
| **Performance** | Lazy-load wizard components, smaller bundle |
| **Developer velocity** | New wizards can be built in 1/2 the time |

---

## Files Created/Modified

| File | Type | Status |
|------|------|--------|
| `components/shared/WizardFrame.tsx` | New | ✅ |
| `components/shared/WizardLoadingOverlay.tsx` | New | ✅ |
| `hooks/useWizardDraft.ts` | New | ✅ |
| `utils/sessionNormalizer.ts` | New | ✅ |
| `types.ts` | Modified | ✅ Added WizardStepConfig, BaseWizardSession |
| `components/wizards/ThreeTwoOneWizard.refactored.tsx` | New (example) | ✅ |

---

## Next Steps

1. **Review & Test** refactored ThreeTwoOneWizard in staging
2. **Identify** which wizards to refactor first (prioritize high-complexity ones)
3. **Apply** refactoring incrementally (Phase 1, 2, 3)
4. **Monitor** for regressions (test all wizard functionality)
5. **Enable** new features (auto-save, session comparison, etc.)

---

## Questions?

- **Why WizardFrame instead of just CSS utilities?** Because wizards have consistent structure (header, main, footer, nav). Component encapsulates this pattern, making it reusable and editable in one place.

- **Why localStorage instead of backend?** Already used in AOS for persistence. No DB needed. If backend is added later, session normalizer makes migration trivial.

- **Can I use these independently?** Yes! Each component is standalone. Adopt incrementally (e.g., just WizardFrame without useWizardDraft).

- **What about existing wizard state management?** Fully compatible. useWizardDraft wraps existing useState patterns. No breaking changes.
