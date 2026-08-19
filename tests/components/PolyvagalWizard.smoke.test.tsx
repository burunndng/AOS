/**
 * PolyvagalWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, wizard title visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import PolyvagalWizard from '@/components/wizards/PolyvagalWizard';

// ---------------------------------------------------------------------------
// Context & service mocks
// ---------------------------------------------------------------------------

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/contexts/InsightsContext', () => ({
  useInsightsContext: () => ({ setIntegratedInsights: vi.fn(), integratedInsights: [] }),
  InsightsProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/hooks/useWizardDraft', () => ({
  useWizardDraft: () => [{
    state: 'unknown',
    selfReport: '',
    interventionId: null,
    interventionCompleted: false,
    ventralAnchor: '',
    sessionNotes: '',
  }, vi.fn(), vi.fn(), vi.fn()],
}));

vi.mock('@/services/ai/aiCore', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({}),
}));

vi.mock('@/services/wizardSessionService', () => ({
  wizardSessionService: { saveSession: vi.fn().mockResolvedValue(undefined) },
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  userId: 'test-user',
};

describe('PolyvagalWizard', () => {
  it('renders without crashing and shows the check-in title', () => {
    render(<PolyvagalWizard {...defaultProps} />);
    expect(screen.getByText(/Nervous System State Check-In/i)).toBeTruthy();
  });

  it('renders nothing when closed', () => {
    const { container } = render(<PolyvagalWizard {...defaultProps} isOpen={false} />);
    expect(container.querySelector('[aria-label="Close wizard"]')).toBeNull();
  });

  it('fires onClose when the close control is pressed', () => {
    const onClose = vi.fn();
    render(<PolyvagalWizard {...defaultProps} onClose={onClose} />);
    const closeButton = screen.getByLabelText('Close wizard');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
});
