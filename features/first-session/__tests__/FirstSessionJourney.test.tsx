import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ owner: 'a' as string | null, save: vi.fn(), list: vi.fn() }));
vi.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ user: mocks.owner ? { id: mocks.owner } : null }) }));
vi.mock('../experimentService', () => ({ saveExperiment: mocks.save, listExperiments: mocks.list }));
import FirstSessionJourney from '../FirstSessionJourney';

async function personalSummary() {
  fireEvent.click(screen.getByRole('button', { name: 'Use my own situation' }));
  fireEvent.change(screen.getByLabelText('What situation would you like to explore?'), { target: { value: 'BLUE ORCHID SAMPLE 731' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  fireEvent.change(screen.getByLabelText('What do you expect might happen?'), { target: { value: 'I might be interrupted.' } });
  for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: i === 4 ? 'See my summary' : 'Continue' }));
}

beforeEach(() => {
  mocks.owner = 'a';
  mocks.save.mockReset().mockImplementation(async (_owner, experiment) => ({ ok: true, experiment }));
  mocks.list.mockReset().mockResolvedValue({ experiments: [], unreadableCount: 0 });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('first-session journey', () => {
  it('completes the example without storing fictional answers or starting AI', () => {
    render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try a worked example' }));
    for (let i = 0; i < 6; i++) fireEvent.click(screen.getByRole('button', { name: i === 5 ? 'See the example summary' : 'Continue' }));
    expect(screen.getByRole('heading', { name: 'What Alex can take away' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Save in this browser' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Use my own situation' }));
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('');
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it('requires only short situation and prediction answers and preserves optional blanks', async () => {
    render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Use my own situation' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert').textContent).toContain('Add a few words');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'X' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Y' } });
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: i === 4 ? 'See my summary' : 'Continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save in this browser' }));
    await screen.findByText('Saved in this browser for this account. Not synced across devices.');
    expect(mocks.save.mock.calls[0][1].answers).toMatchObject({ situation: 'X', prediction: 'Y', alternatives: '', evidence: '' });
  });
  it('shows exact wording, supports editing and retries the same id after failure', async () => {
    mocks.save.mockResolvedValueOnce({ ok: false, reason: 'storage', message: "We couldn't save this experiment. Your answers are still on this screen; try again." });
    render(<FirstSessionJourney onBrowse={vi.fn()} />);
    await personalSummary();
    expect(screen.getByText('BLUE ORCHID SAMPLE 731')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Edit Prediction' }));
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('I might be interrupted.');
    fireEvent.click(screen.getByRole('button', { name: 'Back to summary' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save in this browser' }));
    await screen.findByText(/We couldn't save this experiment/);
    fireEvent.click(screen.getByRole('button', { name: 'Save in this browser' }));
    await screen.findByText('Saved in this browser for this account. Not synced across devices.');
    expect(mocks.save.mock.calls[0][1].id).toBe(mocks.save.mock.calls[1][1].id);
  });
  it('keeps anonymous answers in memory and handles denied clipboard access', async () => {
    mocks.owner = null;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    render(<FirstSessionJourney onBrowse={vi.fn()} />);
    await personalSummary();
    expect(screen.queryByRole('button', { name: 'Save in this browser' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Copy summary' }));
    await screen.findByText('Copy was unavailable. You can select and copy the summary above.');
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it('confirms discarding personal text and cancels without losing answers', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<FirstSessionJourney onBrowse={vi.fn()} />);
    await personalSummary();
    fireEvent.click(screen.getByRole('button', { name: 'Close exercise' }));
    expect(screen.getByText('BLUE ORCHID SAMPLE 731')).toBeTruthy();
    expect(window.confirm).toHaveBeenCalled();
  });
  it('guards double submission and clears private state on account changes', async () => {
    let resolveSave!: (value: unknown) => void;
    mocks.save.mockImplementation(() => new Promise(resolve => { resolveSave = resolve; }));
    const { rerender } = render(<FirstSessionJourney onBrowse={vi.fn()} />);
    await personalSummary();
    const save = screen.getByRole('button', { name: 'Save in this browser' });
    fireEvent.click(save); fireEvent.click(save);
    expect(mocks.save).toHaveBeenCalledTimes(1);
    mocks.owner = 'b';
    rerender(<FirstSessionJourney onBrowse={vi.fn()} />);
    expect(screen.queryByText('BLUE ORCHID SAMPLE 731')).toBeNull();
    await act(async () => resolveSave({ ok: true, experiment: mocks.save.mock.calls[0][1] }));
    expect(screen.queryByText('Saved in this browser for this account. Not synced across devices.')).toBeNull();
  });
  it('distinguishes failed reads from empty history and ignores late list responses after sign-out', async () => {
    mocks.list.mockRejectedValueOnce(new Error('unavailable'));
    const { rerender } = render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saved experiments in this browser' }));
    await screen.findByText("We couldn't open saved experiments. Try again.");
    expect(screen.queryByText('No saved experiments in this browser for this account yet.')).toBeNull();
    let resolveList!: (value: unknown) => void;
    mocks.list.mockImplementation(() => new Promise(resolve => { resolveList = resolve; }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    mocks.owner = null;
    rerender(<FirstSessionJourney onBrowse={vi.fn()} />);
    await act(async () => resolveList({ experiments: [], unreadableCount: 9 }));
    expect(screen.queryByText('Some saved experiments could not be opened.')).toBeNull();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Try a worked example' })).toBeTruthy());
  });
});
