/**
 * Cross-account draft isolation (companion section 5.3).
 *
 * The app has no multi-account-on-one-device flow: sign-out clears every
 * wizard draft and bumps the draft epoch so queued writes are dropped.
 * These tests pin that behaviour with an account-switch sentinel.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '../utils/test-utils';
import { StorageManager } from '@/.claude/lib/storageManager';
import { useStorage } from '@/hooks/useStorage';

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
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
  computeAccuracyScore: vi.fn().mockReturnValue(0),
  computeQuadrantScores: vi.fn().mockReturnValue({}),
  computeChoiceCounts: vi.fn(),
  computeReviewTrend: vi.fn(),
  computeQuadrantReviewTrend: vi.fn(),
  shouldTriggerWeeklyReview: vi.fn().mockReturnValue(false),
  shouldFlagForShadowWork: vi.fn().mockReturnValue(false),
  isSessionBlockedToday: vi.fn().mockReturnValue(false),
  selectSessionScenarios: vi.fn().mockReturnValue([]),
  buildExerciseReviewInput: vi.fn(),
  isAcceptableReviewOutput: vi.fn(),
}));
vi.mock('@/data/cbmScenarios', () => ({ CBM_SCENARIOS: [], getOnboardingScenarios: vi.fn().mockReturnValue([]) }));
vi.mock('@/data/cbmFeedback', () => ({ getRandomFeedback: vi.fn().mockReturnValue('') }));

const SENTINEL = 'BLUE ORCHID SAMPLE 731';
const DRAFT_KEY = 'aura-draft-interpretation-lens';

function Probe({ storageKey }: { storageKey: string }) {
  const [value, setValue] = useStorage<string>(storageKey, '');
  return (
    <div>
      <span data-testid="value">{value}</span>
      <button onClick={() => setValue(SENTINEL)}>write</button>
    </div>
  );
}

describe('draft isolation across accounts', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('clears modern and legacy draft keys on sign-out', () => {
    StorageManager.setUntyped(DRAFT_KEY, { sentinel: SENTINEL });
    StorageManager.setUntyped('draft321', { sentinel: SENTINEL });
    StorageManager.setUntyped('memoryReconDraft', { sentinel: SENTINEL });
    StorageManager.setUntyped('not-a-draft-key', 'keep me');

    StorageManager.clearWizardDrafts();

    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    expect(localStorage.getItem('draft321')).toBeNull();
    expect(localStorage.getItem('memoryReconDraft')).toBeNull();
    expect(localStorage.getItem('not-a-draft-key')).not.toBeNull();
  });

  it('drops a queued draft write that resolves after sign-out', async () => {
    vi.useFakeTimers();
    render(<Probe storageKey={DRAFT_KEY} />);

    act(() => {
      screen.getByRole('button', { name: 'write' }).click();
    });
    // The write is deferred to a macrotask; sign-out happens before it lands.
    StorageManager.clearWizardDrafts();
    act(() => {
      vi.runAllTimers();
    });

    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });

  it('does not show a previous account draft after sign-out clears it', () => {
    StorageManager.setUntyped(DRAFT_KEY, {
      status: 'REFLECTING',
      profile: null,
      currentScenarioIndex: 3,
      trials: [],
      reflectionText: SENTINEL,
      weeklyReviewData: null,
      aiReview: null,
      completionId: null,
      lastInsightCompletionId: null,
      lastReviewedCompletionId: null,
    });
    StorageManager.clearWizardDrafts();

    render(<InterpretationLensWizardLazy />);

    expect(screen.queryByText(new RegExp(SENTINEL))).toBeNull();
  });
});

// Rendered only by the last test; keeps the wizard import off the storage-only paths.
import InterpretationLensWizard from '@/components/wizards/InterpretationLensWizard';
function InterpretationLensWizardLazy() {
  return <InterpretationLensWizard onClose={() => {}} />;
}
