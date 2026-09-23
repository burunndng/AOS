import { describe, it, expect } from 'vitest';
import { intelligentGuidanceSchema } from '../ai/wizardSchemas';

const validPayload = {
  synthesis: 'A steady widening of awareness across modules.',
  primaryFocus: 'Integration of shadow material into daily structure.',
  recommendations: {
    nextWizard: { type: 'shadow', name: 'Shadow Work', priority: 'high', confidence: 0.7, timing: 'this_week' },
    practiceChanges: {
      add: [{ practiceName: 'Morning Pages', reason: 'Ground the inquiry', priority: 'medium' }],
      remove: ['Unused breath practice'],
      modify: [{ practiceName: 'Meditation', suggestion: 'Shorten to 10 minutes' }],
    },
    stackBalance: { body: 40, mind: '30%', spirit: 20, shadow: 10 },
    predictiveAlerts: [],
  },
  reasoning: {
    whatINoticed: ['Observation one.', 'Observation two.'],
    howItConnects: ['Connection one.'],
  },
  cautions: ['Move gently.'],
  evidenceInsightIds: ['ins-1', 'ins-2'],
};

describe('intelligentGuidanceSchema', () => {
  it('accepts a full valid payload (numbers in stackBalance, optional fields present)', () => {
    expect(intelligentGuidanceSchema.safeParse(validPayload).success).toBe(true);
  });

  it('accepts a minimal payload (no nextWizard, no evidenceInsightIds, no whyThisMatters)', () => {
    const minimal = {
      synthesis: 'S.',
      primaryFocus: 'P.',
      recommendations: {},
      reasoning: { whatINoticed: ['A.'], howItConnects: [] },
      cautions: [],
    };
    expect(intelligentGuidanceSchema.safeParse(minimal).success).toBe(true);
  });

  it('rejects a payload missing required reasoning arrays (error case)', () => {
    const bad = { ...validPayload, reasoning: { whyThisMatters: [] } };
    const result = intelligentGuidanceSchema.safeParse(bad);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(i => i.path.join('.') === 'reasoning.whatINoticed')).toBe(true);
    }
  });
});
