---
name: intelligence-hub-mechanics
description: Guidelines for working with the AOS Intelligence Hub, insight generation, and cross-wizard data synthesis.
---

# Intelligence Hub & Data Synthesis

This skill details how AOS processes the outputs of individual wizards to generate cohesive, cross-practice insights using Web Workers and LLMs.

## When to Use This Skill

- Modifying how insights are generated (`insightGenerator.ts`)
- Changing the Intelligence Hub synthesis pipeline
- Interacting with `intelligenceHubWorker.ts`
- Debugging missing or outdated `IntelligentGuidance`

## Core Architecture

The Intelligence Hub operates in a two-stage pipeline:

1. **Per-Wizard Insights:** When a wizard completes, `insightGenerator.ts` uses Grok 4.1 Fast to generate an `IntegratedInsight`. This is saved to Supabase (and localStorage).
2. **Cross-Wizard Synthesis:** 
   - Main thread engines (patternRecognition, crossModal, etc.) handle light synthesis.
   - A Web Worker (`src/workers/intelligenceHubWorker.ts`) handles heavy tasks (recurringThemes, crossPracticeConnections) to prevent UI blocking.
   - Grok 4.1 Fast synthesizes this into `IntelligentGuidance`, which is cached.

**Critical Constraints:**
- **Web Worker:** Heavy analysis MUST run in the Web Worker, falling back to sync only if the worker fails.
- **Caching:** `IntelligentGuidance` has a 24-hour TTL. It is cached in both Supabase and localStorage (`intelligentGuidanceCache`).
- **Selective Insights:** Utility wizards (like workout generators) skip insight generation. Only use it when pattern detection adds value.

## Protected Files (Ask Before Modifying)

- `services/intelligenceHub.ts`: The central orchestration brain. Changes ripple across the entire platform.
- `src/workers/intelligenceHubWorker.ts`: The heavy-lifting background thread.
- `services/insightGenerator.ts`: Handles the per-wizard AI analysis logic.

## Domain-Specific Patterns

### Incremental vs. Full Synthesis

To save tokens and time, the Intelligence Hub uses incremental updates:
- **< 3 new insights:** Skip full AI synthesis. Update the cache locally.
- **>= 5 new insights:** Force a full reanalysis and reset the counter.

```typescript
// Conceptual flow of incremental updates
if (newInsightsCount < 3) {
  return performLocalIncrementalUpdate(existingGuidance, newInsights);
} else {
  return triggerFullGrokSynthesis(allInsights);
}
```

### Integrated Insight Structure

Key fields of an `IntegratedInsight` that the Hub relies on:
- `mindToolType`: The category of practice.
- `detectedPattern`: Core behavioral or psychological pattern.
- `suggestedShadowWork`: Deeper exploration prompts.
- `confidenceScore`: AI's confidence in the analysis.

## Known Gotchas & Debugging

### Gotcha 1: Main Thread Blocking
**Problem**: Running the full `recurringThemes` analysis on the main thread causes the UI to freeze for 2+ seconds.
**Solution**: Ensure `intelligenceHubWorkerClient.ts` is used to offload this processing to the Web Worker.

### Gotcha 2: Stale Guidance
**Problem**: The user completes a wizard, but the Intelligence Hub doesn't show new insights.
**Solution**: Check the 24-hour TTL cache logic (`intelligentGuidanceCache`). Parse timestamps correctly, and verify if the system decided to do an "incremental" local update instead of an AI run.

### Gotcha 3: Utility Wizards Generating Insights
**Problem**: Wasting AI tokens generating insights for simple forms like "Export Data" or "Workout Generator".
**Solution**: Ensure the wizard's submit handler explicitly bypasses `insightGenerator.ts` if it doesn't provide psychological/developmental value.

## Quick Reference Checklist

- [ ] Does this heavy array processing happen in the Web Worker?
- [ ] Are we respecting the 24-hour TTL cache for guidance?
- [ ] Is this wizard actually meant to generate an `IntegratedInsight`?
- [ ] Have you tested the fallback if the Web Worker fails to load?
