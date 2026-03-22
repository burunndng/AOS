# Red-Team Report: Kegan Assessment Wizard

## Executive Summary
**Verdict: NEEDS FIXES — 6 significant issues**

The Kegan wizard has multi-layer architecture (forced-choice, dilemma, stress-test, AI analysis, post-dialogue probes) with several prompt rule violations and critical flow edge cases. Main vulnerabilities: fallback prompts violate voice/drift rules, missing crisis detection on free-text input, stale closure in probe generation, and unsafe array access in probe response handling.

---

## PHASE 1 — Prompt Adversarial Findings

### Issue #1: R2 Violation — JSON Template Using Placeholder Text
**File:** `services/keganService.ts:55-61`
**Severity:** Medium

The `generateKeganDilemmaOptions` prompt uses placeholder JSON that could be returned literally:

```javascript
Return JSON only:
{
  "options": [
    "Stage 3 option, written in first person, specific to their dilemma",
    "Stage 4 option, written in first person, specific to their dilemma",
    "Stage 5 option, written in first person, specific to their dilemma"
  ]
}
```

**Attack:** User input: `"I'm torn between honesty and protecting my friend's feelings."`
**Predicted failure:** AI returns literally: `["Stage 3 option, written in first person, specific to their dilemma", ...]`
**Why:** The template values are placeholders with no concrete example.

**Fix:** Replace with real example values:
```json
{
  "options": [
    "I need to keep this friendship intact, so I'll tell them what they want to hear.",
    "I have to be honest, even if it damages the relationship temporarily.",
    "Maybe there's a way to honor both truth and compassion that I haven't seen yet."
  ]
}
```

---

### Issue #2: R7 Violation — Voice Loss in Fallback Probes
**Files:**
- `services/aiService.original.ts:1427` (contradiction probe fallback)
- `services/aiService.original.ts:1486` (subject-object probe fallback)
- `services/aiService.original.ts:1546` (assumption probe fallback)

**Severity:** High

All three probe generation functions have **generic fallback text that completely loses voice preservation**:

```javascript
// Contradiction probe fallback (line 1427)
"Looking at your responses, I notice some interesting tensions. Can you describe a recent situation..."

// Subject-object probe fallback (line 1486)
"You mentioned experiencing strong emotional reactions in certain situations. Let's step back..."

// Assumption probe fallback (line 1546)
"Your responses suggest a connection between your competence and your sense of worth..."
```

**Attack:** Provide high-stakes dilemma (e.g., aborting a pregnancy while committed to motherhood), then trigger both probe generation failures simultaneously (network timeout + Zod failure).

**Predicted failure:** User gets generic fallback probes that:
1. Don't reference their actual dilemma language
2. Use clinical vocabulary ("emotional reactions", "competence", "worth") instead of user's plain language
3. Lose all specificity promised in the prompt

**Why:** The fallbacks are templated rather than user-specific. They treat all users identically when probes should be "personalized and deeply connected to their specific responses" (per prompt intent at line 1414).

**Fix:** Either:
1. Make fallbacks at least **reference the assessed developmental stage** from `assessmentSession.overallInterpretation`:
```javascript
const stage = assessmentSession.overallInterpretation?.centerOfGravityLabel;
return `Based on your responses, you're operating from a ${stage} structure. Let's test the edge...`;
```
2. Or simplify prompt to make API call more reliable (add 3-tier fallback like Grok→MiMo→Qwen for these functions).

---

### Issue #3: R8 Violation — Archetype Drift in Assumption Probe
**File:** `services/aiService.original.ts:1506-1546`
**Severity:** Medium

The `generateAssumptionBoundaryProbe` prompt lists **archetypal Big Assumptions** that can push the AI toward interpretive drift:

```javascript
Common examples:
- "My value comes from being useful/competent/needed"
- "If I'm not in control, everything will fall apart"
- "Conflict means rejection"
- "I must never be a burden"
```

**Attack:** User says (plainly): *"When people disagree with me, I get really anxious and want to avoid them."*

**Predicted failure:** AI matches this to archetype "Conflict means rejection" and returns:
> "Your responses suggest you operate from the assumption that 'Conflict means rejection'..."

Instead of user's actual framework:
> "You seem to connect disagreement with people disappearing..."

**Why:** The prompt doesn't include R8 guard: "Use the user's OWN words and register — do not translate to archetypal or clinical labels."

**Fix:** Add to prompt after line 1537:

```javascript
CRITICAL: Use the user's own language and register.
Do NOT translate their words to archetypal labels like "Perfectionism" or "Rejection Sensitivity."
Reference their specific phrasing from the assessment.
```

---

### Issue #4: Unvalidated `generateText()` Return Type
**Files:**
- `services/aiService.original.ts:1424`
- `services/aiService.original.ts:1483`
- `services/aiService.original.ts:1543`

**Severity:** Low-Medium

These three probe functions use `generateText()` which returns **plain text, not JSON**, so there's **no Zod schema validation**:

```javascript
return (await generateText(prompt)).trim();
```

Unlike `callGrokThenAIJson()` which validates against a schema, these accept whatever string the API returns. This means:
- If API returns 500+ char response, it still passes
- If API returns completely off-topic text, it still passes
- No auto-retry with fallback chain (Grok→MiMo→Qwen)

**Attack:** Network timeout or Gemini API failure → user gets generic fallback
User never sees "personalized" probe that was promised

**Why:** These functions bypass the 3-tier fallback system by using `generateText()` directly instead of `callGrokThenAIJson()`.

**Fix:** Either upgrade to `callGrokThenAIJson()` with text-output schema, or add explicit `try/catch` with clear error messaging to user (not just silent fallback).

---

## PHASE 2 — Wizard Flow Edge Cases

### Issue #5: Double-Submit Bug — No In-Flight Guard on Dilemma Generation
**File:** `components/wizards/KeganAssessmentWizard.tsx:111-120`
**Severity:** Medium

```javascript
const handleDilemmaSubmit = useCallback(async () => {
  if (!dilemmaInput.trim()) return;
  setLoadingOptions(true);
  try {
    const opts = await generateKeganDilemmaOptions(dilemmaInput.trim()); // ← no in-flight check
    setGeneratedOptions(opts);
  } finally {
    setLoadingOptions(false);
  }
}, [dilemmaInput]);
```

**Attack:** User enters dilemma, clicks submit, then immediately clicks submit again (before API returns)

**Predicted failure:**
1. First request fires → sets `loadingOptions=true`
2. Second click: condition `if (!dilemmaInput.trim()) return;` is false (input still exists), so executes
3. **Two API calls fire in parallel**
4. Two responses arrive
5. `setGeneratedOptions()` called twice → last one wins, but both were sent

**Why:** No guard preventing re-submission while request in-flight. `loadingOptions` state exists but isn't checked in the handler itself.

**Fix:** Add guard:
```javascript
const handleDilemmaSubmit = useCallback(async () => {
  if (!dilemmaInput.trim() || loadingOptions) return;  // ← add loadingOptions check
  setLoadingOptions(true);
  ...
}, [dilemmaInput, loadingOptions]);
```

---

### Issue #6: Critical — Stale Closure in Probe Generation useEffect
**File:** `components/shared/KeganPostDialogueProbe.tsx:78-194`
**Severity:** High

The `generateNextProbe` function has a stale closure bug:

```javascript
const generateNextProbe = async () => {
  if (currentProbeIndex >= PROBE_SEQUENCE.length) {  // ← reads currentProbeIndex
    await handleComplete();
    return;
  }
  setIsGenerating(true);
  const probeType = PROBE_SEQUENCE[currentProbeIndex];  // ← reads currentProbeIndex AGAIN
  ...
};

useEffect(() => {
  if (!showIntro && currentProbeIndex < PROBE_SEQUENCE.length && currentProbeIndex > 0) {
    generateNextProbe();
  }
}, [currentProbeIndex]);  // ← only depends on currentProbeIndex
```

**The problem:**
1. `generateNextProbe` is NOT wrapped in `useCallback`, so it's recreated every render
2. When it's called via `setTimeout(..., 1000)` on line 171 or 182, it captures the closure's `currentProbeIndex`
3. If user navigates away and back, or rapid state changes occur, the closure is stale
4. More critically: Line 191's dependency array doesn't include `generateNextProbe`, so the effect may not re-run when it should

**Attack:**
1. User completes first probe response
2. Code calls `setTimeout(() => { setCurrentProbeIndex(prev => prev + 1); }, 1000);`
3. Before timeout fires, user clicks "back" button
4. After timeout fires, `currentProbeIndex` is outdated value
5. Probe generation uses stale index

**Predicted failure:** Probe generates with wrong index or crashes

**Fix:** Wrap in useCallback with proper deps:
```javascript
const generateNextProbe = useCallback(async () => {
  if (currentProbeIndex >= PROBE_SEQUENCE.length) {
    await handleComplete();
    return;
  }
  ...
}, [currentProbeIndex, assessmentSession]);  // ← include deps

useEffect(() => {
  if (!showIntro && currentProbeIndex < PROBE_SEQUENCE.length && currentProbeIndex > 0) {
    generateNextProbe();
  }
}, [currentProbeIndex, generateNextProbe]);  // ← include generateNextProbe
```

---

### Issue #7: Missing Crisis Detection on Free-Text Input
**Files:**
- `components/wizards/KeganAssessmentWizard.tsx:50-52` (dilemma input)
- `components/wizards/KeganAssessmentWizard.tsx:64-66` (stress test response)

**Severity:** Medium (not Shadow/Spirit, but free-text allows crisis disclosure)

Kegan is a **Mind wizard**, but it accepts **two free-text inputs where users might disclose crisis**:
1. The personal dilemma (line 50-52)
2. The stress-test response (line 64-66)

**Example:** User describes: *"I can't stop thinking about killing myself to get out of this impossible choice between my family and my own identity."*

**Current behavior:** This passes through with NO `detectCrisisLevel()` call. No SafetyBanner rendered.

**Why:** Crisis detection is only documented for Shadow/Spirit wizards (CLAUDE.md), but free-text Likert-based input creates same risk as any vulnerability disclosure.

**Fix:** Add crisis detection:
```javascript
const handleDilemmaSubmit = useCallback(async () => {
  if (!dilemmaInput.trim()) return;

  // ADD: Crisis detection on user input
  const crisisLevel = detectCrisisLevel(dilemmaInput);
  if (crisisLevel === 'HIGH') {
    // Show banner and block progression
    return;
  }

  setLoadingOptions(true);
  ...
}, [dilemmaInput]);
```

And for stress test:
```javascript
const handleStressTestSubmit = useCallback(async () => {
  if (!stressTestResponse.trim()) return;

  // ADD: Crisis detection
  const crisisLevel = detectCrisisLevel(stressTestResponse);
  if (crisisLevel === 'HIGH') {
    setAnalysisError('Safety concern detected. Please reach out to support.');
    return;
  }
  ...
}, [stressTestResponse, ...]);
```

---

## Summary Table

| Issue | Rule | Type | File | Severity | Impact |
|-------|------|------|------|----------|--------|
| #1 | R2 | Prompt | keganService.ts:55-61 | Medium | AI returns template literally |
| #2 | R7 | Prompt | aiService.original.ts (3 files) | High | Voice loss in probes via fallback |
| #3 | R8 | Prompt | aiService.original.ts:1506-1546 | Medium | Archetype drift in assumptions |
| #4 | Design | Validation | aiService.original.ts (3 files) | Low-Med | No schema validation on generateText() |
| #5 | Design | Flow | KeganAssessmentWizard.tsx:111-120 | Medium | Double-submit → duplicate API calls |
| #6 | Design | Flow | KeganPostDialogueProbe.tsx:78-194 | High | Stale closure on probe generation |
| #7 | Design | Safety | KeganAssessmentWizard.tsx (lines 50,64) | Medium | Missing crisis detection on free-text |

---

## Priority Fixes

1. **#6 (High):** Fix stale closure in `KeganPostDialogueProbe` useEffect — can cause undefined behavior
2. **#2 (High):** Add R7 voice preservation to fallback probes — currently loses user language
3. **#5 (Medium):** Add in-flight guard to `handleDilemmaSubmit` — prevents duplicate API calls
4. **#7 (Medium):** Add crisis detection to free-text inputs — safety requirement
5. **#1 (Medium):** Fix R2 JSON template with concrete examples
6. **#3 (Medium):** Add R8 guard against archetype drift
7. **#4 (Low-Med):** Upgrade `generateText()` calls to use 3-tier fallback chain

---

## Testing Checklist

- [ ] Submit empty dilemma + verify user feedback (not silent return)
- [ ] Double-click dilemma submit button + verify only one API call fires
- [ ] Trigger probe AI timeout + verify fallback is specific, not generic
- [ ] Type high-stakes/crisis dilemma + verify SafetyBanner appears
- [ ] Complete all 3 probes rapidly + verify indices stay synchronized
- [ ] Restore wizard from localStorage draft with old schema + verify no crash
- [ ] Test with low-signal stress-test response (single word) + verify graceful handling
