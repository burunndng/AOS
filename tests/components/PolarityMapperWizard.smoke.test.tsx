/**
 * Smoke tests for PolarityMapperWizard
 *
 * Covers:
 * - Renders without crashing
 * - Shows introduction step content
 * - onClose called when close button clicked
 * - Next button exists on the introduction step
 * - Snapshot of initial state
 */

import { render, screen } from '../utils/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PolarityMapperWizard from '@/components/wizards/PolarityMapperWizard';

// ---------------------------------------------------------------------------
// Service mocks — all async AI / RAG calls are stubbed out
// ---------------------------------------------------------------------------

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
}));

vi.mock('@/services/ragService', () => ({
  generateSessionInsights: vi.fn().mockResolvedValue({ metadata: { insights: [] } }),
  syncUserSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/services/aiService', () => ({
  generatePolaritySynthesis: vi.fn().mockResolvedValue({
    keyTension: 'test tension',
    oscillationStrategy: 'test strategy',
    warningSignsA: ['warning A'],
    warningSignsB: ['warning B'],
    actionSteps: ['action 1'],
  }),
  validatePolarity: vi.fn().mockResolvedValue({
    isPolarity: true,
    explanation: 'This is a true polarity.',
    suggestion: undefined,
  }),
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
// Shared prop factory — keeps tests DRY while remaining explicit
// ---------------------------------------------------------------------------

function buildProps(overrides: Partial<Parameters<typeof PolarityMapperWizard>[0]> = {}) {
  return {
    onClose: vi.fn(),
    onSave: vi.fn(),
    draft: null,
    setDraft: vi.fn(),
    userId: 'test-user-id',
    markInsightAsAddressed: vi.fn(),
    insightContext: null,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('PolarityMapperWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);
    // The modal root element is present in the document
    expect(screen.getAllByText('Polarity Mapper').length).toBeGreaterThan(0);
  });

  it('shows introduction step content on first render', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);
    expect(screen.getByText('Welcome to Polarity Mapper')).toBeInTheDocument();
    expect(screen.getByText(/polarities to be managed/i)).toBeInTheDocument();
  });

  it('shows "What is a Polarity?" info block on introduction step', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);
    expect(screen.getByText(/What is a Polarity\?/i)).toBeInTheDocument();
  });

  it('calls onClose when the header X close button is clicked', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);

    // The header X button is the first button rendered (before footer buttons)
    const allButtons = screen.getAllByRole('button');
    const closeButton = allButtons[0];

    closeButton.click();

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when "Save Draft & Exit" footer button is clicked', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);

    const saveDraftButton = screen.getByText('Save Draft & Exit');
    saveDraftButton.click();

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('shows "Next" button on the introduction step', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);
    expect(screen.getAllByRole('button', { name: /next/i }).length).toBeGreaterThan(0);
  });

  it('does not show Back button on the introduction step', () => {
    const props = buildProps();
    render(<PolarityMapperWizard {...props} />);
    expect(screen.queryByText(/back/i)).not.toBeInTheDocument();
  });

  it('matches snapshot of initial introduction state', () => {
    const props = buildProps();
    const { container } = render(<PolarityMapperWizard {...props} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
