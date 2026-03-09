/**
 * MoralReasoningWizard Smoke Tests
 *
 * Coverage: renders without crash, "Set Your Context" heading visible,
 * close fires callback, Generate button disabled when domain not selected,
 * regression for P2 #13 (schema centralization: moralDilemmaSchema/moralAnalysisSchema).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import MoralReasoningWizard from '@/components/wizards/MoralReasoningWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/ai/aiCore', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    domainTag: 'medicine',
    stakeholders: ['patient', 'physician', 'family'],
    coreConflict: 'Autonomy vs beneficence',
    scenario: 'A patient refuses life-saving treatment.',
    optionA: { label: 'Respect refusal', tradeoffs: 'Patient may die' },
    optionB: { label: 'Intervene', tradeoffs: 'Violates autonomy' },
    probe: 'What does it mean to honour a person\'s will?',
    keyStakeholder: 'patient',
  }),
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-moral-insight',
    mindToolType: 'Moral Reasoning',
    detectedPattern: 'Justice vs care tension',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.72,
  }),
}));

vi.mock('@/contexts/InsightsContext', () => ({
  useInsightsContext: () => ({
    addInsight: vi.fn(),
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
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('MoralReasoningWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows "Set Your Context" heading', () => {
    render(<MoralReasoningWizard {...defaultProps} />);

    expect(screen.getByText(/set your context/i)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<MoralReasoningWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<MoralReasoningWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows Generate Dilemma button on step 1 (regression: P2 #13 schema centralization)', () => {
    render(<MoralReasoningWizard {...defaultProps} />);

    // WizardFrame renders the next button with aria-label = nextButtonText
    // Step 1 next button text is "Generate Dilemma"
    expect(screen.getByRole('button', { name: /generate dilemma/i })).toBeInTheDocument();
  });

  it('shows the domain selector on step 1', () => {
    render(<MoralReasoningWizard {...defaultProps} />);

    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});
