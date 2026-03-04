
# Phase 1: Orient

Map everything that exists in the project. Later phases will use this map to know where to look and what to verify.

## Instructions

1. Read root config: README, CLAUDE.md, package.json (or equivalent), tsconfig, env files
2. Find the router/navigation — list EVERY route, what component it maps to, and what file that component lives in
3. Find all data models/schemas — list every entity and its fields
4. Find all API endpoints or service functions — list each one, its method, and what calls it
5. Get directory structure (top 3 levels)
6. If a focus area was provided, note which files are most relevant to it

## Output

Write to `.claude/.scan/01-orient.md`:

```markdown
# Project Map

## Stack
- Language: [value]
- Framework: [value]
- Styling: [value]
- State management: [value]
- Database/persistence: [value]
- Auth: [value]
- Build tool: [value]
- Test framework: [value]

## Directory Structure
[Top 3 levels with brief notes on what each directory contains]

## Every Route
| Route | Component | File | Auth Required? | Notes |
|-------|-----------|------|---------------|-------|
| / | ... | ... | yes/no | ... |
[List ALL routes — this is the master checklist for Phase 3]

## Data Models
| Model | File | Fields | Used By |
|-------|------|--------|---------|
| ... | ... | ... | [which routes/components] |

## API / Service Layer
| Endpoint/Function | Method | File | Called From | Notes |
|-------------------|--------|------|------------|-------|
| ... | ... | ... | [which components] | ... |

## Navigation Structure
[What does the user see? Main nav items, sidebar, tabs — map the actual UI navigation]

## Key Files
[10–20 most important files, one line each]

## Build & Run
- Install: [command]
- Dev: [command]
- Build: [command]
- Test: [command]
- Lint: [command]

## Focus-Relevant Files
[If focus area provided: list files most relevant. If "full": omit.]

## Initial Observations
[3–5 sentences about the project's current state]
