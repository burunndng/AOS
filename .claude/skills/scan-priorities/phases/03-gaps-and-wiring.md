
# Phase 3: Gaps & Wiring

This is the most important phase. You are a QA engineer checking every seam in a near-complete app. Your job: find every dead end, missing handler, broken link, placeholder, and incomplete interaction.

## Instructions

1. Read `.claude/.scan/01-orient.md` — especially the route table, API layer, and navigation structure
2. Systematically check EVERY route and EVERY interaction point
3. Think like a user clicking through the app. What breaks? What goes nowhere? What looks unfinished?

## Checks

### 3a. Route Verification
For EVERY route in the route table:
- Does the component file exist?
- Does the component render meaningful content (not just a wrapper or placeholder)?
- Does it import and use the data/services it needs?
- Is the route reachable from the navigation UI?
- If it requires auth, is the guard in place?
- If it takes URL params (e.g., /practice/:id), does the component read and use them?

### 3b. Navigation Completeness
- Every nav item in the UI → does it link to a real, working route?
- Every route in the router → is it reachable from the nav UI? (orphan routes)
- Back buttons, breadcrumbs → do they go somewhere sensible?
- After completing an action (save, submit, delete) → where does the user end up?

### 3c. Form & Interaction Wiring
For every form, button, and interactive element:
- Does it have an onSubmit/onClick handler?
- Does the handler actually DO something (not empty, not console.log only)?
- Does form submission send data to an API/store?
- Is there validation? What happens with invalid input?
- After submission: is there success feedback? Error feedback?
- Are there confirmation dialogs for destructive actions (delete, reset)?

### 3d. Data Flow Verification
- Components that fetch data: do they handle loading, empty, and error states?
- Components that display lists: what shows when the list is empty?
- Components that depend on URL params: what happens with invalid params?
- Components that depend on auth state: what happens when not logged in?
- Data that should persist: does it survive a page refresh?

### 3e. Explicit Markers
Grep for: TODO, FIXME, HACK, PLACEHOLDER, XXX, TEMP, STUB, "coming soon", "lorem ipsum", "not implemented"
- List each one with file, line, and the full comment text
- Categorize: cosmetic vs functional (does this block a user flow?)

### 3f. Dead Code
- Exported functions/components never imported anywhere
- Files that exist but are never referenced
- API endpoints defined but never called
- Event handlers that are defined but never attached

## Output

Write to `.claude/.scan/03-gaps-and-wiring.md`:

```markdown
# Gaps & Wiring Audit

## Route Verification
| Route | Component | Exists? | Has Content? | Reachable from Nav? | Params Handled? | Auth Guard? | Issue |
|-------|-----------|---------|-------------|--------------------|-----------------|-|-------|
[One row per route from the orient map]

## Navigation Issues
| Issue | Location | Description |
|-------|----------|-------------|
| ... | ... | ... |

## Form & Interaction Issues
| Element | File | Has Handler? | Sends Data? | Validates? | Success Feedback? | Error Feedback? | Issue |
|---------|------|-------------|------------|-----------|------------------|----------------|-------|
[One row per form/button/interactive element found]

## Data Flow Issues
| Component | File | Fetches Data? | Loading State? | Empty State? | Error State? | Persists? | Issue |
|-----------|------|--------------|---------------|-------------|-------------|----------|-------|
[One row per component that displays dynamic data]

## TODO/FIXME Markers
| File | Line | Text | Blocks User Flow? |
|------|------|------|-------------------|
[Every marker found]

**Total:** [N] markers ([N] functional, [N] cosmetic)

## Dead Code
| Type | Name | File | Notes |
|------|------|------|-------|
| ... | ... | ... | never imported / never called / etc. |

## Summary
[How "wired up" is this app? What are the biggest holes a user would hit?]
