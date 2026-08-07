import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useJourney } from '../hooks/useJourney';
import { journeySyncService } from '../services/journeySyncService';
import { isoToday, isoAddDays, EMPTY_JOURNEY } from '../services/journeyOrchestrator';
import type { JourneyState } from '../services/journeyOrchestrator';

vi.mock('../services/journeySyncService', () => ({
  journeySyncService: {
    saveState: vi.fn().mockResolvedValue(true),
    loadState: vi.fn().mockResolvedValue(null),
  },
}));

const mockedSync = vi.mocked(journeySyncService);
const JOURNEY_KEY = 'aura-journey-v1';

function makeDay(date: string, adverse = false): JourneyState['days'][number] {
  return {
    date,
    completedActionId: null,
    reflections: adverse
      ? [{ id: `refl-${date}`, date, source: 'IFS Session', note: 'drained', adverse: true, affect: 2 }]
      : [],
    adverseCount: adverse ? 1 : 0,
  };
}

beforeEach(() => {
  localStorage.clear();
  mockedSync.saveState.mockClear();
  mockedSync.loadState.mockClear();
  mockedSync.loadState.mockResolvedValue(null);
});

describe('useJourney', () => {
  it('starts with an empty journey when nothing is stored', () => {
    const { result } = renderHook(() => useJourney('user-1'));
    expect(result.current.journey).toEqual(EMPTY_JOURNEY);
    expect(result.current.recentAdverseCount).toBe(0);
  });

  it('falls back to a safe default on corrupt stored state', () => {
    localStorage.setItem(JOURNEY_KEY, '{not valid json');
    const { result } = renderHook(() => useJourney('user-1'));
    expect(result.current.journey).toEqual(EMPTY_JOURNEY);
  });

  it('trims stored state to the 7-day window on load', () => {
    const days = Array.from({ length: 9 }, (_, i) => makeDay(isoAddDays(isoToday(), i - 8)));
    localStorage.setItem(JOURNEY_KEY, JSON.stringify({ version: 1, days }));
    const { result } = renderHook(() => useJourney('user-1'));
    expect(result.current.journey.days).toHaveLength(7);
  });

  it('records a completion with reflection for today', () => {
    const { result } = renderHook(() => useJourney('user-1'));
    act(() => {
      result.current.recordCompletion('p-1', 'Breathwork', 'body', 'felt spacious');
    });
    const today = isoToday();
    const day = result.current.journey.days.find(d => d.date === today);
    expect(day).toBeDefined();
    expect(day?.completedActionId).toBe('p-1');
    expect(day?.reflections).toHaveLength(1);
    expect(day?.reflections[0]).toMatchObject({ source: 'tracker', practiceId: 'p-1', note: 'felt spacious' });
    expect(day?.decision?.practiceName).toBe('Breathwork');
  });

  it('writes a consultable adverse record and raises recentAdverseCount', () => {
    const { result } = renderHook(() => useJourney('user-1'));
    act(() => {
      result.current.recordAdverseFlag({ source: 'IFS Session', note: 'drained', affect: 2 });
    });
    expect(result.current.recentAdverseCount).toBe(1);
    const today = isoToday();
    const day = result.current.journey.days.find(d => d.date === today);
    expect(day?.adverseCount).toBe(1);
    expect(day?.reflections[0]).toMatchObject({ source: 'IFS Session', adverse: true, affect: 2 });
  });

  it('does not count adverse records outside the lookback window', () => {
    // Preseed an adverse record from 3 days ago (outside the 2-day lookback)
    const oldAdverse = isoAddDays(isoToday(), -3);
    localStorage.setItem(JOURNEY_KEY, JSON.stringify({
      version: 1,
      days: [makeDay(oldAdverse, true)],
    }));
    const { result } = renderHook(() => useJourney('user-1'));
    expect(result.current.recentAdverseCount).toBe(0);
    // The consultable record itself survives the 7-day window
    expect(result.current.journey.days).toHaveLength(1);
  });

  it('persists to localStorage on change', () => {
    const { result } = renderHook(() => useJourney('user-1'));
    act(() => {
      result.current.recordReflection({ source: 'tracker', note: 'note' });
    });
    const raw = localStorage.getItem(JOURNEY_KEY);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!).days.some((d: { date: string }) => d.date === isoToday())).toBe(true);
  });

  it('syncs to cloud (debounced) when authenticated', async () => {
    renderHook(() => useJourney('user-1'));
    expect(mockedSync.saveState).not.toHaveBeenCalled();
    await waitFor(() => expect(mockedSync.saveState).toHaveBeenCalled(), { timeout: 3000 });
    expect(mockedSync.saveState).toHaveBeenCalledWith('user-1', expect.anything());
  });

  it('does not sync when not authenticated', async () => {
    renderHook(() => useJourney(''));
    await new Promise(r => setTimeout(r, 2000));
    expect(mockedSync.saveState).not.toHaveBeenCalled();
  });

  it('loads cloud state when local is empty (local-first, one-shot merge)', async () => {
    const cloudDays = [makeDay(isoAddDays(isoToday(), -1))];
    mockedSync.loadState.mockResolvedValue({ version: 1, days: cloudDays } as JourneyState);
    const { result } = renderHook(() => useJourney('user-1'));
    await waitFor(() => expect(result.current.journey.days).toHaveLength(1));
    expect(result.current.journey.days[0].date).toBe(isoAddDays(isoToday(), -1));
  });

  it('keeps local state when it already has data (does not clobber)', async () => {
    localStorage.setItem(JOURNEY_KEY, JSON.stringify({ version: 1, days: [makeDay(isoToday())] }));
    mockedSync.loadState.mockResolvedValue({
      version: 1,
      days: [makeDay(isoAddDays(isoToday(), -5))],
    } as JourneyState);
    const { result } = renderHook(() => useJourney('user-1'));
    await new Promise(r => setTimeout(r, 50));
    expect(result.current.journey.days).toHaveLength(1);
    expect(result.current.journey.days[0].date).toBe(isoToday());
  });
});
