// services/keganService.ts
// New hybrid Kegan assessment AI functions (Phase 2 architecture)

import { z } from 'zod';
import { callGrokThenAIJson, generateText } from './ai/aiCore';
import { keganScoringSchema } from './ai/wizardSchemas';
import { KeganForcedChoiceAnswer, KeganDilemmaSetup, KeganInterpretation } from '../types';

/**
 * Generate 3 resolution options from a user-supplied one-sentence dilemma.
 * Options are calibrated to Stage 3, Stage 4, and Stage 5 meaning-making structures.
 */
export async function generateKeganDilemmaOptions(dilemma: string): Promise<string[]> {
  const fallback = [
    "Prioritize the relationship — find a way to accommodate others' needs even if it costs you something.",
    'Hold your boundary — communicate your values clearly and let the chips fall where they may.',
    'Reframe the dilemma itself — explore whether the tension reveals a deeper assumption worth questioning.',
  ];

  const prompt = `You are a developmental psychologist trained in Robert Kegan's constructive-developmental theory.

A user has described this dilemma in one sentence:
"${dilemma}"

Generate exactly 3 resolution options that represent different developmental meaning-making structures:
1. A Stage 3 (Socialized Mind) resolution — prioritizes relational harmony, others' approval, belonging. The person IS their relationships.
2. A Stage 4 (Self-Authored Mind) resolution — prioritizes internal values, personal boundaries, self-defined principles. The person HAS relationships but is not defined by them.
3. A Stage 5 (Self-Transforming Mind) resolution — holds the tension itself as generative, sees both perspectives as partial, seeks integration or reframe.

Each option should be 1–2 sentences, grounded in the specific dilemma, written in first person from the user's perspective.

Return JSON only:
{
  "options": [
    "Stage 3 option text",
    "Stage 4 option text",
    "Stage 5 option text"
  ]
}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`;

  const schema = z.object({ options: z.array(z.string()) });

  try {
    const result = await callGrokThenAIJson<{ options: string[] }>(
      'GenerateKeganDilemmaOptions',
      prompt,
      'qwen/qwen3-30b-a3b-instruct-2507',
      schema
    );
    if (result && Array.isArray(result.options) && result.options.length >= 3) {
      return result.options.slice(0, 3);
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Generate a personalized stress-test follow-up question based on the selected option.
 * If Stage 4 option: probe whether the boundary holds under emotional pressure.
 * If Stage 3 option: probe whether the person can access independent values.
 * If Stage 5 option: probe whether the integration is lived or merely conceptual.
 */
export async function generateKeganStressTest(
  dilemma: string,
  selectedOption: string
): Promise<string> {
  const fallback = 'How does that actually land with you — not as an idea, but as something you\'d live through?';

  const prompt = `You are a skilled developmental interviewer trained in the Subject-Object Interview method.

A user described this dilemma:
"${dilemma}"

They chose this resolution:
"${selectedOption}"

Your task: Generate ONE high-signal follow-up question that stress-tests this response.

Guidelines:
- If the response prioritizes harmony/approval/relationship preservation: probe whether the person can access an independent value or need that exists regardless of others' reactions.
- If the response asserts a clear personal boundary or value: probe whether that boundary holds when the emotional stakes rise — when someone they love is hurt, or when the cost becomes personal.
- If the response holds a "both/and" or reframe: probe whether this integration is a lived capacity or an intellectual position — what happens when the tension becomes acute and the reframe is unavailable?

The question should:
- Be specific to their actual dilemma and chosen option
- Create emotional and situational pressure, not just conceptual challenge
- Be one focused question (not a compound question)
- Feel curious and clinically honest, not leading

Return ONLY the question as plain text. No explanation, no JSON.`;

  try {
    return (await generateText(prompt)).trim();
  } catch {
    return fallback;
  }
}

/**
 * Analyze the full session and return a scored interpretation.
 */
export async function analyzeKeganSession(
  forcedChoiceAnswers: KeganForcedChoiceAnswer[],
  dilemmaSetup: KeganDilemmaSetup,
  stressTestResponse: string
): Promise<KeganInterpretation> {
  const fallback: KeganInterpretation = {
    centerOfGravityLabel: 'The Self-Authored Mind',
    numericScore: 3.5,
    subjectObjectMap: {
      subjectTo: 'Internal value system — your principles feel self-evident rather than chosen, making it difficult to examine them from outside.',
      objectTo: 'Relational expectations — you can observe and reflect on what others want from you rather than being automatically shaped by it.',
    },
    domainSplit: 'Assessment data was insufficient for high-confidence domain differentiation. Your responses suggest reasonable integration across contexts.',
    growthEdge: 'Consider exploring where your internal framework itself might be partial — where your certainty about your own values might be limiting your capacity to learn from perspectives that challenge them.',
  };

  const forcedChoiceContext = forcedChoiceAnswers.map((a, i) =>
    `Q${i + 1} (${a.questionDomain}): Chose ${a.chosenOption}`
  ).join('\n');

  const selectedOption = dilemmaSetup.generatedOptions[dilemmaSetup.selectedOptionIndex] ?? 'Option not recorded';

  const prompt = `You are a developmental psychologist expert in Robert Kegan's constructive-developmental theory and the Subject-Object Interview.

Analyze this hybrid assessment data to determine the person's developmental center of gravity.

## FRAMEWORK REFERENCE

**The Socialized Mind (Score 2.0–3.0):**
- Identity IS defined by relationships, group membership, external expectations
- Cannot step outside relationships to examine them objectively
- Approval and belonging are survival needs, not preferences
- Subject to: others' expectations, relational role-consciousness
- Object to: immediate impulses, perceptions

**Transition: Socialized to Self-Authored (Score 3.0–3.5):**
- Beginning to notice that external expectations conflict with emerging internal sense
- Can articulate own views but feels guilty or anxious asserting them
- Some capacity for self-reflection but identity still heavily relational

**The Self-Authored Mind (Score 3.5–4.5):**
- Has an internal compass, self-defined values, ideological system
- Can examine relationships objectively — has relationships rather than being them
- Can act against others' wishes when principles are at stake
- Subject to: own ideological system, self-authorship itself
- Object to: relationships, social roles, expectations

**Transition: Self-Authored to Self-Transforming (Score 4.5–4.8):**
- Notices own ideology as one system among many
- Can hold tension between competing value systems
- Self begins to be seen as socially constructed

**The Self-Transforming Mind (Score 4.8–5.0):**
- Can step back from own ideology and examine it as partial
- Holds contradictions and paradoxes as generative rather than threatening
- Seeks integration across seemingly opposing systems
- Subject to: dialectical process itself
- Object to: ideology, identity, self-authorship

## ASSESSMENT DATA

### Forced-Choice Responses (A = Socialized orientation, B = Self-Authored orientation):
${forcedChoiceContext}

### Personal Dilemma:
"${dilemmaSetup.userDilemma}"

### Chosen Resolution Strategy:
"${selectedOption}"

### Stress-Test Response:
"${stressTestResponse}"

## SCORING TASK

Evaluate:
1. **Forced-choice pattern**: Count A vs B choices across domains. More A = Socialized orientation; more B = Self-Authored orientation. But look for domain variation.
2. **Dilemma setup**: What does the chosen option reveal about meaning-making structure?
3. **Stress-test response**: This is highest signal. Under pressure, what is the person subject to? What can they make object?

Produce a nuanced scoring that reflects the center of gravity, not the aspirational self-presentation.

Return this JSON exactly:
{
  "centerOfGravityLabel": "The Self-Authored Mind",
  "numericScore": 3.8,
  "subjectObjectMap": {
    "subjectTo": "Your own internal value framework — it feels self-evident rather than chosen, making it hard to question it from outside.",
    "objectTo": "Others' expectations and social roles — you can observe and reflect on relational pressure without being automatically controlled by it."
  },
  "domainSplit": "Your responses show stronger self-authorship in professional contexts (where your values are well-tested) and more socialized orientation in intimate relationships (where approval still carries significant weight).",
  "growthEdge": "The edge of your current development involves noticing where your own internal framework might be partial. When your certainty about your values creates rigidity rather than clarity, that's the invitation. Two practices that serve this: (1) deliberately seek perspectives that challenge your framework and stay curious rather than defensive; (2) practice noticing the difference between a value you've genuinely examined and a rule you've inherited and called your own."
}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`;

  const result = await callGrokThenAIJson<KeganInterpretation>(
    'AnalyzeKeganSession',
    prompt,
    'qwen/qwen3-30b-a3b-instruct-2507',
    keganScoringSchema
  ).catch((err: unknown) => {
    console.error('[KeganService] analyzeKeganSession AI failed:', err);
    throw err;
  });
  // result is null only on Zod validation mismatch — use fallback (still an AI call, just malformed)
  if (!result) {
    console.error('[KeganService] analyzeKeganSession: AI returned invalid schema, using fallback');
    return fallback;
  }
  return result;
}
