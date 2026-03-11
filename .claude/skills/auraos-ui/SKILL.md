---
name: auraos-ui
description: AuraOS-specific UI implementation skill for motion, dark surfaces, typography, spacing, geometry, and interaction patterns. Use this skill whenever building any AuraOS component, wizard step, modal, card, icon, loading state, or layout. Trigger on any mention of AuraOS, ILP modules, wizard, shadow work, contemplative UI, stone-950, Cormorant Garamond, amber/emerald/purple/teal accents, or any frontend work on the auraos.space app. This skill encodes the complete AuraOS design system — always consult it before writing any component code for this project.
---

# AuraOS UI Skill

AuraOS is a contemplative, psychologically serious ILP (Integral Life Practice) application. The aesthetic is ceremonial gravity — not wellness softness. Every UI decision must reinforce psychological containment, deliberate pacing, and sacred weight.

**Never**: bouncy springs, fast ease-in-out, confetti, bright success colors, playful motion, default browser focus rings, flat pure-black surfaces, or generic library icons.

---

## Module Accent Colors

| Module  | Accent      | Hex / OKLCH                     | Tailwind class  |
|---------|-------------|----------------------------------|-----------------|
| Mind    | Amber       | `oklch(0.72 0.16 75°)`          | amber-500       |
| Body    | Emerald     | `oklch(0.72 0.17 160°)`         | emerald-500     |
| Shadow  | Purple      | `oklch(0.58 0.18 290°)`         | purple-500      |
| Spirit  | Teal        | `oklch(0.70 0.14 185°)`         | teal-400        |

Use `currentColor` in SVGs so icons inherit module accent automatically.

---

## Surface Stack (Dark UI)

Build depth via luminance stacking, never flat black or drop-shadows.

```
stone-950  #0a0a0a   — Void base (page background)
surface-1  #111113   — Cards, panels (+9 luminance)
surface-2  #1a1a1f   — Elevated cards, active states (+16 luminance)
surface-3  #242428   — Tooltips, popovers
```

**Glass surfaces** (wizard overlays, modal backdrops):
```css
.glass-surface {
  background: rgba(255,255,255,0.04);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.06),
    0 0 20px rgb(45 212 191 / 0.12); /* teal Spirit default; swap per module */
}
```

Module inner glow values (swap the `box-shadow` accent per module):
- Mind: `rgb(245 158 11 / 0.12)` (amber)
- Body: `rgb(16 185 129 / 0.12)` (emerald)
- Shadow: `rgb(168 85 247 / 0.10)` (purple — slightly lower, heavier)
- Spirit: `rgb(45 212 191 / 0.12)` (teal)

**Noise overlay** — unify layers without texture overload:
```css
.void-surface::after {
  content: '';
  position: absolute; inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
  opacity: 0.05;
  pointer-events: none;
}
```

**Text halation** on headings (creates depth illusion on near-black):
```css
/* Applied per module */
.mind-heading  { text-shadow: 0 0 8px rgb(245 158 11 / 0.15); }
.body-heading  { text-shadow: 0 0 8px rgb(16 185 129 / 0.15); }
.shadow-heading{ text-shadow: 0 0 8px rgb(168 85 247 / 0.12); }
.spirit-heading{ text-shadow: 0 0 8px rgb(45 212 191 / 0.14); }
```

Contrast: minimum 4.5:1, prefer 7:1 for body text. Never pure `#fff` on `#000` — use `oklch(0.90 0.01 H)` text on `oklch(0.08 0.01 H)` background.

---

## Motion System

### Spring Presets

```tsx
// Deliberate entry — wizard steps, modals, panels
const springs = {
  // Mind/amber: snappier, focused
  mind:   { type: "spring", stiffness: 320, damping: 26, mass: 1.2 },
  // Body/emerald: weighted, grounded
  body:   { type: "spring", stiffness: 260, damping: 28, mass: 1.8 },
  // Shadow/purple: slow uncoil, heavy
  shadow: { type: "spring", stiffness: 240, damping: 30, mass: 2.0 },
  // Spirit/teal: settling, patient
  spirit: { type: "spring", stiffness: 250, damping: 28, mass: 1.6 },
  // Default micro-interaction
  micro:  { type: "spring", stiffness: 400, damping: 30, mass: 1.0 },
}
```

**Rules:**
- Duration: never < 180ms or > 600ms in wizards
- Damping: never < 20 (bouncing shatters gravity)
- Easing for CSS: `cubic-bezier(0.23, 1, 0.32, 1)` for deliberate entry
- Shadow module grief flows: use `damping: 30`, add `transition-delay: 120ms` per step

### Wizard Step Transition

```tsx
import { motion, AnimatePresence } from "framer-motion";

<AnimatePresence mode="wait">
  <motion.div
    key={stepKey}
    layoutId="wizard-step"
    initial={{ opacity: 0, y: 40, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -40, scale: 0.96 }}
    transition={springs.shadow} // use module spring
    className="bg-[#111113]"
  />
</AnimatePresence>
```

Always use `AnimatePresence` with `mode="wait"` for wizard steps — never unmount abruptly.

### Staggered Children

```tsx
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 }
  }
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: springs.spirit }
}
```

### Scroll-driven Parallax

```tsx
import { useScroll, useTransform } from "framer-motion";
const { scrollYProgress } = useScroll();
const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
// Apply to background geometry layers only
```

### Reduced Motion

```tsx
import { useReducedMotion } from "framer-motion";
const shouldReduce = useReducedMotion();
const transition = shouldReduce
  ? { duration: 0 }
  : springs.shadow;
```

---

## Typography

Font: **Cormorant Garamond** (variable) for headings. System sans for body (or Inter).

```css
@layer base {
  h1, h2, h3 {
    font-family: "Cormorant Garamond", serif;
    font-variation-settings: "wght" 620, "opsz" 64;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }
  /* Fluid heading */
  h1 { font-size: clamp(2rem, 5vw + 1rem, 4rem); }
  h2 { font-size: clamp(1.5rem, 3vw + 0.75rem, 2.5rem); }

  p, li {
    font-feature-settings: "tnum" 1, "onum" 1;
    text-wrap: pretty;
    line-height: 1.6;
    letter-spacing: 0.012em;
    max-width: 68ch; /* never exceed for readability */
  }

  /* Numeric precision in wizard data */
  .data-numeric {
    font-variant-numeric: tabular-nums oldstyle-nums;
    font-feature-settings: "tnum" 1, "onum" 1;
  }
}
```

Optical sizing note: `"opsz" 64` at display sizes prevents the thin/airy look of Cormorant at large scale without variable-font compensation.

---

## Spacing System

Base: **8pt grid**. Scale via golden ratio (×1.618) for container padding.

| Token         | Value    | Usage                              |
|---------------|----------|------------------------------------|
| `space-2`     | 8px      | Icon gaps, tight internal          |
| `space-3`     | 12px     | Between related elements           |
| `space-4`     | 16px     | Component padding                  |
| `space-6`     | 24px     | Between sections                   |
| `space-8`     | 32px     | Card padding (base)                |
| `space-phi`   | ~52px    | `calc(2rem * 1.618)` wizard padding |
| `space-void`  | 120px    | Wizard top-margin (breathing room) |

Tailwind wizard classes: `pt-[120px] px-12 space-y-8`

**Full-screen wizards**: 48–64px breathing margin all sides. Never full-bleed to edge.

**Asymmetric balance**: weight negative space toward the "void side" (right or bottom) to create contemplative pull. Not symmetric corporate grids.

---

## Generative Geometry

For loading states and module entry animations only. Never overload.

```tsx
// Wizard loading state — slow rotating geometry
<motion.svg
  viewBox="0 0 200 200"
  animate={{ rotate: 360 }}
  transition={{ duration: 24, ease: "linear", repeat: Infinity }}
  className="text-teal-400 w-16 h-16"
>
  {/* Metatron's Cube — Spirit loading state */}
  <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.4" />
  <circle cx="100" cy="60" r="40" stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.3" />
  {/* Additional circles for Flower of Life pattern */}
</motion.svg>
```

Rules:
- Animation duration: 8–24s (ceremonial slowness — never < 8s for geometry)
- Stroke only: 0.8–1.5px, never filled geometry
- Opacity: 0.2–0.5 — geometry should feel like a watermark, not a focal element
- Shadow module only: add Perlin noise canvas overlay at 4% for psychological texture
- Three.js (R3F): only on deep Spirit pages; never in wizards where content is primary

```css
/* SVG path animation for load sequence */
@keyframes draw {
  from { stroke-dashoffset: 500; }
  to   { stroke-dashoffset: 0;   }
}
.sacred-path {
  stroke-dasharray: 500;
  animation: draw 3s cubic-bezier(0.23, 1, 0.32, 1) forwards;
}
```

---

## Interaction States

```css
/* Ceremonial hover — deliberate invitation, not instant */
.btn-aura {
  transition: all 280ms cubic-bezier(0.23, 1, 0.32, 1);
}
.btn-aura:hover {
  transform: scale(1.02);
  box-shadow: 0 0 16px color-mix(in oklch, currentColor 20%, transparent);
}

/* Pressed — tactile gravity */
.btn-aura:active {
  transform: scale(0.96);
  transition-duration: 100ms;
}

/* Focus ring — accent halo, never blue default */
.btn-aura:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px #0a0a0a, 0 0 0 4px currentColor;
}
```

Framer whileTap:
```tsx
<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.96, transition: { duration: 0.1 } }}
  transition={springs.micro}
/>
```

**Toast positioning**: bottom-center, exit slide-up. Never auto-dismiss in grief/crisis flows.

**Error states**: purple Shadow fade — never red. Red is emergency/medical; purple is psychological depth.

**Success states**: quiet halation pulse on accent color only. Never confetti, never bright green flash.

**Empty states**: single sentence of containment language + subtle module-accent glow on icon. No illustrated characters.

---

## Accordion / Collapse

```tsx
<motion.div
  layout
  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
  transition={springs.spirit}
  style={{ overflow: "hidden" }}
/>
```

Layout animation prevents reflow jank during collapse.

---

## Iconography Rules

- Grid: 8px optical alignment
- Stroke: 1.5px uniform (`stroke="currentColor"` — never filled unless interactive state)
- Construction: geometry-based (triangle = grounding; circle = wholeness; line = will)
- Hover: path morph via Framer `variants` — trace the intent, don't just scale
- Size: 20px default UI, 24px action, 16px inline
- Never generic icon libraries (Heroicons breaks coherence) — build from golden-ratio proportions or use Phosphor with custom stroke weight

---

## Quality Checklist (before shipping any component)

- [ ] Motion: damping ≥ 20? Duration 180–600ms? Spring preset matches module?
- [ ] Surface: luminance stacking visible at 0.1s glance? Not pure black?
- [ ] Glass: blur 20–32px? Border `rgba(255,255,255,0.08)`?
- [ ] Typography: Cormorant + `opsz` variable setting on headings? max-width 68ch on body?
- [ ] Spacing: 8pt grid? Wizard top margin ≥ 120px?
- [ ] Contrast: ≥ 4.5:1 (prefer 7:1)? No pure white on pure black?
- [ ] Module accent: correct color? inner glow applied?
- [ ] Reduced motion: `useReducedMotion()` guard present?
- [ ] Crisis/grief flows: no auto-dismiss? No confetti? Spring damping ≥ 28?
- [ ] Icons: stroke 1.5px? currentColor? Not filled?
