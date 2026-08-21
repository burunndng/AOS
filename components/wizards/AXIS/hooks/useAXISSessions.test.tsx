import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAXISSessions, SESSION_SAVE_ERROR } from './useAXISSessions';
import { readSessions, writeSessions } from '../../../../services/AXISStorage';

vi.mock('../../../../services/AXISStorage', () => ({
  readSessions: vi.fn(),
  writeSessions: vi.fn(),
}));

const freshSession = {
  id: 'fresh-1',
  title: 'Fresh session',
  intention: 'Stay present',
  activityType: 'ai-conversation',
  status: 'active',
  createdAt: new Date().toISOString(),
};

const staleSession = {
  ...freshSession,
  id: 'stale-1',
  createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
};

describe('useAXISSessions storage failure surfacing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(readSessions).mockResolvedValue([freshSession]);
    vi.mocked(writeSessions).mockResolvedValue(undefined);
  });

  it('exposes saveError when an IndexedDB write fails', async () => {
    vi.mocked(writeSessions).mockRejectedValueOnce(new Error('QuotaExceeded'));

    const { result } = renderHook(() => useAXISSessions());
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.createSession('ai-conversation', 'Test title', 'Test intention');
    });

    await waitFor(() => expect(result.current.saveError).toBe(SESSION_SAVE_ERROR));
    // Session still exists in memory — only persistence failed
    expect(result.current.sessions).toHaveLength(2);
  });

  it('clears saveError after a subsequent successful write', async () => {
    vi.mocked(writeSessions)
      .mockRejectedValueOnce(new Error('QuotaExceeded'))
      .mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAXISSessions());
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.createSession('ai-conversation', 'Failing title', 'Intention');
    });
    await waitFor(() => expect(result.current.saveError).toBe(SESSION_SAVE_ERROR));

    act(() => {
      result.current.createSession('ai-conversation', 'Recovering title', 'Intention');
    });
    await waitFor(() => expect(result.current.saveError).toBeNull());
  });

  it('clearSaveError dismisses the warning until the next failure', async () => {
    vi.mocked(writeSessions).mockRejectedValue(new Error('QuotaExceeded'));

    const { result } = renderHook(() => useAXISSessions());
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.createSession('ai-conversation', 'Title', 'Intention');
    });
    await waitFor(() => expect(result.current.saveError).toBe(SESSION_SAVE_ERROR));

    act(() => {
      result.current.clearSaveError();
    });
    expect(result.current.saveError).toBeNull();
  });

  it('surfaces a failed stale-session recovery write on mount', async () => {
    vi.mocked(readSessions).mockResolvedValue([staleSession]);
    vi.mocked(writeSessions).mockRejectedValue(new Error('QuotaExceeded'));

    const { result } = renderHook(() => useAXISSessions());

    await waitFor(() => expect(result.current.loading).toBe(false));
    // Stale session is still recovered in memory…
    expect(result.current.sessions[0].status).toBe('closed');
    // …but the recovery write failure is not silently swallowed
    await waitFor(() => expect(result.current.saveError).toBe(SESSION_SAVE_ERROR));
  });
});
