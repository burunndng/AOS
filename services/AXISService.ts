/**
 * AXIS Service
 * Intention & Reflection Practice for Any Experience
 */

import { v4 as uuidv4 } from 'uuid';
import type { IntegratedInsight, AXISSession, AXISActivityType, AXISReflection } from '../types';

const ACTIVITY_LABELS: Record<AXISActivityType, string> = {
  'ai-conversation': 'AI Conversation',
  'journal': 'Journal',
  'therapy': 'Therapy/Coaching',
  'difficult-conversation': 'Difficult Conversation',
  'meditation': 'Meditation',
  'other': 'Reflection',
};

/**
 * Create an IntegratedInsight from an AXIS session reflection
 * The insight captures the user's own framing and reflection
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
    id: uuidv4(),

    // Wizard identification
    mindToolType: 'AXIS',
    mindToolSessionId: session.id,
    mindToolName: session.title,

    // Content
    mindToolReport: reportParts,
    mindToolShortSummary: reflection.salience.slice(0, 200),

    // Pattern = user's own framing
    detectedPattern: session.title,

    // AXIS doesn't prescribe practices
    suggestedShadowWork: [],
    suggestedNextSteps: [],

    // Metadata
    dateCreated: new Date().toISOString(),
    status: 'pending',

    // User-generated, not AI-interpreted
    generatedBy: 'user',
    confidenceScore: 1.0,

    // User IDs for RLS (if using Supabase)
    ...(userId && { userId: userId as any }),
    ...(authUserId && { authUserId: authUserId as any }),
  };
}
