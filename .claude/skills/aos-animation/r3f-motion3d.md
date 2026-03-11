# R3F + Motion 3D

## Stack
```
npm install three @react-three/fiber @react-three/drei framer-motion-3d
```

## Core Rule: Demand Frameloop
Always default to `frameloop="demand"`. Switch to `"always"` only for wizard entry transitions (max 300–600 ms), then revert. Never run continuous loops during deep practice sessions.

```tsx
<Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [0, 0, 12], fov: 45 }}>
  <fog attach="fog" args={['#020617', 8, 25]} />
  <ambientLight intensity={0.12} />
  <SacredGeometryScene />
</Canvas>
```

## MotionCanvas: Shared DOM + 3D Spring System
Use `MotionCanvas` (from `framer-motion-3d`) instead of R3F `Canvas` when a DOM element and a 3D scene must share the same spring/easing. This is the correct bridge for wizard phase transitions where UI panels and background geometry must move in sync.

```tsx
import { MotionConfig, motion } from "motion/react"
import { MotionCanvas, motion as motion3d } from "framer-motion-3d"

export function WizardPhaseTransition() {
  return (
    <MotionConfig transition={{ type: "spring", stiffness: 220, damping: 26 }}>
      <motion.div animate={{ opacity: 1, y: 0 }}>
        <MotionCanvas>
          <motion3d.mesh animate={{ rotateY: Math.PI }}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#7c3aed" wireframe />
          </motion3d.mesh>
        </MotionCanvas>
      </motion.div>
    </MotionConfig>
  )
}
```

## PerformanceMonitor + Dynamic DPR
Always wrap heavy scenes. Lower DPR on performance decline, not on interaction.

```tsx
import { PerformanceMonitor } from "@react-three/drei"

function Scene() {
  const [dpr, setDpr] = useState(1.5)
  return (
    <Canvas dpr={dpr}>
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(2)}
      />
      <SacredGeometry />
    </Canvas>
  )
}
```

## Geometry Budget
- Metatron's Cube: < 500 vertices; use `<Line>` arrays from drei (not 78 separate mesh objects).
- Flower of Life: 19 circle lines, < 300 vertices total.
- All sacred geometry: prefer `<InstancedMesh>` when > 30 identical objects.

## `useFrame` Lerp Pacing
Ceremonial, never fast:
- Hover response: `lerp(current, target, 0.04)`
- Idle breath: `lerp(current, target, 0.015)`
- Never exceed `0.08` — it breaks contemplative stillness.
