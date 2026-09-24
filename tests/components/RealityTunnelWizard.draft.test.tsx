import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RealityTunnelWizard from '@/components/wizards/RealityTunnelWizard';
import type { RealityTunnelDraft } from '@/types';

vi.mock('@/components/shared/WizardFrame', () => ({
  WizardFrame: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/ai/aiCore', () => ({
  callGrokThenAIJson: vi.fn(),
}));

const emptyDraft: RealityTunnelDraft = {
  belief: '',
  tunnelName: '',
  certaintyBefore: 70,
  beliefDuration: '',
  wrongFeeling: '',
  beliefOriginWhen: '',
  beliefOriginSource: '',
  beliefOriginContext: '',
  counterExperience: '',
  counterArgument: '',
  counterTunnelName: '',
  originalBodyArea: '',
  originalSensations: [],
  originalIntensity: 5,
  counterBodyArea: '',
  counterSensations: [],
  counterIntensity: 5,
  conservationFlag: 'none',
  surpriseReflection: '',
  relationshipShift: '',
  certaintyAfter: 70,
  originSynthesis: null,
  counterModel: null,
  integration: null,
};

function renderWizard(overrides: Partial<React.ComponentProps<typeof RealityTunnelWizard>> = {}) {
  const props = {
    isOpen: true,
    onClose: vi.fn(),
    onSave: vi.fn(),
    draft: null,
    setDraft: vi.fn(),
    userId: 'user-1',
    ...overrides,
  };

  render(<RealityTunnelWizard {...props} />);
  return props;
}

describe('RealityTunnelWizard draft ownership', () => {
  it('sends edits through the parent-controlled setter', () => {
    const props = renderWizard();

    fireEvent.change(screen.getByPlaceholderText(/I am fundamentally unlovable/i), {
      target: { value: 'A new belief' },
    });

    expect(props.setDraft).toHaveBeenCalledTimes(1);
    const update = props.setDraft.mock.calls[0][0] as (previous: RealityTunnelDraft | null) => RealityTunnelDraft;
    const nextDraft = update(null);

    expect(nextDraft).toEqual({ ...emptyDraft, belief: 'A new belief' });
  });

  it('hydrates from the parent draft without a second storage owner', () => {
    const existingDraft: RealityTunnelDraft = {
      ...emptyDraft,
      belief: 'Existing belief',
      tunnelName: 'Existing tunnel',
    };

    renderWizard({ draft: existingDraft });

    expect(screen.getByDisplayValue('Existing belief')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Existing tunnel')).toBeInTheDocument();
  });
});
