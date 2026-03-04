# Gaps & Wiring

## Dead Ends & Missing Handlers
- **RAG Service (`services/ragService.ts`, `services/ilpRAGService.ts`):** Completely unimplemented. All functions are stubs that `console.warn` and return `null`/`[]`. This means any feature relying on retrieval-augmented generation (e.g., ILP Coach, document search) is broken.
- **Schema Therapy Scoring (`services/schema/schemaScoring.ts`):** Half-refactored. Uses `declare` for functions that exist in `services/schemaTherapyService.original.ts` but doesn't actually import them.
- **Stripe Integration (`services/stripeService.ts`):**
  - `/api/stripe-portal` and `/api/stripe-cancel` are marked as TODO.
  - `user_subscriptions` table in Supabase is documented as "Phase 2" TODO.
- **OpenRouter Fallback (`utils/modelFallback.ts`):** Fallback to Qwen is not implemented for several wizards, leading to potential silent failures if Grok is down.
- **TabRoutes Placeholder Data:** `personalizationSummary` is hardcoded to `null` and `starterStacks` to `{}`.

## Broken Links & Navigation
- **Second Minigame:** The link in `ModalRoutes.tsx` points to a `VideoMinigame` with a "Coming Soon" title. It is not an actual game.
- **Energy Work Guide:** While the modal exists, some references in `STATUS.md` suggest an "Easter Egg" placeholder was removed, but the modal is still wired up in `ModalRoutes.tsx`.
- **Sensemaking Lab (`SensemakingLab.tsx`):** Contains "Coming soon" text for detailed metrics and visualizations.

## Placeholders & Stubs
- **Schema Tests (`services/schema/schemaTestData.ts`):** "Coping Style Assessment" and "Trigger Pattern Mapping" are marked as "Coming Soon".
- **AI Hub Worker (`intelligenceHubWorker.ts`):** Likely contains stubs for complex synthesis logic (needs verification).
- **Forum Bot (`services/forumBotService.ts`):** Relies on `VITE_BOT_USER_ID` which has a placeholder fallback.

## Incomplete Interactions
- **Draft Restoration:** Tests indicate failures in restoring drafts for Kegan Assessment and IFS wizards.
- **Data Mapping:** Mismatch between wizard responses and expected DB schema for some newer wizards (Kegan, subject-object).
- **AudioWorklet:** Errors in type-check suggest the AudioWorklet for sound processing is not correctly typed or integrated.

## Summary
The app is "wired up" at the UI level (routes and modals exist), but the **functional wiring is heavily compromised** by the missing RAG service and incomplete Stripe integration. Users can navigate to many features, but will encounter "Coming Soon" labels or silent failures (RAG) in several high-value areas. The refactoring of `schemaTherapyService` is incomplete, leaving the scoring logic in a fragmented state.
