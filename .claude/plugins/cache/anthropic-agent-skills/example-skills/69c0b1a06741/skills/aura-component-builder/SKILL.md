---
name: aura-component-builder
description: Suite of tools for creating wizards, tabs, and complex components within the AOS (Aura OS) React 19 codebase. Use for building new practice wizards with state management, localStorage integration, LLM schemas, or navigation tabs. Generates TypeScript components following AOS patterns, storage management code, and Zod validation schemas.
---

# Aura Component Builder

Build powerful new wizards, tabs, and components for AOS following established patterns.

## Quick Start

### Step 1: Initialize Component Project

Run the initialization script to create a new component scaffold:

```bash
bash scripts/init-component.sh <component-name> <component-type>
cd <component-name>
```

Where `<component-type>` is one of: `wizard`, `tab`, or `component`.

This creates a fully configured project with:
- TypeScript component (React 19)
- types.ts with component-specific interfaces
- localStorage manager with `aura-` prefix keys
- Zod schemas for LLM validation (if applicable)
- Auto-wired lazy loading for >50KB components

### Step 2: Develop Your Component

Edit the generated files following AOS conventions:
- Component code in `src/Component.tsx`
- Type definitions in `src/types.ts`
- Storage management in `src/storage.ts`
- LLM schemas in `src/schemas.ts`

Reference [AOS_PATTERNS.md](references/aos-patterns.md) for code style, localStorage conventions, and LLM integration.

### Step 3: Integrate Into AOS

When your component is complete, integrate it into the main AOS codebase:

```bash
bash scripts/integrate-component.sh
```

This:
- Copies component files to correct AOS locations (`components/wizards/`, `lib/storage/`, etc.)
- Updates `App.tsx` routing if needed (for tabs/navigation)
- Validates TypeScript compilation (`npm run type-check`)
- Registers lazy loading in `vite.config.ts` if >50KB

### Step 4: Test & Validate

Run AOS development servers:

```bash
npm run dev          # Frontend (port 3000)
npm run dev:api      # Backend (port 3001)
```

Verify your component appears and functions correctly. Optional: write tests for complex wizards.

## Component Types Reference

See [COMPONENT_TYPES.md](references/component-types.md) for detailed patterns for each type:
- **Wizard**: Multi-step practice tools with state management, LLM integration
- **Tab**: Navigation sections in main UI
- **Component**: Standalone utilities or visualizations

## AOS Code Style

This skill enforces AOS conventions from CLAUDE.md:
- React 19 + TypeScript 5.6
- localStorage keys with `aura-` prefix
- LLM calls via `callGrokThenGeminiJson<T>(schema)` with Zod validation
- Lazy loading for components >50KB
- Type definitions in central `types.ts`
- Professional, concise code (no emojis unless requested)

## Resources

### scripts/
- `init-component.sh` - Scaffold new component with boilerplate
- `integrate-component.sh` - Wire component into AOS codebase

### references/
- `aos-patterns.md` - AOS conventions, localStorage, LLM integration patterns
- `component-types.md` - Detailed patterns for wizards, tabs, components
- `aura-storage-guide.md` - localStorage management and quota handling

### assets/
- `boilerplate/wizard/` - Wizard component template
- `boilerplate/tab/` - Tab component template
- `boilerplate/component/` - Standalone component template
