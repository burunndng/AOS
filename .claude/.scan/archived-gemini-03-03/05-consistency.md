# Consistency & Polish

## Design System & Theme
- **Theme:** The "Alchemical Void" / "Mystical Editorial" theme is consistently applied via `index.css` and local component styles.
- **Typography:** Consistent use of `Cormorant Garamond` (serif) for headers and `IBM Plex Sans` (sans) for body text.
- **Color Palette:** Each ILP module has a distinct accent color (Body: Emerald/Teal, Mind: Cyan/Blue, Spirit: Amber/Gold, Shadow: Purple/Violet). This is well-integrated into the Tab hubs and refactored Wizards.

## Wizard Architecture Inconsistency
- **WizardFrame Adoption:** Only ~50% of wizards (24 out of ~50) have been refactored to use the standardized `WizardFrame`.
- **Impact of Non-Refactored Wizards:**
  - **Inconsistent Navigation:** Some use `WizardFrame`'s Next/Back, while others (like `IFSWizard`, `SomaticGeneratorWizard`) use custom buttons and logic.
  - **Progress Tracking:** Refactored wizards have a clear progress bar; others do not.
  - **Mobile UX:** `WizardFrame` handles iOS safe areas and `dvh` fixes; non-refactored wizards may feel "broken" or have cutoff content on mobile.
  - **Premium Gating:** Only `WizardFrame`-based wizards support the "Pro" upgrade gate.
  - **Error Handling:** Standardized error banners are missing in half the wizards.

## UI/UX Polish Issues
- **Loading States:** Many wizards use `Suspense` with a `LoadingFallback`, but some (like `ThreeTwoOneWizard`) include massive inline SVGs that could delay initial render or cause layout shifts.
- **External Links:** `CoBi4s` in Mind Tools opens an external window, breaking the SPA immersion without a clear "Leaving App" warning.
- **Placeholder "Minigames":** `ModalRoutes.tsx` includes a "Second Minigame (Coming Soon)" which is just a video player. This feels like "dead wiring" that should be hidden until implemented.

## Accessibility (WCAG 2.1 AA)
- **Touch Targets:** `index.css` enforces `44px` targets, which is excellent.
- **Reduced Motion:** `index.css` includes a `@media (prefers-reduced-motion: reduce)` block.
- **ARIA Labels:** Refactored wizards have good ARIA support, but older wizards (like `SomaticGeneratorWizard`) are missing `aria-label` on several interactive elements.

## Summary
The app has a **very strong visual identity** but suffers from **architectural fragmentation** in its core feature (the wizards). The "Alchemical Void" theme is beautiful and consistent, but the underlying implementation of wizards is split between a modern, robust `WizardFrame` pattern and older, custom modal patterns. This creates a disparate user experience where some wizards feel "pro" and others feel like "beta stubs".
