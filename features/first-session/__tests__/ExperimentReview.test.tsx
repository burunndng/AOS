import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExperimentReview from '../ExperimentReview';
import { emptyAnswers, outcomes, type FirstSessionExperiment } from '../model';

const original: FirstSessionExperiment = {
  version: 1, id: 'd93e9742-8128-4b49-b640-94a32e66ef6b', ownerId: 'a',
  createdAt: '2026-12-09T12:00:00.000Z', updatedAt: '2026-12-09T12:00:00.000Z',
  answers: { ...emptyAnswers, situation: 'A meeting', prediction: 'I might be interrupted.', smallTest: 'Observe a question.', evidence: 'Notice the response.' },
};
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('experiment return visit', () => {
  it.each(outcomes)('saves $value without changing original answers or forcing a conclusion', async ({ value, label }) => {
    const onSave = vi.fn(async () => true);
    render(<ExperimentReview experiment={original} onSave={onSave} onBack={vi.fn()} />);
    expect(screen.getByText('I might be interrupted.')).toBeTruthy();
    expect(screen.getByText('Observe a question.')).toBeTruthy();
    expect((screen.getByLabelText('No conclusion selected') as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByLabelText(label));
    fireEvent.change(screen.getByLabelText('What happened?'), { target: { value: 'A short response.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save outcome in this browser' }));
    await screen.findByText('Outcome saved in this browser. Not synced across devices.');
    const saved = onSave.mock.calls[0][0];
    expect(saved.id).toBe(original.id);
    expect(saved.createdAt).toBe(original.createdAt);
    expect(saved.answers).toEqual(original.answers);
    expect(saved.review).toMatchObject({ outcome: value, whatHappened: 'A short response.', reflection: '' });
  });
  it('retains answers after failed save and permits saving without an outcome choice', async () => {
    const onSave = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(<ExperimentReview experiment={original} onSave={onSave} onBack={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('What do you make of it now?'), { target: { value: 'Still unsure.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save outcome in this browser' }));
    await screen.findByText(/We couldn't save this outcome/);
    expect((screen.getByLabelText('What do you make of it now?') as HTMLTextAreaElement).value).toBe('Still unsure.');
    fireEvent.click(screen.getByRole('button', { name: 'Save outcome in this browser' }));
    await screen.findByText('Outcome saved in this browser. Not synced across devices.');
    expect(onSave.mock.calls[1][0].review.outcome).toBeUndefined();
  });
  it('reopens saved responses and confirms before discarding unsaved changes', () => {
    const onBack = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<ExperimentReview experiment={{ ...original, review: { whatHappened: 'No meeting yet.', reflection: '', outcome: 'not_tried', recordedAt: original.updatedAt } }} onSave={vi.fn()} onBack={onBack} />);
    expect((screen.getByLabelText("I haven't tried it yet.") as HTMLInputElement).checked).toBe(true);
    fireEvent.change(screen.getByLabelText('What happened?'), { target: { value: 'Changed.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Back to saved experiments' }));
    expect(onBack).not.toHaveBeenCalled();
  });
});
