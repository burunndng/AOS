import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StorageManager } from '../.claude/lib/storageManager';
import {
  EMPTY_JOURNEY,
  isoToday,
  refreshJourneyState,
  withinWindow,
  ADVERSE_LOOKBACK_DAYS,
} from '../services/journeyOrchestrator';
import type {
  JourneyDay,
  JourneyDecision,
  JourneyReflection,
  JourneyState,
} from '../services/journeyOrchestrator';
import { journeySyncService } from '../services/journeySyncService';

const JOURNEY_KEY = 'aura-journey-v1';
const SYNC_DEBOUNCE_MS = 1500;

function upsertDay(state: JourneyState, date: string, patch: (day: JourneyDay) => JourneyDay): JourneyState {
  const existing = state.days.find(d => d.date === date);
  if (existing) {
    return refreshJourneyState({
      ...state,
      days: state.days.map(d => (d.date === date ? patch(d) : d)),
    });
  }
  const fresh: JourneyDay = {
    date,
    completedActionId: null,
    reflections: [],
    adverseCount: 0,
  };
  return refreshJourneyState({ ...state, days: [patch(fresh), ...state.days] });
}

function addReflection(state: JourneyState, reflection: JourneyReflection): JourneyState {
  return upsertDay(state, reflection.date, day => ({
    ...day,
    reflections: [reflection, ...day.reflections],
  }));
}

function makeReflectionId(date: string, source: string): string {
  return `refl-${date}-${source.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * useJourney — local-first 7-day journey state.
 *
 * - Persists to localStorage on every change (non-blocking).
 * - Optionally mirrors to Supabase when authenticated (debounced, best-effort).
 * - Corrupt/missing state falls back to a safe default.
 * - Decisions themselves are produced by the pure journeyOrchestrator;
 *   this hook owns state, persistence, and reflection capture.
 */
export function useJourney(userId: string) {
  const [journey, setJourney] = useState<JourneyState>(() => {
    try {
      return refreshJourneyState(StorageManager.getUntyped(JOURNEY_KEY));
    } catch {
      return EMPTY_JOURNEY;
    }
  });

  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCloudMerge = useRef(false);

  // Persist locally + debounced cloud sync on every change
  useEffect(() => {
    try {
      StorageManager.setUntyped(JOURNEY_KEY, journey);
    } catch (err) {
      console.warn('[useJourney] Failed to persist journey state:', err);
    }

    if (!userId) return;
    // Echo of a cloud merge — persist locally, but don't push right back.
    if (pendingCloudMerge.current) {
      pendingCloudMerge.current = false;
      return;
    }
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      journeySyncService.saveState(userId, journey).catch(() => {});
    }, SYNC_DEBOUNCE_MS);
    return () => {
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, [journey, userId]);

  // Optional initial cloud pull — only when local is empty (local-first)
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    journeySyncService.loadState(userId).then(cloud => {
      if (cancelled || !cloud) return;
      setJourney(prev => {
        if (prev.days.length > 0) return prev;
        pendingCloudMerge.current = true;
        return cloud;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const today = isoToday();

  const todayDay = useMemo(() => journey.days.find(d => d.date === today), [journey, today]);

  const recentAdverseCount = useMemo(() => {
    return journey.days
      .filter(d => withinWindow(d.date, today, ADVERSE_LOOKBACK_DAYS))
      .reduce((sum, d) => sum + d.adverseCount, 0);
  }, [journey, today]);

  const recordCompletion = useCallback((
    practiceId: string,
    practiceName: string,
    module: JourneyDecision['module'],
    note?: string,
  ) => {
    const date = isoToday();
    setJourney(prev => {
      const reflection: JourneyReflection = {
        id: makeReflectionId(date, 'tracker'),
        date,
        source: 'tracker',
        note,
        practiceId,
      };
      return upsertDay(prev, date, day => ({
        ...day,
        completedActionId: practiceId,
        decision: day.decision ?? {
          practiceId,
          practiceName,
          module,
          reason: 'Marked complete in the daily tracker.',
          source: 'completion',
          safetyMode: 'normal',
          score: 0,
          date,
        },
        reflections: [reflection, ...day.reflections],
      }));
    });
  }, []);

  const recordReflection = useCallback((input: {
    source: string;
    note?: string;
    practiceId?: string;
  }) => {
    const date = isoToday();
    setJourney(prev => addReflection(prev, {
      id: makeReflectionId(date, input.source),
      date,
      source: input.source,
      note: input.note,
      practiceId: input.practiceId,
    }));
  }, []);

  /**
   * Writes a consultable adverse-outcome record (e.g. IFS post-session check
   * with affect <= 2). Feeds recentAdverseCount → orchestrator safety mode.
   */
  const recordAdverseFlag = useCallback((input: {
    source: string;
    note?: string;
    affect?: number;
    practiceId?: string;
  }) => {
    const date = isoToday();
    setJourney(prev => addReflection(prev, {
      id: makeReflectionId(date, input.source),
      date,
      source: input.source,
      note: input.note,
      affect: input.affect,
      practiceId: input.practiceId,
      adverse: true,
    }));
  }, []);

  /** Stores today's computed decision on the day record (continuity). */
  const setTodayDecision = useCallback((decision: JourneyDecision) => {
    const date = isoToday();
    setJourney(prev => upsertDay(prev, date, day => ({ ...day, decision })));
  }, []);

  /** Stores the computed next-day plan on today's record. */
  const setNextDayPlan = useCallback((plan: JourneyDecision) => {
    const date = isoToday();
    setJourney(prev => upsertDay(prev, date, day => ({ ...day, plan })));
  }, []);

  return {
    journey,
    todayDay,
    recentAdverseCount,
    recordCompletion,
    recordReflection,
    recordAdverseFlag,
    setTodayDecision,
    setNextDayPlan,
  };
}
