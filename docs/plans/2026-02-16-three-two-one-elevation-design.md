# 3-2-1 Shadow Work Wizard - Elevation Design

## Diagnosis

Current wizard is functional but therapeutically shallow:
- Dialogue step allows 1 exchange then users move on (should be 3-5 minimum)
- Perspectival shifts (3rd→2nd→1st) are jarring with no somatic transition
- Summary is a dead end - no pattern tracking across sessions
- Everything feels rushed - users need more guidance at each step
- Experienced practitioners want to skip scaffolding

## Design: 7 Changes

### 1. COMPACT MODE TOGGLE (Onboarding)
- "I know the 3-2-1 process" checkbox on onboarding
- When ON: skip psychoeducation text, show minimal step headers
- When OFF (default): full guidance with "why this matters" boxes at each step
- Persisted in localStorage via draft

### 2. DEEPER DIALOGUE ARC (Talk To It)
- **Minimum 3 exchanges** before Next button enables
- AI tracks conversation arc: Opening → Exploring → Approaching Gift → Gift Revealed
- Show subtle progress indicator: "Dialogue depth: Exploring..." → "Approaching the gift..."
- After 3+ exchanges, show green "Ready to move on" indicator
- AI prompts shift: early = open questions, middle = probing intention, late = naming the gift
- Add a "The quality wants to say something" button that triggers unprompted AI response

### 3. SOMATIC TRANSITIONS (Between Steps)
- 10-second breathing pause between Face It → Talk To It and Talk To It → Be It
- Simple animation: expanding/contracting circle with "Take a breath. Let the perspective shift settle."
- Skip button available (respects user autonomy)
- For Be It specifically: guided body scan micro-prompt before the "I am..." statement

### 4. RICHER FACE IT (Step 2)
- Add "Intensity" slider (1-10) for how strongly this triggers you
- Add textarea instead of single input for objective description (people need space to write)
- Auto-generate AI reflection after ALL three fields filled (not just objective description)
- Add: "Where else in your life does this pattern show up?" as a dedicated field

### 5. RICHER BE IT (Step 4)
- Change "I am..." from input to textarea (embodiment needs space)
- Auto-trigger somatic guidance (don't make user click a button - the body check-in IS the step)
- Add "What do you notice shifting?" reflection field after somatic guidance
- Add emotional intensity slider: "How does it feel to BE this quality?" (1-10, with labels: Uncomfortable → Powerful)

### 6. ENHANCED SUMMARY (Step 7)
- Split into sections: Journey Map showing the arc (trigger → observation → dialogue → embodiment → integration)
- Show key quotes from the dialogue transcript
- AI generates: "Shadow Gift Discovered" - one-line crystallization
- AI generates: "Watch For" - when this shadow might re-emerge
- "Add to Shadow Journal" button → saves structured insight to IntegratedInsights
- Show related patterns from past sessions if sequenceContext exists

### 7. TRIGGER DESCRIPTION EXPANSION (Step 1)
- After naming trigger (1-2 words), add textarea: "Describe the situation that brought this up"
- Add: "Who or what does this remind you of?" (helps locate projection source)
- Both optional but guided with placeholder text

## Type Changes (types.ts)

```typescript
// Add to FaceItAnalysis:
  intensityRating?: number; // 1-10
  patternRecurrence?: string; // "Where else does this show up?"

// Add to EmbodimentAnalysis:
  intensityRating?: number; // 1-10 how it feels to BE this
  shiftNoticed?: string; // "What do you notice shifting?"

// Add to ThreeTwoOneSession:
  triggerSituation?: string; // Expanded description
  triggerReminder?: string; // "Who does this remind you of?"
  shadowGift?: string; // AI-generated crystallization
  watchFor?: string; // AI-generated re-emergence warning
  dialogueDepth?: number; // Number of exchanges
  compactMode?: boolean;
```

## AI Service Changes (aiService.original.ts)

1. **Enhanced generateSocraticProbe**: Add `dialoguePhase` parameter ('opening'|'exploring'|'approaching'|'gift'). Prompt shifts based on phase.
2. **New generateShadowGift**: One-line crystallization of the shadow's gift from full session data.
3. **New generateWatchFor**: 1-2 sentences about when this shadow pattern might re-emerge.
4. **Enhanced generateReflectiveProbe**: Auto-trigger for Face It (after all fields), not user-initiated.

## UI Polish

- All inputs → textareas for fields that need space (objective description, embodiment, integration)
- Purple accent throughout (Shadow module color)
- Step headers: add subtle icon + perspective label (Eye for 3rd, Ear for 2nd, Hand for 1st, Heart for Integration)
- Dialogue bubbles: larger max-width, better contrast
- Loading states: step-specific messages ("Listening to the shadow...", "Feeling into the body...")

## Implementation Order

1. Type changes (types.ts) - foundation
2. AI service additions (aiService.original.ts) - new functions
3. Wizard component rewrite (ThreeTwoOneWizard.tsx) - all UI changes
4. Build verify
