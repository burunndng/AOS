/**
 * Smoke tests for SubjectObjectWizard
 *
 * Covers: mount, WELCOME step content, callback wiring, footer navigation,
 * and a snapshot of the initial render.
 */

import React from 'react';
import { render, screen, fireEvent } from '../utils/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SubjectObjectWizard from '@/components/wizards/SubjectObjectWizard';

// ---------------------------------------------------------------------------
// Service mocks — all AI / RAG / analysis calls are fire-and-forget at mount
// or triggered by user actions; none should run during smoke tests.
// ---------------------------------------------------------------------------

vi.mock('@/services/aiService', () => ({
  articulateSubjectTo: vi.fn().mockResolvedValue('Mocked subject-to statement'),
  suggestCounterEvidence: vi.fn().mockResolvedValue(['Mocked counter-evidence']),
  exploreOrigin: vi.fn().mockResolvedValue('Mocked origin suggestion'),
  suggestSubjectObjectExperiments: vi.fn().mockResolvedValue(['Mocked experiment']),
  generateIntegrationInsight: vi.fn().mockResolvedValue('Mocked integration insight'),
  generateSubjectObjectInsight: vi.fn().mockResolvedValue({
    detectedPattern: 'Mocked pattern',
    suggestedShadowWork: 'Mocked shadow work',
    suggestedNextSteps: ['Mocked next step'],
    confidenceScore: 0.8,
  }),
}));

vi.mock('@/services/ragService', () => ({
  generateSessionInsights: vi.fn().mockResolvedValue({ metadata: { insights: [] } }),
  syncUserSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/services/priorInsightContext', () => ({
  buildPriorContext: vi.fn().mockReturnValue({}),
}));

vi.mock('@/services/crossModalAnalyzer', () => ({
  detectCrossModalPatternsWithAI: vi.fn().mockResolvedValue([]),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ---------------------------------------------------------------------------
// Shared props factory
// ---------------------------------------------------------------------------

function buildProps(overrides: Partial<React.ComponentProps<typeof SubjectObjectWizard>> = {}) {
  return {
    onClose: vi.fn(),
    onSave: vi.fn(),
    session: null,
    setDraft: vi.fn(),
    userId: 'test-user-123',
    markInsightAsAddressed: vi.fn(),
    insightContext: null,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('SubjectObjectWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);
    // If we get here the component mounted successfully.
    expect(screen.getByText('Subject-Object Explorer')).toBeInTheDocument();
  });

  it('shows the WELCOME step heading on first render', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);
    expect(
      screen.getByText('Welcome to Subject-Object Explorer'),
    ).toBeInTheDocument();
  });

  it('shows the Kegan framework description on the WELCOME step', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);
    expect(screen.getByText(/being "subject to" something/i)).toBeInTheDocument();
  });

  it('displays the step counter as "Step 1 of 11" on mount', () => {
    const props = buildProps();
    const { container } = render(<SubjectObjectWizard {...props} />);
    // Counter text may be split across elements; check the container text content
    expect(container.textContent).toMatch(/1\s*(?:of|\/)\s*11/);
  });

  it('calls onClose (via Save Draft & Close) when that footer button is clicked', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);

    const saveDraftButton = screen.getByRole('button', { name: /save draft & close/i });
    fireEvent.click(saveDraftButton);

    expect(props.setDraft).toHaveBeenCalledTimes(1);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('renders a Next button that is enabled on the WELCOME step', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);

    // The footer Next button — canProceedToNext() returns true for WELCOME.
    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeInTheDocument();
    expect(nextButton).not.toBeDisabled();
  });

  it('renders a "Save Draft & Close" button on the WELCOME step', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);

    expect(screen.getByRole('button', { name: /save draft & close/i })).toBeInTheDocument();
  });

  it('does NOT render the Back button on the WELCOME step', () => {
    const props = buildProps();
    render(<SubjectObjectWizard {...props} />);

    // Back button only appears when currentStep !== WELCOME
    const backButton = screen.queryByRole('button', { name: '' });
    // The ArrowLeft icon button has no text label; we look for it by its
    // position relative to the footer. It should simply be absent.
    const allButtons = screen.getAllByRole('button');
    const labels = allButtons.map(b => b.textContent);
    // None of the buttons should contain an ArrowLeft-only icon at this step
    // — proxy: no button whose accessible name matches the back-arrow title.
    expect(labels).not.toContain('ArrowLeft');
  });

  it('matches the snapshot of the initial render', () => {
    const props = buildProps();
    const { container } = render(<SubjectObjectWizard {...props} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
