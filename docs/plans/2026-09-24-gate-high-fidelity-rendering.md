# Gate High-Fidelity Rendering Implementation Plan

> **For agentic workers:** Execute task-by-task; preserve the gate interaction contract and verify after each file edit.

**Goal:** Make the first-open access gate read as neutral near-black with visibly sharper, better-controlled sacred geometry while preserving its ceremonial identity and existing access behavior.

**Architecture:** Keep Canvas 2D as the hero geometry renderer, make its background transparent, and intentionally composite the OGL seed, Pixi dust, noise, vignette, and UI in separate layers. Use physically correct high-DPI sizing, SDF antialiasing for the OGL underlay, and a crisp-core/soft-halo stroke model for Canvas 2D.

**Tech Stack:** React 19, TypeScript, Canvas 2D, OGL, Pixi.js, React Three Fiber, postprocessing, Vitest.

## Global Constraints

- Do not change the access code, form behavior, audio, phase machine, reduced-motion behavior, or route ownership.
- Do not add dependencies or alter global theme tokens.
- Keep the gate-specific near-black treatment; do not make the entire application pure black.
- Preserve the existing uncommitted `tests/components/GateScreen.smoke.test.tsx` matchMedia mock.
- No Lucide imports.
- Run `npm run build` after every edited source file, then `npm run type-check` and targeted Vitest.

---

### Task 1: Centralize the gate high-DPI policy

**Files:**
- Create: `components/visualizations/renderQuality.ts`
- Test: `tests/visualizations/renderQuality.test.ts`

**Interfaces:**
- Produces `getGateRenderDpr(): number`, using a 1.5× desktop minimum, 1.25× mobile minimum, and 3× desktop / 2× mobile cap.

- [ ] Add the helper with the exact device/mobile policy above.
- [ ] Add tests for DPR 1 desktop, DPR 2 desktop, and mobile clamping.
- [ ] Run `npx vitest run tests/visualizations/renderQuality.test.ts`.

### Task 2: Fix gate compositing and Canvas 2D crispness

**Files:**
- Modify: `components/GateScreen.tsx`

- [ ] Change the gate root to `#020202`; make the vignette and form veil black-only; reduce neutral noise to approximately 0.5%; keep the noise below the hero canvas.
- [ ] Remove the opaque `ctx.fillRect()` background and clear only the Canvas 2D layer each frame.
- [ ] Explicitly stack OGL seed, Pixi dust, noise, Canvas geometry, vignette, and UI in that order.
- [ ] Use `getGateRenderDpr()` during every resize, recalculate on DPR/monitor changes, round backing-store dimensions, and enable high-quality image smoothing.
- [ ] Replace shadow-heavy geometry with a crisp core stroke plus a low-alpha halo; raise sub-pixel structural widths and reduce input-state dimming.
- [ ] Reduce ray shadow blur, add controlled additive compositing for rays, and preserve the existing draw/dissolve timing.
- [ ] Run `npm run build` after the edit.

### Task 3: Correct the OGL seed underlay

**Files:**
- Modify: `components/visualizations/GateSeedOfLife3D.tsx`

- [ ] Use `getGateRenderDpr()` for the initial and resize paths.
- [ ] Enable renderer antialiasing and update `uResolution` from `gl.drawingBufferWidth/Height`, not CSS dimensions.
- [ ] Add `fwidth()`-based SDF antialiasing for ring and glow edges.
- [ ] Make the performance fallback call `setSize()` and refresh the resolution uniform after lowering DPR.
- [ ] Keep the seed subtle and below the Canvas hero layer.
- [ ] Run `npm run build` after the edit.

### Task 4: Tune Pixi dust and granted-state postprocessing

**Files:**
- Modify: `components/visualizations/GateDust.tsx`
- Modify: `components/visualizations/GateMerkaba.tsx`

- [ ] Enable Pixi antialiasing and use the shared DPR policy.
- [ ] Keep dust low-alpha and behind the Canvas geometry.
- [ ] Retain bloom in the granted Merkaba but remove or substantially reduce chromatic aberration so the core remains crisp.
- [ ] Run `npm run build` after each edited source file.

### Task 5: Verify behavior and visual quality

**Files:**
- Modify: `tests/components/GateScreen.smoke.test.tsx` only if a rendering-size assertion is needed.

- [ ] Run `npm run type-check`.
- [ ] Run `npx vitest run tests/components/GateScreen.smoke.test.tsx tests/visualizations/renderQuality.test.ts`.
- [ ] Run `git diff --check` and inspect the scoped diff.
- [ ] Capture desktop and mobile gate states at DPR 1 and DPR 2; confirm near-black background, crisp line cores, visible-but-subtle atmosphere, and no context errors.
- [ ] Do not claim the full repository suite is green if unrelated existing tests remain red; report them separately.

### Task 6: Smooth the settled post-formation effect

**Files:**
- Modify: `components/GateScreen.tsx`

**Design:**
- Keep the draw-on, ray growth, and granted dissolution paths at the current full frame rate.
- Once the rays are complete and the gate is in the input/idle state, use a reduced cadence for the expensive ambient shimmer instead of redrawing the entire formation every frame.
- Keep the geometry, parallax response, input/error feedback, and reduced-motion behavior intact; do not shorten the ceremonial formation.

**Implementation:**
- [ ] Apply the existing `IDLE_THROTTLE` policy to the post-formation branch, while keeping the RAF loop responsive to pointer/error state.
- [ ] Avoid creating the same ambient gradients on frames that are skipped.
- [ ] Run `npm run build`, `npm run type-check`, targeted Vitest, and `git diff --check`.
