/**
 * ContemplativeInquiryWizard Smoke Tests
 *
 * Coverage: renders without crash, "Presenting Concern" heading visible,
 * close fires callback, no SafetyBanner on load.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import ContemplativeInquiryWizard from '@/components/wizards/ContemplativeInquiryWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/aiService', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    pattern: 'Avoidance of stillness',
    nextPrompt: 'What arises when you sit with that?',
    reflection: 'There is a deep quietude beneath the surface.',
    layerType: 'Deeper Emotion',
  }),
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-ci-insight',
    mindToolType: 'Contemplative Inquiry',
    detectedPattern: 'Avoidance of stillness',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.7,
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

describe('ContemplativeInquiryWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the Presenting Concern heading', () => {
    render(<ContemplativeInquiryWizard {...defaultProps} />);

    expect(screen.getByText(/presenting concern/i)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<ContemplativeInquiryWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<ContemplativeInquiryWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does NOT show SafetyBanner on initial load', () => {
    render(<ContemplativeInquiryWizard {...defaultProps} />);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText(/988/)).toBeNull();
  });

  it('shows the Contemplative Inquiry title in wizard header', () => {
    render(<ContemplativeInquiryWizard {...defaultProps} />);

    expect(screen.getByText(/contemplative inquiry/i)).toBeInTheDocument();
  });
});
