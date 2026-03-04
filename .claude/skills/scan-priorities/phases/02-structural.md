
# Phase 2: Structural Integrity

Does this app build, run, and pass tests? Find every error and warning.

## Instructions

1. Read `.claude/.scan/01-orient.md` for commands and project structure
2. Run EVERY available command and capture ALL output
3. Be thorough — this is a pre-launch check. Warnings matter now, not just errors.

## Checks

### 2a. Build
- Run the build command
- Capture ALL errors AND warnings
- If build fails, categorize each error

### 2b. Tests
- Run the test suite
- Capture: total, passing, failing, skipped
- For each failure: file, test name, error message
- If no tests exist, flag that explicitly

### 2c. Lint (if configured)
- Run the lint command
- Count errors vs warnings
- List errors (warnings only if <20)

### 2d. Type Checking (if TypeScript or typed language)
- Run the type checker explicitly (tsc --noEmit or equivalent)
- List all type errors with file and message

### 2e. Dependency Health
- Check for packages imported in code but missing from manifest
- Check for packages in manifest but never imported
- Look for deprecation warnings in install output
- Check for peer dependency warnings

### 2f. Environment
- Find all env vars referenced in code (grep for process.env, import.meta.env, etc.)
- Compare against .env.example or .env documentation
- List any referenced but undocumented vars
- Check for hardcoded values that should be env vars (API URLs, keys, ports)

## Output

Write to `.claude/.scan/02-structural.md`:

```markdown
# Structural Integrity

## Build
- Status: ✅ clean / ⚠️ warnings / ❌ errors
- Errors:
  | Error | File | Message |
  |-------|------|---------|
- Warnings:
  | Warning | File | Message |
  |---------|------|---------|

## Tests
- Status: ✅ [N] pass / ❌ [N] fail, [N] pass / ⚠️ none exist / ⚠️ [N] skipped
- Failures:
  | Test | File | Error |
  |------|------|-------|

## Lint
- Status: ✅ clean / ⚠️ [N] warnings / ❌ [N] errors
- Errors:
  | Rule | File | Line | Message |
  |------|------|------|---------|

## Type Checking
- Status: ✅ clean / ❌ [N] errors / ⚠️ not applicable
- Errors:
  | File | Line | Message |
  |------|------|---------|

## Dependencies
| Issue | Package | Type |
|-------|---------|------|
| ... | ... | missing / unused / deprecated / peer conflict |

## Environment Variables
| Variable | Referenced In | Documented? | Has Default? |
|----------|-------------|-------------|-------------|
| ... | ... | ✅/❌ | ✅/❌ |

## Verdict
[Can this app build, run, and pass tests right now? What blocks shipping?]
