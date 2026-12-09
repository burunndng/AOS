import { describe, expect, it } from 'vitest';
import type { CbmSession, Quadrant } from '../../types';
import {
  computeChoiceCounts,
  computeQuadrantReviewTrend,
  computeReviewTrend,
} from '../cbmService';

const QUADRANTS: Quadrant[] = ['UL', 'UR', 'LL', 'LR'];

function session(score: number, types: Array<'threat' | 'neutral' | 'growth'> = ['threat']): CbmSession {
  const quadrantScores = Object.fromEntries(QUADRANTS.map(q => [q, { flexScore: score, trialCount: types.length }])) as CbmSession['quadrantScores'];
  return {
    id: `s-${Math.random()}`,
    userId: 'user-1',
    sessionNumber: 1,
    phase: 1,
    trials: types.map((selectedType, i) => ({
      scenarioId: `sc-${i}`,
      quadrant: QUADRANTS[i % 4],
      selectedType,
      responseTimeMs: 100,
      timestamp: i,
    })),
    accuracyScore: score,
    quadrantScores,
    createdAt: new Date().toISOString(),
  };
}

describe('CBM review data is computed, not fabricated', () => {
  it('counts real option selections', () => {
    const sessions = [session(0.5, ['threat', 'neutral', 'growth', 'growth'])];
    expect(computeChoiceCounts(sessions)).toEqual({ threat: 1, neutral: 1, growth: 2 });
  });

  it('omits trends when there are fewer than eight sessions', () => {
    const sessions = Array.from({ length: 7 }, () => session(0.9));
    expect(computeReviewTrend(sessions)).toBeUndefined();
    expect(computeQuadrantReviewTrend(sessions, 'UL')).toBeUndefined();
  });

  it('derives a trend by comparing halves of real sessions', () => {
    const sessions = [
      ...Array.from({ length: 4 }, () => session(0.2)),
      ...Array.from({ length: 4 }, () => session(0.8)),
    ];
    expect(computeReviewTrend(sessions)).toBe('up');
    expect(computeQuadrantReviewTrend(sessions, 'UL')).toBe('up');
  });

  it('reports a flat trend only when measured halves are similar', () => {
    const sessions = Array.from({ length: 8 }, () => session(0.5));
    expect(computeReviewTrend(sessions)).toBe('stable');
  });
});
