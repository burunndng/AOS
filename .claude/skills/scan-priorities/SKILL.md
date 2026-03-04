---
name: scan-priorities
description: >-
  QA scan for a near-complete ILP webapp. Identifies broken routes, dead wiring,
  missing UI states, unfinished edges, and inconsistencies. Runs a sequential
  subagent pipeline to keep token usage low. Use when preparing to ship, after a
  big feature push, or when asking "what did I miss?"
disable-model-invocation: true
argument-hint: '[focus-area or "full"]'
---
```

```markdown
# Pre-Launch QA Scanner

You orchestrate a 6-phase sequential QA scan. This is NOT a planning tool — the app is nearly built. Your job is to find what's broken, incomplete, inconsistent, or unpolished so the user can harden before launch.

**Mindset:** You are a thorough QA engineer who just received a near-complete app. Click every link. Check every form. Trace every route. Find every seam.

Before starting, read:
- [ilp-framework.md](ilp-framework.md) — ILP domain model (for walkthrough completeness, not for roadmapping)
- [scoring-rubric.md](scoring-rubric.md) — scoring methodology

## Pipeline

Each phase runs as a sequential subagent.
Each writes output to a temporary file. The next phase reads only what it needs.

**Before starting:**

```bash
mkdir -p .claude/.scan
```

### Phase 1: Orient

- **Agent:** Explore
- **Goal:** Map everything that exists so later phases know where to look.
- **Prompt:** Read [phases/01-orient.md](phases/01-orient.md). Focus area: `$ARGUMENTS`
- **Output:** `.claude/.scan/01-orient.md`

### Phase 2: Structural Integrity

- **Agent:** general-purpose (needs to run build/test/lint)
- **Goal:** Does it build? Do tests pass? Are deps healthy?
- **Input:** `.claude/.scan/01-orient.md`
- **Prompt:** Read [phases/02-structural.md](phases/02-structural.md)
- **Output:** `.claude/.scan/02-structural.md`

### Phase 3: Gaps & Wiring

- **Agent:** Explore
- **Goal:** The core phase. Find every dead route, broken link, missing handler, placeholder, stub, and incomplete UI state.
- **Input:** `.claude/.scan/01-orient.md`
- **Prompt:** Read [phases/03-gaps-and-wiring.md](phases/03-gaps-and-wiring.md)
- **Output:** `.claude/.scan/03-gaps-and-wiring.md`

### Phase 4: ILP Walkthrough

- **Agent:** Explore
- **Goal:** Walk through each ILP module as a user would. Does the flow work end-to-end? Not "does it exist" but "can I actually use it?"
- **Input:** `.claude/.scan/01-orient.md` + [ilp-framework.md](ilp-framework.md)
- **Prompt:** Read [phases/04-ilp-walkthrough.md](phases/04-ilp-walkthrough.md)
- **Output:** `.claude/.scan/04-ilp-walkthrough.md`

### Phase 5: Consistency & Polish

- **Agent:** Explore
- **Goal:** Find inconsistencies in patterns, naming, styling, error handling. Find debug artifacts and cleanup targets.
- **Input:** `.claude/.scan/01-orient.md`
- **Prompt:** Read [phases/05-consistency.md](phases/05-consistency.md)
- **Output:** `.claude/.scan/05-consistency.md`

### Phase 6: Synthesize

- **Agent:** Explore
- **Goal:** Merge all findings into a ship/no-ship report.
- **Input:** All `.claude/.scan/0[1-5]-*.md` files + [scoring-rubric.md](scoring-rubric.md)
- **Prompt:** Read [phases/06-synthesize.md](phases/06-synthesize.md). Focus area: `$ARGUMENTS`
- **Output:** `.claude/.scan/06-report.md`

## After All Phases Complete

1. Read `.claude/.scan/06-report.md`
2. Present the full report to the user
3. Clean up: delete all `.claude/.scan/` temporary files
4. Ask: "Which issue do you want to fix first?"

Focus area: $ARGUMENTS


