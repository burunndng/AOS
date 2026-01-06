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

## Next Steps

1. Run performance profiling (Chrome DevTools)
2. Identify which of the 4 suspects is the bottleneck
3. Implement targeted optimizations:
   - Delta-based cache updates (Fix 2)
   - Proactive cleanup scheduler (Fix 3)
   - Move expensive operations to Web Workers
   - Defer non-critical renders
   - Implement virtual scrolling for large lists

## Related Tickets

- Storage Persistence Issues (localStorage overflow) - See STORAGE_DIAGNOSTICS.md
- History trimming (attempted Fix 1 - rolled back due to crashes)
