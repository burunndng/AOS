import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AXISSynthesis from './AXISSynthesis';
import { generateSynthesisBrief, saveSessionToSupabase } from '../../../../services/AXISService';
import { writeLatestSynthesis, writeMemoryItem } from '../../../../services/AXISStorage';

vi.mock('../../../../services/AXISService', () => ({
  UUID_RE: /^[0-9a-f-]{36}$/i,
  generateSynthesisBrief: vi.fn(),
  saveSessionToSupabase: vi.fn(),
}));

vi.mock('../../../../services/AXISStorage', () => ({
  writeLatestSynthesis: vi.fn(),
  writeMemoryItem: vi.fn(),
}));

const brief = {
  userPatterns: { coreDynamic: 'Pattern', typicalDefenses: '', blindSpots: '', triggers: '' },
  sessionFindings: {
    presentingToRoot: 'Root',
    keyInsight: 'Insight',
    shift: 'Yes',
    successCriteriaMet: 'Met',
  },
  analystNotes: { effective: '', avoid: '' },
  openThreads: [],
  nextSession: { entryPoint: '', hypothesisToTest: '' },
  cumulativeContext: '',
  generatedAt: '2026-08-12T00:00:00.000Z',
};

const session = {
  id: 'session-1',
  title: 'Test session',
  intention: 'Test intention',
  activityType: 'ai-conversation',
  status: 'active',
  createdAt: '2026-08-12T00:00:00.000Z',
};

const anchor = {
  id: 'anchor-1',
  content: 'Test anchor',
  mode: 'identity',
  createdAt: '2026-08-12T00:00:00.000Z',
  updatedAt: '2026-08-12T00:00:00.000Z',
};

describe('AXISSynthesis', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(generateSynthesisBrief).mockResolvedValue(brief as never);
    vi.mocked(saveSessionToSupabase).mockResolvedValue({
      ok: true,
      sessionId: 'session-1',
      persistedTo: 'both',
    });
  });

  it('persists final annotations before completing the session', async () => {
    const onComplete = vi.fn();
    render(
      <AXISSynthesis
        session={session as never}
        anchor={anchor as never}
        conversationHistory={[]}
        userId="123e4567-e89b-12d3-a456-426614174000"
        onComplete={onComplete}
      />,
    );

    await screen.findByText('Session Brief');
    fireEvent.change(screen.getByPlaceholderText('Add a correction, context, or note about this brief…'), {
      target: { value: 'My correction' },
    });
    fireEvent.change(screen.getByPlaceholderText('What I now understand differently is…'), {
      target: { value: 'A clearer view' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Complete Session' }));

    await waitFor(() => expect(onComplete).toHaveBeenCalledOnce());
    const finalSave = vi.mocked(saveSessionToSupabase).mock.calls.at(-1)?.[0];
    expect(finalSave?.synthesisBrief).toMatchObject({
      userAnnotation: 'My correction',
      enactmentMap: { ul: 'A clearer view', ur: '', ll: '', lr: '' },
    });
    expect(onComplete).toHaveBeenCalledWith(finalSave?.synthesisBrief);
  });

  it('keeps the synthesis open when the final write fails', async () => {
    const onComplete = vi.fn();
    vi.mocked(saveSessionToSupabase)
      .mockResolvedValueOnce({
        ok: true,
        sessionId: 'session-1',
        persistedTo: 'both',
      })
      .mockRejectedValueOnce(new Error('write failed'));

    render(
      <AXISSynthesis
        session={session as never}
        anchor={anchor as never}
        conversationHistory={[]}
        userId="123e4567-e89b-12d3-a456-426614174000"
        onComplete={onComplete}
      />,
    );

    await screen.findByText('Session Brief');
    fireEvent.click(screen.getByRole('button', { name: 'Complete Session' }));

    expect(await screen.findByText(/Couldn't save/)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Complete Session' })).toBeInTheDocument();
  });

  it('keeps the synthesis open when the anonymous final write fails', async () => {
    const onComplete = vi.fn();
    // First call: generation-time persist (succeeds). Second call: final write (fails).
    vi.mocked(writeLatestSynthesis)
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('IndexedDB quota exceeded'));

    render(
      <AXISSynthesis
        session={session as never}
        anchor={anchor as never}
        conversationHistory={[]}
        userId="local-user"
        onComplete={onComplete}
      />,
    );

    await screen.findByText('Session Brief');
    fireEvent.click(screen.getByRole('button', { name: 'Complete Session' }));

    expect(await screen.findByText(/Couldn't save/)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Complete Session' })).toBeInTheDocument();
    // Anonymous path must never touch Supabase
    expect(saveSessionToSupabase).not.toHaveBeenCalled();
  });
});
