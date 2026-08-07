import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TrackerTab from '../components/tabs/TrackerTab';
import type { AllPractice, ModuleKey } from '../types';
import type { JourneyDecision } from '../services/journeyOrchestrator';

const TODAY = '2026-08-07';

function makePractice(id: string, name: string, module: ModuleKey): AllPractice {
  return {
    id,
    name,
    description: 'desc',
    why: 'why',
    evidence: 'evidence',
    timePerWeek: 30,
    roi: 'HIGH',
    difficulty: 'Low',
    affectsSystem: [],
    how: ['step'],
    module,
  } as AllPractice;
}

const stack = [makePractice('p-body', 'Breathwork', 'body')];

function baseProps(overrides: Record<string, unknown> = {}) {
  return {
    practiceStack: stack,
    completedPractices: {},
    togglePracticeCompletion: vi.fn(),
    dailyNotes: {},
    updateDailyNote: vi.fn(),
    findModuleKey: (id: string) => (id === 'p-body' ? 'body' as ModuleKey : 'mind' as ModuleKey),
    ...overrides,
  };
}

const normalAction: JourneyDecision = {
  practiceId: 'p-body',
  practiceName: 'Breathwork',
  module: 'body',
  reason: 'Resonates with an unresolved pattern — "shallow breathing under stress"',
  source: 'unresolved-insight',
  safetyMode: 'normal',
  score: 60,
  timeEstimate: '30 min/week',
  date: TODAY,
};

const restAction: JourneyDecision = {
  practiceId: null,
  practiceName: 'Rest & Ground',
  module: 'body',
  reason: 'A day of rest and ground. The practice can wait.',
  source: 'safety',
  safetyMode: 'rest',
  score: -Infinity,
  date: TODAY,
};

describe('TrackerTab — Today\'s Action card', () => {
  it('renders the action card with practice name, reason and actions', () => {
    render(<TrackerTab {...baseProps({ todayAction: normalAction })} />);
    expect(screen.getByText(/Today['\u2019]s Action/)).toBeInTheDocument();
    expect(screen.getAllByText('Breathwork').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/unresolved pattern/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Begin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark Complete' })).toBeInTheDocument();
  });

  it('calls onBeginAction with the practice id', () => {
    const onBeginAction = vi.fn();
    render(<TrackerTab {...baseProps({ todayAction: normalAction, onBeginAction })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    expect(onBeginAction).toHaveBeenCalledWith('p-body');
  });

  it('calls onCompleteAction when marked complete', () => {
    const onCompleteAction = vi.fn();
    render(<TrackerTab {...baseProps({ todayAction: normalAction, onCompleteAction })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mark Complete' }));
    expect(onCompleteAction).toHaveBeenCalledTimes(1);
  });

  it('shows a completed state instead of the complete button once done', () => {
    render(<TrackerTab {...baseProps({ todayAction: normalAction, actionCompleted: true })} />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mark Complete' })).not.toBeInTheDocument();
  });

  it('renders a rest decision without a Begin button', () => {
    render(<TrackerTab {...baseProps({ todayAction: restAction })} />);
    expect(screen.getByText(/day of rest and ground/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Begin' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mark Complete' })).not.toBeInTheDocument();
  });

  it('renders without the card when no action is provided', () => {
    render(<TrackerTab {...baseProps()} />);
    expect(screen.queryByText(/Today['\u2019]s Action/)).not.toBeInTheDocument();
    expect(screen.getByText('Daily Tracker')).toBeInTheDocument();
  });
});
