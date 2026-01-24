/**
 * AXIS Service
 * Intention & Reflection Practice for Any Experience
 */

import type { IntegratedInsight, AXISSession, AXISActivityType, AXISReflection } from '../types';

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
