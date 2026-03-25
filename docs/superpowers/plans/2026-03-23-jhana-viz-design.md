# Jhana Visualizer Design Improvement Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the Jhana spiral visualizer with a perceptually-uniform OKLCH color system, immersive 3D canvas, differentiated form/formless materials, Motion-driven DOM transitions, and AOS-compliant icons.

**Architecture:** Replace ad-hoc hex colors with a OKLCH-derived narrative palette (warm form jhanas → dissolving cool formless jhanas). Enlarge the 3D canvas to be fully immersive. Use `motion/react` for info panel and tab reveals. Replace all Lucide icons in JhanaTracker with SacredGeometryIcons.

**Tech Stack:** R3F + drei (3D viz, already in use), `motion/react` (DOM transitions), OKLCH → hex color system, SacredGeometryIcons (icon replacement).

**Note on Remotion:** Remotion is a video-rendering framework, not an interactive UI library. It does not apply to this task.

---

## Color Design Reference (OKLCH Narrative Palette)

The visual story: warm, saturated form jhanas dissolve into pale, barely-there formless jhanas.

| Jhana | OKLCH | Hex (approx) | Story |
|---|---|---|---|
| Access Concentration | oklch(0.52 0.10 285) | #7a6fa8 | Threshold gathering |
| Momentary Concentration | oklch(0.60 0.08 285) | #9d90c0 | Fleeting glimpses |
| 1st Jhana | oklch(0.58 0.17 22) | #d4726a | Piti erupts, warm ruby |
| 2nd Jhana | oklch(0.65 0.15 52) | #d4a055 | Thought drops, golden joy |
| 3rd Jhana | oklch(0.72 0.12 78) | #d4c46a | Pure sukha, warm gold |
| 4th Jhana | oklch(0.68 0.07 148) | #8abda0 | Equanimity, neutral sage |
| 5th Jhana | oklch(0.74 0.05 210) | #88bdd4 | Space, pale sky |
| 6th Jhana | oklch(0.76 0.03 200) | #96c4cc | Consciousness, whisper cyan |
| 7th Jhana | oklch(0.78 0.02 240) | #a8b8d0 | Nothingness, ghost blue |
| 8th Jhana | oklch(0.88 0.01 285) | #d4cce4 | Pearl — nearly gone |

Chroma (C) drops from 0.17 at 1st Jhana to 0.01 at 8th, encoding dissolution perceptually.

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `components/visualizations/JhanaSpiralVisualizer3D.tsx` | Modify | New colors, larger canvas, differentiated materials, Motion info panel |
| `components/wizards/JhanaTracker.tsx` | Modify | Replace all Lucide icons with SacredGeometryIcons, Motion section transitions |
| `components/visualizations/JhanaSpiralVisualizer.tsx` | Modify | New colors, remove dead X import, replace ChevronDown with AOSArrow |

---

## Task 1: Define the OKLCH Color Constants Module

**Files:**
- Modify: `components/visualizations/JhanaSpiralVisualizer3D.tsx` (top of file, constants section)
- Modify: `components/visualizations/JhanaSpiralVisualizer.tsx` (top of file, JHANA_COLORS)

- [ ] **Step 1: Replace JHANA_COLORS in JhanaSpiralVisualizer3D.tsx**

Replace the `JHANA_COLORS` constant (lines 13–24) with the OKLCH-derived palette. Also add a `JHANA_OPACITY` map that encodes how translucent formless jhana spheres should be (form = opaque, formless = ghostly):

```typescript
// Derived from OKLCH narrative palette — warm form jhanas → pale formless jhanas
// Chroma drops from 0.17 (1st) to 0.01 (8th) encoding dissolution
const JHANA_COLORS: Record<JhanaLevel, number> = {
  'Access Concentration': 0x7a6fa8,
  'Momentary Concentration': 0x9d90c0,
  '1st Jhana': 0xd4726a,
  '2nd Jhana': 0xd4a055,
  '3rd Jhana': 0xd4c46a,
  '4th Jhana': 0x8abda0,
  '5th Jhana': 0x88bdd4,
  '6th Jhana': 0x96c4cc,
  '7th Jhana': 0xa8b8d0,
  '8th Jhana': 0xd4cce4,
};

// Form jhanas: solid (opacity 1.0). Formless: increasingly translucent.
const JHANA_SPHERE_OPACITY: Record<JhanaLevel, number> = {
  'Access Concentration': 0.85,
  'Momentary Concentration': 0.85,
  '1st Jhana': 1.0,
  '2nd Jhana': 1.0,
  '3rd Jhana': 0.95,
  '4th Jhana': 0.90,
  '5th Jhana': 0.70,
  '6th Jhana': 0.55,
  '7th Jhana': 0.40,
  '8th Jhana': 0.25,
};

// Is this a formless jhana? Used for material differentiation.
const FORMLESS_JHANAS: Set<JhanaLevel> = new Set([
  '5th Jhana', '6th Jhana', '7th Jhana', '8th Jhana'
]);
```

- [ ] **Step 2: Replace JHANA_COLORS in JhanaSpiralVisualizer.tsx**

Replace lines 5–16 with the CSS-hex version of the same palette:

```typescript
const JHANA_COLORS: Record<JhanaLevel, string> = {
  'Access Concentration': '#7a6fa8',
  'Momentary Concentration': '#9d90c0',
  '1st Jhana': '#d4726a',
  '2nd Jhana': '#d4a055',
  '3rd Jhana': '#d4c46a',
  '4th Jhana': '#8abda0',
  '5th Jhana': '#88bdd4',
  '6th Jhana': '#96c4cc',
  '7th Jhana': '#a8b8d0',
  '8th Jhana': '#d4cce4',
};
```

- [ ] **Step 3: Commit**

```bash
git add components/visualizations/JhanaSpiralVisualizer3D.tsx components/visualizations/JhanaSpiralVisualizer.tsx
git commit -m "feat(jhana): introduce OKLCH narrative color palette — warm form to pale formless"
```

---

## Task 2: Differentiated 3D Materials (Form vs Formless)

**Files:**
- Modify: `components/visualizations/JhanaSpiralVisualizer3D.tsx` — `JhanaPointMesh` component (lines 73–109)

- [ ] **Step 1: Update JhanaPointMesh to use differentiated materials**

Replace the `JhanaPointMesh` return (lines 90–108) so form jhanas are metallic/solid and formless jhanas are translucent/glassy:

```tsx
return (
  <group position={[position.x, position.y, position.z]}>
    <mesh ref={meshRef} onClick={(e) => { e.stopPropagation(); onSelectJhana(jhana); }}>
      <icosahedronGeometry args={[0.7, 5]} />
      {isFormless ? (
        // Formless: translucent glass — consciousness dissolving
        <meshPhysicalMaterial
          color={JHANA_COLORS[jhana]}
          emissive={new THREE.Color(JHANA_COLORS[jhana])}
          emissiveIntensity={0.4}
          metalness={0.1}
          roughness={0.05}
          transmission={1 - JHANA_SPHERE_OPACITY[jhana]}
          transparent
          opacity={JHANA_SPHERE_OPACITY[jhana]}
          thickness={0.5}
        />
      ) : (
        // Form jhanas: metallic, solid, present
        <meshStandardMaterial
          color={JHANA_COLORS[jhana]}
          emissive={new THREE.Color(JHANA_COLORS[jhana])}
          emissiveIntensity={isSelected ? 0.9 : 0.45}
          metalness={0.85}
          roughness={0.15}
        />
      )}
    </mesh>
    {/* Aura sphere — smaller for formless, larger for form */}
    <mesh>
      <icosahedronGeometry args={[isFormless ? 0.85 : 1.0, 4]} />
      <meshBasicMaterial
        color={JHANA_COLORS[jhana]}
        transparent
        opacity={isFormless ? 0.08 : 0.18}
      />
    </mesh>
  </group>
);
```

Add `const isFormless = FORMLESS_JHANAS.has(jhana);` at the top of the function body.

- [ ] **Step 2: Update tube material to be more luminous**

Replace the tube `meshStandardMaterial` (lines 252–259) with a more ethereal version:

```tsx
<meshStandardMaterial
  color={0x6a6880}
  emissive={new THREE.Color(0x2a2840)}
  emissiveIntensity={0.6}
  metalness={0.6}
  roughness={0.4}
  transparent
  opacity={0.75}
/>
```

- [ ] **Step 3: Verify visually in browser, commit**

```bash
git add components/visualizations/JhanaSpiralVisualizer3D.tsx
git commit -m "feat(jhana): differentiate form/formless jhana materials — metallic vs translucent glass"
```

---

## Task 3: Enlarge the 3D Canvas

**Files:**
- Modify: `components/visualizations/JhanaSpiralVisualizer3D.tsx` — canvas wrapper (lines 298–350)

- [ ] **Step 1: Expand canvas height and restructure layout**

The current layout has `h-72` (288px) split 2/3 canvas + 1/3 info panel. Replace the outer `div` at line 306 with a stacked layout — full-width canvas, info panel below:

```tsx
return (
  <div className="w-full space-y-4">
    <div className="text-center space-y-1">
      <h3 className="text-2xl font-bold text-slate-100">The Jhana Spiral</h3>
      <p className="text-xs text-slate-500">
        Click any point to explore that absorption state. Drag to orbit.
      </p>
    </div>

    {/* Full-width 3D canvas */}
    <div className="w-full rounded-xl overflow-hidden border border-slate-700/50" style={{ height: '52vh', minHeight: 320 }}>
      <Canvas
        camera={{ position: [0, 10, 35], fov: 60, near: 0.1, far: 1000 }}
        gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2, antialias: true }}
        shadows="basic"
        style={{ width: '100%', height: '100%' }}
      >
        <SpiralScene selectedJhana={selectedJhana} onSelectJhana={onSelectJhana} />
        <EffectComposer>
          <Bloom mipmapBlur luminanceThreshold={0.15} intensity={0.8} />
          <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.001, 0.001]} radialModulation={false} modulationOffset={0} />
          <Vignette eskil={false} offset={0.25} darkness={0.55} />
        </EffectComposer>
      </Canvas>
    </div>

    {/* Info panel below canvas — Motion animated */}
    <InfoPanel selectedJhana={selectedJhana} />
  </div>
);
```

- [ ] **Step 2: Commit**

```bash
git add components/visualizations/JhanaSpiralVisualizer3D.tsx
git commit -m "feat(jhana): expand 3D canvas to 52vh full-width, move info panel below"
```

---

## Task 4: Motion-Animated Info Panel

**Files:**
- Modify: `components/visualizations/JhanaSpiralVisualizer3D.tsx` — add `InfoPanel` component, add `motion/react` import

- [ ] **Step 1: Add motion import**

At the top of `JhanaSpiralVisualizer3D.tsx`, add:
```typescript
import { AnimatePresence, motion } from 'motion/react';
```

- [ ] **Step 2: Add InfoPanel component above the export**

```tsx
function InfoPanel({ selectedJhana }: { selectedJhana: JhanaLevel | null }) {
  const hexColor = selectedJhana
    ? `#${JHANA_COLORS[selectedJhana].toString(16).padStart(6, '0')}`
    : '#ffffff';

  return (
    <AnimatePresence mode="wait">
      {selectedJhana ? (
        <motion.div
          key={selectedJhana}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/50 rounded-xl p-5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-white/10"
              style={{ backgroundColor: hexColor }}
            />
            <h4 className="text-base font-semibold text-slate-100">{selectedJhana}</h4>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            {JHANA_DESCRIPTIONS[selectedJhana]}
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="empty"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="border border-dashed border-slate-700/50 rounded-xl p-4 text-center text-slate-600 text-xs"
        >
          Click a point on the spiral to explore that absorption state
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 3: Remove old inline info panel from the JSX** (the `w-1/3` div with the old info panel content)

- [ ] **Step 4: Commit**

```bash
git add components/visualizations/JhanaSpiralVisualizer3D.tsx
git commit -m "feat(jhana): Motion-animated info panel with AnimatePresence key transitions"
```

---

## Task 5: Replace Lucide Icons in JhanaTracker

**Files:**
- Modify: `components/wizards/JhanaTracker.tsx` — import block (lines 1–4) and all icon usages

Current Lucide imports: `X, ArrowRight, Info, Sparkles, Book, Target, Lightbulb, CheckCircle`

Icon mapping:
| Lucide | SacredGeometryIcon | Semantic reason |
|---|---|---|
| `Sparkles` | `AscensionFlameIcon` | Ascension, luminosity — jhana as spiritual fire |
| `X` | `AOSReject` | Close/dismiss |
| `Target` | `FocusApertureIcon` | Recognition/focus |
| `Info` | `ThirdEyeIcon` | Awareness, discernment |
| `Lightbulb` | `AetherBreathIcon` | Growth, subtle knowing |
| `CheckCircle` | `AOSConfirm` | Markers present |
| `ArrowRight` | `AOSArrow` | Navigation direction |
| `Book` | `EngramArchiveIcon` | Reference/knowledge |

- [ ] **Step 1: Replace the import block**

Remove line 3 entirely (the lucide-react import) and add:
```typescript
import AscensionFlameIcon from '../visualizations/SacredGeometryIcons/AscensionFlameIcon.tsx';
import FocusApertureIcon from '../visualizations/SacredGeometryIcons/FocusApertureIcon.tsx';
import ThirdEyeIcon from '../visualizations/SacredGeometryIcons/ThirdEyeIcon.tsx';
import AetherBreathIcon from '../visualizations/SacredGeometryIcons/AetherBreathIcon.tsx';
import AOSConfirm from '../visualizations/SacredGeometryIcons/AOSConfirm.tsx';
import AOSReject from '../visualizations/SacredGeometryIcons/AOSReject.tsx';
import AOSArrow from '../visualizations/SacredGeometryIcons/AOSArrow.tsx';
import EngramArchiveIcon from '../visualizations/SacredGeometryIcons/EngramArchiveIcon.tsx';
```

- [ ] **Step 2: Replace all icon JSX usages**

Find and replace each usage:
- `<X size={24}` → `<AOSReject size={24}`
- `<Sparkles size={24}` → `<AscensionFlameIcon size={24}`
- `<Sparkles size={20}` → `<AscensionFlameIcon size={20}`
- `<Target className="text-teal-400" size={18}` → `<FocusApertureIcon className="text-teal-400" size={18}`
- `<Info className="text-orange-400" size={18}` → `<ThirdEyeIcon className="text-orange-400" size={18}`
- `<Info size={16} className="inline mr-2 text-teal-400"` → `<ThirdEyeIcon size={16} className="inline mr-2 text-teal-400"`
- `<Lightbulb className="text-green-400" size={18}` → `<AetherBreathIcon className="text-green-400" size={18}`
- `<CheckCircle size={14}` → `<AOSConfirm size={14}`

- [ ] **Step 3: Run TypeScript check**

```bash
npx tsc --noEmit 2>&1 | grep -i jhana
```

Expected: no errors for JhanaTracker.tsx

- [ ] **Step 4: Commit**

```bash
git add components/wizards/JhanaTracker.tsx
git commit -m "fix(jhana): replace all Lucide icons with SacredGeometryIcons per AOS rules"
```

---

## Task 6: Clean Up 2D JhanaSpiralVisualizer

**Files:**
- Modify: `components/visualizations/JhanaSpiralVisualizer.tsx`

- [ ] **Step 1: Fix imports**

Line 2 currently imports `{ X, ChevronDown }` from lucide-react. `X` is never used. `ChevronDown` is used once in the "Scroll down" hint. Replace:

```typescript
import AOSArrow from '../visualizations/SacredGeometryIcons/AOSArrow.tsx';
```

Remove the lucide-react import line entirely.

- [ ] **Step 2: Replace ChevronDown usage**

At line 213, replace:
```tsx
<ChevronDown size={16} className="mr-2" />
```
with:
```tsx
<AOSArrow size={16} className="mr-2" />
```

- [ ] **Step 3: Commit**

```bash
git add components/visualizations/JhanaSpiralVisualizer.tsx
git commit -m "fix(jhana): remove Lucide imports from 2D spiral visualizer, use AOSArrow"
```

---

## Task 7: Motion Transitions for JhanaTracker Content Sections

**Files:**
- Modify: `components/wizards/JhanaTracker.tsx`

- [ ] **Step 1: Add motion import**

Add to the top of JhanaTracker.tsx:
```typescript
import { AnimatePresence, motion } from 'motion/react';
```

- [ ] **Step 2: Wrap view-content divs with motion**

In `renderGuideMode()`, wrap the `view === 'overview'` block:
```tsx
<AnimatePresence mode="wait">
  {view === 'overview' && (
    <motion.div
      key="overview"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="space-y-4 sm:space-y-6"
    >
      {/* existing content */}
    </motion.div>
  )}
  {view === 'factors' && isFormJhana && (
    <motion.div
      key="factors"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className="space-y-5"
    >
      {/* existing content */}
    </motion.div>
  )}
</AnimatePresence>
```

Remove the now-redundant `animate-fade-in` className from these divs.

- [ ] **Step 3: Commit**

```bash
git add components/wizards/JhanaTracker.tsx
git commit -m "feat(jhana): add Motion AnimatePresence transitions for guide/factors tab content"
```

---

## Task 8: Final Type Check and Smoke Test

- [ ] **Step 1: Run full type check**

```bash
npx tsc --noEmit 2>&1 | head -40
```

Expected: no new errors in the three touched files.

- [ ] **Step 2: Check for any remaining lucide-react imports in touched files**

```bash
grep -n "lucide-react" components/visualizations/JhanaSpiralVisualizer.tsx components/visualizations/JhanaSpiralVisualizer3D.tsx components/wizards/JhanaTracker.tsx
```

Expected: no output.

- [ ] **Step 3: Commit if clean, or fix errors**

```bash
git add -p
git commit -m "fix(jhana): resolve any remaining type errors from design redesign"
```
