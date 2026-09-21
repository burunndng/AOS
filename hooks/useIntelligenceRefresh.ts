import { useCallback, useRef, useEffect } from 'react';
import { createDebounce } from '../utils/debounce';
import { getIntelligentGuidance } from '../services/intelligenceHub';
import { aggregateUserContext } from '../utils/contextAggregator';
import { startMark, endMark } from '../utils/performanceMonitor';
import type * as coreTypes from '../types';

/**
 * Manages debounced Intelligence Hub refresh.
 *
 * Fix (2026-09-06): the previous implementation recreated the debounced
 * function inside a `useEffect` whose dependency array included
 * `integratedInsights`. Because the wizard-save path called
 * `triggerIntelligenceRefresh()` BEFORE the new insight landed in state,
 * the pending 3s timer was cancelled by the effect cleanup and the
 * replacement debouncer was never scheduled — the Intelligence Hub never
 * auto-refreshed after a wizard completion.
 *
 * The new design:
 *  - Build the debounced function once on mount; closures read the latest
 *    state via refs so they never go stale.
 *  - Auto-fire from a `useEffect` on the dimensions of the context that
 *    actually invalidate the guidance cache (insight count, practice stack
 *    length, userId). This effect runs AFTER render, so the insight is
 *    already in state — no race with the cleanup.
 *  - Still expose a `trigger` callback for any manual callers.
 */
export function useIntelligenceRefresh(
  userId: string,
  userProfile: any,
  practiceStack: coreTypes.AllPractice[],
  practiceNotes: Record<string, string>,
  integratedInsights: coreTypes.IntegratedInsight[],
  completedToday: Record<string, boolean>,
  setIntelligentGuidance: (guidance: any) => void
) {
  // Latest-state refs read by the debounced closure.
  const latestRef = useRef({
    userId,
    userProfile,
    practiceStack,
    practiceNotes,
    integratedInsights,
    completedToday,
    setIntelligentGuidance,
  });
  useEffect(() => {
    latestRef.current = {
      userId,
      userProfile,
      practiceStack,
      practiceNotes,
      integratedInsights,
      completedToday,
      setIntelligentGuidance,
    };
  });

  // Stable debounced function. Created once; never cancelled by recreation.
  const debouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  if (debouncedRef.current === null) {
    debouncedRef.current = createDebounce(() => {
      const {
        userId: uid,
        userProfile: profile,
        practiceStack: stack,
        practiceNotes: notes,
        integratedInsights: insights,
        completedToday: done,
        setIntelligentGuidance: setGuidance,
      } = latestRef.current;

      startMark('intelligence-refresh');
      (async () => {
        try {
          const context = aggregateUserContext(stack, notes, insights, done);
          const guidance = await getIntelligentGuidance(uid, context, profile);
          setGuidance(guidance);
        } catch (err) {
          console.warn('[useIntelligenceRefresh] Failed to refresh guidance:', err);
        } finally {
          endMark('intelligence-refresh');
        }
      })();
    }, 3000);
  }

  // Cancel on unmount only.
  useEffect(() => {
    return () => {
      debouncedRef.current?.cancel();
    };
  }, []);

  // Auto-fire when the context changes. Runs after render so insight state
  // is settled. The debounce collapses bursts of changes (e.g. multiple
  // wizards completed in quick succession) into a single regeneration.
  const insightCount = integratedInsights.length;
  const stackLength = practiceStack.length;
  useEffect(() => {
    debouncedRef.current?.();
    // We intentionally omit the deep context deps; the hash inside
    // intelligenceHub.getIntelligentGuidance handles equality, and we only
    // want to debounce-fire on the dimensions that meaningfully change
    // (insights, stack membership, identity). Notes/completedToday are
    // picked up by the next fire triggered by the next insight or stack edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insightCount, stackLength, userId]);

  // Public trigger for manual callers (Recommendations tab "regenerate", etc.).
  const trigger = useCallback(() => {
    debouncedRef.current?.();
  }, []);

  return trigger;
}
