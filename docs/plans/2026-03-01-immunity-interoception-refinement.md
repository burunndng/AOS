# Immunity to Change & Interoception Wizards Refinement Plan

## Part 1: Immunity to Change Wizard Refinements

### Rationale
The Immunity to Change wizard is theoretically coherent but lacks somatic embodiment and a mechanism for closing the loop on behavioral experiments.

### Tasks
1. **Type Updates (`types.ts`)**
   - Add `somaticAnchor?: string` to `ImmunityToChangeSession`.
   - Add `experimentResult?: string` to `ImmunityToChangeSession` for future follow-up tracking.

2. **Somatic Anchoring (`ImmunityToChangeWizard.tsx`)**
   - Add `somaticAnchor` to the wizard draft.
   - In the `ASSUMPTION_TEST` step, before designing the experiment, add a structured somatic reflection prompt:
     > "Read your first Big Assumption aloud. Take a slow breath and notice what happens in your body. Name the physical sensation (e.g., tightness in chest, shallow breath) that accompanies this belief before designing your experiment."
   - Require this input before advancing.
   - Include the somatic anchor in the `sessionReport` for the IntegratedInsight.

3. **Experiment Follow-up Mechanism (`ImmunityToChangeWizard.tsx`)**
   - At the `INTRODUCTION` step, check `localStorage` for the most recent session.
   - If the last session has an `experimentDate` but no `experimentResult`, show a "Review Previous Experiment" banner before starting a new map.

## Part 2: Interoception Wizard Refinements

### Rationale
The Interoception wizard is excellent for building somatic vocabulary but needs a bridge to daily life triggers and a pre-practice baseline to give AI feedback more context.

### Tasks
1. **State Updates (`InteroceptionWizard.tsx`)**
   - Add `prePracticeArousal: number` (default 5) and `microHabitCommitment: string` to `InteroceptionDraft` and `InteroceptionHistoryEntry`.

2. **Pre-Practice Baseline**
   - In Step 2 (`StepPractice`), before the timer is started, add a 1-10 slider:
     > "Rate your current nervous system arousal (1 = deeply calm, 10 = highly activated)"
   - Pass this `prePracticeArousal` into the `analyzeInteroceptionReport` AI prompt to provide context for their session.

3. **Bridge to Daily Life (Micro-Habit)**
   - In Step 5 (`StepCompletion`), add an input field for a micro-habit commitment:
     > "As you conclude, think of one typical daily trigger (e.g., checking email, a difficult conversation). Set an intention to briefly check in with your body the next time that trigger occurs."
   - Update the Insight generation to capture this commitment.
