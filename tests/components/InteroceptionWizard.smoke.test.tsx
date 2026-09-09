import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import InteroceptionWizard from '@/components/wizards/InteroceptionWizard';

// ---------------------------------------------------------------------------
// Service & Hook mocks
// ---------------------------------------------------------------------------

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/wizardSessionService', () => ({
  wizardSessionService: { saveSession: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock('@/contexts/InsightsContext', () => ({
  useInsightsContext: () => ({ setIntegratedInsights: vi.fn(), integratedInsights: [] }),
  InsightsProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/hooks/useWizardDraft', () => ({
  useWizardDraft: () => [{
    step: 1,
    sessionNumber: 1,
    difficulty: 1,
    exercise: {
      title: 'Test Exercise',
      duration: 5,
      difficulty: 1,
      instructions: 'Test instructions',
      targetRegions: ['chest'],
      focusPrompt: 'Focus test'
    },
    regionReports: [],
    feedback: null,
    timerRunning: false,
    timerElapsed: 0,
    prePracticeArousal: 5,
    microHabitCommitment: '',
  }, vi.fn(), vi.fn(), vi.fn()],
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('InteroceptionWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the wizard title', () => {
    render(<InteroceptionWizard {...defaultProps} />);
    expect(screen.getByText(/Your Exercise Is Ready/i)).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<InteroceptionWizard {...defaultProps} onClose={onClose} />);
    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});