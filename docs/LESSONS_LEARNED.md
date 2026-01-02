# Lessons Learned - AOS Development

## Common Mistakes to Avoid

### 1. Custom React Hook Return Type Mismatches
[...Existing content preserved...]

---

### 6. Missing Dependencies and Module Resolution
**What happened:**
- Encountered massive "Cannot find module 'react'" errors across all files.
- Spent time checking `tsconfig.json` and `package.json` configurations.
- Discovered the `node_modules` directory was simply missing from the local environment.

**Why it happened:**
- Assumed the environment was pre-set or `npm install` had been run previously.
- Didn't check the file system for directory presence before diving into config fixes.

**How to prevent:**
- ✅ **Check for `node_modules` first** when module resolution errors occur.
- ✅ Run `npm install` as a baseline when switching to a new workspace or after a major pull.
- ✅ Verify environment health before starting feature work.

---

### 7. Phasing Strategy for Complex Features
**What happened:**
- Implemented a 3-phase redesign of the ILP Quiz (Core Logic -> Gamification Depth -> Narrative/Social).
- Phasing kept PRs manageable and allowed for "checkpointing" logic stability.

**Why it worked:**
- Separating "Mastery Tracking" (logic) from "Lore Logs" (UI/Narrative) prevented the "feature creep" from breaking core functionality.
- Adaptive logic (Weak Spot Protocol) was easier to build once the granular tracking (Phase 2) was solid.

**How to leverage:**
- ✅ Use a **Design Document** (like `ILP_QUIZ_REDESIGN_STRATEGY.md`) to define phase boundaries.
- ✅ Implement data layers and utility functions *before* complex UI components depend on them.

---

### 8. Explicit Typing in D3 and Force Simulations
**What happened:**
- TypeScript errors occurred when using D3 selection attributes like `.attr('x', d => d.x)` because `d` was implicitly `any` or didn't contain `x`/`y` properties.
- D3 Force simulations inject `x`, `y`, `vx`, `vy` at runtime, which TS doesn't see automatically on custom node interfaces.

**How to prevent:**
- ✅ Use explicit casts in D3 callbacks: `.attr('cx', (d: any) => d.x)`.
- ✅ Or better, extend `d3.SimulationNodeDatum` in your interfaces:
  ```typescript
  interface QuizNode extends d3.SimulationNodeDatum {
    id: string;
    // ... custom properties
  }
  ```
- ✅ This ensures the simulation and selection logic remain type-safe.

---

[...Section headers below...]

## Code Review Best Practices Learned
[...Existing content preserved...]

---

**Last Updated:** January 2, 2026 (After ILP Quiz Phase 3 Completion)
