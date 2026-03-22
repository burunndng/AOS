# Dark UI & Layered Surfaces

AOS avoids bright borders and heavy drop-shadows. Elevation in dark mode is achieved through step-wise lightness increases in near-black palettes.

## 5-Level Elevation Ladder (Tailwind Base)
Use these exact hex values or their closest `stone` / `slate` equivalents:
- **Level 0 (Base Void)**: `#020617` (slate-950 equivalent) - Page backgrounds.
- **Level 1 (Deep Panels)**: `#030712` - Sidebars, inactive containers.
- **Level 2 (Cards)**: `#0B1120` - Standard wizard cards and tiles.
- **Level 3 (Active)**: `#111827` - Active cards, tooltips.
- **Level 4 (Overlay)**: `#1F2937` - Modals, focused interactive spaces.

## Glassmorphism (Backdrop Filter)
- Apply sparingly to nav menus, floating panels, and modal shells.
- **Formula**: `bg-stone-900/75 backdrop-blur-md border border-stone-700/30`.
- Never stack multiple heavy blurs; it severely degrades mobile performance.

## Psychological Containment
- Reserve bright/saturated accents (rose, amber) strictly for crisis contexts (e.g., DBT SOS).
- Use subtle jewel tones (emerald, teal, purple) at low opacity (`/10` to `/30`) for module accents and glowing borders.
- Text hierarchy: Rely on serif fonts (Cormorant Garamond) for headings and neutral sans-serifs for body text, ensuring sufficient line-height (1.5-1.7) to ease cognitive load.
