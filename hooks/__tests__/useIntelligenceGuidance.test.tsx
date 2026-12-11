import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

vi.mock('../../services/intelligenceHub', () => ({
  getIntelligentGuidance: vi.fn(),
}));
vi.mock('../../utils/contextAggregator', () => ({
  aggregateUserContext: vi.fn(() => ({})),
}));
vi.mock('../../utils/performanceMonitor', () => ({
  startMark: vi.fn(),
  endMark: vi.fn(),
}));

import { getIntelligentGuidance } from '../../services/intelligenceHub';
import { useIntelligenceGuidance } from '../useIntelligenceGuidance';

const baseArgs = (insights: any[] = []) =>
  ['user-1', {}, [], {}, insights, {}] as const;

describe('useIntelligenceGuidance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('auto-refreshes silently after the 3s debounce when insights change', async () => {
    (getIntelligentGuidance as any).mockResolvedValue({ synthesis: 'S' });
    const { rerender, result } = renderHook(
      ({ insights }) => useIntelligenceGuidance(...baseArgs(insights)),
      { initialProps: { insights: [] as any[] } }
    );
    rerender({ insights: [{ id: 'i1' }] });
    await act(async () => {
      vi.advanceTimersByTime(3000);
    });
    await act(async () => { await Promise.resolve(); }); // flush microtasks
    expect(result.current.intelligentGuidance).toEqual({ synthesis: 'S' });
    expect(result.current.isGuidanceLoading).toBe(false); // silent refresh
    expect(result.current.guidanceError).toBeNull();
  });

  it('manual refresh surfaces loading and applies the newest result (last-started wins)', async () => {
    let resolveFirst: (v: any) => void = () => {};
    (getIntelligentGuidance as any)
      .mockImplementationOnce(() => new Promise((r) => { resolveFirst = r; }))
      .mockResolvedValueOnce({ synthesis: 'NEW' });
    const { result } = renderHook(() => useIntelligenceGuidance(...baseArgs()));
    act(() => { void result.current.refresh(); });
    act(() => { void result.current.refresh(); });
    await act(async () => { resolveFirst({ synthesis: 'OLD' }); });
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(result.current.intelligentGuidance).toEqual({ synthesis: 'NEW' }); // stale 'OLD' dropped
    expect(result.current.isGuidanceLoading).toBe(false);
  });

  it('manual refresh surfaces an error message (error case)', async () => {
    (getIntelligentGuidance as any).mockRejectedValue(new Error('proxy down'));
    const { result } = renderHook(() => useIntelligenceGuidance(...baseArgs()));
    await act(async () => { await result.current.refresh(); });
    expect(result.current.guidanceError).toBe('proxy down');
    expect(result.current.isGuidanceLoading).toBe(false);
  });

  it('clears prior guidance and ignores an in-flight result after an account switch', async () => {
    let resolveRequest: (value: any) => void = () => {};
    (getIntelligentGuidance as any).mockImplementation(() => new Promise((resolve) => {
      resolveRequest = resolve;
    }));
    const { result, rerender } = renderHook(
      ({ userId }) => useIntelligenceGuidance(userId, {}, [], {}, [], {}),
      { initialProps: { userId: 'user-1' } }
    );

    act(() => { void result.current.refresh(); });
    rerender({ userId: 'user-2' });
    await act(async () => { resolveRequest({ synthesis: 'user 1 data' }); });

    expect(result.current.intelligentGuidance).toBeNull();
  });
});
