# SVG-First Sacred Geometry + Motion (DOM)

## Motion is the Default DOM/SVG Layer

For all AOS DOM work — cards, modals, buttons, chat, tabs, panels — and all SVG sacred geometry icons, use `motion/react`. This is the primary motion layer. It keeps the mental model simple: one library for DOM and SVG, bridged to 3D via `MotionCanvas` when needed.

## Sacred Geometry Icon Animation

Animate SVG paths directly with Motion's `animate` prop. Use stroke-dash for "drawing in" effects.

```tsx
import { motion } from "motion/react"

function MandalaIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="w-12 h-12">
      <motion.circle
        cx={50} cy={50} r={40}
        stroke="#7c3aed"
        strokeWidth={1}
        fill="none"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: isActive ? 1 : 0.3, opacity: isActive ? 1 : 0.4 }}
        transition={{ duration: 4, ease: "easeInOut" }}
      />
    </svg>
  )
}
```

## Standard DOM Motion Tokens

Use these — never Tailwind `animate-bounce` or `animate-ping` for anything ceremonial:

```tsx
// Card / Panel enter
initial={{ opacity: 0, y: 16 }}
animate={{ opacity: 1, y: 0 }}
exit={{ opacity: 0, y: -8 }}
transition={{ type: "spring", stiffness: 220, damping: 26, mass: 0.9 }}

// Hover micro-interaction
whileHover={{ scale: 1.015, borderColor: "rgba(124,58,237,0.6)" }}
transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1.0] }}

// Staggered children (phase steps, card grids)
variants={{
  container: { transition: { staggerChildren: 0.06 } },
  item: { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } }
}}
```

## Breathing Loop (Idle Sacred Icons)

3–6 second breathe cycles for ambient sacred geometry. Never faster — it destroys contemplative stillness.

```tsx
<motion.g
  animate={{ scale: [1, 1.04, 1], opacity: [0.6, 0.85, 0.6] }}
  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
/>
```

## AnimatePresence (Modal / Wizard Phase Exit)

Always wrap conditionally rendered components in `AnimatePresence` so exits animate out:

```tsx
import { AnimatePresence, motion } from "motion/react"

<AnimatePresence mode="wait">
  {isOpen && (
    <motion.div key="modal"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1.0] }}
    >
      {children}
    </motion.div>
  )}
</AnimatePresence>
```

## prefers-reduced-motion

Always respect it. Use the `useReducedMotion` hook from Motion:

```tsx
import { useReducedMotion } from "motion/react"

function AnimatedCard() {
  const reduced = useReducedMotion()
  return (
    <motion.div
      animate={{ opacity: 1, y: reduced ? 0 : 0 }}
      initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 16 }}
    />
  )
}
```
