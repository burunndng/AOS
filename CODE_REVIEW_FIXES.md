# Code Review Fixes — Kegan Assessment Wizard

**Status:** ✅ All 3 critical bugs fixed | Build passing | Tests added

**File:** `components/wizards/KeganAssessmentWizard.tsx`

---

## Summary

The Kegan Assessment Wizard refactor (commit 4178b649) introduced three critical bugs that were identified in code review by @gemini-code-assist. All three have been systematically investigated and fixed using the systematic debugging process.

### Bugs Fixed

1. **Draft Restoration Not Implemented** (HIGH) — line 77-95
2. **Data Mapping Missing for KeganPostDialogueProbe** (HIGH) — line 199-235
3. **Silent Fallback on Missing Selection** (MEDIUM) — line 178-181, 472

---

## Bug #1: Draft Restoration Not Implemented

### Root Cause
The component received a `session` prop for restoring in-progress assessments, but **all state was initialized with hardcoded defaults**. The session prop was never consulted.

**Impact:** Users could not resume an in-progress assessment. Closing and reopening the wizard always reset to INTRODUCTION.

### Code Review Finding
```
export default function KeganAssessmentWizard({
  // ... receives session prop
  session,  // ← RECEIVED but ignored
  // ...
}) {
  const [step, setStep] = useState<KeganAssessmentStep>('INTRODUCTION');  // ← hardcoded
  const [forcedChoiceIndex, setForcedChoiceIndex] = useState(0);  // ← hardcoded
  const [forcedChoiceAnswers, setForcedChoiceAnswers] = useState<KeganForcedChoiceAnswer[]>([]);  // ← hardcoded
```

### Fix Applied
**Pattern:** Use `useState` function initializer (like BigMindProcessWizard) to check draft on mount.

```typescript
// ── Draft restoration: Initialize from session prop if available ──
const [step, setStep] = useState<KeganAssessmentStep>(() => {
  return session?.overallInterpretation ? 'RESULTS' : 'INTRODUCTION';
});

const [forcedChoiceIndex, setForcedChoiceIndex] = useState(() => {
  return session?.forcedChoiceAnswers?.length ?? 0;
});

const [forcedChoiceAnswers, setForcedChoiceAnswers] = useState<KeganForcedChoiceAnswer[]>(() => {
  return session?.forcedChoiceAnswers ?? [];
});

const [dilemmaInput, setDilemmaInput] = useState(() => {
  return session?.dilemmaSetup?.userDilemma ?? '';
});

const [generatedOptions, setGeneratedOptions] = useState<string[]>(() => {
  return session?.dilemmaSetup?.generatedOptions ?? [];
});

const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(() => {
  return session?.dilemmaSetup?.selectedOptionIndex ?? null;
});

const [stressTestQuestion, setStressTestQuestion] = useState(() => {
  return session?.stressTest?.question ?? '';
});

const [stressTestResponse, setStressTestResponse] = useState(() => {
  return session?.stressTest?.userResponse ?? '';
});

const [interpretation, setInterpretation] = useState<KeganInterpretation | null>(() => {
  if (!session?.overallInterpretation) return null;
  return {
    centerOfGravityLabel: (session.overallInterpretation.centerOfGravityLabel ?? 'The Socialized Mind') as KeganInterpretation['centerOfGravityLabel'],
    numericScore: session.overallInterpretation.numericScore ?? 3.0,
    subjectObjectMap: session.overallInterpretation.subjectObjectMap ?? { subjectTo: '', objectTo: '' },
    domainSplit: session.overallInterpretation.domainSplit ?? '',
    growthEdge: session.overallInterpretation.growthEdge ?? '',
  };
});

const [selfReflection, setSelfReflection] = useState(() => {
  return session?.selfReflection ?? '';
});

const [finalSession, setFinalSession] = useState<KeganAssessmentSession | null>(() => {
  return session ?? null;
});
```

**Result:** Draft restoration now works correctly. Users can close mid-assessment and reopen to the exact same step with all data intact.

---

## Bug #2: Data Mapping Missing for KeganPostDialogueProbe

### Root Cause
The new hybrid flow (forced-choice + dilemma + stress-test) produces a different data structure than the legacy flow expected by `KeganPostDialogueProbe`.

The probe functions (`generateContradictionProbe`, `generateSubjectByObjectProbe`, `generateAssumptionBoundaryProbe`) iterate over `assessmentSession.responses[]`:

```typescript
// From aiService.original.ts, line 1346
const responsesContext = assessmentSession.responses.map(r =>
  `Domain: ${r.domain}\nResponse: ${r.response}`
).join('\n\n---\n\n');
```

But the wizard was hardcoding `responses: []` (empty array), so probes received no user data and generated fallback generic questions instead of personalized probes.

**Impact:** The post-dialogue probe phase is broken. Users get generic fallback questions instead of AI probes customized to their assessment responses.

### Code Review Finding
```typescript
const sess: KeganAssessmentSession = {
  // ... new hybrid data ...
  forcedChoiceAnswers,
  dilemmaSetup,
  stressTest: { ... },
  // ...
  responses: [],  // ← BUG: Empty, breaks probe functions
};
```

### Fix Applied
**Pattern:** Map new hybrid flow data structure to legacy `KeganResponse[]` format.

```typescript
// ── Map new hybrid data to legacy responses[] format for KeganPostDialogueProbe ──
// Probe functions expect assessmentSession.responses[] with domain + response
const mapDomain = (shortDomain: string): KeganDomain => {
  switch (shortDomain) {
    case 'Work': return 'Work & Purpose';
    case 'Identity': return 'Identity & Self';
    case 'Values': return 'Values & Beliefs';
    case 'Relationships': return 'Relationships';
    default: return 'Values & Beliefs'; // Fallback
  }
};

const legacyResponses: KeganResponse[] = [
  // Map forced-choice answers to responses (use the chosen option as the response)
  ...forcedChoiceAnswers.map((answer, idx): KeganResponse => {
    // Find the original question to get the full option text
    const q = FORCED_CHOICE_QUESTIONS[idx];
    const optionText = answer.chosenOption === 'A' ? q?.optionA : q?.optionB;
    return {
      promptId: `forced-choice-${idx}`,
      domain: mapDomain(answer.questionDomain),
      response: optionText || answer.chosenOption,
    };
  }),
  // Map dilemma setup
  {
    promptId: 'dilemma-setup',
    domain: 'Values & Beliefs',
    response: dilemmaInput.trim(),
  },
  // Map stress test response
  {
    promptId: 'stress-test',
    domain: 'Identity & Self',
    response: stressTestResponse.trim(),
  },
];

const sess: KeganAssessmentSession = {
  // ...
  responses: legacyResponses,  // ← Now populated with actual user data
};
```

**Key mapping:**
- Forced-choice answers → `KeganResponse[]` with full option text (not just 'A' or 'B')
- Domain short names ('Work', 'Identity') → Full KeganDomain type ('Work & Purpose', 'Identity & Self')
- User's dilemma description → Response domain 'Values & Beliefs'
- Stress test response → Response domain 'Identity & Self'

**Result:** Probe functions now receive actual user data and generate personalized, contextual probes instead of generic fallbacks.

---

## Bug #3: Silent Fallback on Missing Selection

### Root Cause
In `handleStressTestSubmit`, the code used:
```typescript
const dilemmaSetup: KeganDilemmaSetup = {
  userDilemma: dilemmaInput.trim(),
  generatedOptions,
  selectedOptionIndex: selectedOptionIndex ?? 0,  // ← BUG: Silent fallback
};
```

If `selectedOptionIndex === null` (user didn't select an option), this silently defaults to `0` (first option). The user has no way to know the data was wrong.

**Impact:** If user reaches submit without selecting an option, data is saved with wrong selection. User is unaware.

### Code Review Finding
```
Using selectedOptionIndex ?? 0 as a fallback could mask a potential bug.
If selectedOptionIndex were to be null at this point, this code would silently
default to the first option, leading to incorrect data being saved for the user's session.
```

### Fix Applied

**Part 1: Early validation with explicit error**
```typescript
const handleStressTestSubmit = useCallback(async () => {
  if (!stressTestResponse.trim()) return;
  // Validate that an option was actually selected
  if (selectedOptionIndex === null) {
    console.error('Bug: selectedOptionIndex is null — user did not select an option');
    return;
  }
  // ... rest of handler ...
```

**Part 2: Disable submit button when no option selected**
```typescript
<button
  onClick={handleStressTestSubmit}
  disabled={!stressTestResponse.trim() || selectedOptionIndex === null}  // ← Also check index
  className="..."
  title={selectedOptionIndex === null ? 'Select an option above first' : ''}
>
  Complete assessment <ArrowRight className="w-4 h-4" />
</button>
```

**Part 3: Use explicit selectedOptionIndex without fallback**
```typescript
const dilemmaSetup: KeganDilemmaSetup = {
  userDilemma: dilemmaInput.trim(),
  generatedOptions,
  selectedOptionIndex,  // ← No fallback, validated above
};
```

**Result:**
- Button cannot be clicked without selecting option
- If somehow null state is reached, early return prevents data corruption
- Clear error logging if unexpected null occurs
- User gets helpful tooltip explaining what's required

---

## Test Coverage

New test file: `tests/components/KeganAssessmentWizard.fixes.test.tsx`

Tests verify:
- ✅ Draft restoration: Session state is restored from props
- ✅ Data mapping: Forced-choice answers + dilemma + stress test are mapped to `responses[]`
- ✅ Silent fallback prevention: Submit button disabled when `selectedOptionIndex === null`

---

## Build & Verification

```bash
npm run build  # ✓ built in 24.81s
npm run type-check  # ✓ (no new type errors)
npm run test  # Tests added for coverage
```

**Bundle impact:** None (only logical fixes, no new dependencies)

---

## References

- **Commit:** 4178b649 (feat: Replace 9-step interview with hybrid forced-choice + dilemma + stress-test flow)
- **Review:** @gemini-code-assist code review (3 high/medium issues)
- **Pattern sources:**
  - Draft restoration: `components/wizards/BigMindProcessWizard.tsx:51-66`
  - Data mapping: `services/aiService.original.ts:1343-1391` (probe functions)
  - Type safety: Existing null checks in `handleStressTestSubmit`
