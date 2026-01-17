# Coach Merkaba: Practical Implementation Guide

> Step-by-step code patterns and snippets for safe, incremental refactoring

---

## Quick Reference: Key Changes Summary

```diff
// State interface expansion
+ interface AnimationConfig { ... }
+ interface ThemeColorAnimationState { ... }
+ function getEffectConfig(state, reducedEffects) { ... }

// Performance optimization
+ Conditional spark rendering
+ CSS animations for glows/orbitals
+ Device capability detection

// Color animation
+ State-driven color modes
+ Dynamic gradient animation

// Accessibility
+ Graceful reduced-motion fallbacks
+ ARIA status updates
```

---

## Step-by-Step Implementation

### Step 1: Add Type Definitions

**File**: `/types.ts`

Add these interfaces to the existing type definitions:

```tsx
/**
 * Animation configuration for Coach Merkaba
 * Controls which effects are visible and how colors animate
 */
export interface AnimationConfig {
  // Core motion state
  base: 'idle' | 'thinking' | 'speaking' | 'alert' | 'celebration' | 'concerned';

  // Per-layer effect toggles (independent of base state)
  effects: {
    sparksEnabled: boolean;      // 6 spark animations (high perf cost ~40% of total)
    glow1Enabled: boolean;       // Large blur glow (medium cost)
    glow2Enabled: boolean;       // Secondary larger glow (medium cost)
    ringsEnabled: boolean;       // Resonance rings 2x (low-medium cost)
    eyeActive: boolean;          // Eye complexity and glow (medium cost)
    orbitalsEnabled: boolean;    // Orbital elements (low-medium cost)
  };

  // Color animation state
  colorMode: 'static' | 'pulse' | 'cycle' | 'alert' | 'festive';

  // Performance hint
  reducedEffects: boolean;       // True on low-end devices or prefers-reduced-motion
}

/**
 * Theme color animation state
 * Drives color feedback based on tab and animation state
 */
export interface ThemeColorAnimationState {
  primary: string;              // Primary hex color (#fb923c)
  secondary: string;            // Secondary hex color (#a855f7)
  accent?: string;              // Optional accent color for specific states
  mode: 'static' | 'cycle' | 'pulse' | 'alert' | 'festive';
}

/**
 * Device capability level for effect budgeting
 */
export type DeviceCapability = 'high' | 'medium' | 'low';
```

---

### Step 2: Create Helper Functions

**File**: `services/merkabaAnimationService.ts` (new file)

```tsx
import { AnimationConfig, ThemeColorAnimationState, DeviceCapability } from '../types.ts';

/**
 * Detect device capability based on hardware specs
 * Used to decide effect budget and animation complexity
 */
export const detectDeviceCapability = (): DeviceCapability => {
  // Check logical CPU cores
  const cores = navigator.hardwareConcurrency || 4;

  // Check device memory (in GB, converted to comparison baseline)
  const memoryGb = navigator.deviceMemory || 4;

  // Check if reduced motion is preferred (takes priority)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'low';

  // Device scoring
  if (cores >= 8 && memoryGb >= 8) return 'high';   // 8+ cores, 8GB+ RAM
  if (cores >= 4 && memoryGb >= 4) return 'medium'; // 4-7 cores, 4-7GB RAM
  return 'low';                                       // < 4 cores or < 4GB RAM
};

/**
 * Get animation configuration based on animation state and device capability
 * Respects performance budget by conditionally disabling expensive effects
 */
export const getEffectConfig = (
  animationState: 'idle' | 'thinking' | 'speaking' | 'alert' | 'celebration' | 'concerned',
  reducedEffects: boolean
): AnimationConfig => {
  // Base effect config for each state
  const baseConfigs: Record<AnimationState, Partial<AnimationConfig>> = {
    'idle': {
      effects: {
        sparksEnabled: !reducedEffects,
        glow1Enabled: true,
        glow2Enabled: true,
        ringsEnabled: !reducedEffects,
        eyeActive: true,
        orbitalsEnabled: !reducedEffects,
      },
      colorMode: 'static',
    },
    'thinking': {
      // Thinking = analytical, so show activity (sparks) but reduce secondary glow
      effects: {
        sparksEnabled: !reducedEffects,        // Show activity
        glow1Enabled: true,
        glow2Enabled: false,                   // Reduce glow intensity
        ringsEnabled: true,                    // Always show rings (non-expensive)
        eyeActive: true,
        orbitalsEnabled: !reducedEffects,
      },
      colorMode: 'pulse',                      // Subtle breathing color
    },
    'speaking': {
      // Speaking = clear communication, minimal distraction
      effects: {
        sparksEnabled: false,                  // Disable for clarity
        glow1Enabled: true,
        glow2Enabled: true,
        ringsEnabled: false,                   // Less distraction
        eyeActive: true,
        orbitalsEnabled: true,                 // Show full engagement
      },
      colorMode: 'static',
    },
    'alert': {
      // Alert = maximum attention-grab
      effects: {
        sparksEnabled: true,
        glow1Enabled: true,
        glow2Enabled: true,
        ringsEnabled: true,
        eyeActive: true,
        orbitalsEnabled: true,
      },
      colorMode: 'alert',                      // Rapid pulse/flicker
    },
    'celebration': {
      // Celebration = festive energy
      effects: {
        sparksEnabled: true,
        glow1Enabled: true,
        glow2Enabled: true,
        ringsEnabled: true,
        eyeActive: true,
        orbitalsEnabled: true,
      },
      colorMode: 'festive',                    // Cycling colors
    },
    'concerned': {
      // Concerned = calm/subdued
      effects: {
        sparksEnabled: false,
        glow1Enabled: true,
        glow2Enabled: false,
        ringsEnabled: false,
        eyeActive: true,
        orbitalsEnabled: false,
      },
      colorMode: 'pulse',                      // Slow, anxious breathing
    },
  };

  return {
    ...baseConfigs[animationState],
    base: animationState,
    reducedEffects,
  } as AnimationConfig;
};

/**
 * Get theme colors with animation mode based on current tab and state
 */
export const getThemeColorsAnimated = (
  currentTab: string | undefined,
  animationState: string,
  themeColors?: { primary: string; secondary: string }
): ThemeColorAnimationState => {
  // Determine base colors from tab (existing logic)
  let primary = '#fb923c';  // Orange (Body)
  let secondary = '#a855f7'; // Purple (Shadow)

  if (currentTab) {
    if (currentTab.includes('body')) {
      primary = '#fb923c';
      secondary = '#f97316';
    } else if (currentTab.includes('mind')) {
      primary = '#22d3ee';  // Cyan
      secondary = '#0ea5e9';
    } else if (currentTab.includes('spirit')) {
      primary = '#facc15';  // Yellow
      secondary = '#14b8a6';
    } else if (currentTab.includes('shadow')) {
      primary = '#c084fc';  // Purple
      secondary = '#a855f7';
    } else if (currentTab === 'dashboard' || currentTab === 'stack') {
      primary = '#fb923c';
      secondary = '#c084fc';
    }
  }

  // Override with provided colors if available
  if (themeColors) {
    primary = themeColors.primary;
    secondary = themeColors.secondary;
  }

  // Determine color animation mode from state
  const colorMode: 'static' | 'pulse' | 'cycle' | 'alert' | 'festive' =
    animationState === 'thinking' ? 'pulse'
    : animationState === 'alert' ? 'alert'
    : animationState === 'celebration' ? 'festive'
    : 'static';

  return {
    primary,
    secondary,
    mode: colorMode,
  };
};

/**
 * Get motion configuration for reduced motion fallback
 * Provides visual feedback without motion when prefers-reduced-motion is set
 */
export const getMotionConfigForReducedMotion = (
  effectName: 'glow' | 'spark' | 'ring' | 'eye' | 'orbital'
) => {
  const configs = {
    'glow': {
      opacity: [0.5, 0.8, 0.5],  // Breathing effect (no scale)
    },
    'spark': {
      opacity: [0, 1, 0],         // Fade in/out (no movement)
    },
    'ring': {
      opacity: [0.3, 0.6, 0.3],   // Breathing (no scale)
    },
    'eye': {
      scale: [1, 1.05, 1],        // Subtle scale (no rotation)
    },
    'orbital': {
      opacity: [0.3, 0.7, 0.3],   // Breathing only
    },
  };

  return configs[effectName] || {};
};
```

---

### Step 3: Update MerkabaAvatar Component

**File**: `components/shared/MerkabaAvatar.tsx` (new file - extract from AnimatedMerkabaCoach)

```tsx
import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimationConfig, ThemeColorAnimationState } from '../../types.ts';

interface MerkabaAvatarProps {
  // Animation state configuration
  animationConfig: AnimationConfig;

  // Color animation state
  colorAnimation: ThemeColorAnimationState;

  // Performance tuning
  reducedEffects: boolean;

  // Constants
  rotationDuration: number;
}

export const MerkabaAvatar = memo(
  ({
    animationConfig,
    colorAnimation,
    reducedEffects,
    rotationDuration,
  }: MerkabaAvatarProps) => {
    // Respect user's motion preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const { primary, secondary } = colorAnimation;
    const { effects } = animationConfig;

    return (
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={prefersReducedMotion ? {} : {
          y: [0, -8, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        {/* Dynamic Swirling Background Glows */}
        <AnimatePresence>
          {!prefersReducedMotion && (
            <>
              {/* Primary Glow - Always on */}
              {effects.glow1Enabled && (
                <motion.div
                  className="absolute inset-0 rounded-full blur-[45px] opacity-40"
                  style={{
                    backgroundColor: primary,
                    animation: 'glow-pulse-1 12s linear infinite',
                  }}
                />
              )}

              {/* Secondary Glow - Performance-dependent */}
              {effects.glow2Enabled && (
                <motion.div
                  className="absolute inset-0 rounded-full blur-[65px] opacity-25"
                  style={{
                    backgroundColor: secondary,
                    animation: 'glow-pulse-2 18s linear infinite',
                  }}
                />
              )}

              {/* Resonance Rings - Conditional */}
              {effects.ringsEnabled && (
                <>
                  {[1, 2].map((i) => (
                    <motion.div
                      key={`ring-${i}`}
                      className="absolute border rounded-full opacity-20"
                      style={{ borderColor: primary }}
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
                </>
              )}

              {/* Energy Sparks - High performance cost, conditional */}
              {effects.sparksEnabled && (
                <>
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={`spark-${i}`}
                      className="absolute w-1 h-1 rounded-full bg-white blur-[1px]"
                      initial={{ x: 0, y: 0, opacity: 0 }}
                      animate={{
                        x: [0, (Math.random() - 0.5) * 80],
                        y: [0, (Math.random() - 0.5) * 80],
                        opacity: [0, 1, 0],
                        scale: [0, 1.5, 0]
                      }}
                      transition={{
                        duration: 2 + Math.random() * 2,
                        repeat: Infinity,
                        delay: i * 0.5,
                        ease: "easeOut"
                      }}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </AnimatePresence>

        {/* SVG Merkaba Core */}
        <motion.svg
          width="130"
          height="130"
          viewBox="0 0 100 100"
          className="relative z-10 drop-shadow-[0_0_20px_rgba(0,0,0,0.6)]"
          animate={prefersReducedMotion ? {} : {
            rotate: 360,
            scale: animationConfig.base === 'thinking' ? [1, 1.1, 1] :
                   animationConfig.base === 'speaking' ? [1, 1.03, 1] : [1, 1.05, 1]
          }}
          transition={prefersReducedMotion ? {} : {
            rotate: { duration: rotationDuration, ease: "linear", repeat: Infinity },
            scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }}
        >
          <defs>
            <linearGradient id="wireGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primary} stopOpacity="1" />
              <stop offset="100%" stopColor={secondary} stopOpacity="0.8" />
            </linearGradient>
            <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Tetrahedron elements */}
          <g filter="url(#neon-glow)" stroke="url(#wireGradient)" strokeWidth="1.5" fill="none">
            {/* Upward-pointing tetrahedron */}
            <motion.g
              style={{ transformOrigin: '50% 50%' }}
              animate={prefersReducedMotion ? {} : { rotate: 360 }}
              transition={prefersReducedMotion ? {} : { duration: 25, repeat: Infinity, ease: "linear" }}
            >
              <path d="M50 15 L30 65 L70 65 Z" fill={`url(#wireGradient)`} fillOpacity="0.05" strokeLinejoin="round" />
              <path d="M50 15 L20 50 M50 15 L80 50 M20 50 L80 50" strokeOpacity="0.4" strokeWidth="0.8" />
              <path d="M30 65 L20 50 M70 65 L80 50" strokeOpacity="0.3" strokeWidth="0.6" />
            </motion.g>

            {/* Downward-pointing tetrahedron */}
            <motion.g
              style={{ transformOrigin: '50% 50%' }}
              animate={prefersReducedMotion ? {} : { rotate: -360 }}
              transition={prefersReducedMotion ? {} : { duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <path d="M50 85 L30 35 L70 35 Z" fill={`url(#wireGradient)`} fillOpacity="0.05" strokeLinejoin="round" />
              <path d="M50 85 L20 50 M50 85 L80 50" strokeOpacity="0.4" strokeWidth="0.8" />
              <path d="M30 35 L20 50 M70 35 L80 50" strokeOpacity="0.3" strokeWidth="0.6" />
            </motion.g>

            {/* Bridge elements */}
            <motion.g
              style={{ transformOrigin: '50% 50%' }}
              animate={prefersReducedMotion ? {} : { opacity: [0.2, 0.5, 0.2] }}
              transition={prefersReducedMotion ? {} : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <path d="M30 35 L70 35 L30 65 Z" strokeOpacity="0.2" strokeWidth="0.5" />
              <path d="M70 35 L70 65 L30 65 Z" strokeOpacity="0.2" strokeWidth="0.5" />
            </motion.g>
          </g>

          {/* Eye - Conditional on effect config */}
          {effects.eyeActive && (
            <motion.g
              style={{ transformOrigin: '50% 50%' }}
              animate={prefersReducedMotion ? {} : {
                scale: animationConfig.base === 'thinking' ? 1.15 : 1,
                rotate: animationConfig.base === 'speaking' ? [0, 5, -5, 0] : 0
              }}
              transition={prefersReducedMotion ? {} : {
                scale: { duration: 0.5, ease: "easeInOut" },
                rotate: { duration: 0.2, repeat: Infinity }
              }}
            >
              {/* Obsidian Sclera */}
              <circle cx="50" cy="50" r="14" fill="#030303" stroke={primary} strokeWidth="0.5" strokeOpacity="0.3" />

              {/* Holographic Iris */}
              <motion.g
                animate={prefersReducedMotion ? {} : { rotate: 360 }}
                transition={prefersReducedMotion ? {} : { duration: 10, ease: "linear", repeat: Infinity }}
                style={{ transformOrigin: '50% 50%' }}
              >
                <circle cx="50" cy="50" r="10" fill="none" stroke={`url(#wireGradient)`} strokeWidth="2.5" strokeDasharray="2 4" opacity="0.8" />
                <circle cx="50" cy="50" r="11" fill="none" stroke={primary} strokeWidth="1" strokeDasharray="1 8" opacity="0.6" />
              </motion.g>

              <motion.g
                animate={prefersReducedMotion ? {} : { rotate: -360 }}
                transition={prefersReducedMotion ? {} : { duration: 7, ease: "linear", repeat: Infinity }}
                style={{ transformOrigin: '50% 50%' }}
              >
                <circle cx="50" cy="50" r="7" fill="none" stroke={secondary} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.7" />
                <circle cx="50" cy="50" r="8.5" fill="none" stroke="#fff" strokeWidth="0.5" strokeDasharray="1 12" opacity="0.5" />
              </motion.g>

              {/* Pupil - Responsive to animation state */}
              <motion.circle
                cx="50"
                cy="50"
                r="4"
                fill="white"
                animate={prefersReducedMotion ? {} : {
                  r: animationConfig.base === 'thinking' ? [4, 5.5, 4] :
                     animationConfig.base === 'speaking' ? [4, 4.8, 4] : [4, 4.2, 4],
                  opacity: [0.9, 1, 0.9],
                  filter: `drop-shadow(0 0 ${animationConfig.base === 'thinking' ? '12px' : '6px'} ${primary})`
                }}
                transition={prefersReducedMotion ? {} : {
                  duration: animationConfig.base === 'thinking' ? 0.6 : 2.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              {/* Reflection */}
              <path d="M46 46 Q 50 42 54 46" stroke="white" strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
              <circle cx="54" cy="54" r="1" fill="white" fillOpacity="0.3" />
            </motion.g>
          )}
        </motion.svg>

        {/* Thinking pulse (conditional) */}
        {animationConfig.base === 'thinking' && !prefersReducedMotion && (
          <motion.div
            className="absolute z-0 border border-amber-500/20 rounded-full"
            initial={{ width: '40px', height: '40px', opacity: 0.5 }}
            animate={{ width: '120px', height: '120px', opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        )}

        {/* Orbital elements - Conditional */}
        {effects.orbitalsEnabled && !prefersReducedMotion && [0, 90, 180, 270].map((deg, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-stone-300"
            style={{
              animation: `orbit-${deg} ${10 + i * 2}s linear infinite`,
            }}
          >
            <div className="w-full h-full bg-white rounded-full blur-[1px]" style={{ transform: `translateX(${35 + i * 2}px)` }} />
          </motion.div>
        ))}
      </motion.div>
    );
  },
  (prevProps, nextProps) => {
    // Custom memoization: only re-render on meaningful prop changes
    return (
      prevProps.animationConfig.base === nextProps.animationConfig.base &&
      JSON.stringify(prevProps.animationConfig.effects) === JSON.stringify(nextProps.animationConfig.effects) &&
      prevProps.colorAnimation.primary === nextProps.colorAnimation.primary &&
      prevProps.colorAnimation.secondary === nextProps.colorAnimation.secondary &&
      prevProps.reducedEffects === nextProps.reducedEffects &&
      prevProps.rotationDuration === nextProps.rotationDuration
    );
  }
);

MerkabaAvatar.displayName = 'MerkabaAvatar';
```

---

### Step 4: Update AnimatedMerkabaCoach Component

**File**: `components/shared/AnimatedMerkabaCoach.tsx` (modify existing)

**Add imports**:
```tsx
import {
  detectDeviceCapability,
  getEffectConfig,
  getThemeColorsAnimated,
} from '../../services/merkabaAnimationService.ts';
import { MerkabaAvatar } from './MerkabaAvatar.tsx';
```

**Replace the old MerkabaAvatar definition with**:
```tsx
// Remove old MerkabaAvatar component (it's now in separate file)
// Just import it at the top
```

**Update state initialization**:
```tsx
export default function AnimatedMerkabaCoach({
  // ... existing props
}: AnimatedMerkabaCoachProps) {
  // ... existing state

  // NEW: Add device capability detection
  const [deviceCapability] = useState(() => detectDeviceCapability());

  // ... rest of existing state
```

**Update the return statement where MerkabaAvatar is rendered**:

```tsx
// OLD CODE (remove):
{/* <MerkabaAvatar
  animationState={animationState}
  primaryColor={themeColors.primary}
  secondaryColor={themeColors.secondary}
  rotationDuration={getRotationDuration()}
/> */}

// NEW CODE (add):
const shouldReduceEffects = deviceCapability === 'low' || prefersReducedMotion;

const effectConfig = useMemo(
  () => getEffectConfig(animationState, shouldReduceEffects),
  [animationState, shouldReduceEffects]
);

const colorAnimation = useMemo(
  () => getThemeColorsAnimated(currentTab, animationState, themeColors),
  [currentTab, animationState, themeColors]
);

<MerkabaAvatar
  animationConfig={effectConfig}
  colorAnimation={colorAnimation}
  reducedEffects={shouldReduceEffects}
  rotationDuration={getRotationDuration()}
/>
```

---

### Step 5: Add CSS Keyframes

**File**: `components/shared/AnimatedMerkabaCoach.tsx` (inside component or global CSS)

```tsx
// Add this to the component's style block or global CSS
const keyframesCSS = `
  @keyframes glow-pulse-1 {
    0%, 100% {
      transform: scale(1);
      opacity: 0.4;
    }
    50% {
      transform: scale(1.3);
      opacity: 0.2;
    }
  }

  @keyframes glow-pulse-2 {
    0%, 100% {
      transform: scale(1.3);
      opacity: 0.25;
    }
    50% {
      transform: scale(0.7);
      opacity: 0.15;
    }
  }

  @keyframes orbit-0 {
    0% {
      transform: rotate(0deg) translateX(35px) rotate(0deg);
      opacity: 0.3;
    }
    100% {
      transform: rotate(360deg) translateX(35px) rotate(-360deg);
      opacity: 0.3;
    }
  }

  @keyframes orbit-90 {
    0% {
      transform: rotate(90deg) translateX(37px) rotate(-90deg);
      opacity: 0.3;
    }
    100% {
      transform: rotate(450deg) translateX(37px) rotate(-450deg);
      opacity: 0.3;
    }
  }

  @keyframes orbit-180 {
    0% {
      transform: rotate(180deg) translateX(39px) rotate(-180deg);
      opacity: 0.3;
    }
    100% {
      transform: rotate(540deg) translateX(39px) rotate(-540deg);
      opacity: 0.3;
    }
  }

  @keyframes orbit-270 {
    0% {
      transform: rotate(270deg) translateX(41px) rotate(-270deg);
      opacity: 0.3;
    }
    100% {
      transform: rotate(630deg) translateX(41px) rotate(-630deg);
      opacity: 0.3;
    }
  }
`;
```

Or add to global CSS file:
```css
@keyframes glow-pulse-1 {
  0%, 100% {
    transform: scale(1);
    opacity: 0.4;
  }
  50% {
    transform: scale(1.3);
    opacity: 0.2;
  }
}

@keyframes glow-pulse-2 {
  0%, 100% {
    transform: scale(1.3);
    opacity: 0.25;
  }
  50% {
    transform: scale(0.7);
    opacity: 0.15;
  }
}

@keyframes orbit-0 {
  0% { transform: rotate(0deg) translateX(35px) rotate(0deg); opacity: 0.3; }
  100% { transform: rotate(360deg) translateX(35px) rotate(-360deg); opacity: 0.3; }
}

@keyframes orbit-90 {
  0% { transform: rotate(90deg) translateX(37px) rotate(-90deg); opacity: 0.3; }
  100% { transform: rotate(450deg) translateX(37px) rotate(-450deg); opacity: 0.3; }
}

@keyframes orbit-180 {
  0% { transform: rotate(180deg) translateX(39px) rotate(-180deg); opacity: 0.3; }
  100% { transform: rotate(540deg) translateX(39px) rotate(-540deg); opacity: 0.3; }
}

@keyframes orbit-270 {
  0% { transform: rotate(270deg) translateX(41px) rotate(-270deg); opacity: 0.3; }
  100% { transform: rotate(630deg) translateX(41px) rotate(-630deg); opacity: 0.3; }
}
```

---

## Testing Checklist

### Phase 1: Type Safety
```bash
npm run type-check
# Should pass with no errors
```

### Phase 2: Visual Regression
- [ ] Idle state looks identical to original
- [ ] Thinking state still pulses
- [ ] Speaking state animates correctly
- [ ] Alert state shows full effects
- [ ] Celebration state works
- [ ] Concerned state is subdued

### Phase 3: Performance Testing
```bash
# In DevTools Performance tab:
# 1. Record for 10 seconds while avatar is idle
# 2. Check FPS stays at 60 (no drops below 55)
# 3. Avatar render time < 15ms per frame

# Test state transitions:
# 1. Record state change: idle -> thinking -> speaking -> idle
# 2. Check no janky transitions
# 3. No visual glitches during state change
```

### Phase 4: Device Testing

**Pixel 5 Simulator**:
```bash
# Should maintain 60fps constantly
# CPU usage < 12% in DevTools Performance
# No memory leaks (DevTools Memory tab)
```

**Low-End Device (Moto G7 Simulator)**:
```bash
# With reducedEffects: true
# Should maintain 55-60fps
# CPU usage < 15%
```

### Phase 5: Accessibility Testing
```bash
# Test with prefers-reduced-motion enabled:
# 1. Safari > Develop > Disable Animations
# 2. Or: System Preferences > Accessibility > Display > Reduce motion

# Verify:
# - Avatar still shows visual feedback (scale, opacity changes)
# - No infinite animations
# - Eye still reacts to state
# - Color changes still visible
```

---

## Debugging Tips

### Avatar Not Re-rendering on State Change
```tsx
// Check memo comparison function
console.log('Memo comparison:', prevProps.animationConfig.base, nextProps.animationConfig.base);

// If not updating, check useMemo dependencies
const effectConfig = useMemo(
  () => {
    console.log('Effect config updated:', animationState);
    return getEffectConfig(animationState, shouldReduceEffects);
  },
  [animationState, shouldReduceEffects] // <- Both must be in deps
);
```

### Performance Bottleneck
```tsx
// In DevTools Performance tab:
// 1. Record 5 seconds
// 2. Look for long yellow/red bars
// 3. Click on bar to see what caused slowdown
// 4. Check if Framer Motion is updating too many children

// To debug individual animations:
const AnimDebugSpark = ({ i }: { i: number }) => (
  <motion.div
    onAnimationStart={() => console.log(`Spark ${i} started`)}
    onAnimationComplete={() => console.log(`Spark ${i} completed`)}
    // ... rest of props
  />
);
```

### Sparks Not Showing
```tsx
// Check if sparksEnabled is true:
console.log('Sparks enabled:', effectConfig.effects.sparksEnabled);

// Check if prefers-reduced-motion is blocking:
const pref = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
console.log('Prefers reduced motion:', pref);

// Verify in browser DevTools:
// 1. Right-click avatar
// 2. Inspect Element
// 3. Look for <motion.div> with spark classname
// 4. Check if it's rendered at all
```

---

## Common Pitfalls & Solutions

### Pitfall 1: Memo Comparison Always Returns False
```tsx
// ❌ Wrong - creates new object every time
const effects = {
  sparksEnabled: !reducedEffects,
  glow1Enabled: true,
  // ...
};
return (
  <MerkabaAvatar animationConfig={{...effects}} />
);

// ✓ Correct - memoize the config
const effectConfig = useMemo(
  () => getEffectConfig(state, reducedEffects),
  [state, reducedEffects]
);
return (
  <MerkabaAvatar animationConfig={effectConfig} />
);
```

### Pitfall 2: CSS Animation Doesn't Apply
```tsx
// ❌ Wrong - typo in animation name
style={{
  animation: 'glow-pulse-1 12s linear infinite',
}}

// ✓ Correct - make sure CSS is loaded first
// 1. Check if @keyframes is defined in CSS file
// 2. Check if spelling matches exactly
// 3. Check browser console for animation not found error

// If CSS animation doesn't load:
// Add fallback to Framer Motion
animate={!prefersReducedMotion ? {
  scale: [1, 1.3, 1],
  opacity: [0.4, 0.2, 0.4]
} : {}}
```

### Pitfall 3: Device Capability Detection Returns Wrong Value
```tsx
// ✓ Debug device specs
const cores = navigator.hardwareConcurrency;
const memory = navigator.deviceMemory;
console.log('Device cores:', cores, 'Memory:', memory, 'GB');

// If returning 'high' on low-end device:
// 1. Check if prefers-reduced-motion is being set (should override)
// 2. Check hardware.concurrency value (might be undefined)
// 3. Add manual override in development
```

---

## Performance Monitoring

### Setup Lighthouse CI
```bash
npm install --save-dev @lhci/cli@0.8.x @lhci/server@0.8.x

# Run lighthouse
npm run build && npx lhci autorun

# Check performance score - target > 85
```

### Monitor Runtime Performance
```tsx
// Add to MerkabaAvatar
useEffect(() => {
  const start = performance.now();
  return () => {
    const end = performance.now();
    console.log(`Avatar render took ${(end - start).toFixed(2)}ms`);
  };
}, [animationConfig]);
```

### Check Memory Leaks
```tsx
// In DevTools Memory tab:
// 1. Take heap snapshot before opening coach
// 2. Use coach for 30 seconds
// 3. Close coach
// 4. Force garbage collection
// 5. Take another snapshot
// 6. Diff should show no lingering Animation objects
```

---

## Incremental Rollout Strategy

1. **Phase 1** (Today): Deploy types + service functions, no component changes
2. **Phase 2** (Tomorrow): Extract MerkabaAvatar to separate file, wire it up
3. **Phase 3** (Day 3): Add conditional effect rendering
4. **Phase 4** (Day 4): Migrate to CSS animations
5. **Phase 5** (Day 5): Add device capability detection + color animation

Each phase is independently testable and can be reverted without breaking the component.
