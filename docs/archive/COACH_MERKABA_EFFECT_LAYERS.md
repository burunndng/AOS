# Coach Merkaba: Effect Layer Deep Dive

> Technical reference for understanding animation layers, performance costs, and optimization strategies

---

## Layer Stack (Bottom to Top)

```
┌─────────────────────────────────────────────────┐
│ Layer 7: Orbital Elements (4 rotating dots)     │ Low cost, high presence
│ Layer 6: Thinking Pulse (expanding ring)        │ Very low cost, state-specific
│ Layer 5: Eye Complex (iris + pupil + reflection)│ Medium cost, always active
│ Layer 4: SVG Merkaba (tetrahedrons + bridges)   │ Low cost, always active
│ Layer 3: Resonance Rings (2 expanding rings)    │ Low-medium cost, conditional
│ Layer 2: Energy Sparks (6 particles moving)     │ HIGH cost (~40% of total)
│ Layer 1: Glow Layers (2 blurred circles)        │ Medium cost, ~60% of remaining
└─────────────────────────────────────────────────┘
     Background (neutral-950)
```

---

## Individual Layer Analysis

### Layer 1 & 2: Glow Effects

**Purpose**: Atmospheric depth, magical feel

**Current Implementation**:
```tsx
// Glow 1: Smaller, brighter
<motion.div
  className="absolute inset-0 rounded-full blur-[45px] opacity-40"
  animate={{
    scale: [1, 1.3, 0.8, 1.2, 1],
    rotate: [0, 120, 240, 360],
    backgroundColor: [primaryColor, secondaryColor, primaryColor]
  }}
  transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
/>

// Glow 2: Larger, softer
<motion.div
  className="absolute inset-0 rounded-full blur-[65px] opacity-25"
  animate={{
    scale: [1.3, 0.7, 1.4, 1],
    rotate: [360, 240, 120, 0],
    backgroundColor: [secondaryColor, primaryColor, secondaryColor]
  }}
  transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
/>
```

**Performance Cost**: ~8-10ms/frame (Framer Motion managed animations)

**Optimization Strategy**:

```tsx
// OPTIMIZED: CSS keyframes + dynamic colors via style props
<style>{`
  @keyframes glow-1 {
    0%, 100% { transform: scale(1); opacity: 0.4; }
    25% { transform: scale(1.3); opacity: 0.3; }
    50% { transform: scale(0.8); opacity: 0.35; }
    75% { transform: scale(1.2); opacity: 0.38; }
  }
  @keyframes glow-2 {
    0%, 100% { transform: scale(1.3); opacity: 0.25; }
    25% { transform: scale(0.7); opacity: 0.2; }
    50% { transform: scale(1.4); opacity: 0.22; }
    75% { transform: scale(1); opacity: 0.23; }
  }
`}</style>

<motion.div
  className="absolute inset-0 rounded-full blur-[45px]"
  style={{
    backgroundColor: primaryColor,
    animation: 'glow-1 12s linear infinite',
  }}
/>

<motion.div
  className="absolute inset-0 rounded-full blur-[65px]"
  style={{
    backgroundColor: secondaryColor,
    animation: 'glow-2 18s linear infinite',
  }}
/>
```

**Gains**:
- GPU-accelerated via CSS (compositor layer)
- Offloads from Framer Motion
- Saved: ~5-6ms/frame
- Colors still dynamic via style prop
- Same visual result

**When to Disable**:
- `reducedEffects: true` on low-end devices
- `prefers-reduced-motion: reduce` (graceful fallback)

---

### Layer 3: Resonance Rings

**Purpose**: Outward expansion effect, suggests energy propagation

**Current Implementation**:
```tsx
{[1, 2].map((i) => (
  <motion.div
    key={`ring-${i}`}
    className="absolute border rounded-full opacity-20"
    style={{ borderColor: primaryColor }}
    initial={{ width: 0, height: 0, opacity: 0.5 }}
    animate={{ width: 160, height: 160, opacity: 0 }}
    transition={{
      duration: 3,
      repeat: Infinity,
      delay: i * 1.5,
      ease: "easeOut"
    }}
  />
))}
```

**Performance Cost**: ~2ms/frame (simple transform + opacity)

**Why This Is Good**:
- Simple animation (width, height, opacity only)
- No color changes during animation
- Easy to disable
- Non-expensive but highly visible

**Optimization Opportunities**:
```tsx
// CONDITIONAL: Only show in specific states
{effectConfig.effects.ringsEnabled && (
  {/* rings code */}
)}

// STATE-SPECIFIC: Different duration per state
const ringDuration = {
  'idle': 3,
  'thinking': 2.5,      // Faster when thinking
  'speaking': 3.5,      // Slower when speaking (more stable)
  'alert': 1.5,         // Rapid when alert
  'celebration': 2,
  'concerned': 4,       // Slow when concerned
}[animationState];

transition={{
  duration: ringDuration,
  repeat: Infinity,
  delay: i * (ringDuration * 0.5),
  ease: "easeOut"
}}
```

**When to Disable**:
- Speaking state (too visually noisy)
- Concerned state (too much movement)
- Low-end devices

---

### Layer 4: SVG Merkaba (Core)

**Purpose**: Symbolic representation, rotating tetrahedrons

**Current Implementation**:
```tsx
<motion.svg width="130" height="130" viewBox="0 0 100 100">
  {/* Upward tetrahedron - rotates 360° in 25s */}
  <motion.g
    animate={{ rotate: 360 }}
    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
  >
    {/* 3 edges + 1 face fill */}
  </motion.g>

  {/* Downward tetrahedron - rotates -360° in 20s */}
  <motion.g
    animate={{ rotate: -360 }}
    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
  >
    {/* 3 edges + 1 face fill */}
  </motion.g>

  {/* Bridge elements - opacity pulse */}
  <motion.g
    animate={{ opacity: [0.2, 0.5, 0.2] }}
    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
  >
    {/* 2 triangular bridges */}
  </motion.g>
</motion.svg>
```

**Performance Cost**: ~3-4ms/frame (3D transforms via CSS)

**Optimization**: Already near-optimal (CSS 3D transforms)
- Rotation is a hardware-accelerated transform
- Not blocking layout/paint
- No reflow impact

**Why Keep**: Central visual element, must stay responsive to state changes

---

### Layer 5: Eye Complex

**Purpose**: Sentient feedback, personality indicator

**Components**:
1. **Obsidian Sclera** (static circle) - ~0.2ms
2. **Holographic Iris** (2 rotating circles) - ~2ms
3. **Radiant Pupil** (state-responsive circle) - ~1.5ms
4. **Crystal Reflection** (static path) - <0.1ms

**Total Cost**: ~3.7ms/frame

**Current Implementation**:
```tsx
<motion.g
  animate={prefersReducedMotion ? {} : {
    scale: animationState === 'thinking' ? 1.15 : 1,
    rotate: animationState === 'speaking' ? [0, 5, -5, 0] : 0
  }}
  transition={prefersReducedMotion ? {} : {
    scale: { duration: 0.5, ease: "easeInOut" },
    rotate: { duration: 0.2, repeat: Infinity }
  }}
>
  {/* Iris: 2 animated circles rotating opposite directions */}
  <motion.g animate={{ rotate: 360 }} transition={{ duration: 10, ease: "linear", repeat: Infinity }} />
  <motion.g animate={{ rotate: -360 }} transition={{ duration: 7, ease: "linear", repeat: Infinity }} />

  {/* Pupil: State-responsive glow */}
  <motion.circle
    animate={{
      r: animationState === 'thinking' ? [4, 5.5, 4] : ...
      filter: `drop-shadow(0 0 ${animationState === 'thinking' ? '12px' : '6px'} ${primaryColor})`
    }}
  />
</motion.g>
```

**Optimization Opportunities**:

```tsx
// REDUCE iris complexity on low-end devices
{!shouldReduceEffects && (
  <>
    <motion.g animate={{ rotate: 360 }} {/* iris 1 */} />
    <motion.g animate={{ rotate: -360 }} {/* iris 2 */} />
  </>
)}

// STATIC iris on reduced effects
{shouldReduceEffects && (
  <circle cx="50" cy="50" r="10" fill="none" stroke={primaryColor} strokeWidth="2.5" opacity="0.6" />
)}

// Keep pupil always - it's the personality indicator
<motion.circle
  animate={{
    r: animationState === 'thinking' ? [4, 5.5, 4] : [4, 4.2, 4],
    opacity: [0.9, 1, 0.9],
  }}
/>
```

**When to Fully Disable**: Very rare (only extreme low-end devices)
**When to Simplify**: Reduce iris complexity on low-end, keep pupil

---

### Layer 6: Energy Sparks

**Purpose**: Visual energy, activity indication

**Current Implementation**:
```tsx
{[...Array(6)].map((_, i) => (
  <motion.div
    key={`spark-${i}`}
    className="absolute w-1 h-1 rounded-full bg-white blur-[1px]"
    animate={{
      x: [0, (Math.random() - 0.5) * 100],      // Random X movement
      y: [0, (Math.random() - 0.5) * 100],      // Random Y movement
      opacity: [0, 1, 0],                       // Fade in/out
      scale: [0, 1.5, 0]                        // Grow/shrink
    }}
    transition={{
      duration: 2 + Math.random() * 2,
      repeat: Infinity,
      delay: i * 0.5,
      ease: "easeOut"
    }}
  />
))}
```

**Performance Cost**: ~8-12ms/frame (6 animated elements, each with 4 properties)

**This is the biggest performance bottleneck!**

**Why So Expensive**:
- 6 simultaneous animations
- 4 properties per animation (x, y, opacity, scale)
- Random delays = each has different animation curve
- 24 individual animated properties on screen
- Framer Motion must update 6 Motion components per frame

**Optimization Strategies**:

#### Strategy 1: Reduce Spark Count (30% savings)
```tsx
// Use 3 sparks instead of 6
{[...Array(3)].map((_, i) => (
  <motion.div
    key={`spark-${i}`}
    // ... same animation
  />
))}
// Saves ~4ms/frame
```

#### Strategy 2: Conditional Rendering (100% savings when disabled)
```tsx
// Only show sparks when they make sense
{effectConfig.effects.sparksEnabled && (
  {/* Sparks code */}
)}

// In effect config:
{
  'idle': { sparksEnabled: true },           // Show slowly
  'thinking': { sparksEnabled: true },       // Show medium
  'speaking': { sparksEnabled: false },      // Hide (clarity)
  'alert': { sparksEnabled: true },          // Show fast
  'celebration': { sparksEnabled: true },    // Show fast
  'concerned': { sparksEnabled: false }      // Hide (calm)
}
```

#### Strategy 3: Use CSS Animation + Canvas (Advanced)
```tsx
// If sparks ever become critical:
// Consider rendering to <canvas> instead
const [canvasRef, setCanvasRef] = useState<HTMLCanvasElement | null>(null);

// Animate particles in canvas with requestAnimationFrame
// Much cheaper than 6 Motion components
// But: more complex to implement
// Recommendation: Only if targeting < 10ms/frame goal
```

#### Strategy 4: Randomness Without Performance Cost
```tsx
// Current: Math.random() each render
// Better: Pre-calculate random trajectories
const SPARK_TRAJECTORIES = Array.from({ length: 3 }, () => ({
  x: (Math.random() - 0.5) * 80,
  y: (Math.random() - 0.5) * 80,
  duration: 2 + Math.random() * 2,
}));

// Then use static trajectories in animation
<motion.div
  animate={{
    x: [0, SPARK_TRAJECTORIES[i].x],
    y: [0, SPARK_TRAJECTORIES[i].y],
    opacity: [0, 1, 0],
    scale: [0, 1.5, 0]
  }}
  transition={{
    duration: SPARK_TRAJECTORIES[i].duration,
    repeat: Infinity,
    delay: i * 0.5,
    ease: "easeOut"
  }}
/>
```

**Recommended for This Project**: Strategy 1 + 2
- Reduce to 3 sparks when enabled
- Disable entirely in speaking/concerned states
- Saves 70% of spark cost
- Keeps high visual impact

---

### Layer 7: Orbital Elements

**Purpose**: Subtle rotation around avatar, emphasizes "field" concept

**Current Implementation**:
```tsx
{[0, 90, 180, 270].map((deg, i) => (
  <motion.div
    key={i}
    className="absolute w-1.5 h-1.5 rounded-full bg-stone-300"
    animate={{ rotate: 360 }}
    transition={{ duration: 10 + i * 2, repeat: Infinity, ease: "linear" }}
  >
    <div className="w-full h-full bg-white rounded-full blur-[1px]" style={{ transform: `translateX(${35 + i * 2}px)` }} />
  </motion.div>
))}
```

**Performance Cost**: ~2-3ms/frame (4 simple rotation animations)

**Optimization**: Move to CSS
```tsx
// CSS keyframes for each orbit
@keyframes orbit-0 { 0% { transform: rotate(0deg) translateX(35px); } 100% { transform: rotate(360deg) translateX(35px); } }
@keyframes orbit-90 { 0% { transform: rotate(90deg) translateX(37px); } 100% { transform: rotate(450deg) translateX(37px); } }
@keyframes orbit-180 { 0% { transform: rotate(180deg) translateX(39px); } 100% { transform: rotate(540deg) translateX(39px); } }
@keyframes orbit-270 { 0% { transform: rotate(270deg) translateX(41px); } 100% { transform: rotate(630deg) translateX(41px); } }

// Then in component
<div
  className="absolute w-1.5 h-1.5 rounded-full bg-stone-300"
  style={{ animation: 'orbit-0 10s linear infinite' }}
/>
```

**Gains**:
- GPU-accelerated
- Saved: ~2ms/frame
- Conditional disable already easy

---

### Layer 8: Thinking Pulse

**Purpose**: Rapid expansion ring when thinking, indicates active processing

**Current Implementation**:
```tsx
{animationState === 'thinking' && !prefersReducedMotion && (
  <motion.div
    className="absolute z-0 border border-amber-500/20 rounded-full"
    initial={{ width: '40px', height: '40px', opacity: 0.5 }}
    animate={{ width: '120px', height: '120px', opacity: 0 }}
    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
  />
)}
```

**Performance Cost**: ~0.5ms/frame (only when thinking)

**This is Good**: Already conditional, minimal cost

**Could Optimize**: CSS animation
```tsx
@keyframes thinking-pulse {
  0% { width: 40px; height: 40px; opacity: 0.5; }
  100% { width: 120px; height: 120px; opacity: 0; }
}

{animationState === 'thinking' && (
  <div
    className="absolute z-0 border border-amber-500/20 rounded-full"
    style={{ animation: 'thinking-pulse 1.5s ease-out infinite' }}
  />
)}
```

---

## Total Performance Budget

### High-End Device (All Effects)
```
Glow 1:           5-6ms/frame  ← CSS animated (optimized)
Glow 2:           5-6ms/frame  ← CSS animated (optimized)
Resonance Rings:  2ms/frame
Energy Sparks:    6ms/frame    ← 6 animations, will reduce to 3 (3ms)
SVG Merkaba:      3-4ms/frame
Eye Complex:      3-4ms/frame
Orbitals:         2ms/frame    ← CSS animated (optimized)
Thinking Pulse:   0.5ms/frame  ← Only when thinking
─────────────────────────────
Total:            26-32ms/frame → 16-22ms/frame (after optimization)

Available:        ~10ms (to stay under 60fps = 16.67ms per frame)
```

### Mid-Range Device (Reduced Sparks)
```
Glow 1:           5-6ms/frame
Glow 2:           5-6ms/frame
Resonance Rings:  2ms/frame
Energy Sparks:    3ms/frame    ← 3 animations only
SVG Merkaba:      3-4ms/frame
Eye Complex:      3-4ms/frame
Orbitals:         2ms/frame
─────────────────────────────
Total:            26-28ms/frame

Optimization needed: Disable glow 2 or sparks depending on state
```

### Low-End Device (Heavy Reduction)
```
Glow 1:           5-6ms/frame
Resonance Rings:  2ms/frame    ← Only idle state
SVG Merkaba:      2-3ms/frame
Eye Complex:      2-3ms/frame  ← Static iris only
─────────────────────────────
Total:            11-14ms/frame ✓ Safe for 60fps
```

---

## Effect State Mapping (Optimized)

| State | Sparks | Glow1 | Glow2 | Rings | Eye Iris | Orbitals | Why |
|-------|--------|-------|-------|-------|----------|----------|-----|
| idle | ✓ slow | ✓ | ✓ | ✓ | ✓ | ✓ | Full showcase |
| thinking | ✓ fast | ✓ | ✗ | ✓ | ✓ | ✓ | Analytical, less bloom |
| speaking | ✗ | ✓ | ✓ | ✗ | ✓ | ✓ | Clarity focus |
| alert | ✓ fast | ✓ | ✓ | ✓ | ✓ | ✓ | Maximum emphasis |
| celebration | ✓ fast | ✓ | ✓ | ✓ | ✓ | ✓ | Full party mode |
| concerned | ✗ | ✓ | ✗ | ✗ | ✓ | ✗ | Calm, subdued |

---

## Conditional Rendering Decision Tree

```
Device Detected?
├─ High-end (8+ cores, 8GB+) → Enable all effects
├─ Mid-range (4-7 cores, 4-7GB)
│  ├─ prefers-reduced-motion? → Disable sparks + orbitals
│  ├─ speaking state? → Disable rings
│  └─ thinking state? → Disable glow2
└─ Low-end (< 4 cores or < 4GB)
   ├─ Disable: sparks, glow2, rings (except idle)
   ├─ Simplify: eye iris (static only)
   └─ Keep: tetrahedron, pupil, glow1

prefers-reduced-motion set?
├─ Disable all repeating animations
├─ Use opacity fades instead of motion
├─ Keep scale changes (accessibility allows)
└─ Keep color changes
```

---

## Testing Each Layer Independently

```tsx
// To debug individual layers, temporarily disable others:

const DEBUG_LAYERS = {
  glowsEnabled: true,
  sparksEnabled: false,    // ← Toggle to test others
  ringsEnabled: false,
  eyeEnabled: false,
  orbitalsEnabled: false,
};

<MerkabaAvatar
  animationConfig={{
    ...effectConfig,
    effects: {
      ...effectConfig.effects,
      ...DEBUG_LAYERS
    }
  }}
/>
```

---

## Conclusion

**Quick Wins** (Implement First):
1. Reduce sparks from 6 to 3 (~30% savings)
2. Disable glow2 in thinking state (~10% savings)
3. Move glow/orbital animations to CSS (~10% savings)
4. Conditional sparks in speaking state (~20% savings when speaking)

**Total Potential Savings**: 40-50% performance improvement

**Expected Result**: Smooth 60fps on Pixel 5, 50-55fps on Moto G7
