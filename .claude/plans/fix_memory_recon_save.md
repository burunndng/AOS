# Implementation Plan - Memory Reconsolidation Save Fix & AI Robustness

The user reported a failure to save for the Memory Reconsolidation wizard, accompanied by AI validation errors and a `TypeError`. This plan addresses the missing persistence layer, improves AI prompt reliability, and fixes potential render-time errors.

## Proposed Changes

### 1. Persistence Layer (Supabase Sync)
- **File:** `hooks/wizards/useWizardHandlers.ts`
- **Action:** Add `wizardSessionService.saveSession` call to `handleSaveMemoryReconSession`. This was missing, causing the session to only exist in local storage and not trigger the backend sync that some users expect.

### 2. AI Prompt & Schema Reliability
- **File:** `components/wizards/MemoryReconsolidationWizard.tsx`
- **Action:** 
    - Update `runBeliefAnalysis`, `runContradictionStrengthening`, and `runSynthesis` prompts to include explicit JSON structure templates. This prevents `ZodError` when models guess the keys.
    - Implement `useEffect` to load the `session` (draft) prop into internal state on mount.
    - Ensure all optional state setters from props are checked before being called.

### 3. JSON Parsing Robustness
- **File:** `.claude/lib/safeJson.ts`
- **Action:** Update `safeJsonParse` regex to better isolate JSON objects even when the LLM appends commentary after the closing brace. This fixes the `Unexpected non-whitespace character` error seen in the logs.

### 4. Code Quality & Error Handling
- **File:** `components/wizards/MemoryReconsolidationWizard.tsx`
- **Action:** Add a try/catch block around the `onSave` call and add a user-facing toast or error state if it fails.

## Verification Plan

### Automated Tests
- Run `npm run lint` to ensure no new errors were introduced.
- (Manual) Verify the `MemoryReconsolidationWizard` renders correctly and the "Artifact" step (Step 5) shows the synthesized results correctly even if AI falls back.

### Manual Verification
1.  Open Memory Reconsolidation wizard.
2.  Complete a session.
3.  Observe "Synthesise" calls succeed or fall back gracefully.
4.  Click "Save session".
5.  Verify the `alert` appears and the session is persisted to Supabase (via network tab check).
