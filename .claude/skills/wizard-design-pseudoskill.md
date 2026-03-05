

# Master Wizard UI Prompt — For Claude Code

> Copy this entire block and pass it directly to your coding AI.

---

## SYSTEM CONTEXT

You are building **full-screen wizard flows** for a contemplative web application. All wizards share a unified design system and UX philosophy described below. Every wizard you build MUST follow this specification exactly — the visual style, the component patterns, the emotional pacing, and the pro-level UX patterns. The tech stack is **React + TypeScript + Tailwind CSS + SacredGeometry icons**.

---

## PART 1 — VISUAL DESIGN SYSTEM

### Color Palette (Tailwind classes)

```
BACKGROUNDS
  Page/modal base:        bg-stone-950          (near-black warm gray, NEVER pure black)
  Sidebar:                bg-stone-950          (same base, separated by border)
  Card surfaces:          bg-stone-900/40       (slightly lifted)
                          bg-stone-900/60       (medium lift)
                          bg-stone-950/80       (inset fields, footer)
  Ambient glow blurs:     bg-amber-500/4        (primary, 100-140px blur radius)
                          bg-amber-800/5        (secondary, 60-100px blur radius)

PRIMARY ACCENT — Amber (the only "real" color, used sparingly)
  Icons active:           text-amber-400
  Icons muted:            text-amber-500/60  or  text-amber-500/70
  Active chip fill:       bg-amber-500/15
  Active chip border:     border-amber-500/40
  Active chip text:       text-amber-300
  CTA button:             bg-amber-600 hover:bg-amber-500 (forward)
                          bg-amber-500 hover:bg-amber-400 (final save)
  CTA shadow:             shadow-lg shadow-amber-900/20
  Focus ring:             ring-amber-500/30 border-amber-500/30
  Slider accent:          accent-amber-500
  Step active bg:         bg-amber-500/10 border border-amber-500/20
  AI card gradient:       from-amber-950/20 to-stone-900/60
  AI card border:         border-amber-500/15
  AI label text:          text-amber-500/60
  Practice card bg:       bg-amber-950/25 border-amber-500/20
  Info banner bg:         bg-amber-950/20 border-amber-500/20

TEXT HIERARCHY
  Heading (H2):           text-stone-100
  Body primary:           text-stone-300
  Body secondary:         text-stone-400
  Labels/tertiary:        text-stone-500
  Micro-labels:           text-stone-500  or  text-stone-600
  Placeholder:            text-stone-600  (placeholder-stone-600)
  Disabled:               opacity-40
  Ghost/footnote:         text-stone-600  italic

BORDERS
  Sidebar border:         border-stone-800/60
  Card border:            border-stone-700/30  or  border-stone-700/40
  Input border:           border-stone-700/50
  Divider (hr):           bg-stone-800  h-px
  Completed step dot:     bg-amber-600  w-1.5 h-1.5 rounded-full

SEMANTIC COLORS (use rarely)
  Danger bg:              bg-red-950/30  or  bg-red-950/40
  Danger border:          border-red-500/30  or  border-red-600/30
  Danger text:            text-red-300  or  text-red-400
  Danger icon:            text-red-400
  Positive delta:         text-emerald-400  (only for metric improvements)
```

### Typography

```
HEADINGS
  Step titles:            text-2xl font-serif font-light text-stone-100
  Wizard title (sidebar): text-lg font-serif font-light text-stone-200 leading-tight

MICRO-LABELS
  Section labels:         text-[10px] font-bold uppercase tracking-widest text-stone-500
  Category badge:         text-[10px] font-bold uppercase tracking-widest text-stone-600
  AI voice label:         text-xs font-bold uppercase tracking-widest text-amber-500/60

BODY
  Primary:                text-sm text-stone-300 leading-relaxed
  Secondary:              text-sm text-stone-400
  Descriptions:           text-xs text-stone-400  or  text-xs text-stone-500

DATA / METRICS
  Values:                 font-mono font-bold text-amber-400
  Large metric:           text-xl font-mono font-bold text-amber-400
  High-intensity:         text-red-400  (when value >= 7 on 1-10 scale)

QUOTES / INSIGHTS
  Insight line:           text-base font-serif text-amber-300  (centered, in quotes)
  Meta-footnote:          text-xs text-stone-600 italic  (centered)
```

### Spacing Constants

```
Page padding:             px-5 py-8  (main content area)
Section spacing:          space-y-5  or  space-y-6
Card internal padding:    p-4  or  p-5
Input padding:            px-4 py-3
Button padding:           px-6 py-2.5  (primary)  px-4 py-2.5  (secondary)
Chip padding:             px-3 py-1.5
Chip gap:                 gap-2
Sidebar padding:          p-5
Content max-width:        max-w-2xl mx-auto
Corner radius:            rounded-xl  (default)  rounded-2xl  (artifact cards)
```

### Motion

```
All transitions:          transition-all duration-150  (controls)
                          transition-all duration-300  (step changes, larger elements)
NO bouncing, spring physics, parallax, or entrance animations.
Only animation:           animate-spin  on Loader2 icon during AI calls.
Hover:                    color/opacity shifts only. Never scale or transform.
Step change:              scroll content area to top.
```

---

## PART 2 — LAYOUT ARCHITECTURE

Every wizard uses this identical shell:

```
┌──────────────────────────────────────────────────────────┐
│  fixed inset-0 z-50 bg-stone-950/95 backdrop-blur-md    │
│                                                          │
│  ┌─ AMBIENT GLOW (absolute, pointer-events-none) ─────┐ │
│  │  • top-center: 600×200 amber blur                   │ │
│  │  • bottom-right: 300×300 amber blur                  │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌─ SIDEBAR ──┐  ┌─ MAIN ──────────────────────────┐   │
│  │ hidden      │  │ ┌─ HEADER ───────────────────┐  │   │
│  │ lg:flex     │  │ │ step indicator + close btn  │  │   │
│  │ w-64        │  │ └────────────────────────────┘  │   │
│  │             │  │                                  │   │
│  │ wizard      │  │ ┌─ CONTENT (scrollable) ──────┐ │   │
│  │ title       │  │ │  max-w-2xl mx-auto          │ │   │
│  │             │  │ │  [crisis banner if needed]   │ │   │
│  │ step rail   │  │ │  [ai error if needed]        │ │   │
│  │             │  │ │  [step content]              │ │   │
│  │             │  │ └──────────────────────────────┘ │   │
│  │ ─────────── │  │                                  │   │
│  │ accumulated │  │ ┌─ FOOTER ───────────────────┐  │   │
│  │ user data   │  │ │ Back ←          → Forward  │  │   │
│  │ (marginalia)│  │ └────────────────────────────┘  │   │
│  └─────────────┘  └──────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### Sidebar Structure

```tsx
<aside className="hidden lg:flex flex-col w-64 shrink-0 bg-stone-950 border-r border-stone-800/60 p-5">
  {/* 1. Wizard identity — icon + micro-label + title */}
  {/* 2. Step rail — vertical list of steps */}
  {/* 3. Accumulated marginalia — mt-auto, shows user's key inputs */}
</aside>
```

The marginalia section grows as the user progresses. It should mirror back:
- Any named entities the user created
- Any key metrics (before/after)
- Short truncated excerpts of their words

This makes the sidebar a **living mirror** of the user's journey.

### Header

```tsx
<header className="flex items-center justify-between px-5 py-3 border-b border-stone-800/60 shrink-0">
  {/* Mobile: current step icon + label */}
  {/* Desktop: "Step N of M" + thin progress bars */}
  {/* Always: close button (X icon) */}
</header>
```

Progress bars: `h-0.5 w-6 rounded-full` — amber when reached, `bg-stone-800` when future.

### Footer

```tsx
<footer className="shrink-0 border-t border-stone-800/60 px-5 py-3 flex items-center justify-between bg-stone-950/80">
  {/* Left: Back button (ghost) — disabled on step 0 */}
  {/* Right: Forward button (solid amber) OR Save button (final step) */}
</footer>
```

**Critical:** The forward button label changes based on what will happen:
- `"Continue"` + ChevronRight → simple navigation
- `"Synthesize"` + spinner-or-chevron → AI processing will occur
- `"Save session"` + Save icon → final step

---

## PART 3 — REUSABLE COMPONENTS

Build these as shared components. Every wizard reuses them.

### `<StepRail steps={STEP_META} current={step} />`
Vertical list. Each step: icon + label + (if active) description. Active = amber bg. Done = dimmed + dot. Future = very dimmed.

### `<SectionLabel>{children}</SectionLabel>`
`text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-2`

### `<FieldTextarea label? value onChange placeholder rows? disabled? />`
Dark inset textarea with amber focus ring. Optional SectionLabel above.

### `<ChipSelect options selected onToggle single? />`
Flex-wrap chip buttons. Inactive = dark/muted. Active = amber-tinted.

### `<IntensitySlider value onChange label min? max? />`
Thin slider with label left, monospace value right. Value turns red at high thresholds.

### `<CertaintySlider value onChange label />`
0-100% slider. Large monospace percentage display. "Open question" ↔ "Absolute certainty" labels at ends.

### `<AiCard text label? className? />`
Gradient amber-tinted card. Tiny uppercase label (default "Guide", customizable per wizard). Body text in stone-300.

### `<AiThinking label />`
Inline loading: amber spinner + italic contextual description. **Never generic.** Always describes what the AI is doing with the user's specific content.

### `<WarningBanner variant="info"|"danger" icon children />`
Info = amber tones + Info icon. Danger = red tones + AlertTriangle icon. Always includes actionable text.

### `<ArtifactCard sections insight footnote? />`
The final output. Rounded-2xl, gradient dark bg, amber border. Multiple labeled sections separated by hr dividers. Centered serif insight quote. Optional italic meta-footnote.

---

## PART 4 — PRO-LEVEL UX PATTERNS

**Every wizard you build MUST implement ALL of the following patterns.** These are not optional — they are what makes the wizard feel professional rather than generic.

### Pattern 1: Chapter Framing (Not Form Steps)

Every step begins with:
```
[Centered themed icon at size 40-44, text-amber-400/60]
[Serif heading — a poetic/meaningful step name]
[1-2 sentence philosophical/contextual frame in text-sm text-stone-400]
```

The frame explains **why this step matters**, not what fields to fill. The user experiences `meaning → action`, not `label → input`.

### Pattern 2: Cognitive Mode Isolation

Each step demands **one type of thinking only**:
- Recall (memory)
- Evaluation (judgment/comparison)
- Imagination (creation/speculation)
- Selection (tactile choosing)
- Reflection (meta-awareness)

**Never mix modes within a single step.** This prevents cognitive fatigue.

### Pattern 3: Three-Speed Pacing

Alternate between three step types across the wizard:

| Type | User does | System does | Button label |
|------|-----------|-------------|--------------|
| **Input** | Fills fields, selects chips | Nothing | "Continue" |
| **Synthesis** | Fills fields | AI processes + returns content | "Synthesise" |
| **Output** | Reads, reflects | Displays artifact | "Save session" |

**Rule:** Never have more than 2 consecutive pure-input steps without the system giving something back.

### Pattern 4: Accumulating Sidebar Marginalia

As the user completes steps, their key inputs echo in the sidebar's bottom section:
- Named entities they created
- Key metrics with before→after deltas
- Truncated excerpts of their words

This creates a **living mirror** — the user sees the system remembering and building alongside them.

### Pattern 5: Bookend Metric

Identify ONE self-report metric relevant to the wizard's purpose. Measure it in step 0 or 1. Re-measure it in the penultimate step. Display the delta:
- In the sidebar marginalia
- In the artifact header
- Use `text-emerald-400` if the shift is positive, `text-stone-400` if neutral

This transforms a subjective experience into **proof that something happened**.

### Pattern 6: The "I'm Stuck" Escape Hatch

For any step requiring creative or reflective effort, include a small underlined tertiary link:

```
"I can't think of one — let the guide help"
```

When clicked:
1. The input area transforms into a receptive message: *"The guide will generate this for you. Your task is only to receive it with curiosity."*
2. The AI call adjusts to generate scaffolding content
3. The user can still proceed — the wizard is completable by someone on their worst day

### Pattern 7: Conservation Flags (UI That Slows Down)

Monitor user inputs for signals of distress, overwhelm, or edge cases. When detected:
- **Mild:** Show an amber info banner acknowledging what the system notices
- **Significant:** Show a red warning with a "Save progress & exit for now" button
- **Never block** — always offer both "continue" and "exit gracefully"

The moment the UI responds to the user's emotional state, trust deepens dramatically.

### Pattern 8: Contextual AI Loading Labels

Every AI loading state must describe what the AI is doing with the user's specific content:

```
❌  "Loading..."
❌  "Processing..."
❌  "Please wait..."
✅  "Synthesising your belief's origin story…"
✅  "Analyzing the patterns in your responses…"
✅  "Preparing your personal artifact…"
```

Use slightly elevated language ("synthesising" not "processing") to maintain tonal register.

### Pattern 9: Graceful AI Fallbacks

Every AI call must have a catch block that:
1. Uses the user's own inputs to construct a **complete, usable fallback result** via template
2. Still advances to the next step
3. Never shows an error modal to the user

The wizard must remain a smooth ceremony regardless of network/AI conditions. The AI is an enhancement, not a dependency.

### Pattern 10: The Weighted Artifact

The final step is NOT a confirmation screen. It is a **produced document** structured as:

```
[Icon]
[Title: "Your [X] Artifact/Report/Map"]
[Key metric delta]

┌─── Section 1 (labeled) ──────────────┐
│ paragraph                            │
├─── Section 2 (labeled) ──────────────┤
│ paragraph                            │
├─── Section 3 (labeled) ──────────────┤
│ paragraph                            │
└──────────────────────────────────────┘

┌─── Actionable practice ─────────────┐
│ specific thing to do this week      │
└──────────────────────────────────────┘

    "One memorable insight line"
    — in serif, amber, centered

  italic meta-footnote that applies
  the wizard's own logic to itself

→ Where to go next
  [data-driven routing suggestions]
```

Design it as if the user might screenshot it and share it. If your last step could be replaced by "✅ Done", you've failed.

### Pattern 11: The Meta-Awareness Footnote

In the artifact, include a small italic muted footnote that **applies the wizard's own thesis to itself**. Examples:
- A belief-examination wizard: *"'All beliefs are constructed models' is itself a model."*
- A productivity wizard: *"The drive to optimize everything is itself an unexamined pattern."*
- A communication wizard: *"This assessment communicates in a style too. Notice which one."*

### Pattern 12: Routing as Invitation

If the wizard exists in an ecosystem, show 1-3 "where to go next" suggestions at the bottom of the artifact based on **what the user revealed during this session** (not what you want to promote). Present as quiet cards with arrow icons — invitational, never pushy. Always below the artifact, never before it.

### Pattern 13: The 70/30 Interaction Rule

Each step should be roughly 70% reflective content (framing, AI responses, context) and 30% interactive controls. Too many controls = mechanical form feeling. Each step should have at most 2-3 inputs as its primary focus.

### Pattern 14: Ambient Intelligence

AI appears only at specific synthesis moments — not constantly. The AI voice is **punctuation in the journey**, not a running commentary. This avoids chatbot fatigue.

---

## PART 5 — WIZARD STYLE VARIATIONS

When building different wizards, maintain the EXACT same design system above but vary these elements to create distinct identity:

### Variation Levers

| Element | What changes | What stays identical |
|---------|-------------|---------------------|
| **Step icons** | Themed per wizard (sacred geometry, body icons, relational icons, etc.) | Size, placement, opacity treatment |
| **Step labels** | Semantic names per domain | Font, size, uppercase micro-label style |
| **AI voice label** | "GUIDE", "MIRROR", "ANALYST", "SOMA", "COMPASS", "ORACLE" | Card structure, gradient, border |
| **Chip vocabularies** | Domain-specific options | Chip component styling |
| **Bookend metric** | What's measured (certainty, alignment, distress, clarity, etc.) | Slider component, delta display |
| **Artifact title** | "Flexibility Artifact", "Shadow Portrait", "Regulation Map", "Values Constellation" | Card structure, section pattern |
| **Insight line** | Domain-specific memorable sentence | Serif, amber, centered, quoted |
| **Meta-footnote** | Self-referential to this wizard's thesis | Tiny italic muted centered |
| **Routing targets** | Different wizards suggested | Same quiet card pattern |
| **Conservation triggers** | Different distress signals per domain | Same amber/red banner system |
| **Secondary accent** | Optional ONE additional color per wizard (never competing with amber) | Amber remains primary in all cases |

### Secondary Accent Options (use at most ONE per wizard)

```
Somatic/body wizards:     rose-400/500   (warm coral)
Shadow/depth wizards:     violet-400/500 (deep purple)
Relational wizards:       teal-400/500   (soft teal)
Dream/symbolic wizards:   indigo-400/500 (midnight blue)
Analytical wizards:       cool stone tones only (no secondary)
Values/alignment wizards: amber only, used more generously
```

The secondary accent is used for **thematic elements only** (e.g., a "parts" card border in teal for an IFS wizard). Amber always remains the primary accent for all interactive controls, CTAs, and progress indicators.

---

## PART 6 — IMPLEMENTATION RULES

1. **Every wizard is a full-screen modal** — `fixed inset-0 z-50`
2. **Every wizard has the same shell** — sidebar + header + scrollable content + footer
3. **Every wizard has 5-7 steps** — fewer feels thin, more feels exhausting
4. **State lives in a single draft object** — `useState<DraftType>(initialDraft)` with a partial updater pattern: `const upd = useCallback((patch: Partial<Draft>) => setD(prev => ({...prev, ...patch})), [])`
5. **Steps are rendered by individual functions** — `renderStep0()`, `renderStep1()`, etc., switched by step index
6. **canAdvance()** validates current step — button disabled until minimum meaningful input exists
7. **handleNext()** routes to AI calls or simple step advancement based on step index
8. **AI calls set `aiLoading` state** — footer button shows spinner, content shows `<AiThinking />`
9. **Every AI call has a full fallback** in the catch block using the user's own inputs
10. **scrollRef** scrolls content to top on step change
11. **Crisis/distress detection** runs on a debounced timer across all text fields if relevant to the domain
12. **Draft can be passed in as a prop** for resume functionality
13. **onSave callback** receives a clean session object (not the full draft)

---

## CHECKLIST BEFORE SHIPPING ANY WIZARD

```
[ ] Full-screen modal with backdrop blur
[ ] Ambient glow blurs in background
[ ] Sidebar with step rail + accumulating marginalia
[ ] Mobile: sidebar hidden, compact header with current step
[ ] Every step has: icon + serif heading + contextual frame
[ ] Each step isolates one cognitive mode
[ ] Pacing alternates input / synthesis / output
[ ] Forward button label changes: "Continue" vs "Synthesise"
[ ] At least one "I'm stuck" escape hatch on a creative step
[ ] Bookend metric measured early and late, delta displayed
[ ] AI loading labels are contextual, never generic
[ ] AI fallbacks produce complete usable content
[ ] Conservation/safety banners trigger on distress signals
[ ] Final step is a weighted artifact with sections + insight + practice
[ ] Meta-awareness footnote in artifact
[ ] Routing suggestions (if applicable) are quiet and data-driven
[ ] No entrance animations, no bouncing, no spring physics
[ ] Serif headings, mono metrics, uppercase micro-labels
[ ] Amber is the only accent color (+ optional one secondary)
[ ] All interactive states use amber tinting
[ ] Max-w-2xl centered content column
[ ] Generous spacing throughout (space-y-5/6, p-4/5)
```
