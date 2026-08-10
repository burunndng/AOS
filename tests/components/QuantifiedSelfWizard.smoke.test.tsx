/**
 * QuantifiedSelfWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, title visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import QuantifiedSelfWizard from '@/components/wizards/QuantifiedSelfWizard';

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
  useWizardDraft: () => [{}, vi.fn(), vi.fn(), vi.fn()],
}));

vi.mock('@/services/ai/aiCore', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({}),
}));

vi.mock('@/services/wizardSessionService', () => ({
  wizardSessionService: { saveSession: vi.fn().mockResolvedValue(undefined) },
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue(null),
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  userId: 'test-user',
};

describe('QuantifiedSelfWizard', () => {
  it('renders without crashing and shows the wizard title', () => {
    render(<QuantifiedSelfWizard {...defaultProps} />);
    expect(screen.getByText(/The Quantified Self and Its Limits/i)).toBeTruthy();
  });

  it('fires onClose when the close control is pressed', () => {
    const onClose = vi.fn();
    render(<QuantifiedSelfWizard {...defaultProps} onClose={onClose} />);
    const closeButton = screen.getByLabelText('Close wizard');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });

  it('shows the primary step CTA', () => {
    render(<QuantifiedSelfWizard {...defaultProps} />);
    expect(screen.getByLabelText('Next')).toBeTruthy();
  });
});
