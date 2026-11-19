# Library and shared utility map

> **Status:** generated 2026-09-20 — may lag current code; verify against source before citing.

This repository does not use a single monolithic `lib/` folder at the root; instead it mixes shared utilities, domain-specific modules, and app-state libraries across several folders.

## Top-level utility areas

- `lib/` — small shared helpers, URL handling, and app utility code
- `src/lib/` — additional app-level library code and localization utilities
- `src/hooks/` — higher-level app hooks for features on the newer app surface
- `hooks/` — browser, persistence, UX, and provider-related hooks for the main app
- `config/` — feature flags, model config, specialist metadata, and configuration objects
- `utils/` — app utility helpers and data transforms

## Important entries

- `lib/mediaUrl.ts` — media URL handling
- `hooks/useWizardDraft.ts` — wizard persistence layer
- `hooks/useCapacitor.ts` — mobile/capacitor integration
- `hooks/useReducedMotion.ts` — animated-motion accessibility handling
- `config/modelConfig.ts` — AI model configuration
- `config/freemiumConfig.ts` — monetization/feature gating configuration

## Design and aesthetic library

- `components/visualizations/SacredGeometryIcons/` — custom Sacred Geometry icon system used across the app
- `components/shared/SacredNavIcons.tsx` — navigation and module symbol icons
- `src/styles/tokens/void-tokens.css` — design token surface palette and Alchemical Void theming

## Architectural note

The app is functionally organized around providers, hooks, services, and domain modules more than classic library-level separation. The nearest equivalent to a global library layer is the combined `hooks/ + services/ + lib/ + config/` set.
