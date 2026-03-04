# Consistency & Polish Audit — Phase 5

**Scan Date:** 2026-03-03
**Scope:** 154 TS/TSX files, 47 wizards, 25+ tabs, 70+ services
**Severity Distribution:** 1 P0 | 5 P1 | 8 P2 | 4 P3

---

## P0 — Blockers

### Viewport Units (5 files use `vh` instead of `dvh`)

- `AQALLearningTab.tsx` — `min-h-[100vh]`
- `LibraryTab.tsx` — `min-h-[100vh]`
- `OutroTab.tsx` — `min-h-[100vh]`
- `JourneyTab.tsx` — `min-h-[100vh]`
- `ForumTab.tsx` — `min-h-[100vh]`

**Fix:** Replace all `100vh` with `100dvh`. Mobile browsers with dynamic toolbars will clip content otherwise.

---

## P1 — High Priority

### Direct Supabase Calls from Components (Service Layer Violation)

1. `components/AuthCallback.tsx` — direct `supabase.auth.setSession()`
2. `components/tabs/ProfileTab.tsx` — direct `supabase.auth` + `supabase.from()` calls
3. `components/forum/ThreadView.tsx` — potential direct calls (verify)

**Fix:** Create service wrappers. All DB/auth calls must go through `services/`.

### Icon Library Mixing

- 136 Lucide imports across components — should use SacredGeometryIcons for specific icons
- `RecommendationsTab`: uses `Sparkles` from Lucide (should be sacred icon)
- `ProfileTab`: uses `User`, `Lock`, `Star`, `Crown` from Lucide
- `BigMindProcessWizard`, `IFSWizard`: mixed sources in same file

### Console Logging in Production Code (~50 instances in wizard layer)

Notable offenders:
- `IFSWizard.tsx`: 3x `console.error`
- `BigMindProcessWizard.tsx`: 3x `console.log/error`
- `DBTCoachWizard.tsx`: 2x `console.error`
- `AXIS views`: 8+ `console.error`
- `RelationalBlueprintWizard.tsx`: 6x `console.error`
- `SchemaDetectiveWizard.tsx`: 5x `console.error`
- `SubjectObjectWizard.tsx`: 2x `console.error`

**Total:** 1,181 occurrences across 211 files (many in services — acceptable; wizard layer is not)

### Error Handling Inconsistency

- Consistent try/catch + setError: DBTCoach, IFS, SubjectObject, StatesTraining
- Silent failures (no error handling): ProfileTab, AuthCallback, some forum components
- Mixed patterns in same file: BigMindProcessWizard

---

## P2 — Should Fix

### Naming Inconsistencies

- Draft var names: `draftMemoryRecon` vs `draftIFSSession` vs `draft321Session` — standardize to `draft{WizardName}`
- Handler names: `onStart321` vs `onStartMemoryRecon` — mixed numbers/full names
- Boolean prefixes: mixed `isX`, `hasX`, `showX` — standardize to `isX`

### Responsive Design Gaps

- ~20 instances missing responsive font size variants in shared components
- Some icon-only buttons ~32px (below 44px WCAG minimum)
- 95%+ touch target compliance overall — good

### Accessibility Gaps

- ~30 buttons without `aria-label`
- ~5 images missing `alt` text
- ~3 form inputs lack labels (DBT SUDS slider, custom inputs)
- ~10 divs used as buttons missing `role="button"`

**Positive:** ShadowToolsTab, WizardFrame, NavSidebar, Modal all have excellent ARIA

### Commented-Out Code

~8 blocks >3 lines found — remove before launch

### Hardcoded Magic Numbers

- `3000`, `1000` redirect delays in `AuthCallback.tsx` → extract to constants
- `75` history cap in `storageManager.ts` → already in use, consider named constant

---

## P3 — Polish

### Copy/Microcopy
- 0 "Coming soon" or "WIP" visible to users ✅
- ~5 instances of wellness-brand softness (review tone vs required gravitas)
- ~10 inconsistent button text capitalizations

### Type Suppressions
- 13 `@ts-ignore`/`@ts-expect-error` instances — mostly legitimate (workers, complex inference)

### TODO/FIXME Comments
- 10 occurrences, all appear valid/phase-gated

---

## What's Good ✅

- Wizard architecture uniform: WizardFrame, useWizardDraft, consistent patterns across 47 wizards
- No circular dependencies detected
- types.ts has NO imports (safe)
- Services don't import from components
- Contexts only import from services/utils
- Responsive design: ~200+ instances correctly use `text-xs sm:text-sm`
- Crisis detection pattern consistently applied (except GoldenShadow)
- Import organization clean

---

## Fix Priority

**P0 (Before commit):**
1. Replace `min-h-[100vh]` → `min-h-[100dvh]` in 5 files

**P1 (Next sprint):**
2. Remove direct Supabase calls from components (3 files)
3. Remove `console.log/error` from wizard components (~50 instances)
4. Standardize error handling — consistent try/catch + toast

**P2:**
5. Replace Lucide icon violations with SacredGeometryIcons (~15 specific)
6. Add aria-labels to all icon-only buttons
7. Extract magic numbers to named constants
8. Standardize draft/boolean naming

**P3:**
9. Remove commented-out code blocks
10. Audit microcopy tone vs brand voice
