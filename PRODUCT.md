# AuraOS — Product Documentation

## Agent identity & domain expertise
@.claude/agent-prompt.md

> **Status:** Current product reference. For setup and repository navigation, see [README.md](README.md). Historical audits and implementation plans live under [docs/](docs/).

## Overview

AuraOS is an AI-guided Integral Life Practice (ILP) platform covering Body, Mind, Spirit, and Shadow development through dozens of guided wizards, assessments, and AI coaching. Every screen is designed to reward depth without gatekeeping newcomers — serving both serious ILP practitioners doing daily shadow work and meditation, and curious newcomers drawn to consciousness exploration.

**Brand voice:** Sacred. Precise. Alive. A knowledgeable guide — unhurried, intelligent, never clinical.

## Target Audience

- **Serious ILP practitioners** doing daily shadow work and meditation who need depth, precision, and continuity.
- **Curious newcomers** drawn to consciousness exploration who need accessibility without condescension.

The interface must feel meaningful at both first glance and hundredth use.

## Core Modules

| Module | Color | Focus | Distinct practice `wizardKey`s |
|--------|-------|-------|---------|
| **Shadow** | Purple `oklch(0.58 0.18 290deg)` | Depth, transformation | 11 (3-2-1 Process, Parts Dialogue / IFS, Shadow Journaling, etc.) |
| **Mind** | Blue `oklch(0.62 0.16 240deg)` | Clarity, discernment | 9 (Bias Detective, Subject-Object Explorer, Polarity Mapper, etc.) |
| **Body** | Emerald `oklch(0.72 0.17 160deg)` | Vitality, groundedness | 1 (Interoception Training) |
| **Spirit** | Golden-bronze `oklch(0.72 0.10 65deg)` | Luminosity, transcendence | 6 (Daily Meditation, States Training, Contemplative Inquiry, etc.) |

Counts are unique `wizardKey` values in `constants.ts` practice entries, not totals of all wizard routes. Two Mind practices share `ps`; Mind's `aqal` key opens a tab.

Each module is a different room in the same temple — tonally and visually distinct via the module color system while sharing the same underlying design language.

## Key Features

- **Wizard System** — Dozens of guided practices across all four modules, each following a consistent architecture with `WizardFrame` wrapper, `useWizardDraft` persistence, and optional insight generation.
- **AI Insights** — Per-wizard insight generation via `insightGenerator.ts`, saved to Supabase with localStorage fallback. Zod schemas in `services/ai/wizardSchemas.ts` validate all AI outputs.
- **Draft Persistence** — All wizard state persists to localStorage via `useWizardDraft` with `aura-*` prefixed keys. Auto-trim at 75 sessions.
- **Crisis Detection** — Grief and crisis flows use elevated spring damping (≥28), no auto-dismiss toasts, and purple Shadow fade for error states. Never red.
- **Meditation** — Daily Meditation belongs to Spirit in the practice registry; Body's Bioenergetics is a separate embodied practice.
- **Journal** — Reflective writing and integration steps within wizard arcs, supporting cross-module connections.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React 19 + TypeScript 5.8 |
| **Build** | Vite 6 |
| **Styling** | Tailwind CSS 4 (OKLCH-based), PostCSS |
| **Animation** | Framer Motion 12 (spring-based), GSAP |
| **3D** | Three.js + React Three Fiber, Pixi.js |
| **Database** | Supabase (Postgres, Auth, Realtime) |
| **Mobile** | Capacitor 8 (Android) |
| **AI** | Server-side `/api/openrouter-proxy` (OpenRouter free tier + Zen gateway fallback chain); primary model DeepSeek V4.1 Flash; canonical config `config/modelConfig.ts` |
| **State/Persistence** | `localforage`, Zod schemas |
| **Testing** | Vitest + React Testing Library |
| **Linting** | ESLint (typescript-eslint) |

## Design System

**Alchemical Void** — deep near-black OKLCH backgrounds that feel like a space you're inside, not a canvas painted dark. The void is context-sensitive:

- **Ambient** on content-heavy wizard screens — darkness that holds, never distracts
- **Reactive/alive** to module context — colors shift via `data-module` and CSS custom properties
- **Cosmic/3D** when the interface calls for felt vastness — hub views, transitions

### Design Principles

1. **Darkness is intentional mystery, not absence.** The void invites inward exploration.
2. **Each module is a different room in the same temple.**
3. **Wizards are rituals, not forms.** Ceremonial pacing, never rushed.
4. **Motion serves the journey.** Breath cycles, fog lifting, ascending light.
5. **Depth over decoration.** Sacred geometry icons, glass morphism, layered shadows.

**Anti-references:** Never resemble generic SaaS dashboards, wellness app clichés, crypto/Web3, or therapy clinic UX.

### Iconography

106+ sacred geometry icons. Stroke 1.5px, `currentColor`, geometry-based construction (triangle = grounding, circle = wholeness, line = will). Never Lucide or Heroicons in new or changed code — a legacy inventory of 146 files (118 in `components/`, 28 in `src/`) still imports Lucide and is pending an icon sweep (count as of 2026-11-19).

### Quality Gates

- **ESLint `no-restricted-imports`** flags `lucide-react` (warn) — use `SacredGeometryIcons` or `SacredNavIcons` instead; `npm run lint:strict` (zero warnings) makes any Lucide import a failure (`eslint.config.js`).
- **Build must pass** before commit (`npm run build`).
- **Pre-push checklist:** No Lucide imports, all new files git-added, build clean, `git diff --staged` verified, AI model references match `.env.local` whitelist.
- **Tests:** Happy path + at least one error case before shipping.
- **`npm run type-check`** must pass (`tsc --noEmit`).

## Project Structure

```
components/
├── wizards/              # guided practice and assessment flows
├── shared/               # WizardFrame, WizardErrorBoundary, WizardStep
├── visualizations/       # SacredGeometryIcons
services/
├── ai/                   # wizardSchemas, insightGenerator, aiCore
├── insightDatabaseService.ts
hooks/
└── useWizardDraft.ts     # Draft persistence
types.ts                  # Single source of truth for all wizard types
constants.ts              # Practice definitions
```

## Quality Checklist

- [ ] Build passes (`npm run build`)
- [ ] No Lucide icon imports
- [ ] All new files git-added
- [ ] Type-check clean (`tsc --noEmit`)
- [ ] Tests: happy path + one error case
- [ ] Module boundaries respected (no cross-module wizard reorganization)
- [ ] Draft keys prefixed `aura-*`
- [ ] All hooks before early returns
- [ ] JSON prompts use concrete example values
- [ ] AI model references match `.env.local` whitelist
