# PixiJS React v8

## Stack
```
npm install pixi.js @pixi/react
```
Note: v8 (`@pixi/react`) has a new API replacing the older `@inlet/react-pixi`. Do NOT mix.

## Core Usage (v8 Declarative API)

```tsx
import { Application } from "@pixi/react"
import { useCallback, useMemo } from "react"
import { Assets, Graphics, Sprite } from "pixi.js"

function AuraParticleField() {
  const draw = useCallback((g: Graphics) => {
    g.setFillStyle({ color: "#7c3aed", alpha: 0.15 })
    g.circle(0, 0, 2)
    g.fill()
  }, [])

  return (
    <Application width={window.innerWidth} height={window.innerHeight}>
      <pixiGraphics draw={draw} x={200} y={200} />
    </Application>
  )
}
```

## AOS Use Case: Atmospheric Layers
- PixiJS is for **atmospheric 2D auras only** — starfields, dust, subtle shimmer, "breath" particles responding to session progress.
- Always set very low opacity (`alpha: 0.08–0.20`). These should be felt, not seen.
- Keep R3F for structural sacred geometry. Pixi is the atmospheric underlayer.

## Performance Notes
- PixiJS v8 uses WebGPU by default when available, falling back to WebGL. This is highly performant.
- Use `ParticleContainer` for > 500 particles: it batches draw calls to a single GPU call.
- `raf: false` prop on `<Application>` disables the internal ticker for on-demand rendering.

## Placement in AOS
Mount Pixi canvases as `position: fixed` elements behind the R3F canvas (`z-index: -1`). Never let Pixi handle text or interactive UI elements.
