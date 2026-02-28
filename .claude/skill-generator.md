---
name: skill-generator
description: Generate high-quality, tailored Claude Code skills for any codebase directory. Analyzes architecture, conventions, patterns, and critical constraints to produce production-ready skills that match the project's exact style, rules, and conventions.
---

# Skill Generator

Generate production-ready Claude Code skills tailored to any codebase directory. This skill guides systematic analysis of project structure, patterns, critical constraints, and conventions to create skills that help Claude Code work effectively in that specific context.

## When to Use This Skill

- Creating a new skill for a codebase you're working in
- Documenting best practices as a reusable skill
- Helping other agents understand project conventions
- Onboarding new developers to project-specific patterns
- Capturing "anti-patterns" and critical do-not-do rules
- Building domain-specific development skills (API design, component patterns, testing strategies)

## Core Philosophy

A great skill is:
- **Contextual**: Reflects the actual architecture and constraints of the project
- **Actionable**: Contains concrete examples and patterns, not abstract theory
- **Protective**: Calls out protected files, critical configurations, and gotchas
- **Complete**: Covers happy-path examples AND error cases
- **Living**: Designed to be updated as the project evolves

## Pre-Skill Analysis Framework

Before writing the skill, analyze the codebase systematically:

### 1. Identify Core Architecture

Ask yourself:
- **What is this codebase?** (SPA, monolith, microservices, library, plugin system, etc.)
- **What's the primary runtime?** (Node.js, Python, Rust, browser, etc.)
- **What's the main framework/library?** (React, FastAPI, Django, Rails, etc.)
- **Is there a backend/frontend split?** How do they communicate?
- **What are the hard constraints?** (No `/api` routes? Client-side only? RLS-enforced DB?)

**For AOS example:**
- Pure frontend SPA (React) — no backend server
- Browser-side LLM calls via OpenRouter, DB via Supabase
- localStorage for private data (AI Coach conversations)
- Web Worker for heavy analysis, falls back to sync
- This is CRITICAL context: a skill for "API design" would be irrelevant here

### 2. Map File Structure & Naming Conventions

Glob the directory tree and identify patterns:
```bash
# Look for obvious groupings
/components/ → Group by domain (wizards, tabs, shared)
/services/ → Single responsibility: each service ~one function family
/hooks/ → Reusable stateful logic
/types.ts → Single source of truth for types
/constants.ts → Static data, practice definitions
```

Ask:
- **Where do types live?** (Single file? Distributed? Generated?)
- **How are tests organized?** (`*.test.ts` collocated? Separate `/tests/` folder?)
- **Are there protected/critical files?** (Config, service layer, auth?)
- **What are the naming conventions?** (camelCase? PascalCase? Prefixes like `aura-*`?)

**For AOS example:**
- All types in `/types.ts` (single source of truth — ask before modifying)
- All constants in `/constants.ts` (practice data, module definitions)
- Component directories mirror feature/module boundaries
- localStorage keys prefixed `aura-*` — enforced convention
- 70+ services in `/services/` — each handles one domain

### 3. Identify Critical Files & Modification Rules

Create a "Protected" section:
```
STOP and ask before modifying:
- App.tsx (app bootstrap)
- types.ts (types — everything depends on this)
- constants.ts (practices — changes affect 36 wizards)
- package.json (dependencies)
- *config.* files (build, lint, test)
- services/intelligenceHub.ts (AI orchestration)
- services/aiService.ts (AI function re-exports)
```

Ask:
- **What would break if I modified X?** If "everything," it's protected.
- **Can the user run builds/tests to catch breaking changes?** If no → file is protected.
- **Is this file a "shape" that other code depends on?** (Types, interfaces, exports) → protected

**For AOS example:**
- `types.ts` is a single source of truth that 500+ imports depend on
- `App.tsx` is the bootstrap — modifying it needs context
- `services/intelligenceHub.ts` is the AI orchestration brain — changes ripple everywhere

### 4. Capture Development Workflow & Build Requirements

Understand the full development cycle:
- **Build command & primary validation**: `npm run build` must pass (or it's broken)
- **Test command & convention**: `npm run test` — happy path + error case minimum
- **Type checking**: Is there `type-check`? Known pre-existing errors to ignore?
- **Linting/Formatting**: ESLint, Prettier, other enforcers?
- **Commit hooks**: Pre-commit validation? Enforced message format?
- **Deployment process**: Auto-deploy from GitHub? Environment variables?

**For AOS example:**
- `npm run build` is the PRIMARY validation (must pass before commit)
- `npm run test` — Vitest suite, minimum: happy path + one error case
- `npm run type-check` has known pre-existing errors in 3 files (documented in CLAUDE.md)
- Vercel auto-deploys from GitHub → https://auraos.space
- Environment variables: all VITE_ prefix (browser-exposed)

### 5. Document Code Style & Conventions

What does "good code" look like in this repo?

Collect examples of:
- **Component pattern** (functional hooks, class components, custom render functions?)
- **Import order** (external libs → services → components → types → constants?)
- **Error handling** (try/catch? Custom error types? Graceful fallbacks?)
- **Testing structure** (describe/it? beforeEach? Mock patterns?)
- **Async patterns** (async/await? Promises? Observables?)
- **Naming** (prefixes, suffixes, acronyms?)

**For AOS example:**
```typescript
// Good pattern in this codebase:
1. Functional components with hooks
2. Import: React → lucide → services → components → types → constants
3. All hooks BEFORE early returns
4. Types in types.ts, not locally
5. No DB calls from components (service layer always)
6. Fallback chains for LLM: Grok 4.1 → Qwen 3 30B → static fallback
```

### 6. Identify Domain-Specific Patterns

What repeats across the codebase?

- **Authentication & Authorization**: How are users identified? Session tokens? JWTs? RLS?
- **State management**: Context? Redux? Zustand? Props drilling?
- **Caching strategies**: Stale-while-revalidate? TTL? Invalidation?
- **Error boundaries**: Where do errors surface? User-facing? Logged?
- **Accessibility**: WCAG level? Mobile-first? Keyboard nav?
- **Performance**: Code splitting? Lazy loading? Web Workers?

**For AOS example:**
- Auth via Supabase auth + `useAuth()` hook
- State via React Context (not Redux)
- localStorage for draft persistence + private AI Coach data
- Supabase + localStorage fallback for offline support
- Web Worker for heavy Intelligence Hub analysis
- Lazy-load components > 50KB
- 44px minimum touch targets (WCAG 2.1 AA)

### 7. Capture Known Gotchas & Debugging Insights

Every codebase has quirks:
- **Common bugs**: "JSON prompts must use concrete values, not `0.0-1.0`"
- **Hidden dependencies**: "Changing this wizard breaks Intelligence Hub synthesis"
- **Debugging entry points**: "Check localStorage for `aura-*` keys"
- **Performance traps**: "Don't lazy-load components < 50KB — overhead > savings"

**For AOS example:**
```
GOTCHA: AI Prompt JSON Templates
- ❌ "bodyScore": 0.0-1.0 → model returns literal string "0.0-1.0"
- ✅ "bodyScore": 0.65 → model returns number 0.65
- Field names must exactly match Zod schema or ZodError on every call
- Every JSON prompt must end: "CRITICAL: Respond with ONLY valid JSON"

GOTCHA: Wizard Schemas
- Some wizards define LOCAL schemas, not shared `wizardSchemas.ts`
- Check wizard file first, THEN check shared schemas
- Real bug: edited prompt for 2 sessions before discovering wizard uses inline prompt

GOTCHA: localStorage
- All keys are prefixed `aura-*` — enforced convention
- History arrays auto-trim at 75 sessions per wizard type
- `intelligentGuidanceCache` has 24hr TTL (parse timestamps!)
```

## Skill Writing Template

Once analysis is complete, structure the skill with this template:

```markdown
---
name: [skill-name]
description: [1-2 sentences describing purpose and when to use]
---

# [Skill Title]

[Paragraph: What this skill is, who uses it, why it matters]

## When to Use This Skill

- [Situation 1]
- [Situation 2]
- [Situation 3]

## Core Architecture

[Subsection: Understanding the system design]

### Key Components / Constraints / Architecture

[Explain the system structure with ASCII diagrams or bullet points]

**Critical constraints:**
- [Constraint 1 — enforce this]
- [Constraint 2 — enforce this]

## Project Structure & Naming Conventions

[Subsection: Where code lives, how it's organized]

```
/
├── [directory] → [purpose]
├── [directory] → [purpose]
```

## Protected Files (Ask Before Modifying)

[List specific files + why they're protected]

## Code Style & Conventions

### Component/Function Pattern

[Show canonical example of a well-written component/function]

### Import Order

[Show canonical import statement]

### Error Handling Pattern

[Show canonical error handling]

### Testing Pattern

[Show canonical test structure]

## Domain-Specific Patterns

### [Pattern 1: e.g., "AI Function Calls"]

[Explain the pattern]

```typescript
// Good example
// Bad example (anti-pattern)
```

### [Pattern 2: e.g., "State Management"]

[Explain the pattern with examples]

## Build & Deployment

- **Build**: `[command]` — must pass before commit
- **Test**: `[command]` — minimum coverage
- **Deploy**: [How does code reach production?]

## Known Gotchas & Debugging

### Gotcha 1: [Name]

**Problem**: [What goes wrong]
**Solution**: [How to avoid/fix it]

### Gotcha 2: [Name]

**Problem**: [What goes wrong]
**Solution**: [How to avoid/fix it]

## Decision Authority

| Just Do It | Ask First |
|-----------|-----------|
| [Simple changes] | [Complex/breaking changes] |

## Quick Reference Checklist

- [ ] [Check 1 before starting]
- [ ] [Check 2 before starting]
- [ ] [Run build: `npm run build`]
- [ ] [Run tests: `npm run test`]
```

## Example: Complete Skill for a React Project

**BEFORE analysis:**
- Found `CLAUDE.md` → 200 lines of project context
- Found `LEARNINGS.md` → patterns captured over sessions
- Found 36 wizards in `/components/wizards/`
- Found 70+ services in `/services/`
- Found protected files list in CLAUDE.md

**ANALYSIS SUMMARY:**
- Architecture: Frontend SPA (React) + Supabase + LLM calls
- Build validation: `npm run build` must pass
- Critical files: types.ts, constants.ts, App.tsx, intelligenceHub.ts
- Key pattern: service layer always (no component DB calls)
- Gotcha: AI prompts need concrete JSON values
- Gotcha: Some wizards have local schemas, not shared ones

**SKILL OUTPUT:** (see `/frontend-design` or `/intelligent-guidance` in `.claude/` for live examples)

The skill captures all of this context in a way that helps Claude Code:
1. Understand the architecture without reading 10 files
2. Know what files to avoid modifying
3. See canonical examples of good code
4. Understand gotchas before they waste time
5. Know how to validate changes (build command, test minimum, etc.)

## Skill Generation Checklist

Before shipping a skill, verify:

- [ ] **Name is clear and specific** — `skill-name` not `utility-skill-v2`
- [ ] **Description is 1-2 sentences** — concise, says when to use
- [ ] **"When to Use" section exists** — 3+ concrete scenarios
- [ ] **Architecture section explains the system** — diagrams, flows, constraints
- [ ] **Protected files are identified** — with reasons why
- [ ] **Code examples are complete and real** — not pseudo-code
- [ ] **Happy path AND error cases shown** — completeness matters
- [ ] **Gotchas are specific with solutions** — not generic warnings
- [ ] **Build/test/deploy commands documented** — exact commands
- [ ] **Quick reference or checklist exists** — for frequent use
- [ ] **File is structured with clear headings** — easy to scan/search
- [ ] **Decision authority is clear** — what to just do vs. ask about
- [ ] **Skill reflects current project state** — not aspirational

## Updating Skills Over Time

Skills should evolve with the codebase:

1. **After a major refactor**: Update "Protected Files" and "Architecture"
2. **After discovering a gotcha**: Add it to "Known Gotchas"
3. **After adding a new convention**: Update "Code Style"
4. **When patterns change**: Refresh canonical examples
5. **When documentation changes**: Sync with CLAUDE.md or README

Treat the skill as a **living document** that stays current with the project.

---

## FAQ

**Q: Should I include ALL patterns in the skill, or just the important ones?**
A: Include the ones that Claude Code needs to do good work without asking. Skip generic advice (e.g., "use const instead of let" — linters handle this). Focus on project-specific constraints and patterns.

**Q: How detailed should code examples be?**
A: Complete enough to copy-paste and modify. If an example spans multiple functions or files, show the full context. Pseudo-code or incomplete snippets waste time.

**Q: What if the project doesn't have a clear convention?**
A: Document the status quo ("Components use either Context or props — pick based on scope") and recommend a direction ("New components should use Context if state is > 2 levels deep").

**Q: Should I include links to external resources?**
A: Only if they're essential. Prefer inline documentation. External links break; inline docs stay accurate.

**Q: How long should a skill be?**
A: 2,000-5,000 words is typical. If it's > 10,000 words, split into multiple skills (e.g., separate "API Design" from "Component Patterns").

---

## Generating Skills for This Codebase

To create a skill for a new directory:

1. **Copy this template** and follow the analysis framework
2. **Spend 30 minutes exploring** the codebase structure, files, key patterns
3. **Find existing documentation** (CLAUDE.md, README, ARCHITECTURE.md, etc.)
4. **Extract 3-5 canonical examples** of good code in that domain
5. **Identify 3-5 gotchas** (real bugs, anti-patterns, performance traps)
6. **Write the skill** structured like the template above
7. **Test it**: Does it help Claude Code work without asking questions?
8. **Iterate**: Refine based on actual use

The best skills are written AFTER you've worked in a codebase, not before. Patterns become clear through experience.
