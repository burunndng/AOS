# IFS Wizard Auto-Close Implementation Plan

**Status:** Phase 1 Planning Complete
**Target:** components/wizards/IFSWizard.tsx

## Overview

Modify IFSWizard to auto-close after RAG sync completes, with user feedback notification. Minimal changes, single file affected.

## Step-by-Step Implementation

### Step 1: Add New State (Lines ~120)
```typescript
const [isClosing, setIsClosing] = useState(false);
```

**Purpose:** Track whether user has clicked FINISH and wizard is in closing sequence.
**Why:** Needed to coordinate button state, notifications, and auto-close logic.

### Step 2: Create handleFinish() Function (After handleCloseAndSave, ~line 418)
```typescript
const handleFinish = async () => {
  setIsClosing(true);
  await handleSaveAndClose(session!);
};
```

**Purpose:** Wrapper that sets closing state, then triggers existing save/RAG/close sequence.
**Why:** Decouples the closing state from the save logic; allows notification to stay visible during RAG sync.

### Step 3: Add Auto-Close useEffect (After existing useEffects, ~line 252)
```typescript
useEffect(() => {
  if (isClosing && !ragSyncing) {
    // RAG sync finished or timed out, close wizard
    const timer = setTimeout(() => onClose(null), 1500);
    return () => clearTimeout(timer);
  }
}, [isClosing, ragSyncing, onClose]);
```

**Purpose:** When user clicked FINISH and RAG sync is done, auto-close after brief delay.
**Why:** Gives user time to see success notification before wizard closes.

### Step 4: Add Timeout Protection (In existing useEffect from Step 3)
```typescript
useEffect(() => {
  if (isClosing && !ragSyncing) {
    const timer = setTimeout(() => onClose(null), 1500);
    return () => clearTimeout(timer);
  }

  // Timeout after 10s if RAG takes too long
  if (isClosing && ragSyncing) {
    const timeoutTimer = setTimeout(() => {
      setIsClosing(false); // Reset to allow manual close
      onClose(null);
    }, 10000);
    return () => clearTimeout(timeoutTimer);
  }
}, [isClosing, ragSyncing, onClose]);
```

**Purpose:** Force close if RAG sync hangs beyond 10 seconds.
**Why:** Prevents wizard from staying open indefinitely on network failure.

### Step 5: Add Success Notification UI in Footer (Before phaseSuggestion div, ~line 805)
```typescript
{isClosing && (
  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-full max-w-md animate-fade-in z-10">
    <div className="bg-green-800 border border-green-600 rounded-lg shadow-lg p-3 text-center">
      <p className="text-sm text-green-100">
        {ragSyncing ? 'Session saved! Storing insights...' : 'Session saved and synced ✓'}
      </p>
    </div>
  </div>
)}
```

**Purpose:** Show saving/saved status to user.
**Why:** Clear feedback that work is being persisted; removes "did it save?" uncertainty.

### Step 6: Update FINISH Button (Line ~851)
Change from:
```typescript
onClick={() => session && handleCloseAndSave(session)}
```

To:
```typescript
onClick={() => session && handleFinish()}
```

Also add disabled state:
```typescript
disabled={isSaving || (!summaryData) || isClosing}
```

**Purpose:** Call new handleFinish() and disable during closing.
**Why:** Prevents double-clicks and routes through state-tracking wrapper.

### Step 7: Disable Other Interactions During Closing (Update existing disabled states)
- Text input: add `|| isClosing` to disabled
- X button: add `disabled={isClosing}` attribute
- "Save Draft & Exit" button: add `|| isClosing` to disabled

**Purpose:** Lock UI during closing sequence.
**Why:** Prevents user from taking actions while wizard is shutting down.

## File Changes Summary

**File:** `components/wizards/IFSWizard.tsx`

- Add 1 state variable: `isClosing`
- Add 1 new function: `handleFinish()`
- Add 1-2 useEffects for auto-close + timeout
- Add 1 notification component (conditional)
- Update 1 button handler + 5 disabled states
- Total: ~40 lines added, ~5 lines modified

## Testing Plan

1. **Happy Path:** Complete IFS session → CLOSING phase → summary generates → click FINISH → notification shows → RAG syncs → wizard auto-closes
2. **No Summary Yet:** FINISH button disabled until summary generated ✓ (already works)
3. **RAG Timeout:** Manually delay RAG, verify 10s timeout closes wizard
4. **Resuming Draft:** Start session, close with X (save draft), reopen → FINISH still works (tests draft resume)
5. **Multiple Sessions:** Create 2nd session after 1st completes → verify same behavior

## Risk Analysis

**Low Risk:**
- Only modifying IFSWizard component
- Existing `handleSaveAndClose()` logic unchanged
- Uses existing `ragSyncing` state
- Falls back to existing `onClose()` behavior

**Mitigations:**
- Timeout at 10s prevents indefinite hang
- Notification provides feedback
- All UI is disabled during closing (prevents race conditions)
- useEffect cleanup prevents memory leaks

## Rollback Plan

If issues occur:
1. Remove `isClosing` state and all references
2. Revert FINISH button to call `handleSaveAndClose()` directly
3. Remove notification component
4. Remove new useEffects
5. Restore original disabled states

Changes are isolated; reverting is straightforward.

## Validation Checklist

- [ ] TypeScript compiles with no errors
- [ ] Smoke test passes (IFSWizard.smoke.test.tsx)
- [ ] Build succeeds (`npm run build`)
- [ ] FINISH button shows notification + auto-closes
- [ ] RAG sync timing is respected
- [ ] Timeout protection works (10s max)
- [ ] Draft resume still works
- [ ] X button remains functional for manual close
- [ ] Mobile layout preserved
- [ ] No console errors or warnings
