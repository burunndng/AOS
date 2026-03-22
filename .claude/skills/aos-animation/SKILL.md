---
name: aos-animation-stack
description: AuraOS multi-layer animation and rendering system covering five technology tiers: Motion/framer-motion-3d DOM+3D orchestration, PixiJS React v8 for 2D atmospheric particles, Rive for interactive sacred glyphs, Lottie for micro-ritual keyframe moments, GSAP for scroll-driven narratives, and SVG-first sacred geometry with Motion. Use this skill when writing any animation code, canvas integration, 3D scene, particle system, or interactive icon for AOS. Do NOT use generic animation guides — the AOS stack has strict aesthetic rules and psychological safety constraints.
---

# AOS Animation & Rendering Stack

AOS uses five rendering layers. Claude should load the relevant reference based on the task. Never mix libraries beyond what the tier mapping prescribes.

## Layer Map (Fast Decision Table)

| Use Case | Correct Tool | Never Use |
|---|---|---|
| 3D sacred geometry, wizard backgrounds | R3F + drei + `framer-motion-3d` | Raw Three.js, Babylon |
| Atmospheric particles, aura fields, shimmer | PixiJS React v8 (`@pixi/react`) | CSS particles, R3F for 2D |
| State-machine sacred glyphs, breathing icons | Rive (`@rive-app/react-canvas`) | Lottie for interactive |
| Tiny AE-crafted moments (save, insight pulse) | Lottie (`lottie-react`) | Rive for one-shot moments |
| Scroll-driven ritual narratives, landing pages | GSAP + ScrollTrigger | Motion for scroll |
| All DOM/SVG: cards, modals, icon strokes | Motion (`motion/react`) | GSAP for DOM |

## Strict Psychological Containment Rule

**Never animate behind active therapeutic conversations.** This applies to all five layers. Specifically:
- **Forbidden surfaces**: DBT SOS flows, IFS live chat, any screen with crisis banners or long-form text reading.
- **Allowed surfaces**: Dashboard hero, Spirit landing, onboarding journeys, brief wizard entry/exit transitions.
- If in doubt: no animation is always better than motion that distracts from inner work.

## Reference Files

Load only the file relevant to the current task:

- **R3F + Motion 3D** (3D geometry, `MotionCanvas` DOM+3D coupling): See [references/r3f-motion3d.md](references/r3f-motion3d.md)
- **PixiJS React v8** (particle auras, 2D atmospheric layers): See [references/pixi-react.md](references/pixi-react.md)
- **Rive** (interactive state-machine sacred glyphs): See [references/rive-react.md](references/rive-react.md)
- **Lottie + GSAP** (micro-ritual keyframes and scroll narratives): See [references/lottie-gsap.md](references/lottie-gsap.md)
- **SVG + Motion** (sacred geometry icons, stroke animations, DOM motion): See [references/svg-motion.md](references/svg-motion.md)
