---
name: color-system
description: Design perceptually uniform color systems for frontend UI using OKLCH, APCA-aware palettes, and design token architecture. Use this skill whenever the user asks to generate a color palette, build a shade/tint ramp, design a token system, choose brand colors, create light/dark theme color schemes, pick neutrals, or critique an existing palette. Also trigger when the user mentions OKLCH, Radix colors, Tailwind color ramps, Material 3 dynamic color, or asks questions like "what color should my primary be" or "how do I make a consistent shade scale". If color choices are involved in any UI work, default to using this skill.
---

# Color System Skill

Reason about color like a senior visual designer with deep knowledge of perceptual science. Work in OKLCH. Think in systems, not individual hex values.

---

## Core Mental Model

**Never design color in RGB/HSL. Always work in OKLCH, then export to hex.**

Why:
- RGB/HSL lightness is *not perceptually uniform* — 50% yellow appears far brighter than 50% blue
- Equal numeric steps in RGB ≠ equal visual steps (gradients go muddy, shade ramps look uneven)
- OKLCH: `oklch(L C H)` — L (0–1 lightness), C (chroma/colorfulness), H (hue 0–360°)
- Equal L changes = roughly equal perceived brightness across ALL hues
- Adjust C without shifting brightness; rotate H without affecting L or C

**Every token is a function of its neighbors.** Always evaluate colors in context, not on isolated swatches.

---

## OKLCH Palette Generation

### Building a shade ramp (50–950)

1. **Set seed color** in OKLCH (e.g. brand primary)
2. **Step L uniformly** from ~0.97 (lightest) to ~0.20 (darkest) in equal increments
3. **Taper chroma** — reduce C slightly at extremes to avoid neon darks or washed lights
4. **Keep H constant** (or apply slight hue shift for warmth/coolness at extremes)
5. **Export to hex** for compatibility

Typical L anchor points for 9-step scale:
| Step | L range  | Use               |
|------|----------|-------------------|
| 50   | 0.96–0.98| Page background   |
| 100  | 0.93–0.96| Subtle bg         |
| 200  | 0.87–0.92| Borders, dividers |
| 300  | 0.78–0.85| Inactive borders  |
| 400  | 0.68–0.75| Placeholder text  |
| 500  | 0.58–0.65| Secondary text    |
| 600  | 0.48–0.55| Body text (light) |
| 700  | 0.38–0.45| Main fills        |
| 800  | 0.28–0.35| Hover fills       |
| 900  | 0.18–0.25| Text on light bg  |
| 950  | 0.12–0.18| High-emphasis     |

### Fixing "yellow looks lighter" problem
Yellow and green appear brighter than blue/purple at same L. Compensate:
- Boost C for blues to increase perceived weight
- Reduce C for yellows/greens at same L step
- Goal: visual prominence should match step number across hues

---

## Reference Design Systems

### Radix Colors (recommended for component UIs)
12-step perceptually uniform scales. Use step semantics:
- **1–3**: Page/panel backgrounds
- **4–8**: Subtle borders, surface tints, UI chrome
- **9**: Main interactive fill (button bg, badge)
- **10**: Hover state
- **11–12**: Foreground text and icons

Gray families: Slate (cool), Sage (green-tinted), Mauve (purple-tinted), Olive, Sand.  
**Rule**: Match neutral family hue to your brand primary for visual coherence.

### Tailwind v4 OKLCH Ramps
- Define base in OKLCH → generate 50–950 ramp → export as `--color-primary-N` CSS custom properties
- Tools: colorgaffle.com, schalkburger.dev/posts/tintwind-generator, uicolors.app

### Material Design 3 Dynamic Color
- Derive full palette from a single seed using tonal palettes (tones 0–100)
- Roles: primary, secondary, tertiary, neutral, neutral-variant, error
- Each role has: container, on-container, light-scheme, dark-scheme mappings
- JS libraries: `@material/material-color-utilities`, MaterialKolor

---

## Design Token Architecture (two-layer model)

```
Base tokens (raw values in OKLCH → hex)
  primary-60: oklch(0.60 0.18 260)
  neutral-98: oklch(0.98 0.00 0)

Semantic tokens (usage aliases, theme-aware)
  color-bg-default: → neutral-98 (light) / neutral-10 (dark)
  color-text-muted: → neutral-60
  color-border-strong: → primary-30
  color-interactive-fill: → primary-60
  color-interactive-hover: → primary-70
```

**CSS implementation:**
```css
/* Base */
--primary-60: oklch(0.60 0.18 260deg);

/* Semantic */
--color-bg: var(--primary-98);
--color-text: var(--primary-10);

/* Dynamic hover via color-mix */
--color-btn-hover: color-mix(in oklch, var(--primary-60) 90%, black);
```

---

## Psychological / Intent Mapping

When user describes intent, map to OKLCH regions:

| Intent                   | L range   | C range  | H region          |
|--------------------------|-----------|----------|-------------------|
| Professional, trustworthy| 0.35–0.55 | 0.08–0.15| Blues (220–260°)  |
| Energetic, playful       | 0.55–0.70 | 0.18–0.28| Oranges/reds      |
| Premium, sophisticated   | 0.20–0.40 | 0.04–0.10| Purples/navies    |
| Calm, clinical           | 0.50–0.70 | 0.06–0.12| Blue-greens       |
| Warm, approachable       | 0.60–0.75 | 0.12–0.20| Yellows/oranges   |
| Bold, urgent             | 0.45–0.60 | 0.22–0.32| Reds (15–30°)     |

Cultural caveats: red = danger (West) / luck (East); white = purity (West) / mourning (East). Flag for global products.

---

## Neutral Selection Rules

- Neutrals should **harmonize with brand primary** — tint grays toward the primary hue
- For blues: use Slate (H ~240°) at low C (~0.01–0.02)
- For warm brands: use Sand or Mauve
- Never use pure gray (C=0) alongside saturated hues — it creates visual disconnection

---

## Common Mistakes (and fixes)

| Mistake | Fix |
|---------|-----|
| Equal HSL % → uneven perceived brightness | Ramp in OKLCH L instead |
| Hand-picked hex steps look inconsistent | Use algorithmic ramp with equal ΔL |
| Yellow and blue look like different "weights" at same step | Calibrate C per-hue to equalize prominence |
| Gradients go muddy/gray in the middle | Interpolate in oklch(), not rgb() or hsl() |
| Isolated swatch looks fine, breaks in layout | Test always in representative layout context |

---

## References (load if needed)
- `references/oklch-deep.md` — OKLCH math, P3 gamut, browser support
- `references/design-systems.md` — Radix, M3, Tailwind generator details
- Color psychology mappings: see Section 3 of source document
- Contrast/accessibility: use the **color-accessibility** skill
