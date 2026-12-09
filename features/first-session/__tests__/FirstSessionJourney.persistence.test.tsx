import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fixtures = vi.hoisted(() => ({ owner: 'a' as string | null, data: new Map<string, unknown>() }));
vi.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ user: fixtures.owner ? { id: fixtures.owner } : null }) }));
vi.mock('localforage', () => ({ default: { createInstance: () => ({
  getItem: async (key: string) => structuredClone(fixtures.data.get(key) ?? null),
  setItem: async (key: string, value: unknown) => { fixtures.data.set(key, structuredClone(value)); return value; },
  removeItem: async (key: string) => { fixtures.data.delete(key); },
}) } }));
import FirstSessionJourney from '../FirstSessionJourney';

beforeEach(() => { fixtures.owner = 'a'; fixtures.data.clear(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('first-session save/reload/return integration', () => {
  it('reopens the real local record, saves an optional outcome and isolates account B without network calls', async () => {
    const network = vi.fn().mockRejectedValue(new Error('Network must not be used'));
    vi.stubGlobal('fetch', network);
    const first = render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Use my own situation' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'BLUE ORCHID SAMPLE 731' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'An interruption.' } });
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: i === 4 ? 'See my summary' : 'Continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save in this browser' }));
    await screen.findByText('Saved in this browser for this account. Not synced across devices.');
    first.unmount();
    const returned = render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saved experiments in this browser' }));
    fireEvent.click(await screen.findByRole('button', { name: /BLUE ORCHID SAMPLE 731/ }));
    fireEvent.change(screen.getByLabelText('What happened?'), { target: { value: 'Not yet.' } });
    fireEvent.click(screen.getByLabelText("I haven't tried it yet."));
    fireEvent.click(screen.getByRole('button', { name: 'Save outcome in this browser' }));
    await screen.findByText('Outcome saved in this browser. Not synced across devices.');
    returned.unmount();
    fixtures.owner = 'b';
    const secondAccount = render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saved experiments in this browser' }));
    await screen.findByText('No saved experiments in this browser for this account yet.');
    expect(screen.queryByText('BLUE ORCHID SAMPLE 731')).toBeNull();
    secondAccount.unmount();
    fixtures.owner = 'a';
    render(<FirstSessionJourney onBrowse={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saved experiments in this browser' }));
    fireEvent.click(await screen.findByRole('button', { name: /BLUE ORCHID SAMPLE 731/ }));
    expect((screen.getByLabelText('What happened?') as HTMLTextAreaElement).value).toBe('Not yet.');
    expect((screen.getByLabelText("I haven't tried it yet.") as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText('An interruption.')).toBeTruthy();
    expect(fixtures.data.get('wizard-sessions:a')).toHaveLength(1);
    expect(network).not.toHaveBeenCalled();
  });
});
