---
name: aos-development-workflow
description: Standard operating procedures for AOS development, including task tracking with Beads, build validation, testing minimums, and documentation habits.
---

# AOS Development Workflow & Validation

This skill defines the mandatory development lifecycle for contributing to AOS. It ensures code quality, zero broken builds, and proper state tracking across sessions.

## When to Use This Skill

- Starting a new coding session
- Validating changes before committing
- Managing task state using the Beads CLI
- Deciding what to test and how to handle type errors
- Documenting new patterns or status updates

## Core Architecture & Workflow

AOS development relies on strict adherence to a continuous validation loop. We do not commit broken code, and we do not leave placeholders.

### The Development Loop

1. **Context Loading:** Read `STATUS.md` and `LEARNINGS.md` at the start of the session.
2. **Task Creation:** Create task using `bd create "Task description"`.
3. **Execution:** Ship complete code. No stubs, no "add later".
4. **Validation:** Run `npm run build`. This is the primary validation and **MUST** pass.
5. **Testing:** Write a test if none exist (minimum: happy path + one error case).
6. **Task Completion:** Run `bd close <id>`.
7. **Documentation:** Update `STATUS.md` and append new patterns to `LEARNINGS.md`.

## Protected Files & Configuration

- `package.json`: Dependency changes require careful review.
- `*config.*` (e.g., `vite.config.ts`, `vitest.config.ts`): Build and test configurations.
- `.beads/export-state/`: State tracked by the Beads tool. Committed to git.

## Conventions & Rules

### Type Checking Strictness

Any type error caught by `npm run type-check` is real and must be fixed, **except** for these known pre-existing errors:
- `forumService.ts` — Supabase type mismatches on forum queries
- `schemaReflectionService.ts` — dynamic schema inference types
- `supabaseClient.ts` — generated type gaps

### Failure Modes & Course Corrections

| If You Catch Yourself... | Do This Instead |
|--------------------------|-----------------|
| Writing placeholder/stub code | Write the real, complete implementation now |
| Modifying code without tests | Write the test first (happy path + error case) |
| Debating an approach for 3+ messages | Implement both briefly, test, and pick the winner |
| Writing a vague `// TODO` | Fix it now, or write `// TODO(known): [what] — [why not fixable here]` |

## Build & Deployment

- **Build**: `npm run build` — The ultimate source of truth for code validity.
- **Test**: `npm run test` — Runs the Vitest suite.
- **Deploy**: Vercel auto-deploys from GitHub.

## Known Gotchas & Debugging

### Gotcha 1: Committing on a Broken Build
**Problem**: Pushing code that causes the Vercel build to fail.
**Solution**: Always run `npm run build` locally before committing. If it fails, the code is broken, regardless of whether it works in `npm run dev`.

### Gotcha 2: Solving the Same Problem Twice
**Problem**: Encountering an obscure bug that was fixed in a previous session.
**Solution**: Always check `LEARNINGS.md` before diving into complex debugging. Add your own findings there when you solve something new.

## Quick Reference Checklist

- [ ] Did you track this task with `bd create`?
- [ ] Is the code complete (no placeholders)?
- [ ] Did `npm run build` complete successfully?
- [ ] Did you add tests (happy path + 1 error case)?
- [ ] Did you update `STATUS.md` and `LEARNINGS.md`?
