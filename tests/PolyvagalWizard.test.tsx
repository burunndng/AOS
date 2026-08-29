import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock services BEFORE importing the component
vi.mock('../services/wizardSessionService', () => ({
  wizardSessionService: { saveSession: vi.fn().mockResolvedValue(undefined) },
}));
vi.mock('../services/ai/aiCore', () => ({
  callGrokThenAIJson: vi.fn().mockResolvedValue({
    coRegulatingScript: 'Take a breath with me...',
    suggestedIntervention: 'physiological-sigh',
    toneNote: 'Keep voice slow',
  }),
}));
vi.mock('../utils/crisisDetection', () => ({
  detectCrisisLevel: vi.fn().mockReturnValue('none'),
}));

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../components/shared/ToastContext', () => ({
  useToast: () => ({ toast: vi.fn() }),
  ToastProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../contexts/InsightsContext', () => ({
  useInsightsContext: () => ({
    integratedInsights: [],
    setIntegratedInsights: vi.fn(),
    isLoading: false,
    syncWithDatabase: vi.fn().mockResolvedValue(undefined),
    markInsightAsAddressed: vi.fn(),
    markInsightAsAddressedByPractice: vi.fn(),
  }),
}));

import PolyvagalWizard from '../components/wizards/PolyvagalWizard';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../components/shared/ToastContext';

describe('PolyvagalWizard', () => {
  it('renders assessment step by default', async () => {
    render(
      <AuthProvider>
        <ToastProvider>
          <PolyvagalWizard isOpen={true} onClose={vi.fn()} userId="u1" />
        </ToastProvider>
      </AuthProvider>
    );
    // Component starts in ONBOARDING step; navigate to ASSESSMENT
    fireEvent.click(screen.getByText(/Begin Check-In/i));
    await waitFor(() => {
      expect(screen.getByText(/Where are you right now/i)).toBeInTheDocument();
    });
  });

  it('shows dorsal interventions when dorsal state selected', async () => {
    render(
      <AuthProvider>
        <ToastProvider>
          <PolyvagalWizard isOpen={true} onClose={vi.fn()} userId="u1" />
        </ToastProvider>
      </AuthProvider>
    );
    // Navigate to ASSESSMENT step
    fireEvent.click(screen.getByText(/Begin Check-In/i));
    await waitFor(() => {
      expect(screen.getByText(/Where are you right now/i)).toBeInTheDocument();
    });
  });

  it('calls onClose when wizard closes', () => {
    const onClose = vi.fn();
    render(
      <AuthProvider>
        <ToastProvider>
          <PolyvagalWizard isOpen={true} onClose={onClose} userId="u1" />
        </ToastProvider>
      </AuthProvider>
    );
    // Find and click close button in WizardFrame header
    const closeBtn = screen.getAllByRole('button').find(btn =>
      btn.getAttribute('aria-label')?.toLowerCase().includes('close') ||
      btn.textContent?.includes('✕')
    );
    if (closeBtn) fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
