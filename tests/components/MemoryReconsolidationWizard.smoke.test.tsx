/**
 * MemoryReconsolidationWizard Smoke Tests
 *
 * Coverage: renders without crash, step 0 heading visible, close fires callback,
 * mobile progress label visible, Next/Continue button disabled on empty input.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import MemoryReconsolidationWizard from '@/components/wizards/MemoryReconsolidationWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/ai/aiCore', () => ({
  callInceptionMercuryJson: vi.fn().mockResolvedValue({}),
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    reflection: 'Reflects a pattern of self-protection.',
    coreTheme: 'Control',
    gentleChallenge: 'What if the need for control came from early helplessness?',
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

// jsdom does not implement scrollTo
Element.prototype.scrollTo = vi.fn() as any;

const defaultProps = {
  onClose: vi.fn(),
  onSave: vi.fn(),
  userId: 'test-user-id',
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('MemoryReconsolidationWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the step 0 heading', () => {
    render(<MemoryReconsolidationWizard {...defaultProps} />);

    expect(screen.getByText(/activated pattern/i)).toBeInTheDocument();
  });

  it('renders the wizard title', () => {
    render(<MemoryReconsolidationWizard {...defaultProps} />);

    // h1 contains "Memory" (followed by a br then "Updating Protocol")
    const titles = screen.getAllByText(/memory/i);
    expect(titles.length).toBeGreaterThan(0);
  });

  it('renders the close button', () => {
    render(<MemoryReconsolidationWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<MemoryReconsolidationWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows mobile step progress indicator (regression: P1 #6 mobile layout)', () => {
    render(<MemoryReconsolidationWizard {...defaultProps} />);

    // Step counter visible in the header mobile view
    expect(screen.getByText(/step 1 of 6/i)).toBeInTheDocument();
  });

  it('Continue button is disabled when situation and body location are empty', () => {
    render(<MemoryReconsolidationWizard {...defaultProps} />);

    // Step 0 uses "Continue" as the button label
    const continueBtn = screen.getByRole('button', { name: /continue|synthesise/i });
    expect(continueBtn).toBeDisabled();
  });
});
