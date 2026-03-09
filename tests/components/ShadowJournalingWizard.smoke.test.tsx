/**
 * ShadowJournalingWizard Smoke Tests
 *
 * Coverage: renders without crash, welcome step visible, close fires callback,
 * SafetyBanner absent on load, exercises list on step 2.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import ShadowJournalingWizard from '@/components/wizards/ShadowJournalingWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/shadowGuideService', () => ({
  getShadowReflection: vi.fn().mockResolvedValue({
    reflection: 'A mirror reflection of your words.',
    coreTheme: 'Control',
    patterns: [],
  }),
  normalizeUserEntry: vi.fn().mockReturnValue({ rawEntry: 'test entry' }),
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-insight',
    mindToolType: 'Shadow Journaling',
    detectedPattern: 'Control patterns in relationships',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.75,
  }),
}));

vi.mock('@/hooks/useSubscription', () => ({
  useSubscription: () => ({ recordWizardSession: vi.fn() }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/utils/crisisDetection', () => ({
  detectCrisisLevel: vi.fn().mockReturnValue('none'),
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  onComplete: vi.fn(),
  insightContext: null,
  markInsightAsAddressed: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ShadowJournalingWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the welcome heading', () => {
    render(<ShadowJournalingWizard {...defaultProps} />);

    expect(screen.getByText('Welcome to Shadow Journaling')).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<ShadowJournalingWizard {...defaultProps} />);

    // WizardFrame renders a close button with aria-label
    const closeBtn = screen.getByRole('button', { name: /close/i });
    expect(closeBtn).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<ShadowJournalingWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does NOT show SafetyBanner on initial load', () => {
    render(<ShadowJournalingWizard {...defaultProps} />);

    // SafetyBanner only renders when crisisLevel !== 'none'
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText(/988/)).toBeNull();
    expect(screen.queryByText(/crisis/i)).toBeNull();
  });

  it('advances to exercise selection step when Next is clicked', () => {
    render(<ShadowJournalingWizard {...defaultProps} />);

    // Click the Next button on the welcome step
    const nextBtn = screen.getByRole('button', { name: /next|begin|continue/i });
    fireEvent.click(nextBtn);

    // Step 2 should show exercise options
    expect(
      screen.getByText(/choose.*exercise|select.*exercise|choose a/i)
    ).toBeInTheDocument();
  });

  it('shows shadow work disclaimer on welcome step', () => {
    render(<ShadowJournalingWizard {...defaultProps} />);

    // The amber disclaimer block is visible on the welcome step
    expect(screen.getByText(/shadow work can bring up difficult/i)).toBeInTheDocument();
  });
});
