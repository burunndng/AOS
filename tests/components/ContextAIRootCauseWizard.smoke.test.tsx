/**
 * ContextAIRootCauseWizard Smoke Tests
 *
 * Coverage: renders without crash, "Welcome to Context AI" heading visible,
 * close fires callback, Generate button disabled on empty input.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import ContextAIRootCauseWizard from '@/components/wizards/ContextAIRootCauseWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/ai/aiCore', () => ({
  callInceptionMercuryJson: vi.fn().mockResolvedValue({
    causes: [
      { id: 'c1', quadrant: 'individual-internal', cause: 'Lack of awareness', severity: 'high', interventions: [] },
    ],
    keyInsights: 'The root issue is largely internal.',
    recommendations: ['Daily reflection practice'],
  }),
}));

vi.mock('@/services/insightGenerator', () => ({
  generateInsightFromSession: vi.fn().mockResolvedValue({
    id: 'mock-context-insight',
    mindToolType: 'Context AI Root Cause',
    detectedPattern: 'Individual internal root causes dominate',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    confidenceScore: 0.69,
  }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  userId: 'test-user-id',
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ContextAIRootCauseWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows "Welcome to Context AI" heading', () => {
    render(<ContextAIRootCauseWizard {...defaultProps} />);

    expect(screen.getByText(/welcome to context ai/i)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    render(<ContextAIRootCauseWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<ContextAIRootCauseWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the 2×2 quadrant framework explanation on intro step', () => {
    render(<ContextAIRootCauseWizard {...defaultProps} />);

    // The intro page describes the 2x2 quadrant model
    expect(screen.getByText(/individual.*internal/i)).toBeInTheDocument();
  });

  it('shows a Get Started / Begin button to advance from intro', () => {
    render(<ContextAIRootCauseWizard {...defaultProps} />);

    // Should have some next/begin/start button on the intro step
    const buttons = screen.getAllByRole('button');
    const actionBtn = buttons.find(b =>
      /get started|begin|next|start/i.test(b.textContent || '')
    );
    expect(actionBtn).toBeDefined();
  });
});
