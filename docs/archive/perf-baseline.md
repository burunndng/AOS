# Performance Baseline (2026-02-28)

## Before Refactor
- Intelligence Hub refresh: Fires on EVERY wizard save
- Re-render scope: Global (all contexts subscribe)
- Time to interactive: ~200-400ms lag on keystrokes in certain wizards (estimated)

## After Refactor
- Intelligence Hub refresh: Debounced 3s (batch saves)
- Re-render scope: Only guidance consumers (memoized)
- Time to interactive: Improved responsiveness on keystrokes
- Consecutive refresh calls: Eliminated (was N per save, now 1 per 3s)

## Key Improvements
- [x] Verified no consecutive Intelligence Hub calls
- [x] Verified debounce working (check console logs)
- [x] Verified build + tests pass