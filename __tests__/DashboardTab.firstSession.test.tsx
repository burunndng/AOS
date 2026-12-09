import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('../contexts/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../components/shared/ExtendedOnboarding', () => ({ default: () => null }));
import DashboardTab from '../components/tabs/DashboardTab';
afterEach(cleanup);

describe('dashboard first useful journey', () => {
  it('puts the example before AI generation and opens the real example', async () => {
    render(<DashboardTab openGuidedPracticeGenerator={vi.fn()} setActiveTab={vi.fn()} />);
    const example = await screen.findByRole('button', { name: 'Try a worked example' }, { timeout: 10000 });
    const generate = screen.getByRole('button', { name: 'Generate Custom Practice (AI)' });
    expect(example.compareDocumentPosition(generate) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(example);
    expect(screen.getByText(/Alex often has ideas/)).toBeTruthy();
  });
  it('opens personal mode and preserves framework browsing and the generator callback', async () => {
    const browse = vi.fn(); const generate = vi.fn();
    render(<DashboardTab openGuidedPracticeGenerator={generate} setActiveTab={browse} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Explore all practices' }));
    expect(browse).toHaveBeenCalledWith('browse');
    fireEvent.click(screen.getByRole('button', { name: 'Browse All Practices' }));
    expect(browse).toHaveBeenCalledWith('browse');
    fireEvent.click(screen.getByRole('button', { name: 'Generate Custom Practice (AI)' }));
    expect(generate).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Use my own situation' }));
    expect(screen.getByLabelText('What situation would you like to explore?')).toBeTruthy();
  });
});
