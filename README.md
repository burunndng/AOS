# Aura OS

Aura OS is an AI-guided Integral Life Practice (ILP) platform for Body, Mind, Spirit, and Shadow work. The app combines guided practice wizards, reflective assessments, AI coaching, journaling, personal insight tracking, and module-specific learning experiences into one coherent practice environment.

Live product site: https://auraos.ink

## What this repo contains

This repository is the full source for the Aura OS web application plus the Android wrapper used for F-Droid distribution.

- Web app: root app shell, routes, wizard flows, shared UI, data, services, hooks
- Android packaging: `WebApp/`
- Supabase integration: `supabase/`, `supabase_migrations/`, and `services/`
- Product/design docs: `PRODUCT.md`, `DESIGN.md`, `docs/`, `public/legal/`

## Quick start

```bash
npm install
npm run dev
```

For the API/server side used by some AI and proxy features:

```bash
npm run dev:api
```

## Common commands

```bash
npm run build
npm run type-check
npm run test:run
npm run lint
```

## Repository map

```text
App.tsx                     # root app shell / provider orchestration
components/                # tabs, modals, shared UI, wizards, visualizations
constants.ts               # practice/module registry and shared definitions
types.ts                   # core TypeScript domain types
hooks/                     # browser/session state hooks
services/                  # AI, persistence, RAG, Supabase, wizard logic
data/                      # practice libraries, assessments, content registries
src/                       # additional app logic, learning modules, locale/config assets
public/                    # static assets, legal docs, PWA metadata, fonts
supabase/                  # Supabase config and client resources
supabase_migrations/       # SQL migration history
WebApp/                    # Android wrapper for F-Droid
.ai-codex/                 # AI-oriented repo index and route/component maps
docs/                      # audits/ archive, research notes, implementation plans
```

## Core architecture

The app is structured around a few central layers:

- `App.tsx` bootstraps the app shell, navigation providers, auth flow, and shared services
- `components/TabRoutes.tsx` renders the main tab system and tab-level interactions
- `components/WizardRoutes.tsx` registers the practice and reflection wizards
- `components/ModalRoutes.tsx` manages modal flows such as explanations, custom practices, and settings
- `services/` contains AI orchestration, database access, insight generation, and background integrations
- `hooks/` manages local persistence, browser state, and user experience flow logic
- `data/` contains structured practice registries and domain content

## Module structure

Aura OS is organized around four core modules:

- Shadow: depth, pattern recognition, trauma-informed transformation
- Mind: cognition, metacognition, reasoning, and self-modeling
- Body: somatic regulation, movement, energy, and embodied practice
- Spirit: contemplative inquiry, meaning, ritual, and transpersonal work

## Documentation index

- `PRODUCT.md` — product and feature overview
- `DESIGN.md` — visual language, module color system, motion, typography
- `docs/README.md` — repository documentation map and key notes
- `docs/audits/` — archived root-level audit reports (2026-09-21 vintage), each labeled historical
- `docs/icon-mapping.md` — icon migration/reference map
- `public/legal/privacy.md` and `public/legal/terms.md` — legal text
- `services/schema/README.md` — schema service decomposition notes

## Android / F-Droid build

The `WebApp/` directory contains the Android wrapper for app packaging and F-Droid release flows.

```bash
cd WebApp
./gradlew assembleDebug
```

Release build:

```bash
cd WebApp
./gradlew assembleRelease
```

## License

This project is licensed under GPL-3.0-or-later. See [LICENSE](LICENSE).
