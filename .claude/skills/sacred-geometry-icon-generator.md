# Sacred Geometry Icon Generator Skill

## Overview

This skill generates new SVG-based sacred geometry icons for the AOS platform. Each icon is a mathematically precise, thematically aligned React component that inherits `currentColor` for seamless theming.

## Icon Structure

All sacred geometry icons follow this standard pattern:

```tsx
import React from 'react';

interface [IconName]IconProps {
  size?: number;
  color?: string;
  className?: string;
}

export default function [IconName]Icon({
  size = 64,
  color = 'currentColor',
  className = ''
}: [IconName]IconProps) {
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
      {/* SVG paths here */}
    </svg>
  );
}
```

## Design Principles

### Stroke Hierarchy (visual depth)
- **2px**: Primary structure (main frame/outline)
- **1.5px**: Secondary structures (inner chambers, bridges)
- **1px**: Data lines (connections, flows)
- **0.5px**: Detail marks (accents, rays, subtle elements)
- **Filled shapes**: Core points (pupils, centers, focal points)

### Theming
- All strokes use `stroke={color}` parameter
- Primary `color` defaults to `currentColor`
- Filled elements use `fill={color}` to match stroke
- Opacity variations (0.3-0.6) create depth on fine lines

### Geometry Concepts
- **Polyhedral cores**: Hexagons, hexahedrons, geodesic patterns
- **Sacred proportions**: Golden ratio relationships, symmetry
- **Alchemical symbolism**: Vessels, crucibles, transformations
- **Consciousness maps**: Circuits, networks, spirals
- **Eastern esotericism**: Mandalas, chakras, sacred cycles
- **Cyber-sigil fusion**: Tech + mystical blend

## Icon Categories

### SET 1 & 2: Original Sacred Geometry (6 icons)
Already exist - used as references and foundations
- HermeticVesselIcon
- SushumnaIcon
- ResonatorIcon
- TesseractIcon
- CelestialRoseIcon
- ThirdEyeIcon

### SET 3: Cyber-Sigil System (16 icons) - CURRENT
Universal tools + domain-specific icons:

**Universal/General (6)**
- WorldEngineIcon - Polyhedral core, network state
- VectorGateIcon - Penrose triangle, directional flow
- AlgorithmIcon - Diamond aperture, logic
- ChronolithIcon - Temporal marker, clock geometry
- CrucibleIcon - Transformation vessel, duality
- AegisIcon - Protective shield, boundary

**Body Module (3)**
- VesselFrameIcon - Physical vessel, structure
- PulseMatrixIcon - Rhythmic patterns, vitality
- SenseMandalaIcon - Sensory integration, awareness

**Mind Module (3)**
- SynapseNetworkIcon - Neural connections, cognition
- EngramArchiveIcon - Memory storage, records
- FocusApertureIcon - Concentration lens, clarity

**Spirit Module (2)**
- AscensionFlameIcon - Transcendence, elevation
- InfiniteBridgeIcon - Wholeness, infinity

**Shadow Module (2)**
- VoidEclipseIcon - Eclipse, shadow, void
- UmbraFragmentIcon - Fragment, darkness, integration

## How to Generate New Icons

### Step 1: Define the Icon Concept
Provide:
- **Icon Name** (PascalCase, e.g., `ChaliceIcon`)
- **Concept**: What does it represent? (e.g., "The sacred vessel, transformation, reception")
- **Symbolism**: Visual metaphors (e.g., "Grail shape, alchemical container, empty space")
- **Usage**: Where/how it's used (e.g., "Ritual tools, transformation practices")
- **Category**: Universal, Body, Mind, Spirit, or Shadow
- **Color theme**: Primary color when displayed (optional)

### Step 2: Design Process
1. **Research geometric base**: polyhedra, fractals, or sacred ratios
2. **Draft paths**: Start with 2px primary structure
3. **Add details**: Layer in 1.5px, 1px, 0.5px elements
4. **Incorporate symbolism**: Subtle marks, duality, flow
5. **Test at multiple sizes**: 24px, 32px, 64px, 256px

### Step 3: File Creation
Create file: `components/visualizations/SacredGeometryIcons/[IconName]Icon.tsx`

Template:
```tsx
import React from 'react';

interface [IconName]IconProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * [IconName] Icon
 * Concept: [Concept here]
 * Symbolism: [Symbolism here]
 * Usage: [Usage here]
 */
export default function [IconName]Icon({
  size = 64,
  color = 'currentColor',
  className = ''
}: [IconName]IconProps) {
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
      {/* PRIMARY STRUCTURE (2px) - Description */}
      <path d="..." strokeWidth="2" />

      {/* SECONDARY STRUCTURE (1.5px) - Description */}
      <path d="..." strokeWidth="1.5" />

      {/* DATA LINES (1px) - Description */}
      <path d="..." strokeWidth="1" />

      {/* DETAIL MARKS (0.5px) - Description */}
      <line x1="..." y1="..." x2="..." y2="..." strokeWidth="0.5" opacity="0.5" />

      {/* FOCAL POINT (Filled) */}
      <circle cx="12" cy="12" r="2" fill={color} stroke="none" />
    </svg>
  );
}
```

### Step 4: Export Registration
Add to `components/visualizations/SacredGeometryIcons/index.ts`:
```tsx
export { default as [IconName]Icon } from './[IconName]Icon';
```

### Step 5: Type Registration
Add to `data/toolsData.ts` IconName union:
```tsx
export type IconName =
  | 'ExistingIcons'
  | '[IconName]'  // NEW
```

### Step 6: Icon Map Registration
Add to `lib/iconMap.ts`:
```tsx
[IconName]: SacredIcons.[IconName]Icon,
```

### Step 7: Integration
Use in components with:
```tsx
{React.createElement(getIconComponent('[IconName]') || 'div', { size: 32, className: 'text-amber-400' })}
```

## Example: Creating a New Icon

### Request
"Create a LotusIcon for meditation/spiritual practice. Should symbolize blooming consciousness, growth, purity."

### SVG Concept
- **Outer petals** (2px): Lotus petal shape via paths
- **Inner petals** (1.5px): Smaller overlapping petals
- **Stamen** (1px): Radiating lines from center
- **Center** (filled): Core point
- **Water ripples** (0.5px): Subtle concentric circles below

### Implementation
```tsx
/**
 * Lotus Icon
 * Concept: Spiritual bloom, awakening consciousness
 * Symbolism: Lotus floating on water, growth from mud to light
 * Usage: Meditation practices, spiritual transformation
 */
export default function LotusIcon({
  size = 64,
  color = 'currentColor',
  className = ''
}: LotusIconProps) {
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
      {/* OUTER PETALS (2px) - 6 petal structure */}
      <path d="M12 2L16 6V14L12 18L8 14V6L12 2" strokeWidth="2" />
      <path d="M18 6L22 8V16L18 18L14 16V8L18 6" strokeWidth="2" transform="rotate(60, 12, 12)" />
      <path d="M6 6L2 8V16L6 18L10 16V8L6 6" strokeWidth="2" transform="rotate(-60, 12, 12)" />

      {/* INNER STRUCTURE (1.5px) - Nested petals */}
      <path d="M12 6L14 9V15L12 18L10 15V9L12 6" strokeWidth="1.5" />

      {/* STAMEN (1px) - Center rays */}
      <line x1="12" y1="8" x2="12" y2="16" strokeWidth="1" />
      <line x1="8" y1="12" x2="16" y2="12" strokeWidth="1" />
      <line x1="9" y1="9" x2="15" y2="15" strokeWidth="1" />
      <line x1="15" y1="9" x2="9" y2="15" strokeWidth="1" />

      {/* WATER RIPPLES (0.5px) - Subtle circles */}
      <circle cx="12" cy="18" r="4" strokeWidth="0.5" opacity="0.4" />
      <circle cx="12" cy="18" r="6" strokeWidth="0.5" opacity="0.3" />

      {/* BLOOM CENTER (Filled) - Focal point */}
      <circle cx="12" cy="12" r="2" fill={color} stroke="none" />
    </svg>
  );
}
```

## Best Practices

1. **Viewbox**: Always use `0 0 24 24` for consistency
2. **Stroke widths**: Use the 2px → 1.5px → 1px → 0.5px hierarchy
3. **Comments**: Document each stroke hierarchy section
4. **Symmetry**: Leverage geometry for balanced designs
5. **Opacity**: Use 0.3-0.6 opacity for fine detail lines
6. **Filled elements**: Use for focal points (circles, small rectangles)
7. **currentColor**: Never hardcode colors in SVG paths
8. **Size scaling**: Test at 24px (tight), 64px (standard), 256px (large)

## Testing

After creating an icon:

1. **Import verification**: `npm run type-check`
2. **Visual verification**: Check at multiple sizes in component
3. **Color themes**: Test with different parent text colors (blue, amber, purple, emerald)
4. **Export file size**: Keep .tsx file under 2KB
5. **Build verification**: `npm run build` succeeds

## Future Icon Sets (Planning)

### SET 4: Advanced Tools (Potential)
- ChakreumIcon - Multi-chakra visualization
- TorsionFieldIcon - Rotational energy
- PhaseSpaceIcon - State space diagrams
- HolonIcon - Nested wholeness
- MetasyneIcon - Integrated knowledge

### SET 5: Ecosystem Connections
- BridgeIcon - Connection between domains
- PortalIcon - Gateway, access
- GateIcon - Threshold, initiation
- BeaconIcon - Guidance, light
- OrbIcon - Completeness, cycles

## Related Files

- **Icon directory**: `components/visualizations/SacredGeometryIcons/`
- **Export registry**: `components/visualizations/SacredGeometryIcons/index.ts`
- **Type definitions**: `data/toolsData.ts` (IconName type)
- **Runtime mapper**: `lib/iconMap.ts` (getIconComponent)
- **Integration examples**: Mind/Body/Spirit/Shadow tabs

## Common Pitfalls

❌ **Don't hardcode colors** - Use `stroke={color}` and `fill={color}`
❌ **Don't skip stroke hierarchy** - Creates visual confusion
❌ **Don't use too many filled elements** - Breaks the line-based aesthetic
❌ **Don't ignore viewBox scaling** - Test at extreme sizes
❌ **Don't forget to export** - Add to index.ts and iconMap.ts

## Quick Checklist

- [ ] Icon concept documented with name, symbolism, usage
- [ ] SVG created with proper stroke hierarchy
- [ ] File created: `components/visualizations/SacredGeometryIcons/[IconName]Icon.tsx`
- [ ] Added to `index.ts` exports
- [ ] Type added to `IconName` union in `data/toolsData.ts`
- [ ] Icon mapped in `lib/iconMap.ts`
- [ ] Type-check passes: `npm run type-check`
- [ ] Build passes: `npm run build`
- [ ] Visually tested at multiple sizes and color themes
