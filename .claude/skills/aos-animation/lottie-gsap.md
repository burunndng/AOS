# Lottie (Micro-Rituals) + GSAP (Scroll Narratives)

---
## Lottie

### Stack
```
npm install lottie-react
```

### Core Usage
```tsx
import Lottie from "lottie-react"
import checkmarkData from "/animations/sacred-checkmark.json"

function PracticeSavedConfirmation() {
  return (
    <Lottie
      animationData={checkmarkData}
      loop={false}
      style={{ width: 48, height: 48 }}
    />
  )
}
```

### AOS Fit
Lottie is for **small, precise, play-once moments only**:
- ✅ Checkmark blossom on "practice saved"
- ✅ Subtle ring expansion around an insight card
- ✅ Gentle glyph reveal on wizard completion
- ❌ Big hero animations
- ❌ Looping background layers (use Pixi/R3F)
- ❌ Interactive state-driven animations (use Rive)

Keep JSON animation files < 50 KB. Host on CDN.

---
## GSAP + ScrollTrigger

### Stack
```
npm install gsap
```

### Core Pattern (Next.js / React)
Always use `useGSAP` (from `@gsap/react`) or clean up via `useEffect` return function. Scope animations to a container ref to avoid leaking.

```tsx
import { useEffect, useRef } from "react"
import gsap from "gsap"
import ScrollTrigger from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

function IntegralMapJourney() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=3000",
          scrub: 1,
          pin: true,
        }
      })
      .to(".quadrant-ul", { opacity: 1, y: 0, duration: 1 })
      .to(".quadrant-ur", { opacity: 1, y: 0, duration: 1 })
      .to(".quadrant-ll", { opacity: 1, y: 0, duration: 1 })
      .to(".quadrant-lr", { opacity: 1, y: 0, duration: 1 })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return <div ref={containerRef} className="relative bg-stone-950">...</div>
}
```

### AOS Fit
GSAP is a **specialist tool** for 1–2 scroll-driven story sections only:
- ✅ "The Journey" onboarding scroll experience
- ✅ Integral Map narrative landing page
- ✅ Ultimate Concern scroll-based philosophical reveal
- ❌ Inside individual wizards (use Motion)
- ❌ DOM micro-interactions (use Motion)
- ❌ 3D scenes (use R3F + Motion 3D)
