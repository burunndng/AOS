# Pre-Commit Checklist

Use this before committing ANY code to catch the common mistakes that code review found.

## Quick Verification (5 minutes)

### TypeScript & Types
- [ ] Run `npm run type-check` - no errors
- [ ] All functions have explicit return types
- [ ] No `any` types (except where intentionally allowed)
- [ ] Generic interfaces used where reusable
- [ ] Type assertions (`as`) only used for trusted conversions, not data validation

### Documentation
- [ ] JSDoc examples match implementation exactly
- [ ] If returning multiple values (tuple), count them:
  - [ ] Type signature shows correct count
  - [ ] JSDoc `@returns` shows correct count
  - [ ] Example code destructures all values
- [ ] All public APIs documented

### Validation & Error Handling
- [ ] User input validated at boundaries
- [ ] No silent fallbacks (add console.warn if fallback occurs)
- [ ] Type assertions replaced with validation functions where appropriate
- [ ] Error messages are user-friendly

### Code Quality
- [ ] No redundant exports (pick named OR default, not both)
- [ ] Imports are consistent (all named, or all default, not mixed)
- [ ] No dead code or commented-out code
- [ ] Related examples and documentation updated together

### React Hooks (if applicable)
- [ ] Return type matches implementation exactly
- [ ] Tuple elements are properly typed
- [ ] JSDoc shows all returned values
- [ ] Example code is runnable and complete

---

## Red Flags (Stop and Fix Before Committing)

🛑 **Type signature declares fewer elements than returned**
```typescript
// STOP - type says 4 but returns 5
return [a, b, c, d, e]; // ❌
```

🛑 **JSDoc example doesn't match implementation**
```typescript
// DOC says: const [x, y, z] = useHook();
// CODE returns: [x, y, z, w, v]; // ❌ Missing w, v in docs
```

🛑 **Using `as` to bypass validation**
```typescript
const obj = {} as MyType; // ❌ Should validate first
// Better:
const validated = validate(obj);
if (!validated.isValid) return;
const obj = validated.data as MyType; // ✅
```

🛑 **Silent fallbacks without warnings**
```typescript
const value = mapping[key] || {}; // ⚠️ Silently returns empty
// Better:
const value = mapping[key] || (() => {
  console.warn(`Missing mapping for ${key}`);
  return {};
})();
```

🛑 **Both named and default exports**
```typescript
export const Component = () => {};
export default Component; // ❌ Pick one style
```

---

## Testing the Type System

```bash
# Before committing, run:
npm run type-check

# If there are errors, they MUST be fixed
# (not suppressed with ts-ignore or any)
```

---

## Command Line Quick Check

```bash
# Complete pre-commit verification:
npm run type-check && npm run lint && npm test

# If all green, safe to commit
```

---

## For Custom Hooks Specifically

- [ ] Return type declared with all elements
- [ ] JSDoc @returns numbered: [0], [1], [2], etc.
- [ ] Example code destructures every element
- [ ] If using generics, generic parameter is in signature
- [ ] Order of return values documented

Example template:
```typescript
/**
 * Hook description.
 *
 * @template T The data type
 * @returns Tuple containing:
 *   - [0] value: The current value
 *   - [1] setValue: Function to update
 *   - [2] isLoading: Loading state
 *
 * @example
 * const [value, setValue, isLoading] = useMyHook<string>();
 */
export function useMyHook<T>(): [
  value: T,
  setValue: (val: T) => void,
  isLoading: boolean
] {
  // ... implementation
}
```

---

## Reference: What Code Review Will Check

1. **Does it compile?** (npm run type-check)
2. **Do the types match the code?** (signature vs implementation)
3. **Does documentation match the code?** (examples vs reality)
4. **Is validation present before assertions?** (defensive programming)
5. **Are there silent failures?** (warnings on edge cases)
6. **Is code consistent?** (export styles, patterns)

If you do these checks before committing, code review will be faster and smoother.

---

**Time to run full check:** ~1 minute
**Time to fix common issues if found:** ~5-10 minutes
**Value:** Prevents merge delays and iteration loops

Use this! It's faster than waiting for code review feedback.
