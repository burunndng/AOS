# Integral Body Architect — Quality Redesign Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the Body Architect from a plan-generator into a genuine ILP Body practice that develops somatic awareness, passes the ILP quality bar, and contributes to the Intelligence Hub.

**Architecture:** Add INTAKE step (somatic check-in before config), split BLUEPRINT into YANG + YIN screens, add REFLECTION step after plan delivery that generates an IntegratedInsight. Wire draft persistence via useWizardDraft. Surface insightContext to user.

**Tech Stack:** React, TypeScript, useWizardDraft hook, insightGenerator.ts, WIZARD_INSIGHT_POLICY in constants.ts

---

## Context for the implementer

The wizard lives at:
- **Component:** `components/wizards/IntegralBodyArchitectWizard.tsx` (1,822 lines)
- **Service:** `services/integralBodyArchitectService.ts`
- **Types:** `types.ts` — `IntegralBodyPlan`, `YangConstraints`, `YinPreferences`, `PersonalizationSummary`

Current step flow: `BLUEPRINT → SYNTHESIS → DELIVERY → HANDOFF`

Target step flow: `INTAKE → BLUEPRINT_YANG → BLUEPRINT_YIN → SYNTHESIS → DELIVERY → REFLECTION → HANDOFF`

Key rules:
- All hooks BEFORE any early return (React rules of hooks)
- Run `npm run build` after each task — do not proceed if it fails
- `useWizardDraft` is at `hooks/useWizardDraft.ts` — wraps useStorage, auto-saves
- Insight generation requires TWO registrations: `constants.ts` WIZARD_INSIGHT_POLICY + `insightGenerator.ts` InsightGenerationInput union. `'Integral Body Plan'` already exists in the union — only constants.ts needs checking.
- `insightGenerator.ts:generateInsightForWizard()` is the function to call after reflection

---

## Task 1: Wire draft persistence

**Files:**
- Modify: `components/wizards/IntegralBodyArchitectWizard.tsx` (lines 88–144)

**Context:** The wizard has ~20 useState fields but no persistence. If the browser crashes during BLUEPRINT, everything is lost. `useWizardDraft` takes a storage key and initial value object, returns `[draft, updateDraft, saveDraft, clearDraft]`.

**Step 1: Add import**

At the top of `IntegralBodyArchitectWizard.tsx`, add:
```typescript
import { useWizardDraft } from '../../hooks/useWizardDraft';
```

**Step 2: Define the draft type and initial value**

After the `WizardStep` type definition (~line 46), add:
```typescript
interface IBADraft {
  goalStatement: string;
  age: string;
  sex: 'male' | 'female' | 'other';
  height: string;
  bodyweight: string;
  activityLevel: 'sedentary' | 'lightly-active' | 'moderately-active' | 'very-active' | 'athlete';
  strengthTrainingExperience: 'never' | 'beginner' | 'intermediate' | 'advanced';
  primaryGoal: 'lose-fat' | 'gain-muscle' | 'recomp' | 'maintain' | 'performance' | 'general-health';
  maxWorkoutDuration: string;
  preferredWorkoutTimes: ('morning' | 'afternoon' | 'evening')[];
  sleepHours: string;
  equipment: string[];
  unavailableDays: string[];
  targetCalories: string;
  proteinGramsPerKg: string;
  dietaryRestrictions: string[];
  mealsPerDay: string;
  cookingSkill: 'minimal' | 'basic' | 'intermediate' | 'advanced';
  nutritionFocus: string;
  additionalConstraints: string;
  yinGoal: YinPracticeGoal;
  yinExperience: 'Beginner' | 'Intermediate';
  yinIntentions: string;
  yinNotes: string;
  stressLevel: number;
  // intake fields (added in Task 2)
  intakeEnergyLevel: number;
  intakeSorenessLevel: number;
  intakeBodyReflection: string;
}

const IBA_DRAFT_INITIAL: IBADraft = {
  goalStatement: '',
  age: '',
  sex: 'male',
  height: '',
  bodyweight: '',
  activityLevel: 'lightly-active',
  strengthTrainingExperience: 'beginner',
  primaryGoal: 'general-health',
  maxWorkoutDuration: '60',
  preferredWorkoutTimes: [],
  sleepHours: '8',
  equipment: ['bodyweight'],
  unavailableDays: [],
  targetCalories: '',
  proteinGramsPerKg: '',
  dietaryRestrictions: [],
  mealsPerDay: '3',
  cookingSkill: 'basic',
  nutritionFocus: '',
  additionalConstraints: '',
  yinGoal: 'reduce-stress',
  yinExperience: 'Beginner',
  yinIntentions: '',
  yinNotes: '',
  stressLevel: 5,
  intakeEnergyLevel: 5,
  intakeSorenessLevel: 0,
  intakeBodyReflection: '',
};
```

**Step 3: Replace individual useState declarations with useWizardDraft**

Inside the component function, replace the 20+ individual `useState` calls with:
```typescript
const [draft, updateDraft, , clearDraft] = useWizardDraft<IBADraft>(
  'aura-iba-draft',
  IBA_DRAFT_INITIAL
);

// Destructure for local use (keeps JSX clean)
const {
  goalStatement, age, sex, height, bodyweight, activityLevel,
  strengthTrainingExperience, primaryGoal, maxWorkoutDuration,
  preferredWorkoutTimes, sleepHours, equipment, unavailableDays,
  targetCalories, proteinGramsPerKg, dietaryRestrictions, mealsPerDay,
  cookingSkill, nutritionFocus, additionalConstraints,
  yinGoal, yinExperience, yinIntentions, yinNotes, stressLevel,
  intakeEnergyLevel, intakeSorenessLevel, intakeBodyReflection,
} = draft;
```

Keep `injuryRestrictions` and `availableTimeWindows` as local useState (complex nested objects, not worth drafting):
```typescript
const [injuryRestrictions, setInjuryRestrictions] = useState<InjuryRestriction[]>([]);
const [availableTimeWindows, setAvailableTimeWindows] = useState<TimeWindow[]>([]);
```

**Step 4: Replace all setState calls with updateDraft calls**

Every `setGoalStatement(v)` becomes `updateDraft({ goalStatement: v })`. Every `setAge(v)` becomes `updateDraft({ age: v })`. Etc. Do a systematic find-and-replace for each field.

For toggle arrays (equipment, unavailableDays, etc.):
```typescript
const toggleEquipment = (item: string) => {
  updateDraft({ equipment: equipment.includes(item)
    ? equipment.filter(i => i !== item)
    : [...equipment, item]
  });
};
```

**Step 5: Clear draft on successful plan generation**

In `handleGenerate`, after `setGeneratedPlan(plan)` and `setStep('DELIVERY')`:
```typescript
clearDraft();
```

**Step 6: Build check**

```bash
npm run build 2>&1 | grep -E "error|Error|✓ built"
```
Expected: `✓ built in`

**Step 7: Commit**
```bash
git add components/wizards/IntegralBodyArchitectWizard.tsx hooks/useWizardDraft.ts
git commit -m "feat(iba): wire draft persistence via useWizardDraft"
```

---

## Task 2: Add INTAKE step (somatic check-in)

**Files:**
- Modify: `components/wizards/IntegralBodyArchitectWizard.tsx`

**Context:** The quality bar requires a practice arc: grounding → core → integration. The INTAKE step is the grounding. It asks the user to check in with their body before configuring anything. This data (energy, soreness, reflection) gets passed into `additionalConstraints` so the AI can use it.

**Step 1: Add 'INTAKE' to the WizardStep type**

```typescript
type WizardStep = 'INTAKE' | 'BLUEPRINT_YANG' | 'BLUEPRINT_YIN' | 'SYNTHESIS' | 'DELIVERY' | 'REFLECTION' | 'HANDOFF';
```

Note: we're also renaming `BLUEPRINT` → `BLUEPRINT_YANG` and splitting off `BLUEPRINT_YIN`. Do this rename throughout the file (find/replace `'BLUEPRINT'` → `'BLUEPRINT_YANG'` in all switch cases and step logic).

**Step 2: Set initial step to 'INTAKE'**

```typescript
const [step, setStep] = useState<WizardStep>('INTAKE');
```

**Step 3: Create the IntakeStep sub-component**

Add this component near the bottom of the file (before the final export):

```tsx
interface IntakeStepProps {
  energyLevel: number;
  onEnergyChange: (v: number) => void;
  sorenessLevel: number;
  onSorenessChange: (v: number) => void;
  bodyReflection: string;
  onBodyReflectionChange: (v: string) => void;
  insightContext?: IntegratedInsight | null;
}

function IntakeStep({
  energyLevel, onEnergyChange,
  sorenessLevel, onSorenessChange,
  bodyReflection, onBodyReflectionChange,
  insightContext,
}: IntakeStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-100 mb-1">Before we build your week —</h3>
        <p className="text-sm text-slate-400">Check in with your body right now. This shapes the plan.</p>
      </div>

      {insightContext && (
        <div className="bg-emerald-900/20 border border-emerald-600/30 rounded-lg p-4 text-sm">
          <p className="text-emerald-400 font-semibold mb-1 text-xs uppercase tracking-wide">From your recent session</p>
          <p className="text-slate-300">{insightContext.detectedPattern}</p>
          {insightContext.suggestedNextSteps?.[0] && (
            <p className="text-slate-400 mt-1 text-xs">{insightContext.suggestedNextSteps[0]}</p>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-slate-300 mb-3">
            Energy right now <span className="text-emerald-400 font-mono">{energyLevel}/10</span>
          </label>
          <input
            type="range" min={1} max={10} value={energyLevel}
            onChange={e => onEnergyChange(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>Depleted</span><span>Fully charged</span>
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-3">
            Soreness / tightness <span className="text-emerald-400 font-mono">{sorenessLevel}/10</span>
          </label>
          <input
            type="range" min={0} max={10} value={sorenessLevel}
            onChange={e => onSorenessChange(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>None</span><span>Significant</span>
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-2">
            What does your body actually need this week?
          </label>
          <textarea
            value={bodyReflection}
            onChange={e => onBodyReflectionChange(e.target.value)}
            placeholder="Rest, intensity, movement variety, recovery... be honest."
            rows={3}
            className="w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 resize-none text-sm"
          />
        </div>
      </div>
    </div>
  );
}
```

**Step 4: Wire into renderContent()**

Add the INTAKE case to the switch:
```typescript
case 'INTAKE':
  return (
    <IntakeStep
      energyLevel={intakeEnergyLevel}
      onEnergyChange={v => updateDraft({ intakeEnergyLevel: v })}
      sorenessLevel={intakeSorenessLevel}
      onSorenessChange={v => updateDraft({ intakeSorenessLevel: v })}
      bodyReflection={intakeBodyReflection}
      onBodyReflectionChange={v => updateDraft({ intakeBodyReflection: v })}
      insightContext={insightContext}
    />
  );
```

**Step 5: Add INTAKE navigation button**

In the button footer section, add an INTAKE case:
```tsx
{step === 'INTAKE' && (
  <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-neutral-700">
    <button onClick={onClose} className="px-6 py-2 rounded-md font-medium bg-neutral-700 hover:bg-neutral-600 text-slate-200 transition">
      Cancel
    </button>
    <button
      onClick={() => setStep('BLUEPRINT_YANG')}
      className="btn-luminous px-6 py-2 rounded-md font-medium flex items-center gap-2"
    >
      Set Up My Week <ArrowRight size={20} />
    </button>
  </div>
)}
```

**Step 6: Pass somatic intake data into additionalConstraints**

In `handleGenerate()`, augment the `additionalConstraints` field:
```typescript
const intakeSummary = [
  `Current energy: ${intakeEnergyLevel}/10`,
  `Current soreness: ${intakeSorenessLevel}/10`,
  intakeBodyReflection ? `Body needs: ${intakeBodyReflection}` : null,
].filter(Boolean).join('. ');

const yangConstraints: YangConstraints = {
  // ... all existing fields ...
  additionalConstraints: [additionalConstraints, intakeSummary].filter(Boolean).join('\n') || undefined,
};
```

**Step 7: Update ProgressHeader**

The existing `ProgressHeader` component tracks steps. Update it to show the new 7-step flow:
- Find `ProgressHeader` sub-component in the file
- Update step labels to: `['Check In', 'Yang', 'Yin', 'Building', 'Your Week', 'Reflect', 'Done']`
- Update the `completedSteps` useMemo to map new step names

**Step 8: Build check**
```bash
npm run build 2>&1 | grep -E "error|Error|✓ built"
```

**Step 9: Commit**
```bash
git add components/wizards/IntegralBodyArchitectWizard.tsx
git commit -m "feat(iba): add somatic INTAKE step with energy/soreness check-in"
```

---

## Task 3: Split BLUEPRINT into BLUEPRINT_YANG + BLUEPRINT_YIN

**Files:**
- Modify: `components/wizards/IntegralBodyArchitectWizard.tsx`

**Context:** The current BLUEPRINT is a single massive form with ~20 fields covering biometrics, training, nutrition, AND yin preferences all at once. Splitting into Yang (physical training side) and Yin (mind-body practice side) reduces cognitive load and makes the wizard feel like a two-sided conversation.

**Step 1: Find the BlueprintStep sub-component**

Search for `function BlueprintStep` in the file. It will have a large props interface. You're going to split it into two sub-components.

**Step 2: Create BlueprintYangStep**

Create a new sub-component `BlueprintYangStep` that renders only:
- Goal statement (free text)
- Core biometrics: age, sex, height, bodyweight, activityLevel
- Training background: strengthTrainingExperience, primaryGoal
- Session constraints: maxWorkoutDuration, preferredWorkoutTimes, sleepHours, equipment, unavailableDays
- Nutrition: targetCalories, proteinGramsPerKg, dietaryRestrictions, mealsPerDay, cookingSkill, nutritionFocus
- Additional constraints (text)
- Injury restrictions (existing complex UI)

Its props interface should only include the fields listed above plus their onChange handlers.

**Step 3: Create BlueprintYinStep**

Create a new sub-component `BlueprintYinStep` that renders only:
- Yin goal selector (reduce-stress / increase-focus / wind-down / increase-energy / balance)
- Yin experience level (Beginner / Intermediate)
- Yin intentions (text)
- Yin notes (text)
- Stress level slider
- Available time windows (existing complex UI)

Its props interface should only include the fields listed above plus their onChange handlers.

**Step 4: Wire into renderContent()**

```typescript
case 'BLUEPRINT_YANG':
  return <BlueprintYangStep
    goalStatement={goalStatement}
    onGoalChange={v => updateDraft({ goalStatement: v })}
    age={age} onAgeChange={v => updateDraft({ age: v })}
    // ... all yang fields wired to updateDraft({ fieldName: v })
    error={error}
  />;

case 'BLUEPRINT_YIN':
  return <BlueprintYinStep
    yinGoal={yinGoal} onYinGoalChange={v => updateDraft({ yinGoal: v })}
    yinExperience={yinExperience} onYinExperienceChange={v => updateDraft({ yinExperience: v })}
    yinIntentions={yinIntentions} onYinIntentionsChange={v => updateDraft({ yinIntentions: v })}
    yinNotes={yinNotes} onYinNotesChange={v => updateDraft({ yinNotes: v })}
    stressLevel={stressLevel} onStressLevelChange={v => updateDraft({ stressLevel: v })}
    availableTimeWindows={availableTimeWindows}
    onAvailableTimeWindowsChange={setAvailableTimeWindows}
  />;
```

**Step 5: Add navigation for each step**

BLUEPRINT_YANG footer:
```tsx
{step === 'BLUEPRINT_YANG' && (
  <div className="flex justify-between gap-3 mt-6 pt-6 border-t border-neutral-700">
    <button onClick={() => setStep('INTAKE')} className="px-6 py-2 rounded-md font-medium bg-neutral-700 hover:bg-neutral-600 text-slate-200 transition">
      Back
    </button>
    <button
      onClick={() => {
        if (!goalStatement.trim() || !age || !height || !bodyweight) {
          setError('Please fill in goal, age, height, and weight.');
          return;
        }
        setError('');
        setStep('BLUEPRINT_YIN');
      }}
      className="btn-luminous px-6 py-2 rounded-md font-medium flex items-center gap-2"
    >
      Yin Practices <ArrowRight size={20} />
    </button>
  </div>
)}
```

BLUEPRINT_YIN footer:
```tsx
{step === 'BLUEPRINT_YIN' && (
  <div className="flex justify-between gap-3 mt-6 pt-6 border-t border-neutral-700">
    <button onClick={() => setStep('BLUEPRINT_YANG')} className="px-6 py-2 rounded-md font-medium bg-neutral-700 hover:bg-neutral-600 text-slate-200 transition">
      Back
    </button>
    <button
      onClick={handleGenerate}
      disabled={isLoading}
      className="btn-luminous px-6 py-2 rounded-md font-medium flex items-center gap-2"
    >
      Generate Plan <ArrowRight size={20} />
    </button>
  </div>
)}
```

**Step 6: Remove the old BLUEPRINT step entirely**

Delete the old `BlueprintStep` sub-component and its `case 'BLUEPRINT':` in renderContent. The `completedSteps` useMemo should be updated to reflect new step order.

**Step 7: Build check**
```bash
npm run build 2>&1 | grep -E "error|Error|✓ built"
```

**Step 8: Commit**
```bash
git add components/wizards/IntegralBodyArchitectWizard.tsx
git commit -m "feat(iba): split BLUEPRINT into BLUEPRINT_YANG + BLUEPRINT_YIN steps"
```

---

## Task 4: Add REFLECTION step + Intelligence Hub integration

**Files:**
- Modify: `components/wizards/IntegralBodyArchitectWizard.tsx`
- Check: `constants.ts` — verify `WIZARD_INSIGHT_POLICY` includes body architect

**Context:** After viewing the generated plan, the user sees a brief reflection step. Their response is turned into an `IntegratedInsight` via `insightGenerator.ts`. This is the step that makes the wizard pass the "what changes?" quality test — the user's body relationship, resistance, or excitement gets captured as a data point.

`'Integral Body Plan'` is already in the `InsightGenerationInput.wizardType` union (`insightGenerator.ts:43`). Just need to verify constants.ts includes it in the policy.

**Step 1: Check constants.ts WIZARD_INSIGHT_POLICY**

Search for `WIZARD_INSIGHT_POLICY` in `constants.ts`. Check the `assessment` array. If `'integral-body-architect'` or `'Integral Body Plan'` is not present, add it to the `assessment` array. The policy key should match what `generateInsightForWizard` is called with.

Look for how other assessment wizards are registered to match the exact string format used.

**Step 2: Add import for insight generation**

In `IntegralBodyArchitectWizard.tsx`, add:
```typescript
import { generateInsightForWizard } from '../../services/insightGenerator';
```

**Step 3: Add reflection state**

In the component, add:
```typescript
const [reflectionText, setReflectionText] = useState('');
const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
```

**Step 4: Create the ReflectionStep sub-component**

```tsx
interface ReflectionStepProps {
  plan: IntegralBodyPlan;
  reflectionText: string;
  onReflectionChange: (v: string) => void;
  isGenerating: boolean;
}

function ReflectionStep({ plan, reflectionText, onReflectionChange, isGenerating }: ReflectionStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-100 mb-1">Before you go —</h3>
        <p className="text-sm text-slate-400">
          Looking at this week's plan: what do you notice? What resistance or excitement comes up?
        </p>
      </div>

      <div className="bg-neutral-700/30 rounded-lg p-4 text-sm text-slate-400">
        <p className="font-medium text-slate-300 mb-2">Your week at a glance:</p>
        <p>{plan.weeklyTheme || 'Integral training week'}</p>
        <p className="mt-1">
          {plan.weeklySchedule?.filter(d => d.workouts?.length > 0).length || 0} training days ·{' '}
          {plan.weeklySchedule?.filter(d => d.yinPractices?.length > 0).length || 0} yin practice days
        </p>
      </div>

      <textarea
        value={reflectionText}
        onChange={e => onReflectionChange(e.target.value)}
        placeholder="What comes up as you look at this? Resistance, relief, motivation, doubt..."
        rows={4}
        className="w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 resize-none text-sm"
        disabled={isGenerating}
      />

      {isGenerating && (
        <p className="text-xs text-slate-500 animate-pulse">Capturing your insight...</p>
      )}
    </div>
  );
}
```

**Step 5: Create handleReflectionComplete()**

Add this function to the main component:
```typescript
const handleReflectionComplete = async () => {
  if (!generatedPlan || !userId) {
    setStep('HANDOFF');
    return;
  }

  setIsGeneratingInsight(true);

  try {
    const sessionReport = [
      `Weekly goal: ${goalStatement}`,
      `Energy at intake: ${intakeEnergyLevel}/10`,
      `Soreness at intake: ${intakeSorenessLevel}/10`,
      intakeBodyReflection ? `Body needed: ${intakeBodyReflection}` : null,
      `Primary goal: ${primaryGoal}`,
      `Training experience: ${strengthTrainingExperience}`,
      reflectionText ? `Post-plan reflection: ${reflectionText}` : null,
    ].filter(Boolean).join('\n');

    await generateInsightForWizard({
      wizardType: 'Integral Body Plan',
      sessionId: `iba-${Date.now()}`,
      sessionName: `Body Architecture — ${new Date().toLocaleDateString()}`,
      sessionReport,
      sessionSummary: goalStatement,
      userId,
    });
  } catch (e) {
    console.warn('[IBA] Insight generation failed silently:', e);
  } finally {
    setIsGeneratingInsight(false);
    setStep('HANDOFF');
  }
};
```

Note: `userId` is not currently a prop. Check if the component can access it via `useAuth()`. If `useAuth` is available in the codebase (imported from `contexts/AuthContext`), add:
```typescript
import { useAuth } from '../../contexts/AuthContext';
// in component:
const { user } = useAuth();
const userId = user?.id;
```

**Step 6: Wire into renderContent()**

```typescript
case 'REFLECTION':
  return generatedPlan && (
    <ReflectionStep
      plan={generatedPlan}
      reflectionText={reflectionText}
      onReflectionChange={setReflectionText}
      isGenerating={isGeneratingInsight}
    />
  );
```

**Step 7: Update handleSavePlan() to go to REFLECTION instead of HANDOFF**

```typescript
const handleSavePlan = () => {
  if (!generatedPlan) return;
  onSave(generatedPlan);
  setStep('REFLECTION'); // was 'HANDOFF'
};
```

**Step 8: Add REFLECTION footer navigation**

```tsx
{step === 'REFLECTION' && (
  <div className="flex justify-between gap-3 mt-6 pt-6 border-t border-neutral-700">
    <button
      onClick={() => setStep('HANDOFF')}
      className="px-6 py-2 rounded-md font-medium bg-neutral-700 hover:bg-neutral-600 text-slate-200 transition text-sm"
    >
      Skip
    </button>
    <button
      onClick={handleReflectionComplete}
      disabled={isGeneratingInsight}
      className="btn-luminous px-6 py-2 rounded-md font-medium flex items-center gap-2"
    >
      {isGeneratingInsight ? 'Saving...' : 'Complete'} <ArrowRight size={20} />
    </button>
  </div>
)}
```

**Step 9: Build check**
```bash
npm run build 2>&1 | grep -E "error|Error|✓ built"
```

**Step 10: Commit**
```bash
git add components/wizards/IntegralBodyArchitectWizard.tsx constants.ts
git commit -m "feat(iba): add REFLECTION step with IntegratedInsight generation"
```

---

## Task 5: Final wiring + progress header update

**Files:**
- Modify: `components/wizards/IntegralBodyArchitectWizard.tsx`

**Context:** Update `completedSteps` logic and `ProgressHeader` to reflect the new 7-step flow cleanly.

**Step 1: Update completedSteps useMemo**

```typescript
const completedSteps = useMemo(() => {
  const order: WizardStep[] = ['INTAKE', 'BLUEPRINT_YANG', 'BLUEPRINT_YIN', 'SYNTHESIS', 'DELIVERY', 'REFLECTION', 'HANDOFF'];
  return order.indexOf(step);
}, [step]);
```

**Step 2: Update ProgressHeader sub-component**

Find `function ProgressHeader` in the file. Update it to show 7 steps with labels:
```
Check In → Yang → Yin → Building → Your Week → Reflect → Done
```

Match the existing visual style — don't change the design, just the step count and labels.

**Step 3: Verify the DELIVERY step Save Plan button still works**

The DELIVERY step had a "Save Plan" button that called `handleSavePlan()`. Confirm it now advances to REFLECTION. The HANDOFF step (after reflection) should still show calendar sync and shopping list export buttons.

**Step 4: Final build + type check**
```bash
npm run build 2>&1 | grep -E "error|Error|✓ built"
npm run type-check 2>&1 | grep -v "forumService\|schemaReflectionService\|supabaseClient" | grep -E "error|Error" | head -20
```
Expected: clean build, only the known pre-existing type errors.

**Step 5: Commit**
```bash
git add components/wizards/IntegralBodyArchitectWizard.tsx
git commit -m "feat(iba): update progress header and finalize 7-step flow"
```

---

## What this delivers against the quality bar

| Criterion | Before | After |
|-----------|--------|-------|
| Distinct developmental function | ❌ Plan generator | ✅ Somatic check-in + reflection = body awareness development |
| Passes "what changes?" test | ❌ User has a PDF | ✅ User has examined their body's current state + integrated the plan |
| Complete practice arc | ❌ Config → output | ✅ Grounding → Yang config → Yin config → Synthesis → Delivery → Integration |
| Intelligence Hub contribution | ❌ None | ✅ IntegratedInsight on every session |
| Draft persistence | ❌ None | ✅ useWizardDraft — 20 fields auto-saved |
| Cognitive load (BLUEPRINT) | ❌ 20 fields, one screen | ✅ Split across two focused screens |
| Insight context visible | ❌ Silent | ✅ Shown in INTAKE step if available |
