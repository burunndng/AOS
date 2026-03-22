# Ritual 3D & Sacred Geometry (R3F)

React Three Fiber (R3F) + `@react-three/drei` is used for sacred geometry, but strictly as a **Ritual Threshold**, not a universal background. Deep-practice tools are not neutral canvases for aesthetic intensification.

## When to Use
- **Allowed**: Dashboard heroes, onboarding journeys, Spirit landing surfaces, and brief transition/unburdening moments.
- **Forbidden**: DBT SOS flows, IFS live chats, heavy text-reading phases, and any screen with crisis banners.

## Performance & Integration Rules
1. **Frameloop**: Always use `frameloop="demand"` and call `invalidate()` only when necessary. Never run a continuous game loop (`always`) during a 45-minute shadow work session, as it will drain the user's battery.
2. **DOM Overlays**: Keep text in standard React/Tailwind over the canvas using `drei`'s `<Html>` or absolutely positioned DOM siblings. Never render UI text inside the WebGL canvas (preserves subpixel antialiasing and accessibility).
3. **Dynamic DPR**: Use `<PerformanceMonitor>` to scale `dpr` between `[0.5, 2]`. Hard-coding `dpr=2` will crash low-end mobile devices during deep practice.
4. **Lighting & Materials**: Prefer `shaderMaterial` with emissive halation over expensive post-processing bloom. Use `InstancedMesh` for highly repetitive geometry (e.g., the 78 lines of Metatron's Cube).
