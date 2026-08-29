/**
 * MeditationWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, welcome step visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MeditationWizard from '@/components/wizards/MeditationWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/../.claude/lib/storageManager.ts', () => ({
  StorageManager: {
    getUntyped: vi.fn().mockReturnValue(null),
    setUntyped: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('@/services/meditationRecommender', () => ({
  default: {
    generateReport: vi.fn().mockReturnValue({
      topRecommendation: {
        practice: { name: 'Mindfulness', id: 'mindfulness' },
        score: 0.9,
        reasons: [],
      },
      alternatives: [],
      summary: 'Mock summary',
    }),
  },
}));

// Stub the dynamic import of meditation practices
vi.mock('@/data/meditationPractices', () => ({
  default: [],
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  onSessionSave: vi.fn(),
  insightContext: null,
  markInsightAsAddressed: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('MeditationWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the Meditation Practice Finder heading in the header', () => {
    render(<MeditationWizard {...defaultProps} />);

    // Sidebar has "Meditation<br/>Practice Finder" split across lines; use flexible matcher
    const heading = screen.getByText((content, element) => {
      return element?.tagName.toLowerCase() === 'h1' && content.includes('Meditation') && content.includes('Practice Finder');
    });
    expect(heading).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<MeditationWizard {...defaultProps} onClose={onClose} />);

    // Close button has no aria-label (X icon only) — it is the first button in the header
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows feature cards on the welcome step', () => {
    render(<MeditationWizard {...defaultProps} />);

    // Feature cards in renderWelcome() are always visible on the welcome step
    expect(screen.getByText('12 Practice Styles')).toBeInTheDocument();
  });
});
