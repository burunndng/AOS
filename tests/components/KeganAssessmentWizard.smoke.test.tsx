/**
 * KeganAssessmentWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, basic UI elements visible,
 * callbacks fire on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import KeganAssessmentWizard from '@/components/wizards/KeganAssessmentWizard';
import type { KeganAssessmentSession } from '@/types';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/aiService', () => ({
  analyzeKeganStage: vi.fn().mockResolvedValue({
    centerOfGravity: 'Self-Authoring Mind',
    confidence: 'medium',
    domainVariation: {},
    developmentalEdge: 'Moving toward Self-Transforming Mind',
    recommendations: ['Practice perspective-taking'],
    fullAnalysis: 'Mock full analysis text.',
  }),
}));

vi.mock('@/services/ragService', () => ({
  generateSessionInsights: vi.fn().mockResolvedValue({ metadata: { insights: [] } }),
  syncUserSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/services/priorInsightContext', () => ({
  buildPriorContext: vi.fn().mockReturnValue({
    body: null,
    mind: null,
    spirit: null,
    shadow: null,
  }),
}));

vi.mock('@/services/crossModalAnalyzer', () => ({
  detectCrossModalPatternsWithAI: vi.fn().mockResolvedValue([]),
}));

vi.mock('@/components/shared/KeganPostDialogueProbe', () => ({
  default: () => null,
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
  session: null as KeganAssessmentSession | null,
  setDraft: vi.fn(),
  userId: 'test-user-123',
  insightContext: null,
  markInsightAsAddressed: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('KeganAssessmentWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the introduction screen', () => {
    render(<KeganAssessmentWizard {...defaultProps} />);

    expect(
      screen.getByText('Developmental Mind Assessment'),
    ).toBeInTheDocument();
    // Subtitle from the header
    expect(screen.getByText("Robert Kegan's Constructive-Developmental Theory")).toBeInTheDocument();
  });

  it('calls onClose (via setDraft + onClose) when close button is clicked', () => {
    const onClose = vi.fn();
    const setDraft = vi.fn();
    render(<KeganAssessmentWizard {...defaultProps} onClose={onClose} setDraft={setDraft} />);

    // Close button has aria-label="Close"
    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('advances from INTRODUCTION to first prompt step on Next click', () => {
    render(<KeganAssessmentWizard {...defaultProps} />);

    // Introduction shows a Begin button
    const beginBtn = screen.getByRole('button', { name: /begin/i });
    fireEvent.click(beginBtn);

    // Advances to FORCED_CHOICE — shows progress dots and a choice question
    expect(
      screen.getByText(/Choose the one that resonates more/i),
    ).toBeInTheDocument();
  });
});
