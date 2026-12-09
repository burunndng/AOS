import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '../utils/test-utils';
import InterpretationLensWizard from '@/components/wizards/InterpretationLensWizard';
import { reconcileCbmProfile, saveCbmSession } from '@/services/cbmService';

const authState = vi.hoisted(() => ({ user: null as null | { id: string } }));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: authState.user }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/ai/aiCore', () => ({ callGrokThenAIJson: vi.fn() }));
vi.mock('@/services/insightGenerator', () => ({ generateInsightFromSession: vi.fn() }));

vi.mock('@/services/cbmService', () => ({
  createCbmProfile: vi.fn(),
  saveCbmSession: vi.fn(),
  getRecentSessions: vi.fn().mockResolvedValue([]),
  reconcileCbmProfile: vi.fn().mockResolvedValue(null),
  saveWeeklyReview: vi.fn(),
  getLatestWeeklyReview: vi.fn().mockResolvedValue(null),
  computeAccuracyScore: vi.fn().mockReturnValue(0.5),
  computeQuadrantScores: vi.fn().mockReturnValue({}),
  computeChoiceCounts: vi.fn(),
  computeReviewTrend: vi.fn(),
  computeQuadrantReviewTrend: vi.fn(),
  shouldTriggerWeeklyReview: vi.fn().mockReturnValue(false),
  shouldFlagForShadowWork: vi.fn().mockReturnValue(false),
  isSessionBlockedToday: vi.fn().mockReturnValue(false),
  selectSessionScenarios: vi.fn().mockReturnValue([]),
}));

vi.mock('@/data/cbmScenarios', () => ({ CBM_SCENARIOS: [], getOnboardingScenarios: vi.fn().mockReturnValue([]) }));
vi.mock('@/data/cbmFeedback', () => ({ getRandomFeedback: vi.fn().mockReturnValue('') }));

const DRAFT_KEY = 'aura-draft-interpretation-lens';
const profile = {
  id: 'p1', userId: 'anon', biasFingerprint: { domains: {}, highBiasDomains: [] },
  currentPhase: 1, sessionCount: 1, lastSessionAt: null, streak: 0, seenScenarioIds: [],
};

function seedDraft() {
  localStorage.setItem(DRAFT_KEY, JSON.stringify({
    status: 'REFLECTING',
    profile,
    currentScenarioIndex: 14,
    trials: [{ scenarioId: 's1', quadrant: 'UL', selectedType: 'growth', responseTimeMs: 100, timestamp: 1 }],
    reflectionText: '',
    weeklyReviewData: null,
    aiReview: null,
    completionId: 'completion-stable',
    lastInsightCompletionId: null,
    lastReviewedCompletionId: null,
  }));
}

describe('InterpretationLensWizard save reliability', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user = null;
    localStorage.clear();
    seedDraft();
  });

  it('saves once when the Save Session button is double-clicked', async () => {
    let resolveSave: (value: any) => void = () => {};
    vi.mocked(saveCbmSession).mockImplementation(() => new Promise(resolve => { resolveSave = resolve; }));

    render(<InterpretationLensWizard onClose={vi.fn()} />);
    const button = screen.getByRole('button', { name: /save session/i });
    fireEvent.click(button);
    fireEvent.click(button);

    expect(saveCbmSession).toHaveBeenCalledTimes(1);
    expect(saveCbmSession).toHaveBeenCalledWith('anon', expect.any(Object), 'completion-stable');

    await act(async () => {
      resolveSave({ id: 'saved-1', completionId: 'completion-stable' });
    });
    await waitFor(() => expect(
      screen.getAllByRole('status').some(el => el.textContent?.includes('Your session is saved.')),
    ).toBe(true));
  });

  it('reports a saved session when the profile update fails, without calling it a failed save', async () => {
    authState.user = { id: 'user-1' };
    vi.mocked(saveCbmSession).mockResolvedValue({ id: 'saved-2', completionId: 'completion-stable' } as any);
    vi.mocked(reconcileCbmProfile).mockRejectedValue(new Error('profile write failed'));

    render(<InterpretationLensWizard onClose={vi.fn()} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /save session/i }));
    });

    await waitFor(() => expect(
      screen.getAllByRole('status').some(el => el.textContent?.includes('Your progress summary may take a moment to update.')),
    ).toBe(true));
    expect(saveCbmSession).toHaveBeenCalledTimes(1);
  });

  it('reports an unknown outcome, not a failure, when the save may have committed', async () => {
    vi.mocked(saveCbmSession).mockRejectedValue(new Error('network timeout'));

    render(<InterpretationLensWizard onClose={vi.fn()} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /save session/i }));
    });

    await waitFor(() => expect(
      screen.getAllByRole('status').some(el => el.textContent?.includes("couldn't confirm whether your session was saved")),
    ).toBe(true));
    expect(
      screen.getAllByRole('status').some(el => el.textContent?.includes("We couldn't save your session")),
    ).toBe(false);
  });

  it('retries with the same completion ID after an ambiguous failure', async () => {
    vi.mocked(saveCbmSession)
      .mockRejectedValueOnce(new Error('network timeout'))
      .mockResolvedValueOnce({ id: 'saved-3', completionId: 'completion-stable' } as any);

    render(<InterpretationLensWizard onClose={vi.fn()} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /save session/i }));
    });
    await waitFor(() => expect(saveCbmSession).toHaveBeenCalledTimes(1));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /save session/i }));
    });

    await waitFor(() => expect(saveCbmSession).toHaveBeenCalledTimes(2));
    expect(vi.mocked(saveCbmSession).mock.calls[0][2]).toBe('completion-stable');
    expect(vi.mocked(saveCbmSession).mock.calls[1][2]).toBe('completion-stable');
  });

  it('reports a confirmed failure for a non-network error', async () => {
    vi.mocked(saveCbmSession).mockRejectedValue(new Error('database constraint violated'));

    render(<InterpretationLensWizard onClose={vi.fn()} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /save session/i }));
    });

    await waitFor(() => expect(
      screen.getAllByRole('status').some(el => el.textContent?.includes("We couldn't save your session")),
    ).toBe(true));
  });
});
