/**
 * SomaticCartographyWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, HOME screen visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import SomaticCartographyWizard from '@/components/wizards/SomaticCartographyWizard';

// ---------------------------------------------------------------------------
// Context mocks
// ---------------------------------------------------------------------------

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/contexts/InsightsContext', () => ({
  useInsightsContext: () => ({ setIntegratedInsights: vi.fn(), integratedInsights: [] }),
  InsightsProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue(null),
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  userId: 'test-user',
};

describe('SomaticCartographyWizard', () => {
  beforeEach(() => {
    // Seed a completed safety profile so the wizard lands on HOME (not onboarding)
    const profile = JSON.stringify({
      accessLevel: 'full',
      inquiryDismissCount: 0,
      adverseSessionFlags: [],
      safetyNote: '',
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z',
    });
    localStorage.setItem('aura-somatic-safety-profile', profile);
    localStorage.removeItem('aura-somaticBodyMapHistory');
  });

  it('renders without crashing and shows the HOME screen', () => {
    render(<SomaticCartographyWizard {...defaultProps} />);
    expect(screen.getByText(/Somatic Cartography/i)).toBeTruthy();
  });

  it('renders nothing when closed', () => {
    const { container } = render(<SomaticCartographyWizard {...defaultProps} isOpen={false} />);
    expect(container.querySelector('[aria-label="Close"]')).toBeNull();
  });

  it('fires onClose when the close control is pressed', () => {
    const onClose = vi.fn();
    render(<SomaticCartographyWizard {...defaultProps} onClose={onClose} />);
    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
});
