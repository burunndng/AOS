# Route and navigation map

> **Status:** generated 2026-09-20 — may lag current code; verify against source before citing.

This index captures the main app-entry and route structure used by the Aura OS shell.

## App entrypoints

- `App.tsx` — root application shell. Orchestrates providers, auth callbacks, main navigation, toast system, and app-level lifecycle features.
- `components/TabRoutes.tsx` — main tab router for dashboard, learning, tools, library, and practice experience surfaces.
- `components/WizardRoutes.tsx` — wizard registry and lazy-loaded wizard-specific screen routing.
- `components/ModalRoutes.tsx` — modal-driven flows for explanations, settings, custom practice creation, and other overlay states.

## Main route families

### Tabs

The active tab system is defined primarily in `components/TabRoutes.tsx` and includes:

- Dashboard
- Practice Hub
- Stack
- Browse
- Tracker
- Insights Hub
- Recommendations
- AQAL / learning surfaces
- Learn Hub
- Tools Hub
- Tool Guide
- Mind Tools / Shadow Tools / Body Tools / Spirit Tools
- Library
- Journey / Outro / Profile / Forum

### Wizards

Wizards are lazy loaded in `components/WizardRoutes.tsx` and span modules including:

- Shadow: IFS, Three-2-One, Shadow Journaling, Mourning Field, Bias Detective, Memory Reconsolidation, etc.
- Mind: Subject-Object, Polarity Mapper, Kegan, Bias Finder, Moral Reasoning, Epistemic Crucible, etc.
- Body: Somatic Generator, Bioenergenetics, Meditation, Integral Body Architect, Chronobiology, Polyvagal, etc.
- Spirit: Tree of Life, Contemplative Inquiry, States Training, Golden Shadow, Advaita, Ritual, etc.

## Navigation patterns

- Tab changes are driven via `useNavigationContext()` and the `NavigationProvider`.
- Wizard entry uses `setActiveWizardAndLink(...)` and wizard-specific drafts/history stored through `useWizardContext()`.
- Modal actions are centralized through `useModalContext()`.

## Related files

- `components/shared/NavSidebar.tsx`
- `components/shared/BottomNavBar.tsx`
- `components/shared/CommandPalette.tsx`
- `components/shared/SettingsFloatingButton.tsx`
- `constants.ts`
- `types.ts`
