# AQAL Phenomenon Mapper — Design Spec

**Date:** 2026-03-26
**Module:** Mind (amber/gold — `oklch(0.72 0.16 75deg)`)
**Route:** `phenomenon-mapper`
**Draft key:** `aura-draft-phenomenon-mapper`
**Icon:** `TesseractIcon` (4D geometry → 4 quadrants)
**Wizard type (insight registry):** `PhenomenonMapper`

---

## Context

AQAL's four-quadrant model (I/IT/WE/ITS) is one of Wilber's most powerful analytical lenses, but it remains abstract for most users until they apply it to something concrete. This wizard creates an interactive ritual where users place phenomena — aspects of a situation, challenge, or concept — into the four quadrants, then receive AI-generated counter-perspectives and Socratic probing. The result: tetra-arising becomes *felt*, not just intellectually understood. Serves both ILP practitioners examining real personal situations and users learning AQAL as a framework.

---

## Screen Flow (8 Steps)

| Step | Name | Description |
|------|------|-------------|
| 1 | `INTRO` | Mode selection (Learning vs Practice) + framing |
| 2 | `SOURCING` | 3-path entry: curated library / describe for AI / type own |
| 3 | `CARD_REVIEW` | Review/edit 4–6 generated cards before mapping begins |
| 4 | `PLACEMENT` | *(Loop: runs once per card)* Pick quadrant + type reasoning |
| 5 | `MAP_REVIEW` | Full 2×2 overview of all placements; tap to revisit |
| 6 | `AI_CHALLENGE` | AI highlights 2–3 counter-placements / reductionism risks |
| 7 | `SOCRATIC` | Optional: 3–5 turn dialogue probing the richest tension |
| 8 | `SYNTHESIS` | Tetra-arising synthesis + save to Intelligence Hub |

---

## Data Model

All types added to `types.ts`:

```typescript
type Quadrant = 'UL' | 'UR' | 'LL' | 'LR';
type PhenomenonSource = 'library' | 'ai' | 'manual';
type MapperMode = 'learning' | 'practice';
type SourcingMethod = 'library' | 'ai' | 'manual';

interface PhenomenonCard {
  id: string;
  name: string;
  description?: string;
  source: PhenomenonSource;
}

interface PhenomenonPlacement {
  cardId: string;
  quadrant: Quadrant;
  reasoning: string;
}

interface AIChallengeItem {
  cardId: string;
  counterQuadrant: Quadrant;
  challenge: string;
  reductionismType?: string; // e.g. "subtle reductionism", "flatland"
}

interface SocraticMessage {
  role: 'user' | 'ai';
  content: string;
}

interface PhenomenonMapperDraft {
  mode: MapperMode | '';
  sourcingMethod: SourcingMethod | '';
  selectedLibraryTopic: string;
  seedDescription: string;
  cards: PhenomenonCard[];
  placements: PhenomenonPlacement[];
  currentCardIndex: number;
  aiChallenges: AIChallengeItem[];
  socraticHistory: SocraticMessage[];
  synthesis: string;
}

// Session type for insight pipeline
interface PhenomenonMapperSession {
  mode: MapperMode;
  topic: string;
  cards: PhenomenonCard[];
  placements: PhenomenonPlacement[];
  aiChallenges: AIChallengeItem[];
  socraticHistory: SocraticMessage[];
  synthesis: string;
  completedAt: string;
}
```

---

## Curated Library Topics (initial set, ~8 topics)

Covers personal, relational, and systemic phenomena across learning and practice contexts:

- Burnout at work
- A difficult relationship
- Grief or loss
- Climate grief
- Social anxiety
- Creative block
- Political conflict
- Physical illness or chronic symptoms

Each topic seeds AI card generation (no pre-authored cards — AI always generates fresh cards from the topic name).

---

## AI Calls (4 total)

All use `callGrokThenAIJson()` from `services/ai/aiCore.ts`. Schemas added to `services/ai/wizardSchemas.ts`.

### 1. `generatePhenomenonCards(topic: string, mode: MapperMode)`
- **Input:** topic description + mode context
- **Output:** `{ cards: PhenomenonCard[] }` — 4–6 cards
- **Prompt guideline:** Cards should span multiple scales (personal/relational/systemic). Each card is a noun phrase naming a dimension of the phenomenon.
- **Fallback:** If AI fails, show 4 generic dimension prompts (inner experience / body response / relational dynamic / systemic force)

### 2. `generateMapChallenges(cards, placements)`
- **Input:** all cards + user placements + reasoning text
- **Output:** `{ challenges: AIChallengeItem[] }` — 2–3 items
- **Prompt guideline:** Flag the most interesting tensions: cards that could plausibly sit in 2+ quadrants, reductionism risks (e.g., collapsing UL into UR), missing quadrant perspectives, tetra-arising insights
- **Fallback:** Empty array — skip to synthesis

### 3. `generateSocraticProbe(placements, challenges, history)`
- **Input:** full map + challenge context + conversation history
- **Output:** `{ probe: string }` — one question per turn
- **Prompt guideline:** Pick the richest unresolved tension from challenges; ask the question that most destabilizes easy answers. Never summarize. Always end with a question.
- **Fallback:** "What would change in your understanding if you held all four quadrants simultaneously?"

### 4. `generateTetrarArisingSynthesis(cards, placements, challenges, dialogue)`
- **Input:** complete session data
- **Output:** `{ synthesis: string, keyInsight: string }` — 150–250 word synthesis + one-sentence key insight
- **Prompt guideline:** Reveal the tetra-arising — how all four quadrants co-arise and condition each other. Name at least one non-obvious connection. Close with what this integral view makes possible.

---

## Component Structure

**Main file:** `components/wizards/PhenomenonMapperWizard.tsx`

Sections within the file:
- `PhenomenonMapperWizard` — root component, step state machine, draft management
- `IntroScreen` — mode selection
- `SourcingScreen` — 3-path entry UI (library grid / description textarea / card builder)
- `CardReviewScreen` — editable card list (rename / remove / add)
- `PlacementScreen` — single card placement (quadrant selector 2×2 grid + reasoning textarea)
- `MapReviewScreen` — visual 2×2 overview with placed card chips; tap to re-enter placement
- `AIChallengeScreen` — rendered challenge list with counter-quadrant callouts
- `SocraticScreen` — simple chat-style UI (3–5 turns, skip anytime)
- `SynthesisScreen` — synthesis text + key insight + save CTA

No sub-files — single wizard file following FourQuadrantCatalystWizard pattern.

---

## Integration Points

### Wizard Registry
- `components/WizardRoutes.tsx` — add lazy import + route `phenomenon-mapper`
- `components/tabs/MindToolsTab.tsx` — add practice card (icon: `TesseractIcon`)
- `constants.ts` — add `PhenomenonMapper` to `WIZARD_INSIGHT_POLICY.interactive`

### Insight Pipeline
- `services/insightGenerator.ts` — add `'PhenomenonMapper'` to `InsightGenerationInput.wizardType` union
- `services/priorInsightContext.ts` — add `'phenomenon'` / `'quadrant'` / `'tetra'` to `isPhenomenonMapperModality()` check

### Types
- `types.ts` — add all types defined above

### AI Schemas
- `services/ai/wizardSchemas.ts` — add 4 Zod schemas: `phenomenonCardsSchema`, `mapChallengesSchema`, `socraticProbeSchema`, `tetrarArisingSynthesisSchema`

---

## Key Patterns to Follow

| Pattern | Source file |
|---------|-------------|
| Step state machine | `FourQuadrantCatalystWizard.tsx` |
| Draft auto-save | `hooks/useWizardDraft.ts` |
| AI call with Zod fallback | `services/ai/aiCore.ts` → `callGrokThenAIJson()` |
| WizardFrame container | `components/shared/WizardFrame.tsx` |
| Insight registration | `services/insightGenerator.ts` |
| Module accent (amber) | `accentColor="amber"` on WizardFrame |

---

## Verification

1. **Build check:** `npm run build` — must be clean after each file touched
2. **Wizard renders:** Navigate to `/phenomenon-mapper`, complete all 8 screens without crash
3. **AI calls fire:** Check browser console for `callGrokThenAIJson` calls at steps 3, 6, 7, 8
4. **Draft persists:** Reload mid-session, confirm cards + placements survive
5. **Insight saved:** Complete wizard, check Intelligence Hub for `PhenomenonMapper` insight entry
6. **No Lucide icons:** Grep changed files for `lucide-react` — must return empty
7. **Mind tab card appears:** Open Mind tab, confirm `TesseractIcon` card renders without error
