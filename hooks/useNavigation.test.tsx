import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useNavigation } from './useNavigation';

describe('useNavigation launch targets', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('opens the aqal practice key as the AQAL tab without a wizard overlay', () => {
    const { result } = renderHook(() => useNavigation());

    act(() => result.current.setActiveWizardAndLink('aqal'));

    expect(result.current.activeTab).toBe('aqal');
    expect(result.current.activeWizard).toBeNull();
  });

  it('keeps regular wizard keys as wizard overlays on the current tab', () => {
    const { result } = renderHook(() => useNavigation());

    act(() => result.current.setActiveWizardAndLink('ifs'));

    expect(result.current.activeTab).toBe('dashboard');
    expect(result.current.activeWizard).toBe('ifs');
  });
});
