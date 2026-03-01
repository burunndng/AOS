# LEARNINGS.md Index

## By Category

### Testing
- [AuthContext mock required for all wizard tests](#authcontext-mock-required-for-all-wizard-tests--2026-03-01) — WizardFrame calls useAuth(); all wizard tests fail without vi.mock AuthContext
- [vi.mock export must be imported to use in JSX](#vimock-export-must-be-imported-to-use-in-jsx--2026-03-01) — Mock factories define exports but JSX still needs import statement
- [mockReset:true wipes mock implementations between tests](#mockresettrue-wipes-mock-implementations-between-tests--2026-03-01) — Use mockReturnValue in beforeEach or simplify tests that rely on specific mock values

### AI Service Integration
- [callGrokThenAIJson signature: (wizardName, prompt, geminiModel?, schema?)](#callgrokthenAIJson-signature--2026-03-01) — 3rd arg is string (geminiModel, ignored), schema is 4th arg — easy to pass schema as 3rd by mistake
- [Types from wizardSchemas.ts must be defined in types.ts if used by session interfaces](#types-from-wizardschemasts-must-be-in-typests--2026-03-01) — types.ts has no imports; define inline interfaces there matching Zod schema shape

### React Patterns
- [useState inside JSX IIFE violates Rules of Hooks](#usestate-inside-jsx-iife-violates-rules-of-hooks--2026-02-28) — Never use hooks inside IIFE in JSX; lift to component top
- [Collapsible Nav — inert + ResizeObserver](#collapsible-nav--inert--resizeobserver--2026-02-25) — Use `inert` attribute for collapsed focusable elements
- [Collapsible Nav — height animation](#collapsible-nav--height-animation--2026-02-25) — ResizeObserver for `height: auto` transitions
- [Prop Drilling → Context Migration Pattern](#prop-drilling--context-migration-pattern--2026-02-23) — When to migrate 70+ props to Context hooks
- [Context Interface Must Match Usage](#context-interface-must-match-usage--2026-02-23) — 4-step checklist for adding Context methods

### AI Prompts & LLM Integration
- [JSON schema template keys must match Zod schema exactly](#json-schema-template-keys-must-match-zod-schema-exactly--2026-02-28) — Field name mismatches cause silent failures
- [AI prompt over-elevation — user language vs. clinical translation](#ai-prompt-over-elevation--user-language-vs-clinical-translation--2026-02-28) — Constrain LLM to user's vocabulary
- [AI theme extraction — descriptive vs. interpretive drift](#ai-theme-extraction--descriptive-vs-interpretive-drift--2026-02-28) — Ban archetypal/framework labels
- [Pre-written templates beat AI generation for consistency-critical prose](#pre-written-templates-beat-ai-generation-for-consistency-critical-prose--2026-02-28) — When to use `{placeholder}` templates vs. AI generation

### Wizard Implementation
- [Post-plan reflection captures user relationship changes](#post-plan-reflection-captures-user-relationship-changes--2026-02-28) — REFLECTION step after plan delivery is what makes practice wizards pass "what changes?" quality test
- [7-Step Practice Wizard Structure](#7-step-practice-wizard-structure--2026-02-28) — INTAKE → PLAN (Yang/Yin split) → SYNTHESIS → DELIVERY → REFLECTION → HANDOFF is reusable for body/embodiment practices
- [Insight generation graceful degradation](#insight-generation-graceful-degradation--2026-02-28) — Never block completion on AI failures; continue to HANDOFF on insight generation timeout
- [Wizard policy registration must match type union in function signatures](#wizard-policy-registration-must-match-type-union-in-function-signatures--2026-02-28) — Update BOTH policy array AND InsightGenerationInput type
- [Spirit wizards require crisis detection on all user text inputs](#spirit-wizards-require-crisis-detection-on-all-user-text-inputs--2026-02-28) — P0 safety requirement for Spirit/Shadow wizards
- [Probe/question validation thresholds should require meaningful engagement](#probequestion-validation-thresholds-should-require-meaningful-engagement--2026-02-28) — 2/3 probes at 20+ chars, not just any answer
- [Wizard Multi-Step AI Schemas — Add Fields to Both Schema + Fallback](#wizard-multi-step-ai-schemas--add-fields-to-both-schema--fallback--2026-02-28) — Three places to update for new fields
- [Wizard Local Schemas vs wizardSchemas.ts](#wizard-local-schemas-vs-wizardschemasts--2026-02-28) — Check wizard file before editing shared schemas
- [DBT streamCoachResponse — systemOverride pattern](#dbt-streamcoachresponse--systemoverride-pattern--2026-02-28) — Mid-session AI persona switching
- [DBTDiaryEntry type broke existing storage](#dbtdiaryentry-type-broke-existing-storage--2026-02-28) — Breaking changes to localStorage-persisted types
- [External Ideation Specs](#external-ideation-specs--2026-02-20) — Verify assumed DB fields from external specs

### TypeScript & Type System
- [Renaming a TS union type breaks legacy string literals across the codebase](#renaming-a-ts-union-type-breaks-legacy-string-literals-across-the-codebase--2026-02-28) — Grep for literal values, not just type names
- [Backward-compatible session type evolution — optional legacy fields](#backward-compatible-session-type-evolution--optional-legacy-fields--2026-02-28) — Keep old fields optional when replacing session shapes
- [Types.ts Drift Prevention](#typests-drift-prevention--2026-02-23) — Never use `.orig` files as safety net

### Safety & Crisis Detection
- [Crisis Detection — Consistent Safety Pattern](#crisis-detection--consistent-safety-pattern--2026-02-23) — Shared pattern for IFS, MemoryRecon, ThreeTwoOne

### Supabase & Database
- [user_profiles has no email column](#user_profiles-has-no-email-column--2026-02-25) — Email lives in auth.users; JOIN required
- [forumService named exports pattern](#forumservice-named-exports-pattern--2026-02-25) — Use `mod.getThreads()` not `mod.forumService.fetchThreads()`
- [Admin panel activation](#admin-panel-activation--2026-02-25) — Manual is_admin flag + sign out/in required

### Git & Deployment
- [Large Binary Files in Git](#large-binary-files-in-git--2026-02-23) — 100MB GitHub limit; add to .gitignore

### Navigation & UI
- [navItems exported](#navitems-exported--2026-02-25) — Export for CommandPalette access
- [WizardFrame nextButtonDisabled prop](#wizardframe-nextbuttondisabled-prop--2026-03-01) — Use `nextButtonDisabled={!canAdvance()}` to gate step advancement; do not dead-code around it

- [Some wizards bypass callGrokThenAIJson — raw fetch with no Zod or fallback](#some-wizards-bypass-callgrokthenaijson--raw-fetch-with-no-zod-or-fallback--2026-03-01) — Check service files for raw fetch + JSON.parse; migrate to callGrokThenAIJson + schema + fallback

------

## Chronological (Most Recent First)

### 2026-03-01
1. [Some wizards bypass callGrokThenAIJson — raw fetch with no Zod or fallback](#some-wizards-bypass-callgrokthenaijson--raw-fetch-with-no-zod-or-fallback--2026-03-01)

### 2026-02-28
1. [Wizard policy registration must match type union in function signatures](#wizard-policy-registration-must-match-type-union-in-function-signatures--2026-02-28)
2. [useState inside JSX IIFE violates Rules of Hooks](#usestate-inside-jsx-iife-violates-rules-of-hooks--2026-02-28)
3. [Pre-written templates beat AI generation for consistency-critical prose](#pre-written-templates-beat-ai-generation-for-consistency-critical-prose--2026-02-28)
4. [Spirit wizards require crisis detection on all user text inputs](#spirit-wizards-require-crisis-detection-on-all-user-text-inputs--2026-02-28)
5. [JSON schema template keys must match Zod schema exactly](#json-schema-template-keys-must-match-zod-schema-exactly--2026-02-28)
6. [Probe/question validation thresholds should require meaningful engagement](#probequestion-validation-thresholds-should-require-meaningful-engagement--2026-02-28)
7. [AI prompt over-elevation — user language vs. clinical translation](#ai-prompt-over-elevation--user-language-vs-clinical-translation--2026-02-28)
8. [AI theme extraction — descriptive vs. interpretive drift](#ai-theme-extraction--descriptive-vs-interpretive-drift--2026-02-28)
9. [Renaming a TS union type breaks legacy string literals across the codebase](#renaming-a-ts-union-type-breaks-legacy-string-literals-across-the-codebase--2026-02-28)
10. [Backward-compatible session type evolution — optional legacy fields](#backward-compatible-session-type-evolution--optional-legacy-fields--2026-02-28)
11. [DBT streamCoachResponse — systemOverride pattern](#dbt-streamcoachresponse--systemoverride-pattern--2026-02-28)
12. [DBTDiaryEntry type broke existing storage](#dbtdiaryentry-type-broke-existing-storage--2026-02-28)
13. [Wizard Multi-Step AI Schemas — Add Fields to Both Schema + Fallback](#wizard-multi-step-ai-schemas--add-fields-to-both-schema--fallback--2026-02-28)
14. [Wizard Local Schemas vs wizardSchemas.ts](#wizard-local-schemas-vs-wizardschemasts--2026-02-28)

### 2026-02-25
15. [Collapsible Nav — inert + ResizeObserver](#collapsible-nav--inert--resizeobserver--2026-02-25)
16. [Collapsible Nav — height animation](#collapsible-nav--height-animation--2026-02-25)
17. [navItems exported](#navitems-exported--2026-02-25)
18. [user_profiles has no email column](#user_profiles-has-no-email-column--2026-02-25)
19. [forumService named exports pattern](#forumservice-named-exports-pattern--2026-02-25)
20. [Admin panel activation](#admin-panel-activation--2026-02-25)

### 2026-02-23
21. [Prop Drilling → Context Migration Pattern](#prop-drilling--context-migration-pattern--2026-02-23)
22. [Context Interface Must Match Usage](#context-interface-must-match-usage--2026-02-23)
23. [Types.ts Drift Prevention](#typests-drift-prevention--2026-02-23)
24. [Large Binary Files in Git](#large-binary-files-in-git--2026-02-23)
25. [Crisis Detection — Consistent Safety Pattern](#crisis-detection--consistent-safety-pattern--2026-02-23)

### 2026-02-20
26. [External Ideation Specs](#external-ideation-specs--2026-02-20)

---

## By Risk Level

### P0 — Can Cause Runtime Crashes
- [Wizard policy registration must match type union in function signatures](#wizard-policy-registration-must-match-type-union-in-function-signatures--2026-02-28)
- [useState inside JSX IIFE violates Rules of Hooks](#usestate-inside-jsx-iife-violates-rules-of-hooks--2026-02-28)
- [JSON schema template keys must match Zod schema exactly](#json-schema-template-keys-must-match-zod-schema-exactly--2026-02-28)
- [Renaming a TS union type breaks legacy string literals across the codebase](#renaming-a-ts-union-type-breaks-legacy-string-literals-across-the-codebase--2026-02-28)
- [DBTDiaryEntry type broke existing storage](#dbtdiaryentry-type-broke-existing-storage--2026-02-28)
- [Context Interface Must Match Usage](#context-interface-must-match-usage--2026-02-23)

### P0 — Safety-Critical
- [Spirit wizards require crisis detection on all user text inputs](#spirit-wizards-require-crisis-detection-on-all-user-text-inputs--2026-02-28)
- [Crisis Detection — Consistent Safety Pattern](#crisis-detection--consistent-safety-pattern--2026-02-23)

### P1 — Causes Silent Failures / Bad UX
- [AI prompt over-elevation — user language vs. clinical translation](#ai-prompt-over-elevation--user-language-vs-clinical-translation--2026-02-28)
- [AI theme extraction — descriptive vs. interpretive drift](#ai-theme-extraction--descriptive-vs-interpretive-drift--2026-02-28)
- [Probe/question validation thresholds should require meaningful engagement](#probequestion-validation-thresholds-should-require-meaningful-engagement--2026-02-28)
- [Wizard Multi-Step AI Schemas — Add Fields to Both Schema + Fallback](#wizard-multi-step-ai-schemas--add-fields-to-both-schema--fallback--2026-02-28)
- [Wizard Local Schemas vs wizardSchemas.ts](#wizard-local-schemas-vs-wizardschemasts--2026-02-28)
- [External Ideation Specs](#external-ideation-specs--2026-02-20)

### P2 — Architecture / Best Practices
- [Pre-written templates beat AI generation for consistency-critical prose](#pre-written-templates-beat-ai-generation-for-consistency-critical-prose--2026-02-28)
- [Backward-compatible session type evolution — optional legacy fields](#backward-compatible-session-type-evolution--optional-legacy-fields--2026-02-28)
- [DBT streamCoachResponse — systemOverride pattern](#dbt-streamcoachresponse--systemoverride-pattern--2026-02-28)
- [Prop Drilling → Context Migration Pattern](#prop-drilling--context-migration-pattern--2026-02-23)
- [Types.ts Drift Prevention](#typests-drift-prevention--2026-02-23)
- [Collapsible Nav — inert + ResizeObserver](#collapsible-nav--inert--resizeobserver--2026-02-25)
- [Collapsible Nav — height animation](#collapsible-nav--height-animation--2026-02-25)

### P3 — Reference / Nice to Know
- [navItems exported](#navitems-exported--2026-02-25)
- [user_profiles has no email column](#user_profiles-has-no-email-column--2026-02-25)
- [forumService named exports pattern](#forumservice-named-exports-pattern--2026-02-25)
- [Admin panel activation](#admin-panel-activation--2026-02-25)
- [Large Binary Files in Git](#large-binary-files-in-git--2026-02-23)

---

## Quick Reference: Common Tasks

### Adding a New Wizard
1. Check: [Wizard policy registration must match type union](#wizard-policy-registration-must-match-type-union-in-function-signatures--2026-02-28)
2. Check: [Spirit wizards require crisis detection](#spirit-wizards-require-crisis-detection-on-all-user-text-inputs--2026-02-28)
3. Check: [Wizard Local Schemas vs wizardSchemas.ts](#wizard-local-schemas-vs-wizardschemasts--2026-02-28)

### Adding AI-Generated Fields
1. Check: [JSON schema template keys must match Zod schema exactly](#json-schema-template-keys-must-match-zod-schema-exactly--2026-02-28)
2. Check: [Wizard Multi-Step AI Schemas — Add Fields to Both Schema + Fallback](#wizard-multi-step-ai-schemas--add-fields-to-both-schema--fallback--2026-02-28)

### Writing AI Prompts
1. Check: [AI prompt over-elevation](#ai-prompt-over-elevation--user-language-vs-clinical-translation--2026-02-28)
2. Check: [AI theme extraction — descriptive vs. interpretive drift](#ai-theme-extraction--descriptive-vs-interpretive-drift--2026-02-28)
3. Check: [Pre-written templates beat AI generation](#pre-written-templates-beat-ai-generation-for-consistency-critical-prose--2026-02-28)

### Modifying Types
1. Check: [Renaming a TS union type breaks legacy string literals](#renaming-a-ts-union-type-breaks-legacy-string-literals-across-the-codebase--2026-02-28)
2. Check: [Backward-compatible session type evolution](#backward-compatible-session-type-evolution--optional-legacy-fields--2026-02-28)
3. Check: [DBTDiaryEntry type broke existing storage](#dbtdiaryentry-type-broke-existing-storage--2026-02-28)
4. Check: [Types.ts Drift Prevention](#typests-drift-prevention--2026-02-23)

### Adding React State
1. Check: [useState inside JSX IIFE violates Rules of Hooks](#usestate-inside-jsx-iife-violates-rules-of-hooks--2026-02-28)
2. Check: [Context Interface Must Match Usage](#context-interface-must-match-usage--2026-02-23)

### Refactoring Props to Context
1. Check: [Prop Drilling → Context Migration Pattern](#prop-drilling--context-migration-pattern--2026-02-23)
2. Check: [Context Interface Must Match Usage](#context-interface-must-match-usage--2026-02-23)





## [Wizard policy registration must match type union in function signatures] — 2026-02-28
What: New wizards registered in `WIZARD_INSIGHT_POLICY.interactive` (allows insight generation) but NOT added to the `wizardType` union in `InsightGenerationInput` interface cause runtime errors like "x is not a function" when the wizard completes. Type mismatch leads to undefined behavior downstream as the function tries to process an unregistered type.
Where: `constants.ts:WIZARD_INSIGHT_POLICY.interactive`, `services/insightGenerator.ts:InsightGenerationInput.wizardType`
Reuse when: Adding a new wizard that should generate insights — update BOTH the policy array AND the InsightGenerationInput type union, otherwise completion will fail at runtime.

## [useState inside JSX IIFE violates Rules of Hooks] — 2026-02-28
What: Using `(() => { const [x, setX] = useState(''); return <div>...</div>; })()` inside JSX to create "step-local" state crashes React — hooks called inside a non-component function on every render. Move all useState to the top of the component; reset with useEffect on step change.
Where: `components/wizards/TreeOfLifeWizard.tsx` — initial draft used this pattern for steps 4, 5, 7.
Reuse when: Any multi-step wizard with step-specific input state — always lift useState to component top, use useEffect to reset inputs on step change.

## [Pre-written templates beat AI generation for consistency-critical prose] — 2026-02-28
What: For guided visualization / pathworking content where length, tone, and quality must be controlled, pre-written `{placeholder}` templates are more reliable than per-call AI generation. AI is non-deterministic and may vary wildly in length or register.
Where: `constants/treeOfLifePrompts.ts:PATHWORKING_TEMPLATES`, `services/treeOfLifeCoachingService.ts:getPathworkingVisualization()`
Reuse when: Any wizard step requiring consistent, high-quality prose (guided meditation scripts, visualization text, ritual instructions). Use AI only for personalized/analytical output.

## [Spirit wizards require crisis detection on all user text inputs] — 2026-02-28
What: ContemplativeInquiry and UltimateConcern handle deep inner disclosure (existential meaning, phenomenological reports) but had no crisis detection wired. Must call `detectCrisisLevel()` on: initial concern entry + each round's emotion/thought + stretch responses. Render `<SafetyBanner>` conditionally when crisisLevel !== 'none'.
Where: `components/wizards/ContemplativeInquiryWizard.tsx:handleConcernNext + handleRoundSubmit`, `components/wizards/UltimateConcernWizard.tsx:handleProbe + handleComplete`
Reuse when: Any wizard that processes raw user emotion/existential content — always wire crisis detection as a P0 blocker.

## [JSON schema template keys must match Zod schema exactly] — 2026-02-28
What: UltimateConcern prompts used `actionValueAlignmentGap` in the JSON example but the Zod schema expected `actionValueGap` — silent validation failures with undefined values returned. Always grep the Zod schema file to find exact field names before writing prompt templates.
Where: `services/ai/wizardPrompts.ts:241`, `services/ai/wizardSchemas.ts` (Zod source)
Reuse when: Writing any new AI prompt with JSON output — verify field names against the schema first, then use concrete example values in template (not type descriptions).

## [Probe/question validation thresholds should require meaningful engagement] — 2026-02-28
What: UltimateConcern validated probing questions with `.some(a => a.trim().length > 10)` — allowing users to proceed with 1 of 3 probes answered superficially. Changed to require 2/3 of probes with 20+ char responses: `filter(a => a.trim().length > 20).length >= Math.ceil(probingQuestions.length * 0.66)`. Ensures users engage deeply with structural probing.
Where: `components/wizards/UltimateConcernWizard.tsx:canProceed`
Reuse when: Multi-question wizards with meaningful threshold effects — require majority of Qs answered at meaningful length, not just presence of any answer.

## [AI prompt over-elevation — user language vs. clinical translation] — 2026-02-28
What: Without explicit instruction, LLMs translate casual user language ("deal with my dad stuff") into clinical or spiritual vocabulary ("explore intergenerational paternal attachment patterns"). Must explicitly say "use the user's OWN language — do not translate" and "shorter and clearer, not longer."
Where: `services/aiService.original.ts:reflectAndRefineIntention`
Reuse when: Any wizard where the AI reflects or refines user-provided text back to them — always constrain vocabulary to their register, not the model's preferred register.

## [AI theme extraction — descriptive vs. interpretive drift] — 2026-02-28
What: Without constraints, LLMs label themes with archetypal/psychological framework vocabulary ("Hero's Journey", "Shadow Integration") instead of the user's actual words. Require DESCRIPTIVE labels, cite the user's own words/images, and explicitly ban archetypal/mythological/framework language.
Where: `services/aiService.original.ts:analyzeNarrative`
Reuse when: Any wizard that extracts themes or patterns from user-written narrative content.

## [Renaming a TS union type breaks legacy string literals across the codebase] — 2026-02-28
What: When renaming a string union type (like `KeganStage`), all hardcoded string literals in fallback objects, Zod enums, and AI prompts that use the old values produce type errors. Grep for the old literal values, not just the type name.
Where: `services/aiService.original.ts:1662-1670` — Zod enum and fallback object still used old stage names after `KeganStage` was updated in `types.ts`.
Reuse when: Renaming any string union type that has AI prompt templates or Zod enums downstream — search for literal string values, not just type references.

## [Backward-compatible session type evolution — optional legacy fields] — 2026-02-28
What: When replacing a wizard's session data shape, keep old fields as optional rather than deleting them. The existing `KeganPostDialogueProbe` component reads `overallInterpretation.centerOfGravity` and `responses[]` from the session — removing those would break the probe without touching it.
Where: `types.ts:KeganAssessmentSession` — legacy fields `centerOfGravity`, `developmentalEdge`, `recommendations`, `responses` kept as optional alongside new hybrid fields.
Reuse when: Replacing a wizard's assessment flow while keeping existing downstream components (probes, insight generators) that read the old session shape.

## [DBT streamCoachResponse — systemOverride pattern] — 2026-02-28
What: To switch the AI persona mid-session (e.g. adversarial roleplay), pass a `systemOverride` string as the 6th arg to `streamCoachResponse`. Detect it by checking if it starts with "You are now roleplaying" to avoid ambiguity with `diaryContext`.
Where: `services/dbtService.ts:streamCoachResponse`, `components/wizards/DBTCoachWizard.tsx:handleSendMessage`
Reuse when: Any wizard needs a mid-session AI persona shift without changing the mode permanently.

## [DBTDiaryEntry type broke existing storage] — 2026-02-28
What: Restructuring `DBTDiaryEntry` (changing `urges` shape, adding `effectiveness`) is a breaking change to localStorage-stored data. Existing entries from prior sessions will fail shape checks. Add a migration or use optional fields when changing stored types.
Where: `types.ts:DBTDiaryEntry`, `services/dbtService.ts:getDiaryEntries`
Reuse when: Changing any type that maps directly to a localStorage-persisted structure.

## [Wizard Multi-Step AI Schemas — Add Fields to Both Schema + Fallback] — 2026-02-28
What: When adding fields to a local Zod schema in a wizard, you must also add them to the JSON template in the prompt (with concrete example values, not type annotations) AND the fallback object. Missing any one breaks silently.
Where: `components/wizards/MoralReasoningWizard.tsx` — `moralAnalysisSchema`, `analyzeMoralReasoning` prompt
Reuse when: Adding any field to a wizard's AI response schema.

## [Wizard Local Schemas vs wizardSchemas.ts] — 2026-02-28
What: Some wizards (MoralReasoning) define their own local Zod schemas instead of using the exports from `services/ai/wizardSchemas.ts`. The exported schemas in that file may have drifted from what the wizard actually uses. Always check the wizard file itself.
Where: `components/wizards/MoralReasoningWizard.tsx` lines 55-71
Reuse when: Modifying any wizard AI schema — check local vs shared schema before editing wizardSchemas.ts.

## [Collapsible Nav — inert + ResizeObserver] — 2026-02-25
What: `aria-hidden` alone doesn't prevent keyboard focus on collapsed items. Use `inert` attribute instead.
Where: `components/shared/NavSidebar.tsx` NavGroup
Reuse when: Any animated collapse/expand that contains focusable elements — always add `inert` when hidden.

## [Collapsible Nav — height animation] — 2026-02-25
What: `height: auto` can't be transitioned. Measure with ResizeObserver (not items.length effect) — handles initial paint + content changes correctly.
Where: `components/shared/NavSidebar.tsx` NavGroup
Reuse when: Any animated height collapse in React.

## [navItems exported] — 2026-02-25
What: `navItems` is now `export const navItems` in NavSidebar.tsx so App.tsx can pass it to CommandPalette.
Where: `components/shared/NavSidebar.tsx` line 70
Reuse when: Need nav item list outside NavSidebar.

---

## [External Ideation Specs] — 2026-02-20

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

---

## user_profiles has no email column — 2026-02-25
What: email lives in auth.users only; user_profiles has id, display_name, preferences, is_admin, created_at
Where: services/adminService.ts, contexts/AuthContext.tsx
Reuse when: any SQL or Supabase query targeting user email — must JOIN via auth.users e.g. `WHERE id = (SELECT id FROM auth.users WHERE email = '...')`

## forumService named exports pattern — 2026-02-25
What: forumService exports named functions (getThreads, createPost etc), NOT a default object. Returns `{ threads, total }` from getThreads.
Where: services/forumService.ts
Reuse when: dynamic import of forumService — use `mod.getThreads()` not `mod.forumService.fetchThreads()`

## Admin panel activation — 2026-02-25
What: is_admin flag must be set manually in Supabase after signup. Gear icon (bottom-left) only appears when is_admin=true. Sign out + back in required after SQL update.
Where: contexts/AuthContext.tsx, components/admin/AdminPanel.tsx
Reuse when: debugging why admin panel isn't showing

---

## Post-plan Reflection Captures User Relationship Changes — 2026-02-28

**What:** A REFLECTION step AFTER plan delivery (not before) is what makes planning wizards pass the "what changes in user's relationship to body/practice?" quality test. Users need to see the plan first, then reflect on how it feels. This captures emotional resonance (excitement vs. dread, feasibility vs. overwhelm), which is the data point that tracks whether the wizard achieved its goal of changing the user's embodied understanding.

**Where:** `components/wizards/IntegralBodyArchitectWizard.tsx` lines 494–502 (REFLECTION step), 293–332 (handleReflectionComplete with generateInsightFromSession)

**Reuse when:** Building any body/embodiment/practice-design wizard. Structure: INTAKE (somatic check-in) → PLAN (generation/delivery) → REFLECTION (post-delivery feelings) → HANDOFF. The REFLECTION captures user's honest take on the plan, which is sent to Intelligence Hub as context for future guidance.

---

## 7-Step Practice Wizard Structure — 2026-02-28

**What:** The pattern INTAKE → BLUEPRINT_YANG/YIN → SYNTHESIS → DELIVERY → REFLECTION → HANDOFF provides a reusable architecture for body/embodiment wizards. INTAKE grounds the user in their current state. BLUEPRINT splits the design into Yang (physical/action) and Yin (contemplative/receptive). SYNTHESIS is a loading state. DELIVERY shows the personalized plan. REFLECTION captures the user's feeling about it. HANDOFF enables next actions (export, calendar sync, specialist launch).

**Where:** `components/wizards/IntegralBodyArchitectWizard.tsx` lines 50 (WizardStep type), 2083 (ProgressHeader steps array), 390–530 (renderContent cases)

**Reuse when:** Designing a new practice wizard that needs to: (1) ground in somatic state, (2) generate a personalized plan, (3) capture how that plan lands for the user. This structure ensures the wizard passes the quality test by capturing what changes in the user's embodied understanding.

---

## Insight Generation Graceful Degradation — 2026-02-28

**What:** When `generateInsightFromSession()` is called after wizard completion, always continue to the next step (HANDOFF) even if insight generation fails. Do not block user progression on AI failures. Use try-catch to gracefully log the error, then proceed. This prevents timeout or API issues from trapping users in a state.

**Where:** `components/wizards/IntegralBodyArchitectWizard.tsx` lines 293–332 (handleReflectionComplete)

**Reuse when:** Any wizard that generates IntegratedInsights after completion. Pattern: `try { await generateInsightFromSession(...); } catch(e) { console.error(...); } finally { setStep('NEXT_STEP'); }`  This is parallel to AI prompt fallback patterns — expect failures and degrade gracefully.

## WizardFrame nextButtonDisabled prop — 2026-03-01
What: WizardFrame now has a `nextButtonDisabled` prop. Pass `!canAdvance()` to gate advancement without hacking `isLoading`.
Where: `components/shared/WizardFrame.tsx:24`, used in `GoldenShadowWizard.tsx`
Reuse when: Any wizard needs to block Next based on validation state, not just loading state. Never use dead `effectiveLoading` workarounds.

## Ownership scaffold before freeform — 2026-03-01
What: Adding 3 structured prompts (dismissed moment / dismissal story / implication) before a freeform ownership textarea significantly increases engagement depth. Pattern validated in ThreeTwoOne and Golden Shadow.
Where: `components/wizards/GoldenShadowWizard.tsx` Step 3; same pattern as ThreeTwoOne Step 2
Reuse when: Any shadow wizard step requiring the user to search for evidence of a quality they resist owning. Scaffold = moment → story → implication.

## Some wizards bypass callGrokThenAIJson — raw fetch with no Zod or fallback — 2026-03-01
What: `somaticPracticeService.ts` used raw `fetch('/api/openrouter-proxy')` + `JSON.parse()` with no Zod validation or fallback object. This causes crashes on malformed AI output and provides no graceful degradation.
Where: `services/somaticPracticeService.ts` (now fixed); always grep new services for `fetch(PROXY_URL)` or `JSON.parse(responseText)` patterns.
Reuse when: Auditing any wizard service. The correct pattern is `callGrokThenAIJson(name, prompt, 'unused', zodSchema)` wrapped in try-catch returning a static fallback object. Also check for `executeWithFallback` — it's an older pattern that predates the shared pipeline.

## Sacred Geometry Icon Replacement Pattern — 2026-03-01
What: Replace Lucide **thematic** icons (Activity, Lightbulb, Sparkles) with Sacred Geometry equivalents for Alchemical Void theme compliance: Activity→PulseMatrixIcon/SomaticPillarIcon, Lightbulb→AetherBreathIcon. **Retain** Lucide **semantic** icons (AlertTriangle for warnings/contraindications) — conventional iconography communicates urgency better than geometric substitutes.
Where: SomaticGeneratorWizard (8 icon replacements); BigMindProcessWizard (Brain→MerkabaIcon, Ghost→ConsciousNodeIcon)
Reuse when: Auditing any wizard for design compliance. Grep for `lucide-react` imports; replace thematic but keep semantic. Pattern verified across 2 wizard refactors this session.

## Session-aware practice recommendations deepen handoff relevance — 2026-03-01
What: HANDOFF step recommendations conditional on session data (e.g., pacing choice) feel personalized and earned, vs. static lists. Pattern: base recommendations for all users, then add conditional suggestions (slow→bioenergetics, dynamic→IFS, moderate→interoception), then include user's choice in copy ("Based on your {{pacing}} pacing").
Where: SomaticGeneratorWizard case 'HANDOFF' (commit 765162d9)
Reuse when: Designing any HANDOFF step that needs to acknowledge the user's journey. Conditional + personalized copy transforms HANDOFF from generic to meaningful next-steps guidance.

## Reflection text fed to AI summary preserves user voice in integration commitments — 2026-03-01
What: When a Shadow/Spirit wizard has a REFLECTION stage *before* AI summarization, feeding the user's reflection text into the summary prompt ensures final `integrationCommitments` use user's own language. Without it, AI elevates to clinical/spiritual register. Pattern: Include reflection verbatim in prompt context + add directive "use the user's OWN words — do not translate to clinical or spiritual vocabulary."
Where: `components/wizards/BigMindProcessWizard.tsx` lines 326-340 (REFLECTION stage UI), `services/bigMindService.ts` lines 374-376 (reflection param), 377-378 (user-voice directive)
Reuse when: Any Shadow/Spirit wizard generating AI commitments or action steps — add REFLECTION stage, feed text to synthesis prompt, include user-voice preservation directives.

## Module accent colors must be replaced globally for visual consistency — 2026-03-01
What: BigMind initially used amber (Mind module) instead of purple (Shadow module). Ensuring visual consistency requires replacing all `amber-*` with `purple-*` across the entire component — text, borders, fills, hovers, disabled states. Using `replace_all=true` in Edit catches all instances in one pass (42 usages in BigMind).
Where: `components/wizards/BigMindProcessWizard.tsx` — 42 purple-class usages; verify module assignment against CLAUDE.md (Mind=amber, Body=emerald, Shadow=purple, Spirit=teal)
Reuse when: Auditing any wizard for incorrect module color. Always do a global `replace_all` to ensure consistency across all component states.

## Stat-chip grids are AI-slop tells — remove by default — 2026-03-01
What: `grid grid-cols-2 md:grid-cols-4` chips showing big numbers/symbols (12 / 5min / ✓ / ∞) with tiny labels convey almost no decision-relevant info and visually signal AI-generated filler. Prose descriptions already cover the same ground. Delete the grid; adjust `mb-` on preceding element to maintain spacing.
Where: `components/tabs/SpiritToolsTab.tsx` (6 instances removed)
Reuse when: Reviewing any tab or wizard for design quality. Stat chips are a reliable AI-slop tell — always remove unless the stats are genuinely decision-relevant (e.g., a comparison tool).

## 4-in-3-col grid always produces an orphaned item — use 2-col instead — 2026-03-01
What: `lg:grid-cols-3` with 4 items causes an awkward 3+1 layout on desktop. For 4 equal-weight items, `lg:grid-cols-2` gives a clean 2×2. Only use 3-col if you have 3n items or a deliberate featured+supporting hierarchy.
Where: `components/tabs/SpiritToolsTab.tsx` Contemplative Practices grid
Reuse when: Designing any grid with N items where N mod col-count ≠ 0. Default to col counts that divide evenly into your item count.

## External images need heading + figcaption to be intentional — 2026-03-01
What: A bare `<img>` with no surrounding context signals a placeholder or copy-paste. Wrapping in `<figure>` with a section heading, a one-sentence description, and `<figcaption>` transforms it into a deliberate editorial element. Add `loading="lazy"` for images below the fold.
Where: `components/tabs/SpiritToolsTab.tsx` Mind in Integral Theory figure (bottom of tab)
Reuse when: Any image that lacks surrounding context — even if the image itself is final, it needs editorial framing to feel intentional.

## AuthContext mock required for all wizard tests — 2026-03-01
What: WizardFrame (used by all wizards) calls useAuth() internally. Without mocking AuthContext, every wizard test throws "useAuth must be used within an AuthProvider".
Where: All files in `tests/components/*.smoke.test.tsx` and `components/wizards/__tests__/*.test.tsx`
Reuse when: Writing any new wizard test — add vi.mock('@/contexts/AuthContext', ...) as standard boilerplate.

## vi.mock export must be imported to use in JSX — 2026-03-01
What: vi.mock() defines module exports, but JSX still needs an import statement to access them. `<AuthProvider>` in JSX is `ReferenceError: AuthProvider is not defined` even when the mock defines it — because no import brings it into scope.
Where: `components/wizards/__tests__/CulturalShadowExcavator|LifeArchitectureWizard|RelationalFieldMapper.test.tsx`
Reuse when: Any test that renders a mocked component by name in JSX — always add the corresponding import even when vi.mock() is present.

## callGrokThenAIJson arg order — wizardName first, schema 4th — 2026-03-01
What: Signature is `(wizardName: string, prompt: string, geminiModel?: string, schema?: ZodSchema)`. Passing a Zod schema as the 3rd arg causes TS2345 (not assignable to string) — easy mistake when reading old call sites that pass 3 args.
Where: `services/bigMindService.ts`, `components/wizards/CulturalShadowExcavator.tsx`, `components/wizards/LifeArchitectureWizard.tsx`
Reuse when: Any call to callGrokThenAIJson — always confirm arg positions. Pass `undefined` as 3rd arg if no legacy geminiModel needed.

## types.ts has no imports — use inline interface definitions — 2026-03-01
What: types.ts is a pure type file with zero imports. Session interfaces that reference AI response types (from wizardSchemas.ts Zod inferred types) must have those types defined inline in types.ts — not imported. Define matching interfaces manually; they don't need to match Zod exactly, just be structurally compatible.
Where: `types.ts` — RelationalFieldSession, LifeArchSession, CulturalShadowSession
Reuse when: Adding a new wizard session type in types.ts that references AI response shape types.

## BigMind model chain — no Gemini, use Minimax M2.5 as fallback — 2026-03-01
What: BigMind wizard uses Grok → Minimax M2.5 (`minimax/minimax-m2.5`) → Qwen 3 30B. Never Gemini. User requirement.
Where: `services/bigMindService.ts` — `generateGoogleResponse()` function
Reuse when: Any feature specifically in BigMind that needs an AI fallback chain.
