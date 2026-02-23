/**
 * AXIS Service
 * Intention & Reflection Practice for Any Experience
 */

import type { IntegratedInsight, AXISSession, AXISActivityType, AXISReflection, AXISConversationMessage, AXISSynthesisBrief, AXISAnchor } from '../types';
import { callGrokThenAIJson } from './ai/aiCore';
import { axisSynthesisSchema } from './ai/wizardSchemas';
import { wizardSessionService } from './wizardSessionService';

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

  const prompt = `You are generating a Continuity Brief for an AI-guided session. This will be stored and fed as context to a future session. Optimize for: density (token-efficient, no filler), parseability (structured data), actionable intelligence (what the next session needs to continue effectively).

Identity Anchor: ${anchor.content}
Session Intention: ${intention}
Success Criteria: ${successCriteria || 'None specified'}
Activity Type: ${activityType || 'reflection'}
Prior Context: ${cumulativePrior}

Session Transcript:
${transcript}

Generate the following JSON (max 300 words total, surgical and LLM-parseable):
{
  "userPatterns": {
    "coreDynamic": "Primary psychological/behavioral pattern driving this topic",
    "typicalDefenses": "How user avoids, deflects, or rationalizes",
    "blindSpots": "What user consistently fails to see",
    "triggers": "Topics or framings that provoke resistance"
  },
  "sessionFindings": {
    "presentingToRoot": "What they said → what it actually was (one line)",
    "keyInsight": "Single most important realization this session",
    "shift": "Yes: what changed — OR — No",
    "successCriteriaMet": "Met / Partial / Unmet — one line why"
  },
  "analystNotes": {
    "effective": "Approaches or framings that landed well",
    "avoid": "What didn't work or triggered shutdown"
  },
  "openThreads": ["Unresolved tension or question 1", "Unresolved tension 2 if applicable"],
  "nextSession": {
    "entryPoint": "Specific question or angle to open with next time",
    "hypothesisToTest": "Pattern or assumption worth probing further"
  },
  "cumulativeContext": "If prior briefs exist: note trajectory, escalating/resolving patterns. If first session: 'Baseline session — no prior context.'"
}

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
    try {
      const raw = localStorage.getItem(AXIS_LATEST_SYNTHESIS_KEY);
      if (raw) return JSON.parse(raw) as AXISSynthesisBrief;
    } catch { /* parse error — ignore */ }
    return null;
  }
  const sessions = await wizardSessionService.getSessionsByType(userId, 'axis');
  const last = [...sessions]
    .sort((a: AXISSession, b: AXISSession) =>
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
    )
    .find((s: AXISSession) => s.synthesisBrief);
  return last?.synthesisBrief ?? null;
}
