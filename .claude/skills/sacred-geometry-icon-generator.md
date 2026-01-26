# 💠 Sacred Geometry Icon Generator

> Generates mathematically precise, cyber-sigil aesthetic SVG React components for the AOS platform.

---

## Quick Reference

| Item | Value |
|------|-------|
| **File path** | `components/visualizations/SacredGeometryIcons/[Name]Icon.tsx` |
| **Register in** | `index.ts` → `toolsData.ts` → `iconMap.ts` |
| **ViewBox** | Always `0 0 24 24` |
| **Grid center** | `(12, 12)` |
| **Safe bounds** | Coordinates 2–22 (prevents clipping) |
| **Stroke hierarchy** | 2px → 1.5px → 1px → 0.5px → filled |
| **Colors** | Only `{color}` prop, defaults to `currentColor` |

---

## Rules (Mandatory)

- **ALWAYS** use `viewBox="0 0 24 24"` — no exceptions
- **NEVER** hardcode colors (`#hex`, `rgb()`, named colors) — use `stroke={color}` and `fill={color}`
- **ALWAYS** anchor designs at center point `(12, 12)`
- **ALWAYS** include JSDoc comment with Concept/Symbolism/Usage
- **ALWAYS** follow stroke hierarchy for visual depth
- **NEVER** apply transforms to root `<svg>` — use `<g>` or individual paths
- **ALWAYS** verify icon renders before marking complete
- **SHOULD** keep file size under 2KB

---

## Design Philosophy

**Style:** Cyber-Sigilism — circuit diagrams for spiritual concepts. Technical, thin-line, precise, symmetrical, ethereal.

**Aesthetic Fusion:**
- Polyhedral cores, geodesic patterns
- Sacred proportions, golden ratio relationships
- Alchemical symbolism (vessels, transformations)
- Eastern esotericism (mandalas, chakras)
- Neural/circuit network patterns

---

## Stroke Hierarchy

| Level | Width | Opacity | Purpose | Example |
|-------|-------|---------|---------|---------|
| **Primary** | `2px` | 1.0 | Main frame, outer boundary | Hexagon shell |
| **Secondary** | `1.5px` | 1.0 | Inner chambers, subdivisions | Nested triangles |
| **Data/Flow** | `1px` | 1.0 | Connections, circuitry, paths | Neural lines |
| **Detail** | `0.5px` | 0.4–0.6 | Accents, rays, fine patterns | Orbital rings |
| **Focal** | `fill` | 1.0 | Center points, intersections | Core circles |

---

## Geometry Cheat Sheet

**Center:** `(12, 12)` — all designs anchor here

### Common Coordinates (24px grid)

| Shape | Coordinates / Path |
|-------|-------------------|
| **Hexagon (r=8)** | `M12 4 L19 8 L19 16 L12 20 L5 16 L5 8 Z` |
| **Diamond** | `M12 3 L21 12 L12 21 L3 12 Z` |
| **Triangle ▲** | `M12 4 L20 18 H4 Z` |
| **Triangle ▼** | `M12 20 L20 6 H4 Z` |
| **Square** | `M4 4 H20 V20 H4 Z` |
| **Circle (r=8)** | `<circle cx="12" cy="12" r="8"/>` |
| **Cross** | `M12 4 V20 M4 12 H20` |
| **Vesica Piscis** | Two overlapping circles, centers at (8,12) and (16,12) |

### Useful Radii
- **Inner ring:** r=4
- **Middle ring:** r=6
- **Outer ring:** r=8–9

---

## Component Template

```tsx
import React from 'react';

interface {{NAME}}IconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * {{NAME}} Icon
 * Concept: {{CONCEPT}}
 * Symbolism: {{SYMBOLISM}}
 * Usage: {{USAGE}}
 */
export default function {{NAME}}Icon({
  size = 64,
  color = 'currentColor',
  className = ''
}: {{NAME}}IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Main structure */}

      {/* SECONDARY (1.5px) - Inner forms */}

      {/* DATA LINES (1px) - Connections */}

      {/* DETAILS (0.5px) - Fine accents */}

      {/* FOCAL POINT (filled) - Center */}
    </svg>
  );
}
```

---

## Generation Protocol

### Step 1: Geometry Planning (Think First)

Before writing code, determine:

1. **Anchor:** Center at (12, 12)
2. **Bounds:** Main shapes between coordinates 2–22
3. **Symmetry type:** Radial (4/6/8-fold) or Bilateral?
4. **Base primitives:** Which shapes? (hexagon, circles, triangles)
5. **Layer mapping:** What goes at each stroke weight?

### Step 2: Create Component

Generate file at: `components/visualizations/SacredGeometryIcons/[Name]Icon.tsx`

- Use SVG primitives (`<circle>`, `<rect>`, `<line>`, `<polygon>`) where possible
- Use `<path>` for complex polygons
- Apply stroke hierarchy top-to-bottom in code
- Add JSDoc with Concept/Symbolism/Usage

### Step 3: Register Icon

**1. Export** — Add to `components/visualizations/SacredGeometryIcons/index.ts`:
```tsx
export { default as {{NAME}}Icon } from './{{NAME}}Icon';
```

**2. Type** — Add to `IconName` union in `data/toolsData.ts`:
```tsx
export type IconName =
  | 'ExistingIcon'
  | '{{NAME}}'  // ← Add here
```

**3. Map** — Add to `lib/iconMap.ts`:
```tsx
{{NAME}}: SacredIcons.{{NAME}}Icon,
```

### Step 4: Verify

```bash
npm run type-check && npm run build
```

Test visual rendering at sizes: 24px, 32px, 64px, 256px

---

## Example: ChronolithIcon

**Request:** "Create a ChronolithIcon representing time and temporal structure."

### Planning

- **Concept:** Temporal marker, clock geometry, time cycles
- **Symbolism:** Obelisk (permanence) + orbital rings (cycles)
- **Symmetry:** Radial (4-fold for cardinal directions)
- **Layers:**
  - Primary: Central obelisk shape
  - Secondary: Time ring
  - Data: Connecting lines
  - Detail: Tick marks
  - Focal: Center point

### Implementation

```tsx
import React from 'react';

interface ChronolithIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Chronolith Icon
 * Concept: Temporal marker, the geometry of time
 * Symbolism: Obelisk permanence surrounded by cyclical time rings
 * Usage: Time-tracking features, temporal practices, scheduling
 */
export default function ChronolithIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: ChronolithIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Obelisk */}
      <path d="M12 3L14.5 7V19H9.5V7L12 3Z" strokeWidth="2" />

      {/* SECONDARY (1.5px) - Time ring */}
      <circle cx="12" cy="12" r="9" strokeWidth="1.5" />

      {/* DATA LINES (1px) - Cardinal connectors */}
      <path d="M12 3V1M12 23V21M1 12H3M21 12H23" strokeWidth="1" />

      {/* DETAILS (0.5px) - Hour marks */}
      <path d="M5.5 5.5L6.5 6.5M17.5 17.5L18.5 18.5M5.5 18.5L6.5 17.5M17.5 5.5L18.5 6.5" strokeWidth="0.5" opacity="0.5" />

      {/* FOCAL POINT (filled) */}
      <circle cx="12" cy="12" r="1.5" fill={color} stroke="none" />
    </svg>
  );
}
```

---

## Icon Categories

### Current Sets

**SET 1–2: Foundation (6 icons)**
- HermeticVesselIcon, SushumnaIcon, ResonatorIcon
- TesseractIcon, CelestialRoseIcon, ThirdEyeIcon

**SET 3: Cyber-Sigil System (16 icons)**

| Category | Icons |
|----------|-------|
| **Universal** | WorldEngineIcon, VectorGateIcon, AlgorithmIcon, ChronolithIcon, CrucibleIcon, AegisIcon |
| **Body** | VesselFrameIcon, PulseMatrixIcon, SenseMandalaIcon |
| **Mind** | SynapseNetworkIcon, EngramArchiveIcon, FocusApertureIcon |
| **Spirit** | AscensionFlameIcon, InfiniteBridgeIcon |
| **Shadow** | VoidEclipseIcon, UmbraFragmentIcon |

**SET 4: Advanced Tools (5 icons)** — See SET 4 section below

### Planned Sets

**SET 5:** BridgeIcon, PortalIcon, GateIcon, BeaconIcon, OrbIcon

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Icon not rendering | Check `iconMap.ts` mapping matches exact name |
| Type error | Ensure `IconName` union includes new icon |
| Wrong color | Remove any hardcoded hex/rgb values |
| Scaling issues | Verify `viewBox` is exactly `0 0 24 24` |
| Build fails | Run `npm run type-check` to find missing exports |
| Icon looks "off-center" | Verify anchor point is `(12, 12)` |
| Clipping at edges | Keep coordinates within 2–22 range |

---

## Pre-Completion Checklist

- [ ] Geometry planned with center at (12, 12)
- [ ] Stroke hierarchy applied correctly
- [ ] JSDoc includes Concept/Symbolism/Usage
- [ ] File created at correct path
- [ ] Exported in `index.ts`
- [ ] Type added to `IconName` union
- [ ] Mapped in `iconMap.ts`
- [ ] `npm run type-check` passes
- [ ] `npm run build` passes
- [ ] Visually tested at multiple sizes
- [ ] Tested with different color themes

---

## Example Requests

```
"Create a VortexIcon for energy movement and spiral dynamics"
"I need an icon representing memory/archives for the Mind module"
"Design a protective barrier icon called AegisIcon for the Shadow module"
"Generate a LotusIcon symbolizing spiritual awakening and growth"
```

---

# SET 4: Advanced Tools Icons

Here are the 5 icons for SET 4, ready for implementation:

---

## 1. ChakreumIcon

**Concept:** Multi-chakra energy system visualization
**Symbolism:** Vertical alignment of energy centers, kundalini channel, rainbow spectrum points
**Usage:** Energy work, chakra practices, holistic body-energy mapping

```tsx
import React from 'react';

interface ChakreumIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Chakreum Icon
 * Concept: Multi-chakra energy system, unified energy centers
 * Symbolism: Vertical spine of light with radiating energy nodes
 * Usage: Energy work, chakra practices, kundalini visualization
 */
export default function ChakreumIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: ChakreumIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Central channel (Sushumna) */}
      <path d="M12 2V22" strokeWidth="2" />

      {/* SECONDARY (1.5px) - Ida and Pingala serpentine channels */}
      <path d="M8 4Q12 7 16 7Q12 10 8 10Q12 13 16 13Q12 16 8 16Q12 19 16 20" strokeWidth="1.5" />
      <path d="M16 4Q12 7 8 7Q12 10 16 10Q12 13 8 13Q12 16 16 16Q12 19 8 20" strokeWidth="1.5" />

      {/* DATA LINES (1px) - Horizontal energy emanations */}
      <path d="M9 5H15M8 8H16M7 11H17M8 14H16M9 17H15M10 20H14" strokeWidth="1" />

      {/* DETAILS (0.5px) - Outer aura field */}
      <ellipse cx="12" cy="12" rx="10" ry="11" strokeWidth="0.5" opacity="0.4" />
      <ellipse cx="12" cy="12" rx="8" ry="9" strokeWidth="0.5" opacity="0.3" />

      {/* FOCAL POINTS (filled) - Seven chakra nodes */}
      <circle cx="12" cy="4" r="1.2" fill={color} stroke="none" />
      <circle cx="12" cy="7" r="1" fill={color} stroke="none" />
      <circle cx="12" cy="10" r="1" fill={color} stroke="none" />
      <circle cx="12" cy="12" r="1.3" fill={color} stroke="none" />
      <circle cx="12" cy="14" r="1" fill={color} stroke="none" />
      <circle cx="12" cy="17" r="1" fill={color} stroke="none" />
      <circle cx="12" cy="20" r="1.2" fill={color} stroke="none" />
    </svg>
  );
}
```

---

## 2. TorsionFieldIcon

**Concept:** Rotational energy dynamics, spin fields
**Symbolism:** Spiraling vortex, electromagnetic torsion, scalar waves
**Usage:** Energy physics concepts, rotational practices, field dynamics

```tsx
import React from 'react';

interface TorsionFieldIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Torsion Field Icon
 * Concept: Rotational energy, spin dynamics, field vortices
 * Symbolism: Counter-rotating spirals creating coherent field geometry
 * Usage: Energy physics, rotational practices, vortex mathematics
 */
export default function TorsionFieldIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: TorsionFieldIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Outer torsion ring */}
      <circle cx="12" cy="12" r="9" strokeWidth="2" />

      {/* SECONDARY (1.5px) - Counter-rotating spiral arms */}
      <path d="M12 3C16 3 19 6 19 10C19 14 16 15 12 15C8 15 5 14 5 10" strokeWidth="1.5" />
      <path d="M12 21C8 21 5 18 5 14C5 10 8 9 12 9C16 9 19 10 19 14" strokeWidth="1.5" />

      {/* DATA LINES (1px) - Radial spin indicators */}
      <path d="M12 3L14 5M12 3L10 5" strokeWidth="1" />
      <path d="M21 12L19 14M21 12L19 10" strokeWidth="1" />
      <path d="M12 21L14 19M12 21L10 19" strokeWidth="1" />
      <path d="M3 12L5 14M3 12L5 10" strokeWidth="1" />

      {/* DETAILS (0.5px) - Inner field lines */}
      <circle cx="12" cy="12" r="5" strokeWidth="0.5" opacity="0.5" />
      <path d="M9 9L15 15M15 9L9 15" strokeWidth="0.5" opacity="0.4" />

      {/* FOCAL POINT (filled) - Spin axis center */}
      <circle cx="12" cy="12" r="2" fill={color} stroke="none" />
      <circle cx="12" cy="12" r="0.8" fill="none" stroke={color} strokeWidth="0.5" />
    </svg>
  );
}
```

---

## 3. PhaseSpaceIcon

**Concept:** State space visualization, possibility matrices
**Symbolism:** Coordinate system with trajectory paths, attractor basins
**Usage:** Decision mapping, state analysis, system dynamics

```tsx
import React from 'react';

interface PhaseSpaceIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Phase Space Icon
 * Concept: State space, possibility field, dynamic trajectories
 * Symbolism: Coordinate grid with flowing attractor patterns
 * Usage: Decision mapping, system states, dynamic analysis
 */
export default function PhaseSpaceIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: PhaseSpaceIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Coordinate axes */}
      <path d="M3 12H21" strokeWidth="2" />
      <path d="M12 3V21" strokeWidth="2" />

      {/* SECONDARY (1.5px) - Phase trajectory / Strange attractor */}
      <path d="M6 6Q9 9 12 8Q15 7 16 10Q17 13 14 15Q11 17 9 14Q7 11 9 9Q11 7 14 8" strokeWidth="1.5" />

      {/* DATA LINES (1px) - Grid structure */}
      <path d="M6 3V21M18 3V21" strokeWidth="1" opacity="0.6" />
      <path d="M3 6H21M3 18H21" strokeWidth="1" opacity="0.6" />

      {/* DETAILS (0.5px) - Probability density contours */}
      <ellipse cx="12" cy="12" rx="4" ry="3" strokeWidth="0.5" opacity="0.5" />
      <ellipse cx="12" cy="12" rx="6" ry="5" strokeWidth="0.5" opacity="0.4" />
      <ellipse cx="12" cy="12" rx="8" ry="7" strokeWidth="0.5" opacity="0.3" />

      {/* Axis arrows */}
      <path d="M21 12L19 10M21 12L19 14" strokeWidth="1" />
      <path d="M12 3L10 5M12 3L14 5" strokeWidth="1" />

      {/* FOCAL POINTS (filled) - State markers */}
      <circle cx="12" cy="12" r="1.5" fill={color} stroke="none" />
      <circle cx="8" cy="8" r="0.8" fill={color} stroke="none" />
      <circle cx="16" cy="10" r="0.8" fill={color} stroke="none" />
      <circle cx="14" cy="16" r="0.8" fill={color} stroke="none" />
    </svg>
  );
}
```

---

## 4. HolonIcon

**Concept:** Nested wholeness, part-whole relationships
**Symbolism:** Recursive containers, fractal self-similarity, holarchy
**Usage:** Systems thinking, nested categories, organizational structures

```tsx
import React from 'react';

interface HolonIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Holon Icon
 * Concept: Nested wholeness, fractal self-containment
 * Symbolism: Each part contains the whole, recursive structure
 * Usage: Systems thinking, holarchy, nested organization
 */
export default function HolonIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: HolonIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Outer container hexagon */}
      <path d="M12 2L20 7V17L12 22L4 17V7L12 2Z" strokeWidth="2" />

      {/* SECONDARY (1.5px) - Middle nested hexagon */}
      <path d="M12 5L17 8V16L12 19L7 16V8L12 5Z" strokeWidth="1.5" />

      {/* DATA LINES (1px) - Inner nested hexagon */}
      <path d="M12 8L15 10V14L12 16L9 14V10L12 8Z" strokeWidth="1" />

      {/* Connection lines between levels */}
      <path d="M12 2V5M12 19V22" strokeWidth="1" />
      <path d="M4 7L7 8M17 8L20 7" strokeWidth="1" />
      <path d="M4 17L7 16M17 16L20 17" strokeWidth="1" />

      {/* DETAILS (0.5px) - Recursive implication lines */}
      <path d="M12 5L12 8M9 10L7 8M15 10L17 8" strokeWidth="0.5" opacity="0.5" />
      <path d="M9 14L7 16M15 14L17 16M12 16V19" strokeWidth="0.5" opacity="0.5" />

      {/* FOCAL POINT (filled) - Core unity */}
      <circle cx="12" cy="12" r="1.8" fill={color} stroke="none" />

      {/* Corner nodes showing fractal containment */}
      <circle cx="12" cy="2" r="0.8" fill={color} stroke="none" />
      <circle cx="20" cy="7" r="0.8" fill={color} stroke="none" />
      <circle cx="20" cy="17" r="0.8" fill={color} stroke="none" />
      <circle cx="12" cy="22" r="0.8" fill={color} stroke="none" />
      <circle cx="4" cy="17" r="0.8" fill={color} stroke="none" />
      <circle cx="4" cy="7" r="0.8" fill={color} stroke="none" />
    </svg>
  );
}
```

---

## 5. MetasyneIcon

**Concept:** Integrated knowledge synthesis, meta-cognition
**Symbolism:** Brain-circuit fusion, knowledge web, emergent understanding
**Usage:** Learning integration, knowledge mapping, wisdom synthesis

```tsx
import React from 'react';

interface MetasyneIconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Metasyne Icon
 * Concept: Meta-synthesis, integrated knowing, emergent wisdom
 * Symbolism: Convergent knowledge streams forming unified insight
 * Usage: Learning integration, knowledge synthesis, meta-cognition
 */
export default function MetasyneIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: MetasyneIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* PRIMARY (2px) - Central synthesis diamond */}
      <path d="M12 4L18 12L12 20L6 12L12 4Z" strokeWidth="2" />

      {/* SECONDARY (1.5px) - Convergent knowledge streams */}
      <path d="M2 4L6 12L2 20" strokeWidth="1.5" />
      <path d="M22 4L18 12L22 20" strokeWidth="1.5" />
      <path d="M4 2H20" strokeWidth="1.5" />
      <path d="M4 22H20" strokeWidth="1.5" />

      {/* DATA LINES (1px) - Internal synthesis web */}
      <path d="M12 4L12 20" strokeWidth="1" />
      <path d="M6 12H18" strokeWidth="1" />
      <path d="M8 8L16 16M16 8L8 16" strokeWidth="1" opacity="0.7" />

      {/* DETAILS (0.5px) - Knowledge node connections */}
      <path d="M2 4L4 2M22 4L20 2" strokeWidth="0.5" opacity="0.5" />
      <path d="M2 20L4 22M22 20L20 22" strokeWidth="0.5" opacity="0.5" />
      <circle cx="12" cy="12" r="6" strokeWidth="0.5" opacity="0.4" />

      {/* FOCAL POINTS (filled) - Knowledge nodes */}
      <circle cx="12" cy="12" r="2.2" fill={color} stroke="none" />
      <circle cx="12" cy="4" r="1" fill={color} stroke="none" />
      <circle cx="12" cy="20" r="1" fill={color} stroke="none" />
      <circle cx="6" cy="12" r="1" fill={color} stroke="none" />
      <circle cx="18" cy="12" r="1" fill={color} stroke="none" />

      {/* Corner wisdom points */}
      <circle cx="2" cy="4" r="0.8" fill={color} stroke="none" />
      <circle cx="22" cy="4" r="0.8" fill={color} stroke="none" />
      <circle cx="2" cy="20" r="0.8" fill={color} stroke="none" />
      <circle cx="22" cy="20" r="0.8" fill={color} stroke="none" />
    </svg>
  );
}
```

---

## Registration Code

### 1. Add to `index.ts`

```tsx
export { default as ChakreumIcon } from './ChakreumIcon';
export { default as TorsionFieldIcon } from './TorsionFieldIcon';
export { default as PhaseSpaceIcon } from './PhaseSpaceIcon';
export { default as HolonIcon } from './HolonIcon';
export { default as MetasyneIcon } from './MetasyneIcon';
```

### 2. Add to `IconName` type in `toolsData.ts`

```tsx
export type IconName =
  // ... existing icons
  | 'Chakreum'
  | 'TorsionField'
  | 'PhaseSpace'
  | 'Holon'
  | 'Metasyne'
```

### 3. Add to `iconMap.ts`

```tsx
Chakreum: SacredIcons.ChakreumIcon,
TorsionField: SacredIcons.TorsionFieldIcon,
PhaseSpace: SacredIcons.PhaseSpaceIcon,
Holon: SacredIcons.HolonIcon,
Metasyne: SacredIcons.MetasyneIcon,
```

---

## SET 4 Summary

| Icon | Concept | Primary Shape | Module Affinity |
|------|---------|---------------|-----------------|
| **ChakreumIcon** | Multi-chakra energy system | Vertical spine + nodes | Body/Spirit |
| **TorsionFieldIcon** | Rotational energy dynamics | Counter-spirals + ring | Universal |
| **PhaseSpaceIcon** | State space / possibilities | Coordinate grid + attractor | Mind |
| **HolonIcon** | Nested wholeness | Recursive hexagons | Universal |
| **MetasyneIcon** | Knowledge synthesis | Diamond + convergent streams | Mind/Spirit |
