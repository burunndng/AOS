# DOM Motion & Micro-Interactions

Use `framer-motion` (or `motion`) for all UI state changes and layout transitions. Motion exists to clarify state and spatial relationships, not to decorate.

## Principles
- **No Bounce**: Motion must feel grounded and deliberate.
- **State over Decoration**: Animate only to clarify spatial relationships or state changes.
- **Orchestration**: Use `AnimatePresence`, `layoutId` for shared elements, and `staggerChildren` to prevent items appearing all at once.

## Exact Spring Tokens
Always use these baseline spring configurations instead of defaults:
- **Cards, Modals, & Phase Transitions (Standard Spring)**: 
  `transition={{ type: "spring", stiffness: 220, damping: 26, mass: 0.9 }}`
- **Hover/Tap Micro-interactions (Quick Ease)**: 
  `transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1.0] }}`

## Timing Bands
- **Micro-interactions** (hover, toggle, buttons): 120–160ms.
- **Context changes** (wizard phases, full views, modals): 220–260ms. (Anything longer than 400ms risks feeling sluggish).
