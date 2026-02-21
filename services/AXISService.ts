/**
 * AXIS Service
 * Intention & Reflection Practice for Any Experience
 */

import type { IntegratedInsight, AXISSession, AXISActivityType, AXISReflection, AXISConversationMessage, AXISSynthesisBrief, AXISAnchor } from '../types';
import { callGrokThenAIJson } from './ai/aiCore';
import { axisSynthesisSchema } from './ai/wizardSchemas';
import { wizardSessionService } from './wizardSessionService';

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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateSynthesisBrief(
  conversationHistory: AXISConversationMessage[],
  intention: string,
  anchor: AXISAnchor,
  successCriteria?: string
): Promise<AXISSynthesisBrief> {
  // Truncate to last 20 messages to stay within 4000-token proxy limit
  const cappedHistory = conversationHistory.slice(-20);
  const transcript = cappedHistory
    .map(m => `${m.role === 'user' ? 'User' : 'AXIS'}: ${m.content}`)
    .join('\n\n');

  const prompt = `Analyze this AXIS session and generate a synthesis brief.

Identity Anchor: ${anchor.content}
Intention: ${intention}
Success Criteria: ${successCriteria || 'None specified'}

Conversation:
${transcript}

Generate:
- mainInsight: the core realization or shift from this session
- unresolvedThreads: up to 4 threads or tensions left open
- followUpQuestions: up to 3 questions worth exploring next time
- growthEdge: the developmental edge being worked

Example:
{
  "mainInsight": "The avoidance of conflict stems from early experiences of unpredictable anger, not from a lack of courage.",
  "unresolvedThreads": ["How to set limits with the colleague", "The role of body sensations in shutdown"],
  "followUpQuestions": ["What would it look like to stay present when tension rises?", "What does the part that shuts down need?"],
  "growthEdge": "Moving from conflict-avoidance to grounded engagement"
}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):`;

  const result = await callGrokThenAIJson(
    'AXIS-synthesis',
    prompt,
    'qwen/qwen3-30b-a3b-instruct-2507',
    axisSynthesisSchema
  );

  return {
    mainInsight: result.mainInsight,
    unresolvedThreads: result.unresolvedThreads,
    followUpQuestions: result.followUpQuestions,
    growthEdge: result.growthEdge,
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
  if (!UUID_RE.test(userId)) return null;
  const sessions = await wizardSessionService.getSessionsByType(userId, 'axis');
  const last = sessions.find((s: AXISSession) => s.synthesisBrief);
  return last?.synthesisBrief ?? null;
}
