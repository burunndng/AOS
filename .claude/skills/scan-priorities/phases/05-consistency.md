


# Phase 5: Consistency & Polish

Find inconsistencies and cleanup targets. The app is nearly done — now it needs to feel cohesive.

## Instructions

1. Read `.claude/.scan/01-orient.md` for project map
2. Focus on patterns and consistency rather than deep logic review
3. This is about the app feeling like one product, not a collection of experiments

## Checks

### 5a. Pattern Consistency
- How do different pages/modules fetch data? Is it the same pattern everywhere?
- How do different forms handle submission? Same flow?
- How is state managed? Same approach across modules?
- How are errors displayed to users? Same component/pattern?
- If there are multiple approaches, list each one and where it's used

### 5b. Naming Consistency
- File naming convention: consistent or mixed?
- Component naming: consistent or mixed?
- Variable/function naming: camelCase vs snake_case consistency
- Route naming: consistent pattern?
- CSS class naming: consistent approach?

### 5c. UI Consistency
- Are the same UI components used for the same purpose across pages? (e.g., same card component for all modules, same button styles)
- Is spacing/layout consistent across pages?
- Are loading indicators the same everywhere?
- Are error messages styled the same way?
- Is there a consistent page layout/structure?

### 5d. Debug Artifacts
- console.log / console.debug / console.warn in committed code (count and list)
- Commented-out code blocks >3 lines (count and list)
- Unused imports (count and list top offenders)
- Unused variables or functions
- Files that appear to be old versions or backups

### 5e. Hardcoded Values
- Strings that should be constants or config (API URLs, magic numbers, repeated strings)
- Values that should probably be user-configurable

### 5f. Accessibility Quick Check
- Images without alt text
- Form inputs without labels
- Buttons without accessible names
- Color contrast issues (if identifiable from code)
- Missing aria attributes on interactive elements

## Output

Write to `.claude/.scan/05-consistency.md`:

```markdown
# Consistency & Polish

## Pattern Inconsistencies
| Concern | Approaches Used | Where |
|---------|----------------|-------|
| Data fetching | [approach A, approach B] | [files using each] |
| Form handling | ... | ... |
| Error display | ... | ... |
| State management | ... | ... |

**Recommended standard:** [for each inconsistency, which approach should win and why]

## Naming Inconsistencies
| Type | Examples | Recommendation |
|------|---------|---------------|
| Files | [mixed patterns found] | [pick one] |
| Components | ... | ... |
| Routes | ... | ... |

## UI Inconsistencies
| Issue | Locations | Description |
|-------|-----------|-------------|
| ... | ... | ... |

## Debug Artifacts
- console.log/debug: [N] occurrences
  | File | Line | Content |
  |------|------|---------|
  [top 20 or all if fewer]

- Commented-out code: [N] blocks
  | File | Lines | What It Was |
  |------|-------|------------|
  [list all]

- Unused imports: [N]
  [top 10 offenders]

## Hardcoded Values
| Value | File | Should Be |
|-------|------|----------|
| ... | ... | constant / config / env var |

## Accessibility Issues
| Issue | File | Element | Fix |
|-------|------|---------|-----|
| ... | ... | ... | ... |

## Summary
[Does this app feel like one cohesive product? What are the biggest consistency wins?]
