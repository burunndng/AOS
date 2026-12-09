import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StorageManager } from '../.claude/lib/storageManager';
import { useStorage } from './useStorage';

describe('useStorage draft write invalidation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('skips a queued aura-draft write after draft cleanup', () => {
    const { result } = renderHook(() => useStorage<string | null>('aura-draft-race', null));

    act(() => {
      result.current[1]('private draft');
    });
    StorageManager.clearWizardDrafts();

    act(() => {
      vi.runAllTimers();
    });

    expect(localStorage.getItem('aura-draft-race')).toBeNull();
  });

  it.each(['draft321', 'aura-ifs-session-draft'])('skips a queued %s write after draft cleanup', (key) => {
    const { result } = renderHook(() => useStorage<string | null>(key, null));

    act(() => {
      result.current[1]('private draft');
    });
    StorageManager.clearWizardDrafts();

    act(() => {
      vi.runAllTimers();
    });

    expect(localStorage.getItem(key)).toBeNull();
  });

  it('keeps deferred writes for non-draft keys', () => {
    const { result } = renderHook(() => useStorage<string | null>('history-test', null));

    act(() => {
      result.current[1]('history entry');
    });
    StorageManager.clearWizardDrafts();

    act(() => {
      vi.runAllTimers();
    });

    expect(localStorage.getItem('history-test')).toBe('"history entry"');
  });
});
