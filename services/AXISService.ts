/**
 * AXIS Service
 * Intention & Reflection Practice for Any Experience
 */

import type { IntegratedInsight, AXISSession, AXISActivityType, AXISReflection, AXISConversationMessage, AXISSynthesisBrief, AXISAnchor, AXISMetaSynthesis } from '../types';
import { callGrokThenAIJson } from './ai/aiCore';
import { axisSynthesisSchema } from './ai/wizardSchemas';
import { wizardSessionService } from './wizardSessionService';
import { z } from 'zod';
import { readLatestSynthesis, writeLatestSynthesis } from './AXISStorage';

export const AXIS_LATEST_SYNTHESIS_KEY = 'aura-axis-synthesis-latest';
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACTIVITY_LABELS: Record<AXISActivityType, string> = {
  'ai-conversation': 'AI Conversation',
  'journal': 'Journal',
  'therapy': 'Therapy/Coaching',
  'difficult-conversation': 'Difficult Conversation',
  'meditation': 'Meditation',
  'other': 'Reflection',
};

const generateId = () => 
  typeof crypto !== 'undefined' && crypto.randomUUID 
    ? crypto.randomUUID() 
    : Math.random().toString(36).substring(2, 11);

/**
 * Create an IntegratedInsight from an AXIS session reflection
 */
export function createAXISInsight(
  session: AXISSession,
  reflection: AXISReflection,
  userId: string,
  authUserId?: string
): IntegratedInsight {
  const activityLabel = ACTIVITY_LABELS[session.activityType];

  const reportParts = [
    `**Activity:** ${activityLabel}`,
    `**Intention:** ${session.intention}`,
    session.successCriteria ? `**Success Criteria:** ${session.successCriteria}` : null,
    ``,
    `**What stood out:**`,
    reflection.salience,
    reflection.delta ? `\n**What changed:**\n${reflection.delta}` : null,
    reflection.residue ? `\n**What remains open:**\n${reflection.residue}` : null,
  ].filter(Boolean).join('\n');

  return {
    id: generateId(),
    mindToolType: 'AXIS',
    mindToolSessionId: session.id,
    mindToolName: session.title,
    mindToolReport: reportParts,
    mindToolShortSummary: reflection.salience.slice(0, 200),
    detectedPattern: session.title,
    suggestedShadowWork: [],
    suggestedNextSteps: [],
    dateCreated: new Date().toISOString(),
    status: 'pending',
    generatedBy: 'user',
    confidenceScore: 1.0,
  };
}

export async function generateSynthesisBrief(
  conversationHistory: AXISConversationMessage[],
  intention: string,
  anchor: AXISAnchor,
  successCriteria?: string,
  activityType?: string,
  previousBrief?: AXISSynthesisBrief | null
): Promise<AXISSynthesisBrief> {
  // Truncate to last 20 messages to stay within 4000-token proxy limit
  const cappedHistory = conversationHistory.slice(-20);
  const transcript = cappedHistory
    .map(m => `${m.role === 'user' ? 'User' : 'AXIS'}: ${m.content}`)
    .join('\n\n');

  const cumulativePrior = previousBrief
    ? `Prior brief exists. Trajectory note: ${previousBrief.cumulativeContext || 'No prior cumulative context.'}`
    : 'First session — no prior context.';

  // Load prior persistentCoreTruths to carry forward (LLM must include all prior truths + optionally add new ones, never remove)
  const priorCoreTruths = previousBrief?.persistentCoreTruths?.length
    ? `Prior Persistent Core Truths (MUST carry all forward — only add, never remove):\n${previousBrief.persistentCoreTruths.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
    : 'No prior core truths yet (first session or none established).';

  const modeEmphasis: Record<string, string> = {
    'emotional-pattern': 'Emphasize emotional shifts, recurring feelings, avoidance patterns, what was unspoken.',
    'behavioral-change': 'Emphasize action edges, follow-through tracking, habit patterns, concrete next steps.',
    'identity-transition': 'Emphasize evolving narratives, values shifts, identity language changes, ambiguity held.',
    'relational': 'Emphasize relational dynamics, projection patterns, boundary themes, interpersonal patterns.',
    'general': 'Balanced emphasis across emotional, behavioral, and conceptual dimensions.',
  };
  const modeNote = anchor.mode ? `Anchor Mode: ${anchor.mode} — ${modeEmphasis[anchor.mode] || ''}` : '';

  const prompt = `You are generating a Continuity Brief for an AI-guided session. This will be stored and fed as context to a future session. Optimize for: density (token-efficient, no filler), parseability (structured data), actionable intelligence (what the next session needs to continue effectively).

Identity Anchor: ${anchor.content}
${modeNote}
Session Intention: ${intention}
Success Criteria: ${successCriteria || 'None specified'}
Activity Type: ${activityType || 'reflection'}
Prior Context: ${cumulativePrior}
${priorCoreTruths}

Session Transcript:
${transcript}

Generate the following JSON (max 350 words total, surgical and LLM-parseable):
{
  "userPatterns": {
    "coreDynamic": "Avoidance through intellectualization when emotional stakes rise",
    "typicalDefenses": "Reframes personal failure as systemic problem",
    "blindSpots": "Does not see how self-sabotage serves identity protection",
    "triggers": "Direct questions about motivation and fear"
  },
  "sessionFindings": {
    "presentingToRoot": "Career frustration → fear of being seen as mediocre",
    "keyInsight": "The standard they hold others to is the one they secretly apply to themselves",
    "shift": "Yes: acknowledged the double standard for the first time",
    "successCriteriaMet": "Partial — named the pattern but did not explore origin"
  },
  "analystNotes": {
    "effective": "Concrete hypotheticals and asking what they would tell a friend",
    "avoid": "Abstract framings and asking 'why' directly"
  },
  "openThreads": ["Where the standard originated", "Whether they have ever felt good enough"],
  "nextSession": {
    "entryPoint": "Last time you said the standard came from outside you. Where exactly?",
    "hypothesisToTest": "The standard is a borrowed identity, not a chosen one"
  },
  "cumulativeContext": "Baseline session — no prior context.",
  "persistentCoreTruths": ["Identity is protected through performance standards", "Emotional stakes trigger intellectualization as defense"]
}

Note: persistentCoreTruths — include ALL truths from prior sessions plus any new ones established this session. Never remove a prior truth. Maximum 8 total.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`;

  const result = await callGrokThenAIJson(
    'AXIS-synthesis',
    prompt,
    'qwen/qwen3-30b-a3b-instruct-2507',
    axisSynthesisSchema
  );

  return {
    userPatterns: result.userPatterns,
    sessionFindings: result.sessionFindings,
    analystNotes: result.analystNotes,
    openThreads: result.openThreads,
    nextSession: result.nextSession,
    cumulativeContext: result.cumulativeContext,
    persistentCoreTruths: result.persistentCoreTruths ?? [],
    generatedAt: new Date().toISOString(),
  };
}

export async function saveSessionToSupabase(
  session: AXISSession,
  userId: string
): Promise<boolean> {
  if (!UUID_RE.test(userId)) return false;
  return wizardSessionService.saveSession({
    user_id: userId,
    session_id: session.id,
    type: 'axis',
    content: session,
    created_at: session.createdAt,
    completed_at: session.closedAt,
  });
}

export async function loadPreviousSynthesis(
  userId: string
): Promise<AXISSynthesisBrief | null> {
  if (!UUID_RE.test(userId)) {
    return readLatestSynthesis();
  }
  const sessions = await wizardSessionService.getSessionsByType(userId, 'axis');
  const last = [...sessions]
    .sort((a: AXISSession, b: AXISSession) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    )
    .find((s: AXISSession) => s.synthesisBrief);
  return last?.synthesisBrief ?? null;
}

/**
 * Generate a Meta-Mirror macro-synthesis from the last 5 closed session briefs.
 * Auto-triggered after every 5th closed session on an anchor.
 */
export async function generateMetaSynthesis(
  recentBriefs: AXISSynthesisBrief[],
  anchor: AXISAnchor
): Promise<AXISMetaSynthesis> {
  const briefSummaries = recentBriefs.map((b, i) => `
Session ${i + 1}:
- Core Dynamic: ${b.userPatterns.coreDynamic}
- Key Insight: ${b.sessionFindings.keyInsight}
- Shift: ${b.sessionFindings.shift}
- Open Threads: ${b.openThreads.join('; ') || 'None'}
- Persistent Core Truths: ${b.persistentCoreTruths?.join('; ') || 'None'}
- Cumulative Context: ${b.cumulativeContext}
`).join('\n---\n');

  const prompt = `You are generating a Meta-Mirror trajectory report from ${recentBriefs.length} completed sessions. This is a macro-level synthesis — step back and identify what emerges over time.

Identity Anchor: ${anchor.content}

Session Summaries:
${briefSummaries}

Generate this JSON:
{
  "emergingPatterns": "Patterns that have strengthened or crystallized across these sessions",
  "stuckPoints": "What has not moved despite repeated attention",
  "languageShift": "How the user's framing or vocabulary has evolved (or stayed static)",
  "outgrownBeliefs": "Assumptions or framings that no longer fit based on session progression",
  "trajectoryReport": "Overall arc: where they started, where they are now, what direction they are heading",
  "anchorReviewPrompt": "A focused question to help the user evaluate whether their anchor still accurately captures their work"
}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`;

  const result = await callGrokThenAIJson(
    'AXIS-meta-synthesis',
    prompt,
    'qwen/qwen3-30b-a3b-instruct-2507',
    z.object({
      emergingPatterns: z.string().max(500),
      stuckPoints: z.string().max(400),
      languageShift: z.string().max(400),
      outgrownBeliefs: z.string().max(400),
      trajectoryReport: z.string().max(600),
      anchorReviewPrompt: z.string().max(300),
    })
  );

  return {
    emergingPatterns: result.emergingPatterns,
    stuckPoints: result.stuckPoints,
    languageShift: result.languageShift,
    outgrownBeliefs: result.outgrownBeliefs,
    trajectoryReport: result.trajectoryReport,
    anchorReviewPrompt: result.anchorReviewPrompt,
    generatedAt: new Date().toISOString(),
    sessionIds: [],
  };
}
