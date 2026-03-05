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

import PolyvagalWizard from '../components/wizards/PolyvagalWizard';

describe('PolyvagalWizard', () => {
  it('renders assessment step by default', () => {
    render(<PolyvagalWizard isOpen={true} onClose={vi.fn()} userId="u1" />);
    expect(screen.getByText(/Where are you right now/i)).toBeInTheDocument();
  });

  it('shows dorsal interventions when dorsal state selected', async () => {
    render(<PolyvagalWizard isOpen={true} onClose={vi.fn()} userId="u1" />);
    fireEvent.click(screen.getByRole('radio', { name: /Dorsal Vagal/i }));
    fireEvent.click(screen.getByText(/Continue/i));
    await waitFor(() => {
      expect(screen.getByText(/Slow Orienting|Gentle Rocking/i)).toBeInTheDocument();
    });
  });

  it('calls onClose when wizard closes', () => {
    const onClose = vi.fn();
    render(<PolyvagalWizard isOpen={true} onClose={onClose} userId="u1" />);
    const closeBtn = screen.getByRole('button', { name: /close|✕/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
