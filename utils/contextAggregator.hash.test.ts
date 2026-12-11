import { describe, expect, it } from 'vitest';
import type { IntelligenceContext } from '../types';
import { hashContext } from './contextAggregator';

const context = (practiceNotes: Record<string, string> = {}): IntelligenceContext => ({
  currentPracticeStack: [],
  practiceNotes,
  completionHistory: [],
  wizardSessions: [],
  integratedInsights: [],
  pendingPatterns: [],
  developmentalStage: undefined,
  attachmentStyle: undefined,
  primaryChallenges: [],
});

describe('hashContext', () => {
  it('changes when practice notes change but collection sizes remain the same', () => {
    expect(hashContext(context({ practice: 'calm' }))).not.toBe(
      hashContext(context({ practice: 'tense' }))
    );
  });

  it('changes when user profile inputs change', () => {
    expect(hashContext(context(), { experienceLevel: 'beginner' } as any)).not.toBe(
      hashContext(context(), { experienceLevel: 'advanced' } as any)
    );
  });

  it('returns the same key for the same context and profile', () => {
    const profile = { experienceLevel: 'intermediate' } as any;
    expect(hashContext(context({ practice: 'calm' }), profile)).toBe(
      hashContext(context({ practice: 'calm' }), profile)
    );
  });
});
