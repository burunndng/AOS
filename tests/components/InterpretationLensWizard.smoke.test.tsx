/**
 * InterpretationLensWizard Smoke Tests
 *
 * Coverage: renders without crash, "Calibrate Your Lens" heading visible,
 * close fires callback, Begin Baseline button present.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import InterpretationLensWizard from '@/components/wizards/InterpretationLensWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/ai/aiCore', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    interpretiveBias: 'threat',
    biasScore: 0.72,
    primaryPattern: 'Threat over-estimation',
    recommendations: ['Practice neutral reframing'],
  }),
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-lens-insight',
    mindToolType: 'Bias Detective',
    detectedPattern: 'Habitual threat interpretation',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.74,
  }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/cbmService', () => ({
  createCbmProfile: vi.fn().mockResolvedValue({ userId: 'test', fingerprint: {} }),
  saveCbmSession: vi.fn().mockResolvedValue({ id: 'session-1' }),
  getRecentSessions: vi.fn().mockResolvedValue([]),
  reconcileCbmProfile: vi.fn().mockResolvedValue(null),
  saveWeeklyReview: vi.fn().mockResolvedValue(undefined),
  getLatestWeeklyReview: vi.fn().mockResolvedValue(null),
  computeChoiceCounts: vi.fn().mockReturnValue({ threat: 0, neutral: 0, growth: 0 }),
  computeReviewTrend: vi.fn().mockReturnValue(undefined),
  computeQuadrantReviewTrend: vi.fn().mockReturnValue(undefined),
  computeAccuracyScore: vi.fn().mockReturnValue(0.5),
  computeQuadrantScores: vi.fn().mockReturnValue({ threat: 0.5, neutral: 0.3, growth: 0.2 }),
  shouldTriggerWeeklyReview: vi.fn().mockReturnValue(false),
}));

vi.mock('@/data/cbmScenarios', () => ({
  CBM_SCENARIOS: [
    {
      id: 'mock-s1',
      scenario: 'Your colleague does not greet you in the hallway.',
      options: [
        { id: 'o1', text: 'They are angry at me.', interpretation: 'threat' },
        { id: 'o2', text: 'They were distracted.', interpretation: 'neutral' },
      ],
    },
  ],
  getOnboardingScenarios: vi.fn().mockReturnValue([
    {
      id: 'mock-s1',
      scenario: 'Your colleague does not greet you in the hallway.',
      options: [
        { id: 'o1', text: 'They are angry at me.', interpretation: 'threat' },
        { id: 'o2', text: 'They were distracted.', interpretation: 'neutral' },
      ],
    },
  ]),
}));

vi.mock('@/data/cbmFeedback', () => ({
  getRandomFeedback: vi.fn().mockReturnValue('Great choice!'),
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  onSave: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('InterpretationLensWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows "Calibrate Your Lens" heading', () => {
    render(<InterpretationLensWizard {...defaultProps} />);

    expect(screen.getByText(/calibrate your lens/i)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<InterpretationLensWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<InterpretationLensWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows Begin Baseline button on initial load', () => {
    render(<InterpretationLensWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /begin baseline/i })).toBeInTheDocument();
  });

  it('shows the interpretation lens description text', () => {
    render(<InterpretationLensWizard {...defaultProps} />);

    expect(screen.getByText(/consider different ways of interpreting/i)).toBeInTheDocument();
  });
});
