# Schema Explorer Wizard - Complete Implementation Spec

**Status:** Ready for implementation (28 hours estimated)
**Date:** January 23, 2026
**Related:** Schema Reflection Wizard (already built, separate feature)

---

## Executive Summary

A **discovery-focused schema exploration experience** that guides users through scenarios, surfaces relevant schemas dynamically, and offers optional deepening through reflection + reframing.

**Key Difference from Schema Reflection Wizard:**
- Schema Reflection: User browses 7 schemas, picks ones that resonate
- **Schema Explorer:** User responds to 5-7 scenarios → system computes which schemas are active → surfaces results → optional deepening

---

## Architecture Overview

### State Machine
```typescript
type WizardState =
  | { step: 'invitation' }
  | { step: 'quick_start'; previousSchemas: SchemaSignal[] }
  | { step: 'scenarios'; current: number; responses: ScenarioResponse[] }
  | { step: 'reveal'; signals: SchemaSignal[] }
  | { step: 'deep_dive'; schema: SchemaType; signals: SchemaSignal[] }
  | { step: 'reflection'; schema: SchemaType; situationText: string; prompts: string[] }
  | { step: 'reframe'; schema: SchemaType; situationText: string; reframeText: string }
  | { step: 'closing'; schema: SchemaType; awarenessPrompt: string }
  | { step: 'complete' }
```

### Flow Diagram
```
First Time: INVITATION → SCENARIOS → REVEAL → DEEP DIVE → REFLECTION → REFRAME → CLOSING → COMPLETE

Return User: QUICK START →
             ├─ REVISIT_SCHEMA → DEEP DIVE → REFLECTION → REFRAME → CLOSING → COMPLETE
             ├─ EXPLORE_FRESH → SCENARIOS → REVEAL → ...
             └─ BROWSE_ALL → SCHEMA_LIBRARY (read-only)
```

---

## Component Structure (8 files)

```
components/wizards/SchemaExplorerWizard/
├── index.tsx                     # Main orchestrator (state machine)
├── steps/
│   ├── Invitation.tsx            # First-time hook (150 lines)
│   ├── QuickStart.tsx            # Return user options (200 lines)
│   ├── ScenarioPlayer.tsx        # 5-7 scenario carousel (250 lines)
│   ├── Reveal.tsx                # Animated schema surfacing (200 lines)
│   ├── DeepDive.tsx              # Schema education (300 lines)
│   ├── Reflection.tsx            # Journaling + optional LLM (250 lines)
│   ├── Reframe.tsx               # Perspective shift (150 lines)
│   └── Closing.tsx               # Awareness seed (100 lines)
├── components/
│   ├── ScenarioCard.tsx          # Single scenario display (80 lines)
│   ├── ResponseOption.tsx        # Tappable response (60 lines)
│   ├── SchemaRevealBar.tsx       # Animated signal bar (120 lines)
│   ├── ResonanceRating.tsx       # 5-point tap rating (80 lines)
│   └── PromptFadeIn.tsx          # Prompts fade-in (60 lines)
├── content/
│   ├── scenarios.ts              # 42 scenarios (600 lines)
│   ├── schemas.ts                # 7 schemas + paradoxes (400 lines)
│   └── awarenessPrompts.ts       # 3 per schema (150 lines)
├── hooks/
│   ├── useSchemaScoring.ts       # Signal computation (100 lines)
│   ├── useScenarioSession.ts     # Scenario selection (100 lines)
│   └── useSchemaSession.ts       # Full state management (150 lines)
├── utils/
│   └── scoringAlgorithm.ts       # Algorithm logic (150 lines)
└── __tests__/
    ├── scoringAlgorithm.test.ts
    ├── ScenarioPlayer.test.tsx
    └── SchemaExplorerWizard.integration.test.tsx

Total: ~4,000 lines of code
```

---

## Screen-by-Screen Specifications

### 1. Invitation Screen (First-Time Only)
**File:** `steps/Invitation.tsx`

```
┌──────────────────────────────────────────┐
│         Most of your emotional            │
│         reactions follow invisible        │
│         scripts written in childhood.     │
│                                          │
│         This takes about five minutes.    │
│         You might be surprised what       │
│         surfaces.                         │
│                                          │
│        [Enter the Mirror]                 │
│                                          │
│  "This isn't therapy. It's a mirror."     │
└──────────────────────────────────────────┘
```

**Logic:**
- Show only if `!hasCompletedExploration()` in localStorage
- Button click → `dispatch({ type: 'START' })` → move to Scenarios

---

### 2. Quick Start Screen (Return Users)
**File:** `steps/QuickStart.tsx`

Shows 3 buttons:
- **Revisit [Schema]** - Jump to DeepDive with previously surfaced schema
- **Explore Fresh** - New scenarios, see what surfaces today
- **Browse All** - Read about any schema (links to Schema Library)

**Logic:**
- Fetch previous session via `getPreviousSession(userId)`
- Show top-signaled schema from last session
- Each button triggers different action

---

### 3. Scenario Player (5-7 Scenarios)
**File:** `steps/ScenarioPlayer.tsx`

Each scenario shows:
- Scenario text (2-3 sentences)
- 4-5 response options (tappable buttons)
- "None of these resonate" option
- Progress indicator (e.g., "3 of 6")

**Interaction:**
- Tap response → highlight + auto-advance 400ms
- No back button (prevents gaming)
- "None of these" → skip, no schema signals

**Scenario Selection Algorithm:**
```typescript
function selectSessionScenarios(userId: string, count = 6): Scenario[] {
  const recent = getRecentScenarioIds(userId, 2)  // Last 2 sessions
  const available = ALL_SCENARIOS.filter(s => !recent.includes(s.id))

  if (available.length < count) {
    clearRecentScenarios(userId)
    return shuffle(ALL_SCENARIOS).slice(0, count)
  }

  return selectWithDomainVariety(available, count)
}

function selectWithDomainVariety(scenarios: Scenario[], count: number): Scenario[] {
  const shuffled = shuffle(scenarios)
  const selected: Scenario[] = []
  const domains = new Set<string>()

  // Ensure domain variety (max 2 per domain in first 3)
  for (const s of shuffled.slice(0, count * 2)) {
    if (selected.length >= count) break
    if (!domains.has(s.domain) || selected.length >= 3) {
      selected.push(s)
      domains.add(s.domain)
    }
  }

  return shuffle(selected)
}
```

---

### 4. The Reveal (Animated)
**File:** `steps/Reveal.tsx`

Shows top 3 schemas with animated bars:
```
Your responses echo...

◈ ABANDONMENT
  ████████████████░░░░  strong signal

◈ SELF-SACRIFICE
  ██████████░░░░░░░░░░  present

◈ DEFECTIVENESS
  ██████░░░░░░░░░░░░░░  faint echo
```

**Animation Sequence (2.5s total):**
1. Header fades in (0.3s)
2. Schema 1 bar grows (0.5s)
3. Pause (0.3s)
4. Schema 2 bar grows (0.5s)
5. Pause (0.2s)
6. Schema 3 bar grows (0.4s)
7. Footer fades in (0.3s)

**Signal Labels:**
- `>= 0.7` → "strong signal"
- `0.4-0.69` → "present"
- `0.2-0.39` → "faint echo"
- `< 0.2` → don't show

**Fallback:** If fewer than 2 schemas qualify, show: "No strong patterns surfaced this time. Try again another day, or browse schemas directly."

---

### 5. Deep Dive (Schema Education)
**File:** `steps/DeepDive.tsx`

Scrollable view showing:
- Schema icon + name
- "WHAT IT IS" section (4-5 sentences, no jargon)
- "HOW IT SHOWS UP" (3 bullets, relatable examples)
- "THE PARADOX" (1-2 sentences explaining contradiction)
- **Resonance Rating** (5 tap circles, 1-5 scale)
- Buttons: "Explore another pattern" / "Go deeper with this →"

**Key Content:**
- Every schema has a **Paradox** section (this is the hook)
- No clinical language
- Relatable, concrete examples

---

### 6. Reflection (Optional Journaling)
**File:** `steps/Reflection.tsx`

1. Prompt: "Think of a recent moment when this pattern might have been running."
2. Textarea for user to type (no minimum)
3. **After 50+ chars typed**, fade in 3 reflection questions:
   - Generated by LLM (optional) or static fallback
   - Curious, not clinical
   - Max 15 words each

**LLM Prompt Template:**
```
Schema: {schema_name}
User's situation: {first 200 chars of their text}

Generate 3 brief reflection prompts (under 15 words each) that help them explore this pattern in their specific situation. Be curious, not clinical. Don't interpret or diagnose.

Format: Return only the 3 prompts, numbered, no preamble.
```

**Buttons:**
- "Skip reflection" (can skip without writing)
- "Continue →" (enabled if typing >= 5 chars)

---

### 7. Reframe (Optional Perspective Shift)
**File:** `steps/Reframe.tsx`

1. "Would you like a different lens on what you wrote?"
2. If yes → show LLM-generated reframe:
   - References their specific situation
   - Names how schema interprets events
   - Offers alternative interpretation
   - Ends with a question
3. Optional follow-up: short response textarea

**LLM Prompt:**
```
Schema: {schema_name}
Schema description: {description}
User's situation: {their reflection text}

Provide a brief reframe (3-4 sentences) that:
1. References their specific situation
2. Names how the schema pattern might be interpreting events
3. Offers an alternative interpretation as a question
4. Does NOT give advice

Tone: Warm, curious, grounded.
Max: 100 words. Must end with a question.
```

**Constraints:**
- Never use "you should" or "try to"
- Always end with a question
- Max 100 words

---

### 8. Closing (Awareness Seed)
**File:** `steps/Closing.tsx`

Shows randomly selected awareness prompt specific to schema:

```
One thing to notice this week:

When you feel the urge to check if someone
still cares—just notice.

You don't have to do anything different.
Noticing is enough.

[Save & Complete]
```

**Awareness Prompts (3 per schema, randomly selected):**
- **Abandonment:** "When you feel the urge to seek reassurance—just notice." / "When silence feels threatening—pause and notice." / "When you want to check if they're upset—notice the impulse."
- **Self-Sacrifice:** "When you're about to say yes but feel resentment—notice." / "When your needs take the back seat—just notice." / "When you help but feel depleted—pause and notice."
- *[Continue for all 7 schemas]*

**Action:**
- Button click → Save to `integrated_insights` → redirect to complete screen

---

## Content Requirements

### 42 Scenarios (scenarios.ts)
Each scenario needs:
- `id: string`
- `domain: 'relationship' | 'work' | 'self' | 'family' | 'achievement'`
- `text: string` (2-3 sentences, relatable situation)
- `responses: Response[]` (4-5 options)
  - Each response has `id`, `text`, `schemas_signaled[]`, `weight`

**Schema Signaling Example:**
```typescript
{
  id: 'abandonment_01',
  text: 'Your partner seems quieter than usual.',
  responses: [
    {
      id: 'r1',
      text: 'What did I do wrong?',
      schemas_signaled: ['abandonment'],
      weight: 1.0
    },
    {
      id: 'r2',
      text: 'They\'re pulling away from me',
      schemas_signaled: ['abandonment', 'defectiveness'],
      weight: 0.8
    },
    {
      id: 'r3',
      text: 'I need to fix their mood',
      schemas_signaled: ['self_sacrifice'],
      weight: 0.6
    },
    {
      id: 'r4',
      text: 'They\'re hiding something',
      schemas_signaled: ['subjugation'],
      weight: 0.4
    },
    {
      id: 'r5',
      text: 'They probably just need space',
      schemas_signaled: [],  // Healthy response
      weight: 0.0
    }
  ]
}
```

**42 Total Scenarios Breakdown:**
- 8-10 relationship scenarios
- 8-10 work scenarios
- 8-10 self/achievement scenarios
- 8-10 family scenarios
- 4-6 miscellaneous

### 7 Schema Definitions (schemas.ts)
Each schema needs:
- `id: SchemaType`
- `plain_name: string`
- `what_it_is: string` (4-5 sentences)
- `how_it_shows_up: string[]` (3 bullets)
- `the_paradox: string` (1-2 sentences)
- `icon_type: string`

### 21 Awareness Prompts (awarenessPrompts.ts)
3 per schema, each 1-2 sentences about noticing vs. fixing.

---

## Data Model

```typescript
interface SchemaExplorerSession {
  id: string
  user_id: string
  auth_user_id: string | null
  timestamp: string
  type: 'schema_exploration'

  content: {
    version: 2

    // Scenario phase
    scenarios_shown: string[]  // IDs of 6 scenarios presented
    scenario_responses: {
      scenario_id: string
      response_id: string | null  // null = "none of these"
      schemas_signaled: SchemaType[]
      weight: number
    }[]

    // Reveal phase
    surfaced_schemas: {
      schema: SchemaType
      signal_strength: number  // 0-1
    }[]

    // Deep dive phase
    explored_schema: SchemaType
    resonance_rating: number  // 1-5

    // Reflection phase (optional)
    reflection_text: string | null
    reflection_prompts: string[]
    prompts_source: 'static' | 'llm'

    // Reframe phase (optional)
    reframe_requested: boolean
    reframe_text: string | null
    reframe_response: string | null

    // Closing
    awareness_prompt: string

    completed: boolean
    duration_seconds: number
  }
}
```

Saves to `integrated_insights` table (no new tables).

---

## Key Algorithms

### Signal Computation
```typescript
function computeSignals(responses: ScenarioResponse[]): SchemaSignal[] {
  const totals: Record<string, number> = {}

  for (const response of responses) {
    if (!response.response_id) continue  // skipped

    for (const schema of response.schemas_signaled) {
      totals[schema] = (totals[schema] || 0) + response.weight
    }
  }

  const strongThreshold = 3.0  // Max ~3 if all 6 scenarios signal same schema

  return Object.entries(totals)
    .map(([schema, total]) => ({
      schema: schema as SchemaType,
      strength: Math.min(total / strongThreshold, 1.0)
    }))
    .filter(s => s.strength >= 0.2)  // Hide very weak
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 3)  // Max 3 shown
}
```

### Session Selection
See **Step 3** section above for `selectSessionScenarios()`.

---

## Testing Checklist

- [ ] First-time flow (Invitation → Scenarios → Reveal → DeepDive → Reflection → Reframe → Closing)
- [ ] Return user flow (QuickStart options all work)
- [ ] Scenario selection (no repeats from last 2 sessions, domain variety)
- [ ] Signal computation (verify weights sum correctly)
- [ ] Animation (Reveal bar animations smooth, staggered correctly)
- [ ] Rating (1-5 tap rating records correctly)
- [ ] Reflection (LLM prompts appear after 50+ chars, static fallback works)
- [ ] Reframe (LLM reframe appears, never uses "you should")
- [ ] Awareness prompt (randomly selected, relevant to schema)
- [ ] Save (session persists to integrated_insights, appears in Insights Hub)
- [ ] Mobile (all screens responsive, touch targets 44px+)
- [ ] Edge cases (no schemas surface, user skips everything, LLM fails)

---

## Effort Breakdown

| Task | Hours |
|------|-------|
| Static content (42 scenarios + 7 schemas + 21 prompts) | 8 |
| Step components (8 files × 150-300 lines) | 6 |
| Scenario + reveal logic | 4 |
| LLM integration (reflection + reframe) | 3 |
| Save to integrated_insights | 2 |
| Hooks (state management) | 3 |
| Styling + animations | 4 |
| Testing + edge cases | 3 |
| Integration with WizardRoutes + Navigation | 2 |
| **Total** | **35 hours** |

(Conservative: 1 developer, 1 week + 1 day)

---

## Integration Checklist

- [ ] Add to WizardRoutes.tsx (lazy-loaded)
- [ ] Add to wizard sidebar/navigation
- [ ] Type definitions added to types.ts
- [ ] Service integration: save to integrated_insights
- [ ] localStorage for session selection cache
- [ ] Intelligence Hub auto-displays schema exploration sessions
- [ ] Mobile-responsive verified
- [ ] Accessibility: aria-labels, keyboard nav, focus management
- [ ] npm run type-check: PASS
- [ ] npm run build: SUCCESS

---

## Future Enhancements (Only If V1 Succeeds)

1. **Pattern Recognition:** Show trends from multiple sessions
2. **More Scenarios:** Expand to 60+ for better signal sensitivity
3. **Personalized Scenarios:** AI-generated scenarios based on user profile
4. **Schema Comparison:** Side-by-side comparison of surfaced schemas
5. **Coaching Integration:** Follow-up prompts from AI Coach after exploration
6. **Gamification:** "You've discovered X schemas this month" badges

---

## Notes for Developer

1. **Scenarios are the hardest part.** Writing 42 relatable situations with weighted responses takes care. Recommend batching: 10 at a time, test each with small user cohort.

2. **Signal weighting is non-obvious.** Current algorithm assumes ~3.0 threshold = "strong". May need tuning after user testing.

3. **LLM prompts should be tested independently.** Generate 20 examples, review for diagnostic language, clinical tone, or bad recommendations before shipping.

4. **Animation is visual hook.** Reveal bar animations make or break perceived quality. Test with 30+ FPS target on mid-range phones.

5. **Deep Dive paradox section is the insight.** Don't skimp on writing here. This is where "aha moments" happen.

6. **Consider A/B testing** reflection vs. no reflection on adoption. Not everyone wants to journal; optional path important.

---

## Related Features

- **Schema Reflection Wizard** (already built): User browses 7 schemas, picks ones that resonate, journals about top one
- **Intelligence Hub**: Auto-displays schema exploration sessions, cross-references
- **AI Coach**: Can reference schemas in conversations

---

**Ready for implementation. Ask clarifying questions before starting.**
