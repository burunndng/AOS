/**
 * RecommendationsTab Evidence Chips Tests
 *
 * Verifies the reading's evidence interlinking:
 *  - cited insights render as chips under "What I Noticed" and navigate on click
 *  - the synthesis headline carries a "Drawn from N insights" source line
 *  - uncited readings fall back to an explicit "Sources not cited" note
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RecommendationsTab from '../../components/tabs/RecommendationsTab';

vi.mock('../../components/shared/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

const insight: any = {
  id: 'i1',
  mindToolType: 'IFS Session',
  mindToolSessionId: 's1',
  mindToolName: 'IFS Session',
  mindToolReport: 'R',
  mindToolShortSummary: 'Summary text',
  detectedPattern: 'Withdrawal pattern',
  suggestedShadowWork: [],
  suggestedNextSteps: [],
  suggestedPractices: [],
  status: 'pending',
  dateCreated: new Date().toISOString(),
};

// Second insight so isFirstSession (integratedInsights.length <= 1) is false —
// the reasoning disclosure only renders beyond the first-session portrait.
const insight2: any = { ...insight, id: 'i2', detectedPattern: 'Other pattern', dateCreated: new Date(Date.now() - 86400000).toISOString() };

const guidance: any = {
  synthesis: 'Synthesis line.',
  primaryFocus: 'Focus line.',
  recommendations: {},
  reasoning: { whatINoticed: ['Observation one.'], howItConnects: [] },
  cautions: [],
  openQuestion: undefined,
  evidenceInsightIds: ['i1'],
  rawMarkdown: '',
  generatedAt: new Date().toISOString(),
};

const baseProps: any = {
  starterStacks: {},
  applyStarterStack: vi.fn(),
  userId: 'u1',
  isLoading: false,
  error: null,
  integratedInsights: [insight, insight2],
  allPractices: [],
  addToStack: vi.fn(),
};

describe('RecommendationsTab evidence chips', () => {
  it('renders cited chips, the source line, and navigates on click', () => {
    const onNavigateToInsight = vi.fn();
    render(
      <RecommendationsTab
        {...baseProps}
        intelligentGuidance={guidance}
        onNavigateToInsight={onNavigateToInsight}
      />
    );

    expect(screen.getByText('Drawn from 1 insight')).toBeTruthy();

    // Chips live inside the reasoning disclosure — open it first.
    fireEvent.click(screen.getByText('How It All Connects'));
    // "Withdrawal pattern" also appears in the insight list; target the chip button.
    const chip = screen.getAllByText('Withdrawal pattern').find((el) => el.tagName === 'BUTTON');
    expect(chip).toBeTruthy();
    expect(chip!.getAttribute('title')).toBe('Summary text');
    fireEvent.click(chip!);
    expect(onNavigateToInsight).toHaveBeenCalledWith('i1');
  });

  it('shows the uncited fallback when no evidence IDs exist', () => {
    const uncited = { ...guidance, evidenceInsightIds: [] };
    render(<RecommendationsTab {...baseProps} intelligentGuidance={uncited} />);

    fireEvent.click(screen.getByText('How It All Connects'));
    expect(screen.getByText('Sources not cited for this reading')).toBeTruthy();
  });
});
