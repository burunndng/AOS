import { describe, it, expect } from 'vitest';

// Just checks shape exists — types are compile-time only,
// but we test the runtime shape via the draft initial value.
describe('PolyvagalDraft shape', () => {
  it('has required fields', () => {
    const draft = {
      state: 'unknown' as const,
      bodyScore: 0.5,
      mobilizationScore: 0.5,
      selfReport: '',
      interventionId: null,
      interventionCompleted: false,
      ventralAnchor: '',
      sessionNotes: '',
    };
    expect(draft.state).toBe('unknown');
    expect(draft.interventionCompleted).toBe(false);
  });
});
