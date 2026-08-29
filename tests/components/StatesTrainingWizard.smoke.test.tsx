/**
 * StatesTrainingWizard Smoke Tests
 *
 * Coverage: renders without crash, "Choose Your State Track" heading visible,
 * close fires callback, no SafetyBanner on load.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import StatesTrainingWizard from '@/components/wizards/StatesTrainingWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/aiService', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    practiceTitle: 'Witnessing Awareness',
    practiceInstructions: 'Sit quietly and observe your thoughts.',
    duration: 10,
    stateLevel: 'subtle',
    developmentalEdge: 'Stabilising witness consciousness',
  }),
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-states-insight',
    mindToolType: 'States Training',
    detectedPattern: 'Accessing subtle states through witness practice',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.68,
  }),
}));

vi.mock('@/contexts/InsightsContext', () => ({
  useInsightsContext: () => ({
    setIntegratedInsights: vi.fn(),
    insights: [],
  }),
}));

vi.mock('@/utils/crisisDetection', () => ({
  detectCrisisLevel: vi.fn().mockReturnValue('none'),
  CRISIS_RESOURCES: {
    us: { name: '988 Suicide & Crisis Lifeline', phone: '988', text: 'Text "HELLO" to 741741', url: 'https://988lifeline.org/' },
    international: { name: 'Befrienders Worldwide', url: 'https://www.befrienders.org/', description: 'Find crisis support in your country' },
  },
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  userId: 'test-user-id',
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('StatesTrainingWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows "Choose Your State Track" heading', () => {
    render(<StatesTrainingWizard {...defaultProps} />);

    expect(screen.getByText(/choose your state track/i)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<StatesTrainingWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<StatesTrainingWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does NOT show SafetyBanner on initial load', () => {
    render(<StatesTrainingWizard {...defaultProps} />);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText(/988/)).toBeNull();
  });

  it('shows state track selection options', () => {
    render(<StatesTrainingWizard {...defaultProps} />);

    // Track cards should be visible in step 1
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(1);
  });
});
