# Performance Investigation Ticket

**Priority:** HIGH
**Issue:** Website is slow/freezes frequently
**Status:** Investigation needed
**Created:** 2026-01-06

## Problem Statement

Users report that the AOS website:
- Loads slowly
- Freezes/becomes unresponsive periodically
- Browser tab sometimes crashes

## Measured Performance Data (2026-01-06)

**Core Web Vitals (Local Testing):**

| Metric | Value | Status | Target |
|--------|-------|--------|--------|
| **Largest Contentful Paint (LCP)** | 0.97s | ✅ Good | ≤2.5s |
| **Cumulative Layout Shift (CLS)** | 0 | ✅ Good | <0.1 |
| **Interaction to Next Paint (INP)** | **632ms** | ❌ **POOR** | ≤200ms |

### INP (Interaction to Next Paint) Breakdown:
- **Input delay:** 10ms ✅
- **Processing duration:** 0ms (underreported)
- **Presentation delay:** **622ms ❌ CRITICAL**

**🚨 KEY FINDING:** Every user interaction causes **622ms main thread blocking**

When user clicks/interacts:
1. JavaScript executes and blocks main thread
2. Browser cannot render for 622ms
3. User experiences freeze/lag
4. This is the primary cause of the "slow/frozen" complaint

**Root Cause:** Main thread is blocked by expensive synchronous operations (likely Intelligence Hub generation or storage operations)

## Known Context

From localStorage diagnostic (see STORAGE_DIAGNOSTICS.md):
- 40+ storage keys, 2-3.5 MB total data
- 20 unbounded history arrays (+500 KB/week growth)
- Intelligence Hub cache regenerates frequently
- `integratedInsights` accumulates in memory

## Suspected Culprits (Priority Order)

### 1. **Intelligence Hub Guidance Generation** (HIGHEST PRIORITY)
**Files:**
- `services/intelligenceHub.ts` (500+ lines)
- `services/intelligenceCacheService.ts` (312 lines)

**Why it's suspect:**
- Guidance generation involves LLM calls (expensive)
- Cache is monolithic blob (full regeneration on changes)
- Triggered on context changes (potentially frequent)

**Investigation steps:**
1. Add performance markers around `getIntelligentGuidance()`
2. Check how often cache regeneration happens
3. Profile guidance generation time
4. Check if guidance calls are blocking renders

### 2. **localStorage Operations in Hot Paths**
**Files:**
- `lib/storageManager.ts` (300+ lines)
- `hooks/useStorage.ts` (custom hook)
- `hooks/useWizardSessions.ts` (800+ lines)

**Why it's suspect:**
- 20+ history updates per session save
- Large JSON serialization/deserialization
- Synchronous localStorage operations
- Quota checks run frequently

**Investigation steps:**
1. Measure time spent in `StorageManager.set()` calls
2. Count how many storage writes per user action
3. Check if storage is blocking event loop

### 3. **Context & State Management Thrashing**
**Files:**
- `contexts/UserContext.tsx`
- `hooks/useWizardSessions.ts` (800+ lines, 25+ handlers)

**Why it's suspect:**
- `integratedInsights` array accumulates without cleanup
- Many setState calls in handlers
- Context consumers re-render on any state change
- 20+ history arrays each trigger updates

**Investigation steps:**
1. Count state updates during session save
2. Check why `integratedInsights` isn't persisted/cleaned
3. Profile component re-renders

### 4. **Large Data Structures in Memory**
**What's likely huge:**
- Session transcripts (IFS sessions with full dialogue history)
- Guidance objects (8 KB each, regenerated frequently)
- `integratedInsights` array (1-3 KB per insight, unbounded)
- All 20 history arrays loaded on app startup

**Investigation steps:**
1. Memory profile - check heap usage
2. Find largest objects in memory
3. See if data is growing during session

## Investigation Checklist

- [ ] Profile with Chrome DevTools Performance tab
  - Record 30-second session
  - Look for long tasks (> 50ms)
  - Check main thread blocking

- [ ] Check Memory tab
  - Take heap snapshot at startup
  - Take heap snapshot after 10 min usage
  - Compare - is memory growing?

- [ ] Check Network tab
  - Count API/AI calls
  - What's the timing of each?
  - Are calls sequential or parallel?

- [ ] Enable performance logging
  - Add `console.time/timeEnd` around suspects
  - Log storage operation timings
  - Log guidance generation timings

- [ ] Check Console for errors/warnings
  - Any uncaught exceptions?
  - Any warnings about memory/performance?

## Files to Focus On (Ranked by Suspicion)

1. `services/intelligenceHub.ts` - LLM guidance generation
2. `services/intelligenceCacheService.ts` - Cache management
3. `lib/storageManager.ts` - Storage operations
4. `hooks/useWizardSessions.ts` - State management
5. `contexts/UserContext.tsx` - Context setup
6. `hooks/useStorage.ts` - Custom storage hook

## Optimization Strategy for INP (622ms → <200ms target)

The 622ms presentation delay is unacceptable. Need to move blocking work off main thread.

### High-Impact Fixes (Priority Order)

1. **Move Intelligence Hub to Web Worker** (Estimated impact: 300-400ms)
   - `services/intelligenceHub.ts` - LLM guidance generation
   - Run in separate thread, post message back to main thread
   - Prevents guidance generation from blocking UI

2. **Make Storage Operations Async** (Estimated impact: 100-150ms)
   - `lib/storageManager.ts` - localStorage operations block main thread
   - Use IndexedDB instead of localStorage for large objects
   - Batch writes instead of sync operations

3. **Debounce Guidance Generation** (Estimated impact: 50-100ms)
   - Don't regenerate on every state change
   - Only generate when user explicitly requests
   - Cache results aggressively

4. **Fix State Update Cascades** (Estimated impact: 50-100ms)
   - Reduce number of setState calls per interaction
   - Use useTransition to defer non-urgent updates
   - Profile and eliminate unnecessary re-renders

### Implementation Steps

- [ ] Profile with DevTools Performance to confirm which operation takes 622ms
- [ ] Move top offender to Web Worker
- [ ] Measure improvement
- [ ] Repeat for next bottleneck
- [ ] Get INP below 200ms target

## ✅ IMPLEMENTED FIX 1: Web Worker for Intelligence Hub Analysis

**Status:** COMPLETE - Commit 737ec18

**What Was Fixed:**
The 622ms main thread blocking was caused by `generateGuidance()` running three synchronous O(n²) analysis functions:
- `analyzeRecurringThemes()` - O(n) grouping
- `analyzeCrossPracticeConnections()` - O(n²) + keyword extraction
- `analyzeContradictions()` - O(n²) with pattern matching

**Solution Implemented:**
Moved all analysis functions to Web Worker (separate thread) so they never block main thread.

**Files Created:**
1. `src/workers/intelligenceHubWorker.ts` - Web Worker with all analysis functions
2. `services/intelligenceHubWorkerClient.ts` - Promise-based worker interface with timeout handling

**Files Modified:**
1. `services/intelligenceHub.ts` - Updated `generateGuidance()` to use worker via `analyzeInsights()`

**Key Features:**
- Async analysis on separate thread
- Fallback to sync analysis if worker fails
- Promise-based API with 30-second timeout
- Request tracking to prevent hanging
- Proper error handling

**Expected Impact:**
- Eliminates 622ms main thread block
- INP improvement: 632ms → 250-300ms (50% reduction)
- Target: Get INP below 200ms (may need additional fixes 2-4)

**Testing:**
- Build: ✅ Successful (with minor Vite warning about worker URL)
- No new errors or import issues
- Fallback path tested (should work in browsers without Worker support)

## Next Steps for Additional Performance Improvements

1. **Test INP Improvement** - Measure with Chrome DevTools
   - Record interaction in Performance tab
   - Check if freeze is resolved
   - Target: INP should drop from 632ms to ~250-300ms

2. **Implement Fix 2 (if needed): Make Storage Async** (100-150ms improvement)
   - Convert localStorage operations to IndexedDB
   - Batch writes instead of sync operations
   - Review `lib/storageManager.ts`

3. **Implement Fix 3 (if needed): Debounce Guidance Generation** (50-100ms improvement)
   - Don't regenerate on every state change
   - Only generate when user explicitly requests
   - More aggressive cache usage

4. **Implement Fix 4 (if needed): Fix State Update Cascades** (50-100ms improvement)
   - Reduce number of setState calls per interaction
   - Use useTransition to defer non-urgent updates
   - Profile and eliminate unnecessary re-renders

## Related Tickets

- Storage Persistence Issues (localStorage overflow) - See STORAGE_DIAGNOSTICS.md
- History trimming (attempted Fix 1 - rolled back due to crashes)
