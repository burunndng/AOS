# AuraOS — Design System Documentation

> **Status:** Current visual and interaction reference. Product/setup orientation lives in [README.md](README.md) and [PRODUCT.md](PRODUCT.md). Historical audits are indexed in [docs/README.md](docs/README.md).

## Overview

**Alchemical Void** — a dark, psychologically serious design system built on OKLCH color science, sacred geometry, and ceremonial motion. Every visual element earns its place by reinforcing psychological depth or spatial hierarchy. The aesthetic is not wellness softness — it is contemplative gravity.

**Anti-references:** Never resemble generic SaaS dashboards (Linear, Notion), wellness app clichés (Headspace/Calm), crypto/Web3 (neon on black), or therapy clinic UX (sterile, form-like, clinical).

## Color System

Module accent colors using OKLCH, always via `--module-accent` / `--module-glow` CSS custom properties.

| Module | Accent | OKLCH | Tailwind |
|--------|--------|-------|----------|
| Shadow | Purple | `oklch(0.58 0.18 290deg)` | purple-500 |
| Mind | Blue | `oklch(0.62 0.16 240deg)` | blue-400 |
| Body | Emerald | `oklch(0.72 0.17 160deg)` | emerald-500 |
| Spirit | Golden-bronze | `oklch(0.72 0.10 65deg)` | amber-400 (reduced chroma) |

Use `currentColor` in SVGs so icons inherit module accent automatically. Accent colors appear sparingly — 1–3 times per screen, never scattered.

### Surface Stack

Depth via luminance stacking — never flat black or drop-shadows.

| Token | Value | Usage |
|-------|-------|-------|
| `stone-950` | `#0a0a0a` | Void base (page background) |
| `surface-1` | `#111113` | Cards, panels (+9 luminance) |
| `surface-2` | `#1a1a1f` | Elevated cards, active states (+16 luminance) |
| `surface-3` | `#242428` | Tooltips, popovers |

### Glass Morphism

```css
.glass-surface {
  background: rgba(255,255,255,0.04);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.06),
    0 0 20px rgb(45 212 191 / 0.12); /* swap per module */
}
```

Module inner glow values:
- Mind: `oklch(0.62 0.16 240deg / 0.12)`
- Body: `rgb(16 185 129 / 0.12)`
- Shadow: `rgb(168 85 247 / 0.10)`
- Spirit: `oklch(0.72 0.10 65deg / 0.12)`

**Blur range:** 20–32px. **Border:** `rgba(255,255,255,0.08)`.

### Noise Overlay

Unify layers without texture overload via `::after` pseudo-element with `feTurbulence` fractalNoise at 4% opacity, `baseFrequency="0.9"`, `numOctaves="4"`.

### Text Halation

Headings get a subtle `text-shadow` per module for depth illusion on near-black:
- Mind: `0 0 8px oklch(0.62 0.16 240deg / 0.15)`
- Body: `0 0 8px rgb(16 185 129 / 0.15)`
- Shadow: `0 0 8px rgb(168 85 247 / 0.12)`
- Spirit: `0 0 8px oklch(0.72 0.10 65deg / 0.14)`

**Contrast:** Minimum 4.5:1, prefer 7:1 for body text. Never pure `#fff` on `#000` — use `oklch(0.90 0.01 H)` text on `oklch(0.08 0.01 H)` background.

## Typography

| Role | Font | Usage |
|------|------|-------|
| Headings | **Cormorant Garamond** (variable) | `h1`–`h3`, with `opsz` 64 optical sizing |
| Body | **IBM Plex Sans** | `p`, `li`, body copy |
| Data/Code | **JetBrains Mono** | Numeric precision, code blocks |

```css
h1, h2, h3 {
  font-family: "Cormorant Garamond", serif;
  font-variation-settings: "wght" 620, "opsz" 64;
  letter-spacing: -0.025em;
  text-wrap: balance;
}
h1 { font-size: clamp(2rem, 5vw + 1rem, 4rem); }
h2 { font-size: clamp(1.5rem, 3vw + 0.75rem, 2.5rem); }

p, li {
  font-feature-settings: "tnum" 1, "onum" 1;
  text-wrap: pretty;
  line-height: 1.6;
  letter-spacing: 0.012em;
  max-width: 68ch;
}

.data-numeric {
  font-variant-numeric: tabular-nums oldstyle-nums;
}
```

## Spacing System

**Base:** 8pt grid. **Container padding** scaled by golden ratio (×1.618).

| Token | Value | Usage |
|-------|-------|-------|
| `space-2` | 8px | Icon gaps, tight internal |
| `space-3` | 12px | Between related elements |
| `space-4` | 16px | Component padding |
| `space-6` | 24px | Between sections |
| `space-8` | 32px | Card padding (base) |
| `space-phi` | ~52px | Wizard padding (`calc(2rem * 1.618)`) |
| `space-void` | 120px | Wizard top-margin (breathing room) |

Full-screen wizards: 48–64px breathing margin all sides. Never full-bleed to edge. Asymmetric balance — weight negative space toward the "void side" (right or bottom).

## Motion System

### Spring Presets

```tsx
const springs = {
  mind:   { type: "spring", stiffness: 320, damping: 26, mass: 1.2 },
  body:   { type: "spring", stiffness: 260, damping: 28, mass: 1.8 },
  shadow: { type: "spring", stiffness: 240, damping: 30, mass: 2.0 },
  spirit: { type: "spring", stiffness: 250, damping: 28, mass: 1.6 },
  micro:  { type: "spring", stiffness: 400, damping: 30, mass: 1.0 },
}
```

**Rules:**
- Duration: never < 180ms or > 600ms in wizards
- Damping: never < 20 (bouncing shatters gravity)
- CSS easing: `cubic-bezier(0.23, 1, 0.32, 1)` for deliberate entry
- Shadow grief flows: `damping: 30`, `transition-delay: 120ms` per step
- Wizard steps: `AnimatePresence mode="wait"` — never unmount abruptly

### Staggered Children

```tsx
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } }
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: springs.spirit }
}
```

### Reduced Motion

```tsx
import { useReducedMotion } from "framer-motion";
const shouldReduce = useReducedMotion();
const transition = shouldReduce ? { duration: 0 } : springs.shadow;
```

Always wrap in `useReducedMotion()` guard. Duration = 0 when reduced.

## Iconography

- **106+ sacred geometry icons** — custom-built, never Lucide or Heroicons
- **Stroke:** 1.5px uniform, `stroke="currentColor"` (never filled unless interactive state)
- **Construction:** Geometry-based (triangle = grounding, circle = wholeness, line = will)
- **Hover:** Path morph via Framer `variants` — trace the intent, don't just scale
- **Sizes:** 20px default UI, 24px action, 16px inline
- **Color:** `currentColor` for automatic module accent inheritance

## Interaction States

```css
.btn-aura {
  transition: all 280ms cubic-bezier(0.23, 1, 0.32, 1);
}
.btn-aura:hover {
  transform: scale(1.02);
  box-shadow: 0 0 16px color-mix(in oklch, currentColor 20%, transparent);
}
.btn-aura:active {
  transform: scale(0.96);
  transition-duration: 100ms;
}
.btn-aura:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px #0a0a0a, 0 0 0 4px currentColor;
}
```

Framer `whileTap`: `scale: 0.96`, `transition: { duration: 0.1 }`.

**Toast:** Bottom-center, exit slide-up. Never auto-dismiss in grief/crisis flows.

**Error states:** Purple Shadow fade — never red. Red is emergency/medical; purple is psychological depth.

**Success states:** Quiet halation pulse on accent color only. Never confetti, never bright green flash.

**Loading states:** Contemplative breathing geometry — not spinners. Use `animate-pulse-gentle`. Generative SVG geometry (Metatron's Cube, Flower of Life) with `stroke-dasharray` draw animation, 8–24s duration, stroke only (0.8–1.5px), opacity 0.2–0.5. Shadow module only: add Perlin noise canvas overlay at 4%.

**Empty states:** Single sentence of containment language + subtle module-accent glow on icon. No illustrated characters.

## Loading States

Generative geometry only — never spinner widgets:

```tsx
<motion.svg
  viewBox="0 0 200 200"
  animate={{ rotate: 360 }}
  transition={{ duration: 24, ease: "linear", repeat: Infinity }}
  className="text-teal-400 w-16 h-16"
>
  {/* Sacred geometry — stroke only, opacity 0.2–0.5 */}
</motion.svg>
```

- Duration: 8–24s (ceremonial slowness)
- Stroke only: 0.8–1.5px, never filled
- Opacity: 0.2–0.5 — watermark feel
- `@keyframes draw` with `stroke-dasharray: 500` and `stroke-dashoffset` animation over 3s

## Quality Checklist

Before shipping any component, verify all items:

- [ ] **Motion:** damping ≥ 20? Duration 180–600ms? Spring preset matches module?
- [ ] **Surface:** Luminance stacking visible at 0.1s glance? Not pure black?
- [ ] **Glass:** blur 20–32px? Border `rgba(255,255,255,0.08)`?
- [ ] **Typography:** Cormorant + `opsz` variable setting on headings? max-width 68ch on body?
- [ ] **Spacing:** 8pt grid? Wizard top margin ≥ 120px?
- [ ] **Contrast:** ≥ 4.5:1 (prefer 7:1)? No pure white on pure black?
- [ ] **Module accent:** Correct color? Inner glow applied?
- [ ] **Reduced motion:** `useReducedMotion()` guard present? Duration 0 when reduced?
- [ ] **Crisis flows:** No auto-dismiss? No confetti? Spring damping ≥ 28?
- [ ] **Icons:** Stroke 1.5px? `currentColor`? Not filled?
