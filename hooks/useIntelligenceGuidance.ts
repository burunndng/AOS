import { useCallback, useEffect, useRef, useState } from 'react';
import { createDebounce } from '../utils/debounce';
import { getIntelligentGuidance } from '../services/intelligenceHub';
import { aggregateUserContext } from '../utils/contextAggregator';
import { startMark, endMark } from '../utils/performanceMonitor';
import type * as coreTypes from '../types';
import type { IntelligentGuidance } from '../types';

export type GuidanceRefreshMode = 'auto' | 'manual';

/**
 * Owns the Intelligence Hub guidance lifecycle:
 *  - auto refresh: debounced 3s after insight-count / stack-length / user changes,
 *    silent (stale-while-revalidate: existing guidance stays visible);
 *  - manual refresh: explicit loading + error surface;
 *  - last-started wins: stale responses are dropped, never written (the service
 *    has no AbortSignal, so correctness comes from a request sequence counter).
 */
export function useIntelligenceGuidance(
  userId: string,
  userProfile: any,
  practiceStack: coreTypes.AllPractice[],
  practiceNotes: Record<string, string>,
  integratedInsights: coreTypes.IntegratedInsight[],
  completedToday: Record<string, boolean>
) {
  const [intelligentGuidance, setIntelligentGuidance] = useState<IntelligentGuidance | null>(null);
  const [isGuidanceLoading, setIsGuidanceLoading] = useState(false); // manual only
  const [isRefreshing, setIsRefreshing] = useState(false); // silent auto refresh
  const [guidanceError, setGuidanceError] = useState<string | null>(null);

  // Latest-state refs read by debounced/async closures.
  const latestRef = useRef({
    userId, userProfile, practiceStack, practiceNotes, integratedInsights, completedToday,
  });
  useEffect(() => {
    latestRef.current = {
      userId, userProfile, practiceStack, practiceNotes, integratedInsights, completedToday,
    };
  });

  const requestSeqRef = useRef(0);
  const previousUserIdRef = useRef(userId);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const runRefresh = useCallback(async (mode: GuidanceRefreshMode) => {
    const seq = ++requestSeqRef.current;
    const { userId: uid, userProfile: profile, practiceStack: stack, practiceNotes: notes,
            integratedInsights: insights, completedToday: done } = latestRef.current;

    if (mode === 'manual') {
      setIsGuidanceLoading(true);
      setGuidanceError(null);
    } else {
      setIsRefreshing(true);
    }
    startMark('intelligence-refresh');
    try {
      const context = aggregateUserContext(stack, notes, insights, done);
      const guidance = await getIntelligentGuidance(uid, context, profile);
      if (!mountedRef.current || seq !== requestSeqRef.current) return; // stale
      setIntelligentGuidance(guidance);
      setGuidanceError(null);
    } catch (err) {
      if (!mountedRef.current || seq !== requestSeqRef.current) return; // stale
      if (mode === 'manual') {
        setGuidanceError(err instanceof Error ? err.message : 'Failed to generate intelligent guidance.');
      } else {
        console.warn('[useIntelligenceGuidance] Background refresh failed:', err);
      }
    } finally {
      if (mountedRef.current && seq === requestSeqRef.current) {
        if (mode === 'manual') setIsGuidanceLoading(false);
        else setIsRefreshing(false);
      }
      endMark('intelligence-refresh');
    }
  }, []);

  const refresh = useCallback(() => runRefresh('manual'), [runRefresh]);

  // Stable debounced auto-refresh — created once, never cancelled by recreation.
  const debouncedRef = useRef<ReturnType<typeof createDebounce> | null>(null);
  if (debouncedRef.current === null) {
    debouncedRef.current = createDebounce(() => {
      void runRefresh('auto');
    }, 3000);
  }
  useEffect(() => {
    return () => {
      debouncedRef.current?.cancel();
    };
  }, []);

  // Auto-fire after render when the dimensions that invalidate the cache change.
  const contextFingerprint = JSON.stringify({
    userProfile,
    practiceStack,
    practiceNotes,
    integratedInsights,
    completedToday,
  });
  useEffect(() => {
    requestSeqRef.current += 1;
    setIsGuidanceLoading(false);
    setIsRefreshing(false);
    if (previousUserIdRef.current !== userId) {
      previousUserIdRef.current = userId;
      setIntelligentGuidance(null);
      setGuidanceError(null);
    }
    debouncedRef.current?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextFingerprint, userId]);

  return {
    intelligentGuidance,
    isGuidanceLoading,
    isRefreshing,
    guidanceError,
    refresh,
  };
}
