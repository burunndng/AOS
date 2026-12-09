import { describe, expect, it } from 'vitest';
import { answersSchema, emptyAnswers, experimentSchema, formatSummary, steps } from '../model';

const answers = { ...emptyAnswers, situation: ' A meeting\nwith Alex. ', prediction: 'I might be interrupted.' };
const record = {
  version: 1, id: 'd93e9742-8128-4b49-b640-94a32e66ef6b', ownerId: 'account-a',
  createdAt: '2026-12-09T12:00:00.000Z', updatedAt: '2026-12-09T12:00:00.000Z', answers,
};

describe('first-session contracts', () => {
  it('orders the actual six steps', () => {
    expect(steps.map(step => step.key)).toEqual(['situation', 'prediction', 'alternatives', 'smallTest', 'evidence', 'takeaway']);
  });
  it('preserves exact wording and permits empty optional answers', () => {
    expect(answersSchema.parse(answers)).toEqual(answers);
    expect(formatSummary(answers)).toContain(' A meeting\nwith Alex. ');
    expect(formatSummary(answers)).toContain('Not added');
  });
  it('requires non-blank situation and prediction without requiring length', () => {
    expect(answersSchema.safeParse({ ...answers, situation: '  ' }).success).toBe(false);
    expect(answersSchema.safeParse({ ...answers, prediction: '\n' }).success).toBe(false);
    expect(answersSchema.safeParse({ ...answers, situation: 'X', prediction: 'Y' }).success).toBe(true);
  });
  it('bounds every field at 2000 characters', () => {
    for (const { key } of steps) {
      expect(answersSchema.safeParse({ ...answers, [key]: 'x'.repeat(2000) }).success).toBe(true);
      expect(answersSchema.safeParse({ ...answers, [key]: 'x'.repeat(2001) }).success).toBe(false);
    }
  });
  it('rejects unsupported versions, invalid ids, timestamps and oversized review text', () => {
    expect(experimentSchema.safeParse(record).success).toBe(true);
    for (const invalid of [{ version: 2 }, { id: 'invalid' }, { createdAt: 'yesterday' }, { updatedAt: 'invalid' }]) {
      expect(experimentSchema.safeParse({ ...record, ...invalid }).success).toBe(false);
    }
    expect(experimentSchema.safeParse({ ...record, review: { whatHappened: 'x'.repeat(2001), reflection: '', recordedAt: record.updatedAt } }).success).toBe(false);
  });
});
