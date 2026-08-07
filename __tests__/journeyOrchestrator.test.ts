import { describe, it, expect } from 'vitest';
import {
  selectDailyAction,
  buildNextDayPlan,
  normalizeJourneyState,
  EMPTY_JOURNEY,
  JOURNEY_WINDOW_DAYS,
  ADVERSE_LOOKBACK_DAYS,
  isoAddDays,
  withinWindow,
} from '../services/journeyOrchestrator';
import type { JourneyInputs } from '../services/journeyOrchestrator';
import type { AllPractice, IntegratedInsight, ModuleKey, Practice } from '../types';

const TODAY = '2026-08-07';

function makePractice(partial: Partial<Practice> & { id: string; name: string; module: ModuleKey }): AllPractice {
  return {
    id: partial.id,
    name: partial.name,
    description: 'desc',
    why: 'why',
    evidence: 'evidence',
    timePerWeek: partial.timePerWeek ?? 30,
    roi: 'HIGH',
    difficulty: 'Low',
    affectsSystem: [],
    how: ['step'],
    isCustom: true,
    module: partial.module,
  } as AllPractice;
}

function makeInsight(partial: Partial<IntegratedInsight>): IntegratedInsight {
  return {
    id: 'ins-1',
    mindToolType: 'IFS Session',
    mindToolSessionId: 's1',
    mindToolName: 'IFS Session',
    mindToolReport: 'report',
    mindToolShortSummary: 'summary',
    detectedPattern: 'people-pleasing under stress',
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    dateCreated: TODAY,
    status: 'pending',
    ...partial,
  } as IntegratedInsight;
}

function baseInputs(overrides: Partial<JourneyInputs> = {}): JourneyInputs {
  return {
    practiceStack: [],
    integratedInsights: [],
    completionHistory: {},
    today: TODAY,
    ...overrides,
  };
}

describe('resolveSafetyMode / safety constraints', () => {
  const stack = [
    makePractice({ id: 'shadow-1', name: 'Shadow Journal', timePerWeek: 60, module: 'shadow' }),
    makePractice({ id: 'body-1', name: 'Breathwork', timePerWeek: 20, module: 'body' }),
    makePractice({ id: 'mind-1', name: 'Mindfulness', timePerWeek: 15, module: 'mind' }),
  ];

  it('forces rest on high crisis level', () => {
    const decision = selectDailyAction(baseInputs({ practiceStack: stack, crisisLevel: 'high' }));
    expect(decision.safetyMode).toBe('rest');
    expect(decision.practiceId).toBeNull();
    expect(decision.source).toBe('safety');
  });

  it('forces rest when a recent adverse flag exists', () => {
    const decision = selectDailyAction(baseInputs({ practiceStack: stack, recentAdverseCount: 1 }));
    expect(decision.safetyMode).toBe('rest');
    expect(decision.practiceId).toBeNull();
  });

  it('grounds (body/spirit only) on concern level', () => {
    const decision = selectDailyAction(baseInputs({ practiceStack: stack, crisisLevel: 'concern' }));
    expect(decision.safetyMode).toBe('grounding');
    expect(['body', 'spirit']).toContain(decision.module);
    expect(decision.practiceId).not.toBe('shadow-1');
    expect(decision.practiceId).not.toBe('mind-1');
  });

  it('rests on concern when no restorative practices exist in stack', () => {
    const shadowOnly = [makePractice({ id: 'shadow-1', name: 'Shadow Journal', module: 'shadow' })];
    const decision = selectDailyAction(baseInputs({ practiceStack: shadowOnly, crisisLevel: 'concern' }));
    expect(decision.safetyMode).toBe('rest');
    expect(decision.practiceId).toBeNull();
  });

  it('rests when the stack is empty', () => {
    const decision = selectDailyAction(baseInputs());
    expect(decision.practiceId).toBeNull();
    expect(decision.safetyMode).toBe('rest');
  });
});

describe('scoring behavior (normal mode)', () => {
  it('prefers a practice recommended by an unresolved insight', () => {
    const stack = [
      makePractice({ id: 'p-body', name: 'Breathwork', module: 'body' }),
      makePractice({ id: 'p-shadow', name: 'Shadow Journal', module: 'shadow' }),
    ];
    const insight = makeInsight({
      status: 'pending',
      suggestedShadowWork: [{ practiceId: 'p-shadow', practiceName: 'Shadow Journal', rationale: 'directly relevant' }],
    });
    const decision = selectDailyAction(baseInputs({ practiceStack: stack, integratedInsights: [insight] }));
    expect(decision.practiceId).toBe('p-shadow');
    expect(decision.source).toBe('unresolved-insight');
  });

  it('ignores insights already addressed', () => {
    const stack = [
      makePractice({ id: 'p-body', name: 'Breathwork', module: 'body' }),
      makePractice({ id: 'p-shadow', name: 'Shadow Journal', module: 'shadow' }),
    ];
    const insight = makeInsight({
      status: 'addressed',
      suggestedShadowWork: [{ practiceId: 'p-shadow', practiceName: 'Shadow Journal', rationale: 'x' }],
    });
    const decision = selectDailyAction(baseInputs({ practiceStack: stack, integratedInsights: [insight] }));
    expect(decision.practiceId).toBe('p-body');
  });

  it('prefers practices not completed today', () => {
    const stack = [
      makePractice({ id: 'p-a', name: 'Alpha', module: 'body' }),
      makePractice({ id: 'p-b', name: 'Beta', module: 'mind' }),
    ];
    const inputs = baseInputs({
      practiceStack: stack,
      completionHistory: { 'p-a': [TODAY] },
    });
    const decision = selectDailyAction(inputs);
    expect(decision.practiceId).toBe('p-b');
  });

  it('balances toward the least practiced module this week', () => {
    const stack = [
      makePractice({ id: 'p-body', name: 'Breathwork', module: 'body' }),
      makePractice({ id: 'p-mind', name: 'Mindfulness', module: 'mind' }),
    ];
    const inputs = baseInputs({
      practiceStack: stack,
      completionHistory: { 'p-body': ['2026-08-01', '2026-08-02', '2026-08-03', '2026-08-04', '2026-08-05'] },
    });
    const decision = selectDailyAction(inputs);
    expect(decision.practiceId).toBe('p-mind');
    expect(decision.source).toBe('balance');
  });

  it('avoids repeating yesterday\'s action', () => {
    const stack = [
      makePractice({ id: 'p-a', name: 'Alpha', module: 'body' }),
      makePractice({ id: 'p-b', name: 'Beta', module: 'mind' }),
    ];
    const inputs = baseInputs({ practiceStack: stack, yesterdayActionId: 'p-a' });
    const decision = selectDailyAction(inputs);
    expect(decision.practiceId).toBe('p-b');
  });

  it('prefers gentler practices at low capacity', () => {
    const stack = [
      makePractice({ id: 'p-heavy', name: 'Heavy', timePerWeek: 120, module: 'body' }),
      makePractice({ id: 'p-light', name: 'Light', timePerWeek: 15, module: 'body' }),
    ];
    const decision = selectDailyAction(baseInputs({ practiceStack: stack, capacity: 1 }));
    expect(decision.practiceId).toBe('p-light');
  });

  it('is deterministic: identical inputs yield identical decisions', () => {
    const stack = [
      makePractice({ id: 'p-a', name: 'Alpha', timePerWeek: 30 }),
      makePractice({ id: 'p-b', name: 'Beta', timePerWeek: 30 }),
    ];
    const inputs = baseInputs({ practiceStack: stack });
    expect(selectDailyAction(inputs)).toEqual(selectDailyAction(inputs));
  });

  it('ties break stably by practice id', () => {
    const stack = [
      makePractice({ id: 'p-b', name: 'Beta', timePerWeek: 30 }),
      makePractice({ id: 'p-a', name: 'Alpha', timePerWeek: 30 }),
    ];
    const decision = selectDailyAction(baseInputs({ practiceStack: stack }));
    expect(decision.practiceId).toBe('p-a');
  });
});

describe('buildNextDayPlan', () => {
  it('plans for tomorrow with the same deterministic rules', () => {
    const stack = [makePractice({ id: 'p-a', name: 'Alpha', module: 'body' })];
    const plan = buildNextDayPlan(baseInputs({ practiceStack: stack }));
    expect(plan.date).toBe('2026-08-08');
    expect(plan.practiceId).toBe('p-a');
  });

  it('avoids repeating today\'s action tomorrow', () => {
    const stack = [
      makePractice({ id: 'p-a', name: 'Alpha', module: 'body' }),
      makePractice({ id: 'p-b', name: 'Beta', module: 'mind' }),
    ];
    const plan = buildNextDayPlan(baseInputs({
      practiceStack: stack,
      yesterdayActionId: 'p-a',
    }));
    expect(plan.practiceId).toBe('p-b');
  });
});

describe('normalizeJourneyState', () => {
  it('returns EMPTY_JOURNEY for null/garbage', () => {
    expect(normalizeJourneyState(null, TODAY)).toEqual(EMPTY_JOURNEY);
    expect(normalizeJourneyState('garbage', TODAY)).toEqual(EMPTY_JOURNEY);
    expect(normalizeJourneyState({ days: 'nope' }, TODAY)).toEqual(EMPTY_JOURNEY);
    expect(normalizeJourneyState({}, TODAY)).toEqual(EMPTY_JOURNEY);
  });

  it('trims to the 7-day window and sorts descending', () => {
    const days = Array.from({ length: 9 }, (_, i) => ({
      date: isoAddDays(TODAY, i - 8),
      reflections: [],
      adverseCount: 0,
    }));
    const state = normalizeJourneyState({ version: 1, days }, TODAY);
    expect(state.days).toHaveLength(JOURNEY_WINDOW_DAYS);
    expect(state.days[0].date).toBe(TODAY);
    expect(state.days[state.days.length - 1].date).toBe(isoAddDays(TODAY, -(JOURNEY_WINDOW_DAYS - 1)));
  });

  it('recomputes adverseCount and drops invalid days', () => {
    const state = normalizeJourneyState({
      version: 1,
      days: [
        { date: TODAY, reflections: [{ id: 'r1', date: TODAY, adverse: true }] },
        { date: 'not-a-date', reflections: [] },
        { date: 'garbage' },
      ],
    }, TODAY);
    expect(state.days).toHaveLength(1);
    expect(state.days[0].adverseCount).toBe(1);
  });

  it('keeps adverse days within the 7-day window even when outside the 2-day lookback', () => {
    const oldAdverse = isoAddDays(TODAY, -(ADVERSE_LOOKBACK_DAYS + 1));
    const state = normalizeJourneyState({
      version: 1,
      days: [
        { date: oldAdverse, reflections: [{ id: 'r-old', date: oldAdverse, adverse: true }] },
      ],
    }, TODAY);
    // Day survives the 7-day window (it is a consultable record);
    // the 2-day lookback is applied at query time (recentAdverseCount).
    expect(state.days).toHaveLength(1);
    expect(state.days[0].adverseCount).toBe(1);
  });

  it('window helper agrees with orchestration constants', () => {
    expect(withinWindow(TODAY, TODAY, ADVERSE_LOOKBACK_DAYS)).toBe(true);
    expect(withinWindow(isoAddDays(TODAY, -1), TODAY, ADVERSE_LOOKBACK_DAYS)).toBe(true);
    expect(withinWindow(isoAddDays(TODAY, -2), TODAY, ADVERSE_LOOKBACK_DAYS)).toBe(false);
  });
});
