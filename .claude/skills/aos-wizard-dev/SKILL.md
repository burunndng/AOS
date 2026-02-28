---
name: aos-wizard-dev
description: Build and audit AOS Integral Life Practice wizards — 36 guided practice tools across Body/Mind/Shadow/Spirit modules with shared patterns, service layer integration, and draft persistence.
---

# AOS Wizard Development

AOS wizards are the core user experience — guided developmental practices across 4 ILP modules. Each wizard follows a consistent architecture with shared components, service layer integration, localStorage persistence, and optional AI insight generation.

## When to Use This Skill

- Creating a new wizard from scratch
- Auditing an existing wizard for quality and compliance
- Adding steps or modifying AI prompts in a wizard
- Debugging wizard state or draft persistence issues
- Integrating a wizard with the Intelligence Hub

## Core Architecture

### Wizard Architecture Flow

```
User opens wizard
    ↓
useWizardDraft loads from localStorage (aura-*)
    ↓
WizardFrame wraps content (header/footer/progress)
    ↓
User completes steps (3-12, depending on practice)
    ↓
Wizard completion → Optional: insightGenerator.ts
    ↓
IntegratedInsight → Supabase + localStorage fallback
    ↓
Session saved to wizard_sessions table
```

### Module Organization

| Module | Wizards | Accent Color |
|--------|----------|--------------|
| **Mind** | 15 tools (SubjectObject, PolarityMapper, KeganAssessment, etc.) | Amber |
| **Shadow** | 8 tools (IFS, ShadowJournaling, ThreeTwoOne, etc.) | Purple |
| **Body** | 9 tools (Bioenergetics, Meditation, JhanaTracker, etc.) | Emerald |
| **Spirit** | 9 tools (StatesTraining, ContemplativeInquiry, TreeOfLife, etc.) | Teal |

**Critical constraints:**
- All wizards lazy-loaded via `WizardRoutes.tsx`
- All types in `types.ts` — single source of truth, never define locally
- No DB calls from components — always go through service layer
- localStorage keys MUST be prefixed `aura-*`
- All hooks must be declared BEFORE any early return

## Project Structure

```
components/
├── wizards/                  # 42 wizards total (36 main + 6 utility/sub)
│   ├── [WizardName].tsx      # Main wizard component
├── shared/
│   ├── WizardFrame.tsx        # All wizards wrap with this
│   ├── WizardErrorBoundary.tsx
│   └── WizardStep.tsx
services/
├── ai/
│   └── wizardSchemas.ts      # Zod schemas — single source
├── insightGenerator.ts        # Per-wizard insight generation
└── insightDatabaseService.ts  # Save/fetch insights
hooks/
└── useWizardDraft.ts         # Draft persistence hook
types.ts                     # ALL wizard types
constants.ts                 # Practice definitions (do NOT modify)
```

## Protected Files (Ask Before Modifying)

- `types.ts` — 500+ imports depend on this. Changing wizard types affects everything.
- `constants.ts` — Practice data. Changes affect 36 wizards.
- `App.tsx` — App bootstrap. Only touch for routing/auth changes.
- `services/intelligenceHub.ts` — AI orchestration. Changes ripple to all wizards.
- `services/aiService.ts` — AI function re-exports.

## Code Style & Conventions

### Canonical Wizard Pattern

```typescript
import React, { useState, useRef } from 'react';
import { useWizardDraft } from '../hooks/useWizardDraft';
import { generateInsight } from '../services/insightGenerator';
import type { MindToolType } from '../types';

export const MyWizard: React.FC = () => {
  // ALL hooks must come first, before any early return
  const [step, setStep] = useState(1);
  const [input, setInput] = useState('');
  const draftKey = 'aura-my-wizard-draft';
  const { draft, saveDraft, clearDraft } = useWizardDraft(draftKey);

  // Early returns AFTER all hooks
  if (!isOpen) return null;

  const handleSubmit = async () => {
    try {
      const insight = await generateInsight({
        mindToolType: 'my-wizard' as MindToolType,
        userInput: input,
      });
      saveDraft({ step, input });
    } catch (error) {
      console.error('Wizard submission failed:', error);
    }
  };

  return (
    <WizardFrame
      title="My Wizard"
      currentStep={step}
      totalSteps={5}
      module="mind"
    >
      {/* Wizard content */}
    </WizardFrame>
  );
};
```

### Import Order

```typescript
// 1. External libraries
import React, { useState, useEffect } from 'react';
import { z } from 'zod';

// 2. Services (AI, DB, utilities)
import { generateInsight } from '../services/insightGenerator';
import { saveWizardSession } from '../services/insightDatabaseService';

// 3. Components
import { WizardFrame } from '../components/shared/WizardFrame';

// 4. Hooks
import { useWizardDraft } from '../hooks/useWizardDraft';

// 5. Types
import type { IntegratedInsight, MindToolType } from '../types';

// 6. Constants
import { practices } from '../constants';
```

### Error Handling Pattern

```typescript
const handleSubmit = async () => {
  try {
    // Primary operation
    const result = await someAsyncOperation();
    handleSuccess(result);
  } catch (error) {
    // Log for debugging
    console.error('Operation failed:', error);

    // User-facing error state
    setError(error instanceof Error ? error.message : 'Unknown error');

    // Graceful fallback — wizard still works without AI
    setFallbackMode(true);
  }
};
```

## Domain-Specific Patterns

### Draft Persistence Pattern

All wizards use `useWizardDraft` for localStorage persistence:

```typescript
const draftKey = 'aura-my-wizard-draft'; // ALWAYS prefix aura-*
const { draft, saveDraft, clearDraft } = useWizardDraft(draftKey);

// Save on every step change
useEffect(() => {
  saveDraft({ step, input });
}, [step, input]);

// Clear draft on completion
const handleComplete = async () => {
  await submitWizard();
  clearDraft();
};
```

**Gotcha:** History arrays auto-trim at 75 sessions. Don't assume unlimited history.

### Insight Generation Pattern

Only wizards where pattern detection adds value generate insights:

```typescript
import { generateInsight } from '../services/insightGenerator';
import type { MindToolType } from '../types';

const handleComplete = async () => {
  const insight = await generateInsight({
    mindToolType: 'shadow-journaling' as MindToolType,
    userInput: userResponse,
    practiceId: practices.shadow['shadow-journaling'].id,
  });

  // Insight is auto-saved to Supabase + localStorage fallback
};
```

**Utility wizards skip insight generation** — workout generators, export tools, etc. don't need pattern detection.

### Wizard Schemas Pattern

Zod schemas live in `services/ai/wizardSchemas.ts` — import, don't redefine:

```typescript
import { myWizardSchema } from '../services/ai/wizardSchemas';
import { callGrokThenAIJson } from '../services/ai/aiCore';

const result = await callGrokThenAIJson(
  MY_WIZARD_PROMPT,
  myWizardSchema
);
```

**Gotcha:** Some wizards define LOCAL schemas. Check wizard file first before assuming shared schema exists.

## AI Prompt Rules (Critical)

### JSON Template Gotchas

```typescript
// ❌ WRONG — model returns literal string "0.0-1.0"
const PROMPT_BAD = `
{
  "bodyScore": 0.0-1.0,
  "totalMinutes": number
}
`;

// ✅ RIGHT — concrete example values
const PROMPT_GOOD = `
{
  "bodyScore": 0.65,
  "totalMinutes": 115
}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
`;
```

### Schema Field Matching

```typescript
// Zod schema
export const myWizardSchema = z.object({
  bodyScore: z.number().min(0).max(1),
  avoidancePattern: z.string().optional(),
});

// Prompt must EXACTLY match field names
const PROMPT = `
{
  "bodyScore": 0.7,           // ✅ matches "bodyScore"
  "avoidancePattern": "..."     // ✅ matches "avoidancePattern"
}
`;

// ❌ "avoidance_pattern" causes ZodError
```

### Verify Prompt Usage

Before editing a prompt, grep the wizard file:

```bash
# Check if wizard actually imports and uses the prompt
grep -n "MY_WIZARD_PROMPT" components/wizards/MyWizard.tsx
```

**Real bug:** `CONTEMPLATIVE_INQUIRY_PROMPT` was edited for 2 sessions before discovering wizard uses inline prompt.

## Wizard Step Structure

### Minimum Practice Arc (4+ steps)

```typescript
// Step 1: Context/Setup
// Why this practice, what to expect

// Step 2-N: Core Practice
// The actual developmental exercise (60-80% of wizard)

// Step N-1: Integration
// What did you notice? How does this connect to your life?

// Step N: Next Steps
// Suggested follow-up practices, cross-module connections
```

**Never:** A wall-of-text "intro step" with no user input — that's a loading screen, not a wizard step.

### Responsive Pattern

```typescript
<div className="p-2 sm:p-3 text-xs sm:text-sm">
  <h2 className="font-serif text-lg sm:text-xl">Title</h2>
</div>
```

- Use `dvh` not `vh` for mobile viewport
- Minimum 44px touch targets (WCAG 2.1 AA)

## Build & Deployment

- **Build:** `npm run build` — MUST pass before commit
- **Test:** `npm run test` — minimum: happy path + one error case
- **Deploy:** Vercel auto-deploys from GitHub to https://auraos.space

## Known Gotchas & Debugging

### Gotcha 1: Wizard Uses Local Schema

**Problem:** Edited shared schema but wizard defines it locally.

**Solution:** Check wizard file first. If schema is defined inline, edit there. Don't assume all wizards use `wizardSchemas.ts`.

### Gotcha 2: JSON Prompt Returns Literal Strings

**Problem:** Model returns `"0.0-1.0"` as a string, not a number.

**Solution:** Use concrete example values, never ranges or type names in JSON templates.

### Gotcha 3: Draft Key Not Prefixed

**Problem:** `useWizardDraft('my-draft')` → localStorage collision risk.

**Solution:** Always prefix: `'aura-my-wizard-draft'` — enforced convention.

### Gotcha 4: Hooks After Early Return

**Problem:** `if (!isOpen) return null;` before `useState` — React error.

**Solution:** ALL hooks first, THEN early returns:

```typescript
const [state, setState] = useState(null);  // ✅ hooks first
if (!isOpen) return null;                  // ✅ then early return
```

### Gotcha 5: Component DB Calls

**Problem:** `supabase.from('wizard_sessions')` in component body.

**Solution:** Always use service layer: `saveWizardSession()` from `insightDatabaseService.ts`.

## Decision Authority

| Just Do It | Ask First |
|------------|-----------|
| Fix component bugs, add wizard steps, update prompts | Change wizard types in types.ts, modify shared schemas, add new AI functions |
| Add localStorage keys, update draft persistence | Modify constants.ts (practice definitions), change Intelligence Hub integration |

## Quick Reference Checklist

- [ ] Use `WizardFrame` wrapper
- [ ] Import types from `types.ts` (don't define locally)
- [ ] Prefix localStorage keys with `aura-*`
- [ ] ALL hooks before early returns
- [ ] JSON prompts use concrete example values
- [ ] Prompt ends with "CRITICAL: Respond with ONLY valid JSON:"
- [ ] Field names match Zod schema exactly
- [ ] Verify prompt is actually used (grep wizard file)
- [ ] Responsive classes: `text-xs sm:text-sm`, `dvh` units
- [ ] Touch targets ≥ 44px
- [ ] Run `npm run build` before commit
- [ ] Test happy path + one error case
