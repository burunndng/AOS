/**
 * GoldenShadowWizard Smoke Tests
 *
 * Coverage: renders without crash, step 1 heading visible, close fires callback,
 * Next disabled on empty figure input, insight generation mocked.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import GoldenShadowWizard from '@/components/wizards/GoldenShadowWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/ai/aiCore', () => ({
  callInceptionMercuryJson: vi.fn().mockResolvedValue({
    suggestedQualities: ['Decisive under pressure', 'Unapologetically visible'],
    probeQuestions: ['What specifically about them?', 'When have you shown this?'],
  }),
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    defensePattern: 'Minimization',
    defenseDescription: 'You systematically attribute your successes to luck.',
    ownershipExperiments: ['Write one example where you embodied this quality.'],
  }),
}));

vi.mock('@/services/wizardSessionService', () => ({
  wizardSessionService: {
    saveSession: vi.fn().mockResolvedValue({ id: 'session-golden-1' }),
  },
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-insight-golden',
    mindToolType: 'Golden Shadow',
    detectedPattern: 'Positive projection onto decisive figures',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.78,
  }),
}));

vi.mock('@/contexts/InsightsContext', () => ({
  useInsightsContext: () => ({
    addInsight: vi.fn(),
    insights: [],
  }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/utils/crisisDetection', () => ({
  detectCrisisLevel: vi.fn().mockReturnValue('none'),
  CRISIS_RESOURCES: {
    us: { name: '988 Suicide & Crisis Lifeline', phone: '988', text: 'Text "HELLO" to 741741', url: 'https://988lifeline.org/' },
    international: { name: 'Befrienders Worldwide', url: 'https://www.befrienders.org/', description: 'Find crisis support in your country' },
  },
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('GoldenShadowWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows "Who do you admire?" heading', () => {
    render(<GoldenShadowWizard {...defaultProps} />);

    expect(screen.getByText(/who do you admire/i)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<GoldenShadowWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<GoldenShadowWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Next button is disabled when figure name input is empty', () => {
    render(<GoldenShadowWizard {...defaultProps} />);

    // Step 1 uses "Extract qualities" as the button label
    const nextBtn = screen.getByRole('button', { name: /extract qualities|next|continue/i });
    expect(nextBtn).toBeDisabled();
  });

  it('Next button becomes enabled when figure name is entered', () => {
    render(<GoldenShadowWizard {...defaultProps} />);

    // Fill in the admired figure text input
    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[0], { target: { value: 'Nelson Mandela' } });
    // Also fill description if there's a second field
    if (inputs.length > 1) {
      fireEvent.change(inputs[1], { target: { value: 'His courage and dignity under pressure.' } });
    }

    const nextBtn = screen.getByRole('button', { name: /extract qualities|next|continue/i });
    expect(nextBtn).not.toBeDisabled();
  });
});
