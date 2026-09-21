/**
 * IFSWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, basic UI elements visible,
 * callbacks fire on user interaction. No deep interaction or AI flow testing.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import IFSWizard from '@/components/wizards/IFSWizard';
import type { IFSSession, IFSPart } from '@/types';

// ---------------------------------------------------------------------------
// Service mocks — must be hoisted above imports via vi.mock factory
// ---------------------------------------------------------------------------

vi.mock('@/services/aiService', () => ({
  getCoachResponse: vi.fn().mockResolvedValue('What is alive in you today?'),
  extractPartInfo: vi.fn().mockResolvedValue({
    role: 'Protector',
    fears: 'Being overwhelmed',
    positiveIntent: 'Keep you safe',
  }),
  summarizeIFSSession: vi.fn().mockResolvedValue({
    summary: 'A meaningful session exploring protective parts.',
    aiIndications: ['Continue IFS work', 'Notice body sensations'],
  }),
}));

vi.mock('@/services/ragService', () => ({
  generateIFSInsights: vi.fn().mockResolvedValue({ metadata: { insights: [] } }),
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

// ---------------------------------------------------------------------------
// Shared test fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onSaveSession: vi.fn(),
  draft: null as IFSSession | null,
  partsLibrary: [] as IFSPart[],
  markInsightAsAddressed: vi.fn(),
  userId: 'test-user-123',
  insightContext: null,
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('IFSWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('renders null when isOpen is false', () => {
    const { container } = render(
      <IFSWizard {...defaultProps} isOpen={false} />,
    );
    expect(screen.queryByText('Internal Family Systems')).toBeNull();
  });

  it('renders the intro screen when isOpen is true and no draft is provided', () => {
    render(<IFSWizard {...defaultProps} />);

    // Heading present in intro screen (renderIntroScreen)
    expect(
      screen.getByText('Internal Family Systems'),
    ).toBeInTheDocument();
  });

  it('renders the Begin Session button on the intro screen', () => {
    render(<IFSWizard {...defaultProps} />);

    const beginBtn = screen.getByRole('button', { name: /begin session/i });
    expect(beginBtn).toBeInTheDocument();
  });

  it('renders the close button with correct aria-label on intro screen', () => {
    render(<IFSWizard {...defaultProps} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    expect(closeBtn).toBeInTheDocument();
  });

  it('calls onClose with null draft when close button is clicked on intro screen', () => {
    const onClose = vi.fn();
    render(<IFSWizard {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith(null);
  });

  it('transitions from intro screen to chat view when Begin Session is clicked', () => {
    render(<IFSWizard {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /begin session/i }));

    // After clicking Begin Session the chat textarea should appear
    expect(screen.getByPlaceholderText('Type...')).toBeInTheDocument();
  });

  it('skips intro and renders chat view directly when a draft is provided', () => {
    const draft: IFSSession = {
      id: 'ifs-draft-001',
      date: new Date().toISOString(),
      partId: 'part-1',
      partName: 'The Critic',
      transcript: [
        { role: 'bot', text: 'What is alive in you today?', phase: 'IDENTIFY' },
      ],
      integrationNote: '',
      currentPhase: 'IDENTIFY',
    };

    render(<IFSWizard {...defaultProps} draft={draft} />);

    // With a draft the session jumps straight to the chat view
    expect(screen.getByPlaceholderText('Type...')).toBeInTheDocument();
    // The intro heading should NOT be present
    expect(
      screen.queryByRole('button', { name: /begin session/i }),
    ).toBeNull();
  });

  it('shows a welcome message in the chat when there is no transcript', () => {
    render(<IFSWizard {...defaultProps} />);

    // Navigate past intro
    fireEvent.click(screen.getByRole('button', { name: /begin session/i }));

    expect(
      screen.getByText(/what's alive in you today/i),
    ).toBeInTheDocument();
  });

  it('matches intro screen snapshot', () => {
    const { container } = render(<IFSWizard {...defaultProps} />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
