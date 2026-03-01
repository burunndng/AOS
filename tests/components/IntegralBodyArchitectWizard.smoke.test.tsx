/**
 * IntegralBodyArchitectWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, blueprint step visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import IntegralBodyArchitectWizard from '@/components/wizards/IntegralBodyArchitectWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/integralBodyArchitectService', () => ({
  generateIntegralWeeklyPlan: vi.fn().mockResolvedValue({
    summary: 'Mock plan',
    weeklySchedule: [],
    yangWeek: [],
    yinPractices: [],
    nutritionGuidance: null,
  }),
}));

vi.mock('@/services/planExportUtils', () => ({
  formatIntegralBodyPlanAsText: vi.fn().mockReturnValue(''),
  downloadAsFile: vi.fn(),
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
  onSave: vi.fn(),
  onLaunchYinPractice: vi.fn(),
  onLaunchYangPractice: vi.fn(),
  personalizationSummary: null,
  insightContext: null,
  markInsightAsAddressed: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('IntegralBodyArchitectWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the wizard title', () => {
    render(<IntegralBodyArchitectWizard {...defaultProps} />);

    expect(screen.getByText('The Integral Body Architect')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<IntegralBodyArchitectWizard {...defaultProps} onClose={onClose} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the intake check-in text on the initial step', () => {
    render(<IntegralBodyArchitectWizard {...defaultProps} />);

    expect(screen.getByText(/Before we build your week/i)).toBeInTheDocument();
  });
});
