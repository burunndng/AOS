// services/keganService.ts
// New hybrid Kegan assessment AI functions (Phase 2 architecture)

import { z } from 'zod';
import { callGrokThenAIJson, generateText } from './ai/aiCore';
import { keganScoringSchema } from './ai/wizardSchemas';
import { KeganForcedChoiceAnswer, KeganDilemmaSetup, KeganInterpretation } from '../types';

// Shared question data — kept here so the service can reconstruct option text from answers
export const KEGAN_FORCED_CHOICE_QUESTIONS = [
  { id: 'work-1', domain: 'Work', question: 'A leadership decision you made upsets people you care about. Which outcome feels worse?', optionA: 'The people I care about feel betrayed and begin to pull away.', optionB: 'I compromised my core integrity to keep the peace.' },
  { id: 'identity-1', domain: 'Identity', question: 'You receive harsh criticism from someone whose opinion matters to you.', optionA: "I feel deep shame — I worry I'm fundamentally flawed.", optionB: "I feel angry that their standards are being imposed on my work." },
  { id: 'values-1', domain: 'Values', question: 'You must choose between two deeply held values that genuinely conflict.', optionA: 'I feel frozen — I need others to help me decide which matters more.', optionB: "I feel torn but trust myself to decide based on what I've worked out." },
  { id: 'relationships-1', domain: 'Relationships', question: 'A close relationship requires you to change something core about yourself.', optionA: 'I feel I should change — this relationship helps define who I am.', optionB: 'I resist — losing that part of me would mean losing myself.' },
  { id: 'conflict-1', domain: 'Conflict', question: 'You are in a serious disagreement with someone you respect. What feels most important?', optionA: 'Finding a resolution that preserves the relationship and restores harmony.', optionB: 'Being fully honest about my position, even if the conflict deepens.' },
  { id: 'authority-1', domain: 'Authority', question: 'An expert or authority figure gives you guidance that contradicts your own judgment.', optionA: "I defer to their expertise — they probably know something I don't.", optionB: 'I weigh their view seriously but ultimately trust my own assessment.' },
  { id: 'failure-1', domain: 'Failure', question: 'You fail at something meaningful and others are aware of it. What dominates your inner experience?', optionA: "Worry about how others now see me — whether I've lost their respect.", optionB: 'Disappointment in myself measured against my own standards for the work.' },
  { id: 'identity-2', domain: 'Identity', question: "You are asked to take on a role that fits you perfectly — but it conflicts with your group's expectations.", optionA: "I hesitate — stepping outside the group's image of me feels disloyal.", optionB: "I pursue it — others' expectations don't define what I'm capable of becoming." },
  { id: 'values-2', domain: 'Values', question: "Your closest community holds a belief you've come to quietly disagree with.", optionA: "I keep my view private — risking the relationship isn't worth it.", optionB: "I find a way to speak it — holding a private truth I can't voice costs too much." },
];

/**
 * Generate 3 resolution options from a user-supplied one-sentence dilemma.
 * Options are calibrated to Stage 3, Stage 4, and Stage 5 meaning-making structures.
 */
export async function generateKeganDilemmaOptions(dilemma: string): Promise<string[]> {
  const fallback = [
    "I lean toward keeping the peace — even if I don't fully agree, damaging this relationship feels like a worse outcome than holding back what I really think.",
    "I need to be honest about where I actually stand, even if it creates friction. What matters is that I act from my own sense of what's right here.",
    "I want to understand why this tension feels so sharp — there might be an assumption underneath both options that's worth questioning before I commit to either path.",
  ];

  const prompt = `You are a developmental psychologist trained in Robert Kegan's constructive-developmental theory and the Subject-Object Interview.

A user has described this real-life dilemma:
"${dilemma}"

Generate exactly 3 resolution options — each written in first-person from the user's perspective, each grounded specifically in their dilemma.

**Stage 3 (Socialized Mind) option:**
The person's meaning-making is embedded in relationships and group membership. They experience external expectations as constitutive of identity, not just pressures to manage. The resolution prioritizes belonging, relational harmony, or avoiding the loss of approval. It doesn't feel like a "choice to accommodate" — it feels like the obviously right thing to do. Signs: decisions framed around what the relationship requires, identity language ("that's just not who I am"), difficulty tolerating the discomfort of disappointing someone important.

**Stage 4 (Self-Authored Mind) option:**
The person has an internal compass — a self-defined system of values and principles that can withstand relational pressure. They experience relationships as important but not identity-constituting. The resolution asserts a position derived from internalized principles, even at relational cost. They "have" the relationship rather than "being" it. Signs: reference to own values/standards as the ground for decision, ability to hold others' disappointment without being destabilized by it, clear sense of authorship.

**Stage 5 (Self-Transforming Mind) option:**
The person can step back from their own framework and see it as one perspective among many. They notice the tension itself as information — possibly revealing an assumption embedded in how the dilemma was framed. They don't automatically reach for a "win" on either side; they're curious about what the contradiction reveals. Signs: holding both sides with equal seriousness, interest in reframing the dilemma rather than resolving it, meta-awareness of their own interpretive lens.

Requirements:
- Options must be specific to THIS dilemma, not generic relationship/boundary templates
- Each option should feel like a genuinely different person saying it — different concerns, different language, different inner experience
- 1–2 sentences each, first person, present tense
- Do NOT label which stage each option represents

Return JSON only:
{
  "options": [
    "I need to preserve this relationship, so I'll go along with what they want even though part of me disagrees.",
    "I have to be honest about where I actually stand, even if it creates tension or disappointment.",
    "I wonder if there's something underneath both of these positions that I'm not seeing yet — some assumption I'm making about what has to happen."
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
    centerOfGravityLabel: 'Transitioning: Socialized to Self-Authored',
    numericScore: 3.2,
    subjectObjectMap: {
      subjectTo: 'Relational expectations and others\' approval — these still operate as a significant force shaping your decisions, often without feeling like an external pressure.',
      objectTo: 'Immediate impulses and surface reactions — you can observe and reflect on your first responses rather than acting directly from them.',
    },
    domainSplit: 'Assessment data was insufficient for confident domain differentiation. The overall pattern suggests an active transition between meaning-making structures.',
    growthEdge: 'The edge of growth right now involves noticing when a decision is being made by your relationships rather than by you. Practice asking: "What would I choose if I weren\'t worried about how this lands?" — not to dismiss others, but to find out what you actually think.',
  };

  const selectedOption = dilemmaSetup.generatedOptions[dilemmaSetup.selectedOptionIndex] ?? 'Option not recorded';

  const forcedChoiceDetail = forcedChoiceAnswers.map((a, i) => {
    const q = KEGAN_FORCED_CHOICE_QUESTIONS[i];
    if (!q) return `Q${i + 1} (${a.questionDomain}): Chose ${a.chosenOption}`;
    const chosenText = a.chosenOption === 'A' ? q.optionA : q.optionB;
    return `Q${i + 1} [${a.questionDomain}]: "${chosenText}"`;
  }).join('\n');

  const prompt = `You are a developmental psychologist expert in Robert Kegan's constructive-developmental theory and the Subject-Object Interview.

Analyze this hybrid assessment data to determine the person's developmental center of gravity.

## FRAMEWORK REFERENCE

**The Socialized Mind (Score 2.0–3.0):**
- Identity IS constituted by relationships and group membership — not just influenced by them
- Experiences others' expectations as the ground of selfhood, not as external pressures to manage
- Approval and belonging are identity needs, not preferences; their loss feels like self-annihilation
- Under pressure: defers, accommodates, or distances to preserve relational harmony
- Subject to: others' expectations, relational role, the need for approval
- Object to: immediate impulses, concrete perceptions

**Transition: Socialized → Self-Authored (Score 3.0–3.5):**
- Noticing that external expectations can conflict with an emerging internal sense of self
- Can articulate own views but feels significant guilt or anxiety when asserting them against group
- Identity still heavily relational; moments of self-assertion feel costly and require justification
- Some capacity for self-reflection but the internal system is not yet stable enough to anchor decisions

**The Self-Authored Mind (Score 3.5–4.5):**
- Has a self-generated internal compass: values, principles, ideology that feel genuinely self-owned
- Can step outside relationships and examine them — has relationships rather than being them
- Can act against others' wishes when own principles are at stake, without requiring their approval
- Under pressure: holds position, may feel the emotional pull but doesn't collapse into it
- Subject to: own ideological system (cannot yet see it as one system among many)
- Object to: relationships, social roles, others' expectations

**Transition: Self-Authored → Self-Transforming (Score 4.5–4.8):**
- Begins to notice that own ideology is one framework, not the framework
- Can hold tension between competing value systems without resolving it prematurely
- Self begins to be seen as socially constructed; self-authorship itself becomes visible

**The Self-Transforming Mind (Score 4.8–5.0):**
- Can examine own ideological system as partial; actively curious about what it misses
- Holds contradictions and paradoxes as generative rather than threatening
- Seeks synthesis across opposing systems rather than defending one
- Under pressure: curiosity increases rather than defensive entrenchment
- Subject to: the dialectical process itself
- Object to: ideology, identity, self-authorship

## ASSESSMENT DATA

### Forced-Choice Responses:
${forcedChoiceDetail}

### Personal Dilemma:
"${dilemmaSetup.userDilemma}"

### Chosen Resolution Strategy:
"${selectedOption}"

### Stress-Test Response (highest-signal data point):
"${stressTestResponse}"

## SCORING INSTRUCTIONS

Evaluate each data source independently, then integrate:

1. **Forced-choice pattern**: Look at the actual content of what they chose, not just A vs B tallies. Socialized choices: prioritize relational harmony, fear of disappointing, identity-from-group language. Self-Authored choices: assert own values, reference internal standards, tolerate relational friction. Mixed patterns suggest transition.

2. **Dilemma choice**: Does the chosen option reflect a Socialized (preserve the relationship), Self-Authored (act from own values), or Self-Transforming (question the frame) orientation?

3. **Stress-test response** (weight this most heavily): Under pressure, what is the person actually subject to? Watch for: collapse into relational concern (Socialized), stable assertion of internal position (Self-Authored), or genuine curiosity about the tension itself (Self-Transforming). Aspirational language ("I would try to…") is weaker signal than revealed felt experience.

**Anti-inflation rule**: Self-Transforming (Stage 5) is statistically rare. Only score there if the stress-test response shows genuine meta-awareness of their own framework as partial — not just "both sides have merit" or a calm reframe. Most adults score between 2.5 and 4.0. When in doubt, score lower.

**Produce a nuanced, honest assessment.** The goal is accuracy, not flattery. Socialized Mind is not a failing — it is the most common adult structure. Transition stages are common and should be scored when the evidence shows genuine ambivalence between structures.

Return JSON in this exact shape (use your actual assessment — do not copy these example values):
{
  "centerOfGravityLabel": "Transitioning: Socialized to Self-Authored",
  "numericScore": 3.1,
  "subjectObjectMap": {
    "subjectTo": "Describe specifically what this person appears embedded in — what shapes their decisions without feeling like a choice. Use their actual responses as evidence.",
    "objectTo": "Describe what they can hold at arm's length — what they can observe and reflect on rather than be automatically driven by."
  },
  "domainSplit": "Describe how their center of gravity varies across domains (work, relationships, identity, values, conflict) based on their actual responses — including where they show more or less developmental capacity.",
  "growthEdge": "Describe the specific developmental edge for this person's actual structure — what the next move looks like, grounded in what they said. Make it concrete and non-generic."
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
