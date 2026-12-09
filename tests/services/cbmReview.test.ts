import { describe, expect, it } from 'vitest';
import {
  buildExerciseReviewInput,
  isAcceptableReviewOutput,
  REVIEW_OUTPUT_BANNED_PATTERNS,
} from '@/services/cbmService';
import { cbmWeeklyReviewSchema } from '@/services/ai/wizardSchemas';
import type { CbmSession, ExerciseReviewOutput } from '@/types';

function makeSession(overrides: Partial<CbmSession> = {}): CbmSession {
  return {
    id: 'session-1',
    completionId: 'completion-1',
    userId: 'anon',
    sessionNumber: 1,
    phase: 1,
    trials: [
      { scenarioId: 's1', quadrant: 'UL', selectedType: 'threat', responseTimeMs: 100, timestamp: 1 },
      { scenarioId: 's2', quadrant: 'UR', selectedType: 'neutral', responseTimeMs: 100, timestamp: 2 },
      { scenarioId: 's3', quadrant: 'LL', selectedType: 'growth', responseTimeMs: 100, timestamp: 3 },
    ],
    accuracyScore: 0.5,
    quadrantScores: {
      UL: { flexScore: 0, trialCount: 1 },
      UR: { flexScore: 0.5, trialCount: 1 },
      LL: { flexScore: 1, trialCount: 1 },
      LR: { flexScore: 0, trialCount: 0 },
    },
    createdAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('buildExerciseReviewInput', () => {
  it('maps threat/neutral/growth to cautious/neutral/alternative from trials', () => {
    const input = buildExerciseReviewInput([makeSession()]);

    expect(input.reviewKind).toBe('four_session_exercise_review');
    expect(input.sessions[0]).toMatchObject({
      sessionId: 'session-1',
      completedAt: '2026-12-01T10:00:00.000Z',
      completedScenarioCount: 3,
      choiceCounts: { cautious: 1, neutral: 1, alternative: 1 },
    });
  });

  it('counts trials, not accuracy scores', () => {
    const session = makeSession({
      trials: [
        { scenarioId: 's1', quadrant: 'UL', selectedType: 'growth', responseTimeMs: 1, timestamp: 1 },
        { scenarioId: 's2', quadrant: 'UL', selectedType: 'growth', responseTimeMs: 1, timestamp: 2 },
      ],
      accuracyScore: 0.1,
    });

    expect(buildExerciseReviewInput([session]).sessions[0].choiceCounts)
      .toEqual({ cautious: 0, neutral: 0, alternative: 2 });
  });

  it('omits empty and whitespace-only reflections but preserves real text verbatim', () => {
    const [empty, whitespace, real] = buildExerciseReviewInput([
      makeSession({ id: 'a', reflectionText: '' }),
      makeSession({ id: 'b', reflectionText: '   \n ' }),
      makeSession({ id: 'c', reflectionText: 'I noticed I assume the worst.  Punctuation stays!' }),
    ]).sessions;

    expect(empty).not.toHaveProperty('optionalReflection');
    expect(whitespace).not.toHaveProperty('optionalReflection');
    expect(real.optionalReflection).toBe('I noticed I assume the worst.  Punctuation stays!');
  });

  it('exposes no trend, quadrant score, mean or hardest-scenario fields', () => {
    const serialized = JSON.stringify(buildExerciseReviewInput([makeSession()]));

    for (const forbidden of ['trend', 'quadrantScores', 'mean', 'hardest', 'accuracyScore', 'persistentBias']) {
      expect(serialized).not.toContain(forbidden);
    }
  });

  it('keeps explicit zeros for a session with no trials', () => {
    const input = buildExerciseReviewInput([makeSession({ trials: [] })]);

    expect(input.sessions[0].completedScenarioCount).toBe(0);
    expect(input.sessions[0].choiceCounts).toEqual({ cautious: 0, neutral: 0, alternative: 0 });
  });
});

describe('isAcceptableReviewOutput', () => {
  const neutral: ExerciseReviewOutput = {
    summary: 'You selected a mix of cautious, neutral and alternative interpretations across these sessions.',
    observation: 'Cautious selections appeared in more than one domain.',
    reflectionQuestion: 'What evidence would help you tell these explanations apart?',
  };

  it('accepts neutral observational text', () => {
    expect(isAcceptableReviewOutput(neutral)).toBe(true);
  });

  it('accepts an output with only the required summary', () => {
    expect(isAcceptableReviewOutput({ summary: neutral.summary })).toBe(true);
  });

  it.each([
    'Your personality type is cautious.',
    'This pattern suggests a diagnosis of anxiety.',
    'Your bias reveals a persistent negative bias.',
    'You are an overly cautious person.',
    'Your flexibility score indicates low openness.',
    'These results show a disorder.',
  ])('rejects trait or diagnostic claim: %s', (summary) => {
    expect(isAcceptableReviewOutput({ ...neutral, summary })).toBe(false);
  });

  it('rejects a banned claim in an optional field too', () => {
    expect(isAcceptableReviewOutput({ ...neutral, observation: 'Your score shows inflexibility.' })).toBe(false);
  });

  it('rejects empty or whitespace-only text', () => {
    expect(isAcceptableReviewOutput({ summary: '   ' })).toBe(false);
    expect(isAcceptableReviewOutput({ summary: neutral.summary, observation: '' })).toBe(false);
  });

  it('rejects null and undefined', () => {
    expect(isAcceptableReviewOutput(null)).toBe(false);
    expect(isAcceptableReviewOutput(undefined)).toBe(false);
  });

  it('keeps every banned pattern documented and non-empty', () => {
    for (const pattern of REVIEW_OUTPUT_BANNED_PATTERNS) {
      expect(pattern.source.length).toBeGreaterThan(0);
    }
  });
});

describe('cbmWeeklyReviewSchema', () => {
  it('accepts the companion output contract', () => {
    const parsed = cbmWeeklyReviewSchema.safeParse({
      summary: 'You selected mostly neutral interpretations in these sessions; no conclusion follows from that.',
      reflectionQuestion: 'Which explanation would you like more evidence for?',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an oversized summary', () => {
    const parsed = cbmWeeklyReviewSchema.safeParse({ summary: 'x'.repeat(401) });
    expect(parsed.success).toBe(false);
  });

  it('rejects the legacy review shape (old stored rows must not be cast)', () => {
    const legacy = {
      trendSummary: 'Older stored text that used to be displayed.',
      hardestScenarioReflection: 'No single scenario was identified as hardest in these sessions.',
      microExperiment: 'Consider what evidence would help distinguish different interpretations.',
      dominantQuadrant: 'UL',
      growingEdge: 'Not enough information to name a specific area.',
    };
    expect(cbmWeeklyReviewSchema.safeParse(legacy).success).toBe(false);
  });
});
