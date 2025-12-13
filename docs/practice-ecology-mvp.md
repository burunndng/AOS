# Practice Ecology Learning Tab — MVP Specification

**Status:** Locked for MVP build  
**Location:** Learning group navigation (between Integral History and Metamodern Bridge Builder)  
**Target Release:** Practice Ecology heatmap MVP  
**Design References:** `IntegralTheory.tsx` collapsible sequencing + `MetamodernBridgeBuilder.tsx` matrix interaction patterns documented in `CLAUDE.md`

---

## 1. Intent & Constraints

- Give learners a **single-glance view** of how staple practices touch the four AQAL quadrants without overwhelming them with personalization or AI logic.  
- Operate as a **static teaching artifact**: one curated dataset (5–8 practices) that never changes per user for MVP.  
- Communicate **intensity as qualitative emphasis** (0–3) inside a **single-color heatmap** so users perceive balance, not competition between quadrants.  
- Follow Learning tab conventions: top-orientation panel with disclaimers, progressive disclosure via collapsible sections, card framing, and focusable grid controls per `CLAUDE.md` guidance.  
- Ship quickly; defer advanced choreography (recipes, cross-quadrant arrows, personalization) to V2+.

---

## 2. Experience Flow (Desktop First)

### 2.1 Orientation & Disclaimers Panel

Use the same CollapsiblePanel shell as Integral Theory's hero section:
- **Panel Title:** "How to Read Practice Ecology"
- **Content Blocks:**
  1. *Context:* brief paragraph on why quadrants matter for practice selection.
  2. *Disclaimer bullets (required copy hooks):*
     - "This heatmap is **illustrative**, not a prescription."
     - "Intensity scores describe **relative emphasis**, not overall efficacy." 
     - "Your nervous system, coach, or medical team takes priority over this diagram." 
     - "Practices can shift over time; this snapshot reflects a typical configuration."
  3. *Call-to-action text:* "Explore the grid below and select any practice to see quadrant effects." 
- Styling: gradient backdrop + iconography consistent with other Learning tabs (use `Sparkles` or `Activity` icon already in Hero panels). Ensure copy length ~120–150 words total.

### 2.2 Practice Intensity Heatmap Panel

- **Layout:** four-column table (one column per AQAL quadrant) × N practice rows (5–8). Keep header row sticky for horizontal scroll on mobile.  
- **Color:** single hue ramp (e.g., teal → deep cyan) with opacity/brightness variations for scores 0–3. Use Tailwind `bg-cyan-900/10` … `bg-cyan-500` to stay on-brand.  
- **Dataset:** static array defined in `practiceEcologyData.ts`; each row renders automatically.  
- **Interaction:** each cell is a focusable `<button>` with `aria-pressed` state reflecting current selection; clicking anywhere in the practice row (row header or cell) loads the detail panel.

### 2.3 Detail Panel (Pinned Sidebar or Inline Drawer)

- Show once a practice or specific quadrant cell is selected.  
- **Contents:**
  - Practice name + short description (1 line).  
  - Quadrant badges (I / IT / WE / ITS) with intensity numbers.  
  - For the active quadrant, display a 2–3 sentence effect description pulled from data (ex: "UL: Strengthens interoceptive awareness by syncing breath and imagery").  
  - Secondary list: "When to try" + "What to watch for" (optional arrays from data).  
- Behavior: selecting a different quadrant cell updates the detail copy without collapsing panel.

### 2.4 Mobile & Small Viewports

- Replace the full matrix with a horizontal scroll container (`overflow-x-auto`) that keeps quadrant headers pinned left and allows swipe navigation, **or** stack each practice as its own card containing four mini heat blocks.  
- Selection state must remain keyboard reachable: ensure `tabindex=0` on cells/cards, visible focus ring, and `aria-label` describing "Practice Name — Quadrant — intensity n out of 3".  
- Detail panel becomes an accordion that opens beneath the tapped card.

---

## 3. Content & Data Modeling

### 3.1 Intensity Scale Semantics (0–3)

| Score | Label         | Meaning in copy                                                                 |
|-------|---------------|----------------------------------------------------------------------------------|
| 0     | Not expressed | Practice rarely touches that quadrant; display muted cell, but keep selectable. |
| 1     | Light touch   | Gentle influence or indirect benefit.                                            |
| 2     | Primary lane  | Deliberate, noticeable engagement of that quadrant.                              |
| 3     | Core driver   | Quadrant is the central arena of transformation for this practice.               |

Notes:
- Always show numeric badge inside cell for clarity (`0`, `1`, `2`, `3`).  
- Provide tooltip text: "Intensity 2 (Primary lane) in Lower-Left quadrant" for screen readers + hover.

### 3.2 Static Practice Set (MVP)

Example curated list (final copy lives in data file):

| Practice ID        | Display Name                | Short Summary                                       | UL | UR | LL | LR |
|--------------------|-----------------------------|-----------------------------------------------------|----|----|----|----|
| `resonant-breath`  | Resonant Breath Check-in    | 6-breath cadence to tone vagal rhythm.              | 3  | 1  | 0  | 0  |
| `somatic-microset` | Somatic Micro-Set Circuit   | 5-minute strength + shaking micro-practice.         | 1  | 3  | 0  | 1  |
| `shadow-journal`   | Shadow Integration Journal  | 3-2-1 style writing sprint.                         | 3  | 0  | 1  | 0  |
| `auth-relating`    | Authentic Relating Mini-Lab | 10-minute curiosity loop with a partner.            | 2  | 0  | 3  | 1  |
| `systems-sprint`   | Systems Mapping Sprint      | Quick causal-loop sketch of the issue at hand.      | 1  | 1  | 2  | 3  |
| `forest-immersion` | Forest Immersion Walk       | Slow walk with sensory prompts + reciprocity cues.  | 2  | 2  | 1  | 2  |

- Keep the list to **6 practices** for readability; can expand to 8 later without layout changes.  
- Each practice also stores `effects` copy for every quadrant (detail view).  
- Additional optional metadata: `bestFor` (strings) and `cautions`. Use only if they enhance the detail panel.

### 3.3 Data Structure (`practiceEcologyData.ts`)

```typescript
// types.ts
export type QuadrantKey = 'upperLeft' | 'upperRight' | 'lowerLeft' | 'lowerRight';
export type IntensityScore = 0 | 1 | 2 | 3;

export interface PracticeEcologyEntry {
  id: string;
  name: string;
  summary: string; // 1 sentence shown in detail panel
  modalityTag: 'body' | 'mind' | 'shadow' | 'relational' | 'systems' | 'nature';
  intensities: Record<QuadrantKey, IntensityScore>;
  effects: Record<QuadrantKey, string>; // 1–2 sentences per quadrant
  whenToUse?: string[]; // bullet list
  watchFors?: string[]; // caution copy
}
```

```typescript
// data/practiceEcologyData.ts
import type { PracticeEcologyEntry } from '../types';

export const practiceEcologyEntries: PracticeEcologyEntry[] = [
  {
    id: 'resonant-breath',
    name: 'Resonant Breath Check-in',
    summary: 'Six-second inhale/exhale cadence to stabilize vagal tone.',
    modalityTag: 'mind',
    intensities: {
      upperLeft: 3,
      upperRight: 1,
      lowerLeft: 0,
      lowerRight: 0,
    },
    effects: {
      upperLeft: 'Centers interoceptive awareness and emotional labeling.',
      upperRight: 'Lightly entrains respiratory rhythm and HRV.',
      lowerLeft: 'Invite partner reflection prompts only if needed.',
      lowerRight: 'No systemic change focus for MVP.',
    },
    whenToUse: ['Pre-meeting regulation', 'Bookending intense work'],
    watchFors: ['Skip if feeling faint or dizzy'],
  },
  // ...five more entries following the table above
];
```

Implementation notes:
- Keep data file under `/data/` to match other Learning tabs.  
- Import into the PracticeEcology component and memoize when rendering.

---

## 4. Interaction & Accessibility Requirements

- **Keyboard grid:** arrow keys move focus between cells; `Enter`/`Space` selects and opens detail panel. Manage focus similar to `BridgeMatrix.tsx` (Metamodern tab).  
- **ARIA labels:** `aria-label="Resonant Breath — Upper-Left quadrant — intensity 3 out of 3"`.  
- **Responsive:** grid collapses into cards at `<1024px`; each card exposes four fixed-width cells with the same keyboard support.  
- **Announcements:** upon selection, send polite live region update "Showing Upper-Left effects for Resonant Breath".  
- **No animations longer than 300ms** to keep screen readers in sync.

---

## 5. Technical Implementation Notes

- Component hierarchy mirrors other Learning tabs:
  - `PracticeEcology.tsx` (lazy-loaded, registered in App routes + Nav).  
  - `PracticeEcologyHeatmap.tsx` (grid) and `PracticeEcologyDetailPanel.tsx` for clarity if file grows.  
- Reuse `CollapsiblePanel` styles defined for Integral Theory hero to ensure visual parity.  
- Loading states unnecessary (static data).  
- Keep bundle lightweight: no charts lib; heatmap is pure Tailwind grid.  
- Data remains client-side only; no localStorage writes in MVP.  
- Testing: snapshot the dataset to ensure intensity values stay within 0–3.

---

## 6. Explicitly Out of Scope (Future Iterations)

1. **Cross-quadrant arrows or dependency animations** — keep the grid static for MVP; defer systemic storytelling visuals to V2.  
2. **Practice stacks / recipes / sequencing recommendations** — single practices only; no auto-generated routines yet.  
3. **User customization or saved states** — no editing intensities, adding practices, or personalized data uploads.  
4. **AI explanations or adaptive insights** — detail panel is static copy, not LLM-generated.  
5. **Integration with Intelligence Hub or practice trackers** — MVP is informational only; no persistence hooks.  
6. **Dynamic color palettes per modality** — stick to one hue ramp to preserve visual clarity for accessibility studies.

Locking scope to the elements above allows engineering to ship the Practice Ecology learning tab rapidly while keeping the door open for richer ecological choreography in V2/V3.
