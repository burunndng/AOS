import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import InnerCompassWizard from './InnerCompassWizard';
import { wizardSessionService } from '../../services/wizardSessionService';

const setDraft = vi.fn();
const completedDraft = {
  sessionId: 'inner-compass-session',
  metaphorId: 'threshold',
  metaphorText: 'I am standing at a threshold',
  isConcrete: false,
  isCustom: false,
  extensionSelections: [],
  tookBreaths: true,
  perspectiveIds: ['witness', 'body'],
  fishbowlResponse: { perspectives: [] },
  thirdPerspectiveUnlocked: false,
  bridgeQuestion: 'What becomes possible if I cross?',
  practice: 'Pause at one threshold today.',
};

vi.mock('../../hooks/useWizardDraft', () => ({
  useWizardDraft: () => [completedDraft, setDraft],
}));

vi.mock('../../services/wizardSessionService', () => ({
  wizardSessionService: { saveSession: vi.fn() },
}));

vi.mock('react', async importOriginal => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    default: actual,
    useState: (initialValue: unknown) => actual.useState(initialValue === 1 ? 6 : initialValue),
  };
});

vi.mock('../shared/WizardFrame', () => ({
  WizardFrame: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('InnerCompassWizard', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('aura-draft-inner-compass', JSON.stringify(completedDraft));
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('retains the completed draft and stays open when persistence fails', async () => {
    const onClose = vi.fn();
    vi.mocked(wizardSessionService.saveSession).mockRejectedValue(new Error('write failed'));

    render(<InnerCompassWizard userId="user-1" onClose={onClose} />);

    const draftUpdatesBeforeSave = setDraft.mock.calls.length;
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    });

    await vi.waitFor(() => expect(wizardSessionService.saveSession).toHaveBeenCalledOnce());
    expect(onClose).not.toHaveBeenCalled();
    expect(setDraft).toHaveBeenCalledTimes(draftUpdatesBeforeSave);
    expect(localStorage.getItem('aura-draft-inner-compass')).toBe(JSON.stringify(completedDraft));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    });
    await vi.waitFor(() => expect(wizardSessionService.saveSession).toHaveBeenCalledTimes(2));
    expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
  });
});
