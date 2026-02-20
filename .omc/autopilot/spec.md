# IFS Wizard Auto-Close on FINISH Spec

**Date:** 2026-02-20
**Status:** Expansion Phase Complete

## Overview

Implement auto-close behavior for IFS (Internal Family Systems) wizard when user completes a session. Currently, the FINISH button saves the session but the wizard stays open, creating UX confusion about whether clicking the X button will erase the insight.

## Problem Statement

1. **UX Confusion:** Users don't know what to do after clicking FINISH—are they done? Will the X erase their work?
2. **Lack of Feedback:** No clear confirmation that the session was saved before the user can close
3. **Incomplete Close:** RAG sync happens asynchronously, but the wizard doesn't wait or indicate completion

## Requirements

### Functional Requirements

1. **FINISH Button Trigger**
   - User clicks FINISH button in CLOSING phase (after summary generated)
   - Button becomes disabled immediately (prevent double-clicks)
   - Session save sequence begins

2. **Save Sequence**
   - Save session via `onSaveSession()`
   - Mark insight as addressed (if linked)
   - Begin RAG sync via `handleCompleteWithRAG()`

3. **User Feedback During Save**
   - Show success notification: "Session saved! Storing insights..."
   - Notification appears for duration of RAG sync
   - Keep wizard open during RAG sync (don't close until complete)

4. **Auto-Close After RAG Sync**
   - Once RAG sync completes (or errors), auto-close the wizard
   - Close via `onClose(null)` to clear draft
   - User sees clear confirmation that work is saved

5. **Error Handling**
   - If RAG sync fails, still close wizard (current behavior already does this)
   - Error is logged; user sees success notification anyway (RAG is fallback)
   - No blocking—RAG failure doesn't prevent close

6. **Timeout Protection**
   - If RAG sync takes >10 seconds, auto-close anyway (graceful timeout)
   - Show indication to user that closing despite pending sync

### Non-Functional Requirements

1. **Performance:** No noticeable lag when FINISH clicked
2. **UX:** Notification should be non-intrusive but clear (toast/inline message)
3. **Accessibility:** Notification text clearly indicates "saving" state
4. **Responsiveness:** Works on desktop and mobile (wizard is already responsive)

## Current Implementation Details

**State Variables:**
- `isSaving`: Tracks session save state
- `ragSyncing`: Tracks RAG operation state
- `summaryData`: Indicates summary is ready

**Key Functions:**
- `handleSaveAndClose(finalSession)`: Orchestrates save → RAG → onClose
- `handleCompleteWithRAG(finalSession)`: Performs RAG sync, already catches errors
- Footer renders FINISH button only in CLOSING phase when `summaryData` exists

**Button Location:** Line 850-854 in IFSWizard.tsx (footer)

## Design Solution

### State Changes

Add new state:
```typescript
const [isClosing, setIsClosing] = useState(false); // Track if user clicked FINISH
```

### FINISH Button Behavior

1. User clicks FINISH → `handleFinish()` function
2. Set `isClosing = true` (disables button, shows notification)
3. Call existing `handleSaveAndClose()` which already does: save → RAG → onClose
4. Notification stays visible until `ragSyncing` becomes false

### Notification Display

Show inline notification in footer area:
```
"Session saved! Storing insights..."
```
Update to:
```
"Session saved and synced ✓" (when done)
```

Then auto-close after 1-2 second delay for user to see confirmation.

### Auto-Close Logic

In `useEffect`, watch for RAG sync completion:
```typescript
useEffect(() => {
  if (isClosing && !ragSyncing) {
    // RAG sync finished, schedule auto-close
    setTimeout(() => onClose(null), 1000);
  }
}, [isClosing, ragSyncing, onClose]);
```

### Implementation Approach

**Minimal changes required:**
1. Add `isClosing` state
2. Create `handleFinish()` wrapper around `handleSaveAndClose()`
3. Add `useEffect` to trigger auto-close when RAG sync done
4. Update FINISH button to call `handleFinish()` instead of `handleSaveAndClose()`
5. Add inline notification UI in footer (conditional render based on `isClosing`)
6. Disable all other buttons/inputs when `isClosing` is true

**Files Modified:** `components/wizards/IFSWizard.tsx` only

## Acceptance Criteria

✅ User clicks FINISH in CLOSING phase
✅ Notification appears: "Session saved! Storing insights..."
✅ FINISH button is disabled (prevents double-click)
✅ Other wizard interactions (text input, X button) remain disabled
✅ RAG sync completes (success or fail)
✅ Wizard auto-closes after RAG sync
✅ No TypeScript errors
✅ Existing tests pass (smoke test)

## Edge Cases Handled

1. **RAG sync fails:** Still closes (RAG is non-blocking, error logged)
2. **RAG sync takes >10s:** Close anyway with timeout protection
3. **Network loss during sync:** Close after timeout with grace
4. **User navigates away:** `onClose` unmounts wizard cleanly
5. **First-time IFS session:** Works same as second+ sessions (no draft diff)

## Success Metrics

- Users see clear "saving" confirmation before wizard closes
- No more confusion about whether X erases data
- Session data always persists (RAG sync doesn't block save)
- UX is smooth (notification is brief, close is natural)
