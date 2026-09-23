import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import { fireEvent, render, screen } from '../utils/test-utils';
import type { ShadowJournalingDraft } from '@/types';
import ShadowJournalingWizard from '@/components/wizards/ShadowJournalingWizard';
import { getShadowReflection, normalizeUserEntry } from '@/services/shadowGuideService';

let draft: ShadowJournalingDraft;

vi.mock('@/hooks/useWizardDraft', () => ({
  useWizardDraft: () => [draft, vi.fn(), vi.fn(), vi.fn()],
}));

vi.mock('@/services/shadowGuideService', () => ({
  getShadowReflection: vi.fn(),
  normalizeUserEntry: vi.fn(),
}));

vi.mock('@/hooks/useSubscription', () => ({
  useSubscription: () => ({ recordWizardSession: vi.fn() }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const props = { onClose: vi.fn(), onComplete: vi.fn() };

describe('Shadow Journaling safety feedback', () => {
  beforeEach(() => {
    draft = {
      phase: 'reflection',
      selectedExerciseId: 'trigger-tracking',
      userEntry: {
        trigger_event: 'An argument',
        trigger_emotion: 'Fear',
        trigger_intensity: 7,
        trigger_story: 'I want to die',
        trigger_belief: 'I cannot cope',
        trigger_need: 'Support',
      },
      reflection: 'Take the time you need.',
      wordToCarry: '',
      selfCompassionStatement: '',
    };
    vi.mocked(normalizeUserEntry).mockReturnValue('I want to die');
    vi.mocked(getShadowReflection).mockResolvedValue({ success: true, reflection: 'Take the time you need.' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('restores safety feedback from a draft and keeps it visible on the closing step', () => {
    render(<ShadowJournalingWizard {...props} />);

    expect(screen.getByRole('alert')).toHaveTextContent('988');
    expect(screen.getByRole('alert')).toHaveClass('bg-purple-950/60');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('988');
    expect(screen.getByText('One More Thing...')).toBeInTheDocument();
  });

  it('keeps safety feedback visible if AI reflection fails', async () => {
    draft = { ...draft, phase: 'exercise-form' };
    vi.mocked(normalizeUserEntry).mockReturnValueOnce('A reflection without crisis language').mockReturnValue('I want to die');
    vi.mocked(getShadowReflection).mockResolvedValue({ success: false, reflection: '', error: 'AI unavailable' });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<ShadowJournalingWizard {...props} />);
    expect(screen.queryByText(/988/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Submit & Get Reflection' }));

    await waitFor(() => expect(screen.getAllByText('AI unavailable').length).toBeGreaterThan(0));
    expect(screen.getByText('988').closest('[role="alert"]')).toBeInTheDocument();
  });
});
