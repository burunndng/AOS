# Lessons Learned - AOS Development

## Common Mistakes to Avoid

### 1. Custom React Hook Return Type Mismatches

**What happened:**
- Created `useWizardDraft` hook with 5 return values
- Type signature declared only 4 elements: `[T | null, (data: T) => void, () => void, boolean]`
- Implementation returned 5: `[draft, updateDraft, saveDraft, clearDraft, isDirty]`
- JSDoc example showed 4 values instead of 5

**Why it happened:**
- Wrote type signature before implementation was complete
- Added `isDirty` during implementation but forgot to update type
- Didn't run TypeScript compiler before committing
- JSDoc example was never updated to match final implementation

**How to prevent:**
- ✅ Require `@typescript-eslint/explicit-function-return-types` rule in ESLint
- ✅ **Write implementations FIRST, type signatures LAST**
- ✅ Update JSDoc examples AFTER implementation is final
- ✅ Count tuple elements explicitly: `[0: value, 1: setValue, 2: isLoading, 3: error, 4: reset]`
- ✅ Run `npm run type-check` before committing
- ✅ Use labeled tuple syntax in TypeScript 4.4+:
  ```typescript
  function useMyHook(): [
    value: T,
    setValue: (val: T) => void,
    isLoading: boolean,
    error: Error | null,
    reset: () => void
  ]
  ```

**Code review caught this because:**
- Reviewer actually compiled the code (I didn't)
- Reviewer counted elements in signature vs implementation
- Fresh eyes don't have the same mental model bias

---

### 2. Type Assertions Instead of Validation

**What happened:**
- Used `as FaceItAnalysis` and `as EmbodimentAnalysis` to bypass type checking
- This removed TypeScript's protection against incomplete data
- Could cause runtime errors if required fields were missing

**Why it happened:**
- Partial state objects weren't strictly typed
- Felt faster than creating validation logic
- Assumed data would be complete (false assumption)

**How to prevent:**
- ✅ Create validation functions before creating session objects
- ✅ Never use `as` for data conversion - use type guards instead
- ✅ Validate at boundaries (user input, API calls, state creation)
- ✅ Make validation errors user-friendly:
  ```typescript
  const validation = validateAnalysisData(data);
  if (!validation.isValid) {
    alert(`Cannot complete: ${validation.errors.join(', ')}`);
    return;
  }
  ```

---

### 3. Generic Types Using `any`

**What happened:**
- Created `WizardStepConfig` interface using `any` for function parameters
- This broke type safety and IDE autocomplete
- Validation and routing functions had no type checking

**Why it happened:**
- Wanted to make it work for all wizards without thinking through generics
- `any` seemed like a quick solution

**How to prevent:**
- ✅ Make interfaces generic: `WizardStepConfig<T = any>`
- ✅ Use generic constraints: `WizardStepConfig<T extends BaseWizardSession>`
- ✅ This enables proper IDE autocomplete and type checking
- ✅ Example:
  ```typescript
  export interface WizardStepConfig<T = any> {
    validation?: (data: T) => { isValid: boolean; errors?: string[] };
    nextStep?: (data: T) => string | null;
  }
  ```

---

### 4. Silent Fallbacks in Utility Functions

**What happened:**
- `buildNormalizedSession` silently fell back to empty mapping if wizard type wasn't found
- Typos in wizard type wouldn't be caught
- Incorrect normalization would happen without any warning

**Why it happened:**
- Wanted to be "defensive" with fallbacks
- Didn't think about the debugging burden this creates

**How to prevent:**
- ✅ Add warning logs when fallbacks occur:
  ```typescript
  if (!customMapping && !COMMON_FIELD_MAPPINGS[wizardType]) {
    console.warn(
      `[sessionNormalizer] No field mapping found for wizard type "${wizardType}". ` +
      `Fields will be exported as-is. Consider adding a mapping.`
    );
  }
  ```
- ✅ Better to fail loudly than silently produce incorrect results
- ✅ Warnings help catch bugs during development

---

### 5. Redundant Exports

**What happened:**
- `WizardLoadingOverlay` had both named and default exports
- Created inconsistent import patterns
- Developers could import it two different ways

**Why it happened:**
- Wasn't thinking about consistency
- Just added `export default` without removing the named export

**How to prevent:**
- ✅ Choose ONE export style per module (named or default, not both)
- ✅ Convention: use named exports for utilities, default for components (or vice versa, just be consistent)
- ✅ ESLint rule: `@typescript-eslint/no-unused-vars` helps catch accidental exports

---

## Code Review Best Practices Learned

### What Code Review Caught That I Missed

1. **Actual compilation** - Reviewer compiled the code, I didn't
2. **Fresh perspective** - Reviewer counted elements objectively, I had confirmation bias
3. **Systematic checking** - Reviewer checked type signature vs JSDoc vs implementation
4. **Detail orientation** - Reviewer noticed small inconsistencies I overlooked

### How to Be a Better Contributor Before Code Review

- ✅ Run `npm run type-check` before committing
- ✅ Verify examples match implementation
- ✅ Count critical details (tuple elements, parameters, returns)
- ✅ Test not just logic, but types
- ✅ When adding features, update ALL related docs immediately

---

## TypeScript + React Best Practices for AOS

### Custom Hooks
```typescript
/**
 * Hook description here.
 *
 * @template T The type of data
 * @returns A tuple containing:
 *   - [0] value: Description
 *   - [1] setValue: Description
 *   - [2] isLoading: Description
 *
 * @example
 * const [value, setValue, isLoading] = useMyHook();
 */
export function useMyHook<T>(): [
  value: T,
  setValue: (val: T) => void,
  isLoading: boolean
] {
  // Implementation FIRST
  // Type signature AFTER (for accuracy)
  // JSDoc LAST (to match reality)
}
```

### Validation Functions
```typescript
// Always validate at boundaries
const validate = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (!data.required) errors.push('Required field missing');
  return { isValid: errors.length === 0, errors };
};

// Use before critical operations
const validation = validate(userInput);
if (!validation.isValid) {
  console.error('Validation failed:', validation.errors);
  return;
}
```

### Type Safety Checklist
- [ ] All function return types explicitly declared
- [ ] No `any` types (except deliberate fallbacks)
- [ ] Generics used for reusable patterns
- [ ] Validation at system boundaries
- [ ] No type assertions (`as`) for data conversion
- [ ] JSDoc examples match implementation
- [ ] Compiler runs before commit

---

## When Code Review Adds Value

**Code review WILL catch:**
- Type mismatches (if reviewer compiles)
- Documentation inconsistencies
- Logic errors in edge cases
- Missing validation
- Naming inconsistencies

**You CAN prevent review delays by:**
- Running TypeScript compiler first
- Counting critical details (tuple length, params, returns)
- Making sure examples are current
- Adding validation before assertions
- Testing both logic AND types

---

## Files That Demonstrate These Lessons

### Good Examples (from fixes)
- `hooks/useWizardDraft.ts` - Proper tuple typing with validation
- `utils/sessionNormalizer.ts` - Warning on missing mappings
- `components/shared/WizardFrame.tsx` - Consistent named exports
- `types.ts` - Generic WizardStepConfig<T>

### What Was Fixed
- ✅ `useWizardDraft`: Return type mismatch resolved
- ✅ `WizardStepConfig`: Changed from `any` to generic `<T>`
- ✅ `buildNormalizedSession`: Added console.warn for missing mappings
- ✅ `ThreeTwoOneWizard.refactored.tsx`: Added validation instead of assertions
- ✅ `WizardLoadingOverlay.tsx`: Removed duplicate default export

---

## Reference Commands

```bash
# Before committing, always:
npm run type-check    # Check TypeScript
npm run lint          # Check ESLint
npm test              # Run tests

# In tsconfig.json, ensure:
"strict": true
"strictFunctionTypes": true
"noImplicitAny": true

# In .eslintrc.js, use:
@typescript-eslint/explicit-function-return-types: error
@typescript-eslint/explicit-module-boundary-types: error
```

---

## How to Use This Document

This document captures specific mistakes made during AOS wizard refactoring and how to prevent them in future sessions. When starting a new task:

1. **Review the relevant section** if your task involves similar patterns
2. **Check the code examples** for the correct approach
3. **Use the checklist** before committing
4. **Ask Claude Code to reference this** if you get stuck

---

**Last Updated:** After wizard refactoring code review
**Related PRs:** Wizard infrastructure improvements, code review fixes
