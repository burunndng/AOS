# Rive: Interactive Sacred Glyphs

## Stack
```
npm install @rive-app/react-canvas
```

## Core API

```tsx
import { useRive, useStateMachineInput } from "@rive-app/react-canvas"

function MerkabaPulse({ crisisLevel }: { crisisLevel: "none" | "concern" | "high" }) {
  const { rive, RiveComponent } = useRive({
    src: "/animations/merkaba.riv",
    stateMachines: "MerkabaStateMachine",
    autoplay: true,
  })

  const crisisInput = useStateMachineInput(
    rive,
    "MerkabaStateMachine",
    "CrisisLevel"  // Numeric input: 0=none, 1=concern, 2=high
  )

  useEffect(() => {
    if (crisisInput) {
      crisisInput.value = crisisLevel === "high" ? 2 : crisisLevel === "concern" ? 1 : 0
    }
  }, [crisisLevel, crisisInput])

  return <RiveComponent className="w-16 h-16" />
}
```

## AOS Fit
- **Ideal for**: Merkaba/mandala micro-rituals; a small corner icon in DBT/IFS that changes geometry as crisis level or phase changes — without going full 3D.
- **Avoid**: Cartoony character animations, bouncy transitions, full-screen takeovers.
- **.riv files** should be hosted on CDN and streamed, not bundled. Keep file sizes < 100 KB.
- Rive's state machine is the correct tool when the animation needs to **respond to live app state** (phase changes, crisis level, session progress). Lottie is for one-shot play-once moments.

## `useStateMachineInput` Caveats
The `rive` instance resolves asynchronously. Always guard with `useEffect` watching both `rive` and `inputValue`, or the input will be null on first render. See the example above for the safe pattern.
