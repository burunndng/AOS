import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShadowSessionResult } from '../../types';
import { wizardSessionService } from '../../services/wizardSessionService';
import { useWizardHandlers } from './useWizardHandlers';

vi.mock('../../services/wizardSessionService', () => ({
  wizardSessionService: { saveSession: vi.fn() },
}));

vi.mock('../../components/shared/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

vi.mock('../../constants', () => ({
  practices: { shadow: [{ id: 'shadow-journaling', name: 'Shadow Journaling' }] },
}));

const createSession = (id: string, createdAt: string): ShadowSessionResult => ({
  id,
  exerciseId: 'trigger-tracking',
  exerciseName: 'Trigger Tracking',
  exercisePhase: 'excavation',
  createdAt,
  userEntry: { trigger_story: 'I noticed a familiar reaction' },
  normalizedEntry: 'I noticed a familiar reaction',
  guideReflection: 'Take the time you need.',
  crisisLevel: 'high',
});

describe('Shadow Journaling session handler', () => {
  beforeEach(() => {
    vi.mocked(wizardSessionService.saveSession).mockResolvedValue({
      ok: true,
      sessionId: 'shadow-current',
      persistedTo: 'both',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const setup = () => {
    const today = new Date().toISOString();
    const recent = createSession('shadow-recent', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
    const older = createSession('shadow-older', new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString());
    const session = createSession('shadow-current', today);
    const generateInsight = vi.fn();
    const navigateBack = vi.fn();
    const setShadowSessionHistory = vi.fn();
    const setIntegratedInsights = vi.fn();
    const { result } = renderHook(() => useWizardHandlers(
      'user-1',
      null,
      generateInsight,
      navigateBack,
      vi.fn(),
      setIntegratedInsights,
      { shadowSessionHistory: [recent, older] },
      { setShadowSessionHistory },
    ));

    return { result, session, generateInsight, navigateBack, setShadowSessionHistory, setIntegratedInsights };
  };

  it('saves the session and uses createdAt for the recent-session confidence context', async () => {
    const { result, session, generateInsight, setIntegratedInsights } = setup();
    generateInsight.mockResolvedValue({ id: 'insight-1' });

    await act(async () => result.current.handleSaveShadowSession(session));

    expect(wizardSessionService.saveSession).toHaveBeenCalledWith(expect.objectContaining({
      session_id: session.id,
      content: session,
      created_at: session.createdAt,
    }));
    expect(generateInsight).toHaveBeenCalledWith(expect.objectContaining({
      wizardType: 'Shadow Journaling',
      dataContext: expect.objectContaining({ totalSessions: 2, sessionsInLastWeek: 1 }),
    }));
    expect(setIntegratedInsights).toHaveBeenCalledTimes(1);
  });

  it('saves the session even if insight generation fails', async () => {
    const { result, session, generateInsight, navigateBack, setShadowSessionHistory, setIntegratedInsights } = setup();
    generateInsight.mockRejectedValue(new Error('AI unavailable'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => result.current.handleSaveShadowSession(session));

    expect(wizardSessionService.saveSession).toHaveBeenCalledWith(expect.objectContaining({ session_id: session.id }));
    expect(navigateBack).toHaveBeenCalledOnce();
    expect(setShadowSessionHistory).toHaveBeenCalledOnce();
    expect(setIntegratedInsights).not.toHaveBeenCalled();
  });
});
