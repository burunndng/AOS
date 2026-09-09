/**
 * ChronobiologyProtocolWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, wizard title visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import ChronobiologyProtocolWizard from '@/components/wizards/ChronobiologyProtocolWizard';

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
    step: 0,
    loggingMode: 'realtime',
    isDisruptedBaseline: false,
    dailyLogs: [],
    biologicalWindows: [],
    activities: [],
    mismatches: [],
    primaryLeveragePoint: '',
    peakCognitiveProtection: '',
    peakCognitiveDerailer: '',
    sessionId: 'chronobiology-test',
    phase: 'orientation',
  }, vi.fn(), vi.fn(), vi.fn()],
}));

vi.mock('@/services/ai/aiCore', () => ({
  callInceptionMercuryJson: vi.fn().mockResolvedValue({}),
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
};

describe('ChronobiologyProtocolWizard', () => {
  it('renders without crashing and shows the wizard title', () => {
    render(<ChronobiologyProtocolWizard {...defaultProps} />);
    expect(screen.getAllByText(/Chronobiology Protocol/i).length).toBeGreaterThan(0);
  });

  it('renders nothing when closed', () => {
    const { container } = render(<ChronobiologyProtocolWizard {...defaultProps} isOpen={false} />);
    expect(container.querySelector('[aria-label="Close wizard"]')).toBeNull();
  });

  it('fires onClose when the close control is pressed', () => {
    const onClose = vi.fn();
    render(<ChronobiologyProtocolWizard {...defaultProps} onClose={onClose} />);
    const closeButton = screen.getByLabelText('Close wizard');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
});
