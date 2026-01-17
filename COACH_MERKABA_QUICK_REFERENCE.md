# Coach Merkaba: Quick Reference Card

> One-page cheat sheet for implementation

---

## Key Type Definitions

```tsx
// In types.ts
interface AnimationConfig {
  base: 'idle' | 'thinking' | 'speaking' | 'alert' | 'celebration' | 'concerned';
  effects: {
    sparksEnabled: boolean;
    glow1Enabled: boolean;
    glow2Enabled: boolean;
    ringsEnabled: boolean;
    eyeActive: boolean;
    orbitalsEnabled: boolean;
  };
  colorMode: 'static' | 'pulse' | 'cycle' | 'alert' | 'festive';
  reducedEffects: boolean;
}

interface ThemeColorAnimationState {
  primary: string;
  secondary: string;
  accent?: string;
  mode: 'static' | 'cycle' | 'pulse' | 'alert' | 'festive';
}

type DeviceCapability = 'high' | 'medium' | 'low';
```

---

## Core Functions (Copy to merkabaAnimationService.ts)

```tsx
// Device capability
export const detectDeviceCapability = (): DeviceCapability => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'low';
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  if (cores >= 8 && memory >= 8) return 'high';
  if (cores >= 4 && memory >= 4) return 'medium';
  return 'low';
};

// Effect configuration - see Implementation Guide for full code
export const getEffectConfig = (state, reducedEffects) => {
  // Returns AnimationConfig with appropriate effects enabled/disabled
};

// Theme colors - see Implementation Guide for full code
export const getThemeColorsAnimated = (currentTab, state) => {
  // Returns ThemeColorAnimationState with colors and animation mode
};
```

---

## MerkabaAvatar Props

```tsx
interface MerkabaAvatarProps {
  animationConfig: AnimationConfig;
  colorAnimation: ThemeColorAnimationState;
  reducedEffects: boolean;
  rotationDuration: number;
}
```

---

## In AnimatedMerkabaCoach (Usage)

```tsx
// Add state
const [deviceCapability] = useState(() => detectDeviceCapability());

// Derive configs (memoized)
const effectConfig = useMemo(
  () => getEffectConfig(animationState, deviceCapability === 'low'),
  [animationState, deviceCapability]
);

const colorAnimation = useMemo(
  () => getThemeColorsAnimated(currentTab, animationState),
  [currentTab, animationState]
);

// Render
<MerkabaAvatar
  animationConfig={effectConfig}
  colorAnimation={colorAnimation}
  reducedEffects={deviceCapability === 'low'}
  rotationDuration={getRotationDuration()}
/>
```

---

## CSS Animations (Copy to global.css)

```css
@keyframes glow-pulse-1 {
  0%, 100% { transform: scale(1); opacity: 0.4; }
  50% { transform: scale(1.3); opacity: 0.2; }
}

@keyframes glow-pulse-2 {
  0%, 100% { transform: scale(1.3); opacity: 0.25; }
  50% { transform: scale(0.7); opacity: 0.15; }
}

@keyframes orbit-0 {
  0% { transform: rotate(0deg) translateX(35px); }
  100% { transform: rotate(360deg) translateX(35px); }
}

@keyframes orbit-90 {
  0% { transform: rotate(90deg) translateX(37px); }
  100% { transform: rotate(450deg) translateX(37px); }
}

@keyframes orbit-180 {
  0% { transform: rotate(180deg) translateX(39px); }
  100% { transform: rotate(540deg) translateX(39px); }
}

@keyframes orbit-270 {
  0% { transform: rotate(270deg) translateX(41px); }
  100% { transform: rotate(630deg) translateX(41px); }
}
```

---

## Conditional Effect Rendering

```tsx
// Glows
{effectConfig.effects.glow1Enabled && (
  <motion.div style={{ animation: 'glow-pulse-1 12s linear infinite' }} />
)}

{effectConfig.effects.glow2Enabled && (
  <motion.div style={{ animation: 'glow-pulse-2 18s linear infinite' }} />
)}

// Sparks (3 instead of 6, when enabled)
{effectConfig.effects.sparksEnabled && (
  <>
    {[...Array(3)].map((_, i) => (
      <motion.div key={`spark-${i}`} animate={...} />
    ))}
  </>
)}

// Rings
{effectConfig.effects.ringsEnabled && (
  {/* ring code */}
)}

// Orbitals
{effectConfig.effects.orbitalsEnabled && [0, 90, 180, 270].map((deg, i) => (
  <div key={i} style={{ animation: `orbit-${deg} ${10 + i * 2}s linear infinite` }} />
))}

// Eye
{effectConfig.effects.eyeActive && (
  <motion.g animate={...}>{/* eye code */}</motion.g>
)}
```

---

## Performance Targets

| Device | Target FPS | Max CPU | Status |
|--------|-----------|---------|--------|
| High-end (8+ cores, 8GB) | 60 | 15% | All effects |
| Mid-range (4-7 cores, 4-7GB) | 60 | 12% | Reduced effects |
| Low-end (< 4 cores, < 4GB) | 55-60 | 12% | Heavy reduction |

---

## Testing Commands

```bash
# Type check
npm run type-check

# Build
npm run build

# Performance (DevTools)
# 1. Open DevTools > Performance
# 2. Record 10s
# 3. Target: FPS > 55, Main thread < 5ms

# Lighthouse
npm run lighthouse  # Or: CI automated

# Test on device
# iOS: Safari Remote Inspector
# Android: Chrome Remote Debugging
```

---

## State → Effect Mapping

```
idle:         sparks ✓, glows ✓✓, rings ✓, eye ✓, orbitals ✓
thinking:     sparks ✓, glow1 ✓, glow2 ✗, rings ✓, eye ✓, orbitals ✓
speaking:     sparks ✗, glows ✓✓, rings ✗, eye ✓, orbitals ✓
alert:        sparks ✓, glows ✓✓, rings ✓, eye ✓, orbitals ✓
celebration:  sparks ✓, glows ✓✓, rings ✓, eye ✓, orbitals ✓
concerned:    sparks ✗, glow1 ✓, glow2 ✗, rings ✗, eye ✓, orbitals ✗
```

---

## Debug Mode

```tsx
// Temporarily disable all but one layer
const DEBUG_LAYERS = {
  sparksEnabled: false,    // ← Toggle this
  glow1Enabled: true,
  glow2Enabled: true,
  ringsEnabled: false,
  eyeActive: false,
  orbitalsEnabled: false,
};

// Use in component
<MerkabaAvatar
  animationConfig={{
    ...effectConfig,
    effects: { ...effectConfig.effects, ...DEBUG_LAYERS }
  }}
/>
```

---

## Memoization Comparison

```tsx
const MerkabaAvatar = memo(
  (props) => { /* render */ },
  (prev, next) => {
    // Return true if props are equal (SKIP re-render)
    return (
      prev.animationConfig.base === next.animationConfig.base &&
      JSON.stringify(prev.animationConfig.effects) === JSON.stringify(next.animationConfig.effects) &&
      prev.colorAnimation.primary === next.colorAnimation.primary &&
      prev.colorAnimation.secondary === next.colorAnimation.secondary &&
      prev.reducedEffects === next.reducedEffects &&
      prev.rotationDuration === next.rotationDuration
    );
  }
);
```

---

## Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| Avatar doesn't update on state change | Memo comparison false | Check useMemo dependencies |
| Sparks not showing | sparksEnabled: false | Set effectConfig.effects.sparksEnabled = true |
| Jank on state transition | Too many animations | Reduce spark count, disable on speaking |
| 60fps drops to 50fps | Device too weak | Use device detection, reduce effects |
| Animations stop | prefers-reduced-motion | Check fallback animations |
| Memory leak | Animation objects retained | Use memo comparison correctly |

---

## Implementation Order

1. **Create types** (10 min)
2. **Create service** (20 min)
3. **Extract MerkabaAvatar** (30 min)
4. **Wire to parent** (15 min)
5. **Add conditionals** (20 min)
6. **Add CSS** (10 min)
7. **Test & measure** (30 min)

**Total**: ~2.5-3 hours

---

## Success Metrics

After implementation, you should see:

```
Before:  26-32ms/frame → After: 16-22ms/frame (40% improvement)
Before:  55-58fps (Pixel 5) → After: 60fps locked
Before:  50fps (Moto G7) → After: 55-60fps
Before:  Memory stable → After: No new leaks
```

---

## Key Insight

> The component is already well-designed. These optimizations are about respecting device capabilities and removing unused animations, not redesigning the entire system.

Each phase is independently deployable and reversible. Start with Phase 1 and measure before/after.
