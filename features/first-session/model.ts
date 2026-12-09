import { z } from 'zod';

export const EXPERIMENT_TYPE = 'first-session-experiment';
export const MAX_ANSWER_LENGTH = 2000;
const text = z.string().max(MAX_ANSWER_LENGTH);
const requiredText = text.refine(value => value.trim().length > 0, 'Add a few words before continuing.');

export const answersSchema = z.object({
  situation: requiredText,
  prediction: requiredText,
  alternatives: text,
  smallTest: text,
  evidence: text,
  takeaway: text,
});
export type FirstSessionAnswers = z.infer<typeof answersSchema>;
export type AnswerKey = keyof FirstSessionAnswers;

export const steps = [
  { key: 'situation', label: 'Situation' },
  { key: 'prediction', label: 'Prediction' },
  { key: 'alternatives', label: 'Alternatives' },
  { key: 'smallTest', label: 'Small test' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'takeaway', label: 'Takeaway' },
] as const satisfies ReadonlyArray<{ key: AnswerKey; label: string }>;

export const emptyAnswers: FirstSessionAnswers = {
  situation: '', prediction: '', alternatives: '', smallTest: '', evidence: '', takeaway: '',
};

export const outcomes = [
  { value: 'supported', label: 'It supported my expectation.' },
  { value: 'challenged', label: 'It challenged my expectation.' },
  { value: 'mixed', label: 'It was mixed or unclear.' },
  { value: 'not_tried', label: "I haven't tried it yet." },
  { value: 'stopped', label: "I don't want to continue this experiment." },
] as const;
export type ExperimentOutcome = typeof outcomes[number]['value'];

export const reviewSchema = z.object({
  whatHappened: text,
  reflection: text,
  outcome: z.enum(['supported', 'challenged', 'mixed', 'not_tried', 'stopped']).optional(),
  recordedAt: z.string().datetime(),
});

export const experimentSchema = z.object({
  version: z.literal(1),
  id: z.string().uuid(),
  ownerId: z.string().min(1).max(200),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  answers: answersSchema,
  review: reviewSchema.optional(),
});
export type FirstSessionExperiment = z.infer<typeof experimentSchema>;

export function formatSummary(answers: FirstSessionAnswers): string {
  return steps.map(({ key, label }) => `${label}\n${answers[key] || 'Not added'}`).join('\n\n');
}
