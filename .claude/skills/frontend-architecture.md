---
name: frontend-architecture
description: Guide for creating and modifying React components, specifically Wizards and Tabs, adhering to AOS frontend constraints and UI/UX theme.
---

# AOS Frontend Architecture & Component Patterns

This skill outlines the standard patterns for building and modifying the React frontend of the Aura Operating System (AOS), focusing on guided practice tools (Wizards) and the "Alchemical Void" theme.

## When to Use This Skill

- Creating a new Wizard or Tab component
- Modifying existing React components
- Implementing responsive layouts and accessible touch targets
- Applying the AOS "Alchemical Void" aesthetic

## Core Architecture

AOS is a Pure Frontend SPA (Single Page Application) built with React. It communicates directly with external APIs (OpenRouter) and databases (Supabase) from the browser. There is **no backend server**.

### Key Components / Constraints / Architecture

- **Wizards:** 36 guided practice tools, the core interactive units.
- **Service Layer:** All business logic, DB interactions, and AI calls must go through `services/`.
- **Component Rules:** No direct DB calls from components.

**Critical constraints:**
- **No `/api` routes** — everything is client-side.
- **Hooks ordering:** All React hooks must be called *before* any early returns.
- **Component size:** Lazy load components > 50KB using `WizardRoutes.tsx`.

## Project Structure & Naming Conventions

```
/
├── types.ts                    # ALL interfaces — single source of truth (Do not redefine locally)
├── components/
│   ├── wizards/                # Wizard practice components
│   ├── tabs/                   # Tab views
│   ├── shared/                 # Shared UI (WizardFrame, etc.)
│   └── WizardRoutes.tsx        # Lazy-loaded routing
```

## Protected Files (Ask Before Modifying)

- `App.tsx`: The main application bootstrap.
- `types.ts`: Everything depends on this single source of truth for types.
- `constants.ts`: Core practice data and module definitions.

## Code Style & Conventions

### Component/Function Pattern

```tsx
// Good example: Functional component using hooks properly
import React, { useState, useEffect } from 'react';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { someService } from '../../services/someService';
import { WizardFrame } from '../shared/WizardFrame';
import { MyType } from '../../types';

export const MyWizard: React.FC = () => {
  // 1. All hooks BEFORE early returns
  const [isOpen, setIsOpen] = useState(false);
  const { draft, saveDraft } = useWizardDraft('aura-my-wizard');

  // 2. No early returns before this point
  if (!isOpen) return null;

  // 3. Service layer used for logic, NOT direct DB calls
  const handleSave = async () => {
    await someService.saveData(draft);
  };

  return (
    <WizardFrame>
      <div className="bg-stone-950 p-2 sm:p-3 text-xs sm:text-sm">
        <h2 className="font-serif text-amber-500">Mind Module</h2>
      </div>
    </WizardFrame>
  );
};
```

### Import Order

1. React / External libraries (`react`, `lucide-react`)
2. Services (`../../services/...`)
3. Components (`../shared/...`)
4. Types (`../../types`)
5. Constants (`../../constants`)

## Domain-Specific Patterns

### The "Alchemical Void" Theme

The AOS UI is sacred, rigorous, mysterious, empowering, and clear. Avoid corporate wellness pastels or playful microcopy.

- **Backgrounds:** Dark stone/slate (`bg-stone-950`, `bg-slate-950`)
- **Typography:** Cormorant Garamond (`font-serif`) for headings
- **Module Accents:**
  - Mind: Amber (`text-amber-500`)
  - Body: Emerald (`text-emerald-500`)
  - Shadow: Purple (`text-purple-500`)
  - Spirit: Teal (`text-teal-500`)
  - Alerts: Rose (`text-rose-500`)
- **Accessibility:** Minimum 44px touch targets. Use `dvh` units for viewport height.
- **Icons:** Use Sacred Geometry icons (`components/visualizations/SacredGeometryIcons/`), NOT Lucide Sparkles.

## Build & Deployment

- **Build:** `npm run build` — MUST pass before commit. Validates types and build process.
- **Test:** `npm run test` — Minimum coverage: happy path + one error case.
- **Deploy:** Auto-deploys via Vercel on push.

## Known Gotchas & Debugging

### Gotcha 1: Early Returns and Hooks
**Problem**: Placing an early return (`if (!ready) return null;`) before a `useEffect` or `useAuth` hook causes React rendering errors.
**Solution**: Always put ALL hooks at the top of the component before any conditional return statements.

### Gotcha 2: UI Input Lag
**Problem**: Typing in long text fields causes the entire wizard to re-render, creating lag (INP issues).
**Solution**: Isolate text inputs into sub-components that manage their own local state, only bubbling up changes on blur or debounce.

## Quick Reference Checklist

- [ ] Are all hooks before early returns?
- [ ] Is all business logic in `services/`, not in the component?
- [ ] Did you use `font-serif` for headings and the correct module accent color?
- [ ] Run build: `npm run build`
- [ ] Run tests: `npm run test`
