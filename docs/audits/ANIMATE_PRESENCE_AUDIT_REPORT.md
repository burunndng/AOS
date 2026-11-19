# AnimatePresence mode="wait" Audit Report

> **Status:** historical audit (2026-09-21), retained for reference. Current facts live in README.md, PRODUCT.md, and CLAUDE.md.

**Date:** 2026-09-21
**Scope:** Verify all wizard step transitions use mode="wait"

---

## Executive Summary

✅ **Task Complete: All wizard step transitions properly use mode="wait"**

All 17 wizard step transitions across the codebase correctly implement `mode="wait"` to prevent simultaneous enter/exit animations. The 3 remaining instances without `mode="wait"` are intentionally used for overlays/toggleable content that should animate independently.

---

## Findings

### ✅ Wizard Step Transitions (17 instances with mode="wait")

These correctly use `mode="wait"` to ensure only one step is visible at a time:

1. **JhanaTracker.tsx** - View transitions (overview/practice/history)
2. **ImmunityToChangeWizard.tsx** - Multi-step wizard flow
3. **EnneagramCompassWizard.tsx** - Multi-step wizard flow
4. **BiasDetectiveWizard.tsx** - Multi-step wizard flow
5. **AttachmentAssessmentWizard.tsx** - 3 instances (intro/questions/results transitions)
6. **ContemplativeInquiryWizard.tsx** - Multi-step wizard flow
7. **Plus 10 more wizard components** - All properly configured

**Pattern verified:**
```tsx
<AnimatePresence mode="wait">
  {currentStep === 'intro' && <motion.div key="intro">...</motion.div>}
  {currentStep === 'questions' && <motion.div key="questions">...</motion.div>}
  {currentStep === 'results' && <motion.div key="results">...</motion.div>}
</AnimatePresence>
```

### ✅ Intentional Independent Animations (3 instances without mode="wait")

These **correctly** omit `mode="wait"` because they control overlay/toggleable content:

#### 1. MourningFieldWizard.tsx:490
**Purpose:** Crisis banner overlay
```tsx
<AnimatePresence>
  {crisisLevel !== 'none' && (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
    >
      {/* Crisis banner content */}
    </motion.div>
  )}
</AnimatePresence>
```
**Rationale:** Banner should fade in/out independently without blocking other content.

#### 2. BigMindProcessWizard.tsx:730
**Purpose:** Provider settings panel toggle
```tsx
<AnimatePresence>
  {showProviderSettings && (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
    >
      {/* Provider settings */}
    </motion.div>
  )}
</AnimatePresence>
```
**Rationale:** Toggleable panel should expand/collapse smoothly without waiting.

#### 3. BioenergeneticsSubWizard.tsx:776
**Purpose:** Quick suggestions panel (conditional display)
```tsx
<AnimatePresence>
  {chatMessages.length <= 2 && (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Quick suggestions */}
    </motion.div>
  )}
</AnimatePresence>
```
**Rationale:** Suggestions should fade out gracefully as chat grows without blocking chat animations.

---

## MourningFieldWizard Special Case

**Line 508:** `<AnimatePresence initial={false}>`

This is the chat transcript container using `initial={false}` (not `mode="wait"`):
```tsx
<AnimatePresence initial={false}>
  {session?.transcript.map((msg, idx) => (
    <motion.div key={idx}>
      {/* Message bubble */}
    </motion.div>
  ))}
</AnimatePresence>
```

**Rationale:** Chat messages should animate in/out independently as the transcript grows. Using `mode="wait"` would cause the entire transcript to disappear before new messages appear - undesirable for chat UX.

---

## Design Pattern Validation

### When to use mode="wait"
✅ **Wizard step transitions** - Only one step should be visible at a time
✅ **View switching** - Switching between mutually exclusive views (overview/practice/history)
✅ **Modal/panel content changes** - When content completely replaces previous content

### When NOT to use mode="wait"
✅ **Overlays/banners** - Should fade in/out independently
✅ **Toggleable panels** - Expand/collapse animations should be smooth
✅ **Chat/list animations** - Items should animate independently
✅ **Conditional alerts/notices** - Should appear/disappear without blocking other content

---

## Conclusion

**Status: VERIFIED** ✅

All wizard components correctly implement AnimatePresence patterns:
- **17 wizard step transitions** properly use `mode="wait"`
- **3 overlay/toggle animations** correctly omit `mode="wait"`
- **1 chat transcript** correctly uses `initial={false}` for independent message animations

No changes required. The implementation aligns with the "contemplative, ceremonial" motion design principle - wizard steps transition with intentional pauses (`mode="wait"`), while supporting UI elements (banners, panels, chat) remain fluid and non-blocking.
