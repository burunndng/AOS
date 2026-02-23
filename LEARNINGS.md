## [External Ideation Specs] — 2025-02-20

**What:** ILP ideation AI assumes DB fields and service patterns that may not match real codebase

**Where:** Any new wizard sourced from external ideation

**Reuse when:** Always verify assumed field names and service call patterns before coding

---

## [Prop Drilling → Context Migration Pattern] — 2026-02-23

**What:** `TabRoutes` had 70+ props drilled from `App.tsx`. Migrated to 7 context hooks (`usePracticeContext`, `useNavigationContext`, `useUserContext`, `useInsightsContext`, `useAIContext`, `useWizardContext`, `useModalContext`). `App.tsx` now renders `<TabRoutes />` with zero props.

**Where:** `components/TabRoutes.tsx`, `App.tsx`, `contexts/`

**Reuse when:** Any component receiving more than ~10 props that all trace back to top-level App state — use Context instead. Move handler logic (e.g. `handleExplainPractice`) into the consuming component rather than threading it down.

---

## [Context Interface Must Match Usage] — 2026-02-23

**What:** When migrating to context, utility functions used downstream (e.g. `markInsightAsAddressedByPractice`) must be explicitly added to the context interface + provider value. They do not magically appear just because the data they operate on is in context.

**Where:** `contexts/InsightsContext.tsx`

**Reuse when:** Every time you add a new method to a context — add it to the `interface`, implement it, add it to the Provider `value`, and destructure it in consuming components. Four steps, not one.

---

## [Types.ts Drift Prevention] — 2026-02-23

**What:** `types.ts` drifted significantly from `types.ts.orig` during a refactor, causing ~20 TypeScript errors across wizards. The fix was restoring from `.orig` and reapplying only intentional changes.

**Where:** `types.ts`

**Reuse when:** Never use `types.ts.orig` as a safety net — it creates two sources of truth. Instead, commit `types.ts` changes atomically with the wizard changes that require them. Delete `.orig` files immediately after creating them.

---

## [Large Binary Files in Git] — 2026-02-23

**What:** A `Parallel.Code-0.3.1.AppImage` (117MB) was accidentally tracked in git history and blocked `git push` with GitHub's 100MB limit error.

**Where:** Root of repo

**Reuse when:** Before committing, always run `git status` and check for unexpected large files. Add `*.AppImage`, `*.dmg`, `*.zip` to `.gitignore`. If already committed, use `git rm --cached <file> && git commit --amend` before pushing.

---

## [Crisis Detection — Consistent Safety Pattern] — 2026-02-23

**What:** Three wizards (IFS, MemoryRecon, ThreeTwoOne) now share the same `detectCrisisLevel()` + `SafetyBanner` pattern. HIGH crisis blocks progression; CONCERN shows banner but allows continuation.

**Where:** `components/wizards/IFSWizard.tsx`, `MemoryReconsolidationWizard.tsx`, `ThreeTwoOneWizard.tsx`, `utils/crisisDetection.ts`

**Reuse when:** Every new shadow/depth-psychology wizard must wire `detectCrisisLevel()` at the first major user text input. Import `SafetyBanner` from shared components. Do not implement custom crisis logic per-wizard.
