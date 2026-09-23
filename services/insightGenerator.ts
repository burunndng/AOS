/**
 * Unified Insight Generator Service
 * Handles insight generation for all wizards uniformly
 *
 * This service:
 * 1. Takes any wizard session and converts to standardized format
 * 2. Uses Grok 4.1 (primary) or AI (fallback) to detect patterns
 * 3. Suggests both shadow work (reflection) and next steps (action)
 * 4. Tailors recommendations based on user profile (Phase 2)
 * 5. Tracks outcomes to show pattern improvement over time
 */

import { v4 as uuidv4 } from 'uuid';
import type { IntegratedInsight } from '../types.ts';
import { generateOpenRouterResponse, buildMessagesWithSystem } from './openRouterService.ts';
import { DEEPSEEK_V41_FLASH } from '../config/modelConfig';
import { createInsightLineage } from './synthesisLineageService.ts';
import type { UserProfile } from '../utils/contextAggregator.ts';
import { buildToneInstructions } from './tonalShifter.ts';
import { validateConfidence, calculateConfidenceFromDataVolume } from './confidenceValidator.ts';
import { WIZARD_INSIGHT_POLICY } from '../constants.ts';
import { wizardInsightSchema, type WizardInsight } from './ai/wizardSchemas';

interface InsightGenerationInput {
  wizardType:
  | '3-2-1 Reflection'
  | 'IFS Session'
  | 'Bias Detective'
  | 'Bias Finder'
  | 'Subject-Object Explorer'
  | 'Perspective-Shifter'
  | 'Polarity Mapper'
  | 'Kegan Assessment'
  | 'Relational Pattern'
  | 'Role Alignment'
  | 'Big Mind Process'
  | 'Memory Reconsolidation'
  | 'Eight Zones'
  | 'Adaptive Cycle Mapper'
  | 'Adaptive Cycle Lens'
  | 'Somatic Practice'
  | 'Attachment Assessment'
  | 'Attachment Practice'
  | 'Integral Body Plan'
  | 'Workout Program'
  | 'Shadow Journaling'
  | 'Immunity to Change'
  | 'DBT Coach'
  | 'Context AI Root Cause'
  | 'Schema Detective'
  | 'Bioenergetics'
  | 'Decision Wizard'
  | 'Psychedelic Journey'
  | 'States Training'
  | 'Coherence Audit'
  | 'Tree of Life Coaching'
  | 'Advaita Master Coach'
  | 'Golden Shadow'
  | 'Contemplative Inquiry'
  | 'Moral Reasoning'
  | 'Interoception'
  | 'Ultimate Concern'
  | 'Practice Designer'
  | 'Relational Field Mapper'
  | 'Life Architecture Wizard'
  | 'Cultural Shadow Excavator'
  | '4-Quadrant Catalyst'
  | 'Chronobiology Protocol'
  | 'Relational Blueprint'
  | 'Mourning Field'
  | 'Examining Core Belief'
  | 'Polyvagal Trainer'
  | 'Reality Tunnel'
  | 'cbm-interpretation-lens'
  | 'Daily Integration Check-in'
  | 'Defusion Lab'
  | 'AXIS'
  | 'Enneagram Compass'
  | 'Epistemic Crucible'
  | 'Generativity Map'
  | 'Tonglen'
  | 'Integral Civic Practice'
  | 'Phenomenon Mapper'
  | 'Structure of Feeling'
  | 'Return of Ritual'
  | 'Quantified Self'
  | 'Inner Compass'
  | 'Archetypal Contemplation'
  | 'Somatic Cartography';
  sessionId: string;
  sessionName: string;
  sessionReport: string;
  sessionSummary: string;
  userId: string;
  availablePractices: Array<{ id: string; name: string; category?: string }>;
  userProfile?: UserProfile;
  dataContext?: {
    totalSessions?: number;
    sessionsInLastWeek?: number;
    existingInsights?: number;
  };
  /** Optional context for policy filtering (e.g., 'practice-log' for Jhana Tracker) */
  policyContext?: string;
}

interface PracticeRecommendation {
  practiceId: string;
  practiceName: string;
  rationale: string;
  microHabit?: string;
}

interface ParsedInsightResponse {
  pattern: string;
  shadowWork: PracticeRecommendation[];
  nextSteps: PracticeRecommendation[];
}

/**
 * Generate a comprehensive insight from any wizard session
 * Uses DEEPSEEK_V41_FLASH with one retry on failure
 * Incorporates user profile for adaptive recommendations
 *
 * Note: userId is passed for potential future audit/analytics use
 */
export async function generateInsightFromSession(
  input: InsightGenerationInput
): Promise<IntegratedInsight> {
  const {
    wizardType,
    sessionId,
    sessionName,
    sessionReport,
    sessionSummary,
    availablePractices,
    userProfile,
    dataContext,
    policyContext,
  } = input;

  try {
    // Policy check: Does this wizard type allow insight generation?
    const shouldGenerate = WIZARD_INSIGHT_POLICY.shouldGenerateInsight(wizardType, policyContext);
    if (!shouldGenerate) {
      const error = new Error(
        `POLICY_SKIP: Wizard type "${wizardType}" is not configured to generate insights. ` +
        `(This wizard is likely a utility or non-interactive tool)`
      );
      console.log(`[InsightGenerator] ${error.message}`);
      throw error;
    }

    console.log(`[InsightGenerator] Generating insight for ${wizardType}: ${sessionId}`);

    // Calculate actual confidence from data volume
    const dataConfidence = dataContext
      ? calculateConfidenceFromDataVolume(
        dataContext.totalSessions || 1,
        dataContext.sessionsInLastWeek || 0,
        dataContext.existingInsights || 0
      )
      : 0.65; // Default moderate confidence if no data context

    // Prepare context for AI
    const practiceList = availablePractices.map((p) => `- ${p.id}: ${p.name}`).join('\n');

    // Build adaptive prompt with user profile context
    const prompt = buildAdaptivePrompt(
      wizardType,
      sessionName,
      sessionReport,
      practiceList,
      userProfile,
      dataConfidence
    );

    const requestInsight = async (): Promise<ParsedInsightResponse> => {
      const messages = buildMessagesWithSystem(
        'You are an expert at analyzing personal development sessions and suggesting transformative practices.',
        [{ role: 'user' as const, content: prompt }]
      );
      const result = await generateOpenRouterResponse(
        messages,
        undefined,
        {
          model: DEEPSEEK_V41_FLASH,
          maxTokens: 3600,
          temperature: 0.3,
          // Insight analysis: full-depth internal reasoning (model default effort=high)
          reasoning: { enabled: true }
        }
      );
      if (!result.success || !result.text) {
        throw new Error('Insight model response was not successful');
      }

      const parsed = parseInsightResponse(result.text, availablePractices);
      if (!parsed) {
        throw new Error('Insight model response did not match the JSON insight schema');
      }
      return parsed;
    };

    // Primary attempt with a single retry on transport or schema failure
    let parsedResponse: ParsedInsightResponse;
    try {
      parsedResponse = await requestInsight();
      console.log('[InsightGenerator] Insight generated');
    } catch (primaryError) {
      console.warn('[InsightGenerator] Primary attempt failed, retrying once:', primaryError);
      try {
        parsedResponse = await requestInsight();
        console.log('[InsightGenerator] Insight generated on retry');
      } catch (retryError) {
        console.error('[InsightGenerator] Both attempts failed — returning static fallback insight:', retryError);
        // Static fallback: return a minimal valid IntegratedInsight so the UI never crashes.
        // confidenceScore: 0 signals to consumers that this is a placeholder, not real pattern analysis.
        const fallbackId = uuidv4();
        return {
          id: fallbackId,
          mindToolType: wizardType,
          mindToolSessionId: sessionId,
          mindToolName: sessionName,
          mindToolReport: sessionReport,
          mindToolShortSummary: sessionSummary,
          detectedPattern: 'Pattern analysis unavailable — please try again.',
          suggestedShadowWork: [],
          suggestedNextSteps: [],
          dateCreated: new Date().toISOString(),
          status: 'pending',
          generatedBy: 'ai-fallback',
          confidenceScore: 0,
        } as IntegratedInsight;
      }
    }

    const { pattern, shadowWork, nextSteps } = parsedResponse;

    // Create insight
    const insightId = uuidv4();
    const insight: IntegratedInsight = {
      id: insightId,
      mindToolType: wizardType,
      mindToolSessionId: sessionId,
      mindToolName: sessionName,
      mindToolReport: sessionReport,
      mindToolShortSummary: sessionSummary,
      detectedPattern: pattern,
      suggestedShadowWork: shadowWork,
      suggestedNextSteps: nextSteps,
      dateCreated: new Date().toISOString(),
      status: 'pending',
      generatedBy: 'ai',
      confidenceScore: dataConfidence, // Use calculated confidence from data volume
    };

    // Validate confidence language matches actual confidence
    const confidenceValidation = validateConfidence(
      pattern,
      dataConfidence,
      dataContext?.totalSessions
    );

    if (!confidenceValidation.isValid && confidenceValidation.suggestion) {
      console.warn(`[InsightGenerator] Confidence mismatch detected: ${confidenceValidation.suggestion}`);
      // Note: In a production system, we might log this for review or adjust the language
    }

    // Track lineage for transparency
    try {
      createInsightLineage(insight, 'ai');
      insight.lineageId = insightId; // Use insight ID as lineage ID
    } catch (lineageError) {
      console.warn('[InsightGenerator] Failed to create lineage record:', lineageError);
      // Continue even if lineage tracking fails - it's not critical
    }

    console.log(
      `[InsightGenerator] Successfully generated insight with ${shadowWork.length} shadow work and ${nextSteps.length} next steps`
    );

    return insight;
  } catch (error) {
    console.error('[InsightGenerator] Error generating insight:', error);
    throw error;
  }
}

/**
 * Build adaptive prompt that incorporates user profile for personalization
 */
function buildAdaptivePrompt(
  wizardType: string,
  sessionName: string,
  sessionReport: string,
  practiceList: string,
  userProfile?: UserProfile,
  dataConfidence: number = 0.65
): string {
  const toneInstructions = buildToneInstructions(dataConfidence);

  // Wizard-type preambles for the four onboarding wizards — shapes interpretation lens
  const wizardPreambles: Record<string, string> = {
    'Kegan Assessment': 'INTERPRETATION LENS — Kegan Assessment: This session produced developmental stage indicators. Focus on the user\'s current meaning-making complexity and developmental edge. Key question: what is the system ready to metabolize? Look for places where the user is embedded in a perspective vs. can take it as object.',
    'IFS Session': 'INTERPRETATION LENS — IFS: This session mapped internal parts, protectors, and exiles. Focus on the protective structure: what is being guarded and why? What exile is the protector managing? Do not pathologize parts — understand their positive intent.',
    'Integral Body Plan': 'INTERPRETATION LENS — Integral Body Architect: This session captured somatic patterns, tension, breath, and movement. The body is the primary data source. Focus on what the nervous system is organizing around — what communication is the body offering? Treat somatic data as signal, not symptom.',
    'Contemplative Inquiry': 'INTERPRETATION LENS — Contemplative Inquiry: This session explored awareness patterns, observer capacity, and spiritual orientation. Focus on the quality of presence and where attention habitually lands. Note the difference between what the user says about awareness and what their responses reveal about it.',
  };

  const preamble = wizardPreambles[wizardType];

  let basePrompt = `You are an expert at analyzing personal development sessions and suggesting transformative practices.
${preamble ? `\n${preamble}\n` : ''}
Wizard Session: ${wizardType}
Session Name: ${sessionName}

Session Report:
${sessionReport}

Available Practices (use these EXACT names only):
${practiceList}

IMPORTANT: When recommending practices, you MUST use the practice names EXACTLY as listed above. Do not invent, abbreviate, or rephrase practice names — only choose from the list provided.

STATES vs STAGES (required discipline):
- Treat everything in this session report as state data: temporary, fluid patterns of mind, body, affect, and shadow.
- NEVER infer, assign, confirm, or update the user's developmental stage from session content. Stage is only measured by formal assessment.
- If a Developmental Stage is provided in the context below, use it only as stable background — this session neither establishes nor changes it.
- Phrase observations as states ("you are currently noticing...", "this session shows a pattern of..."), never as stage claims ("you are at/about to reach...").

${toneInstructions}`;

  // Add user profile context if available
  if (userProfile) {
    basePrompt += `

USER PROFILE (Personalization Context):
- Experience Level: ${userProfile.experienceLevel}
- Practice Compliance: ${(userProfile.practiceComplianceRate * 100).toFixed(0)}%
- Preferred Modalities: Mind (${(userProfile.preferredModalities.mind * 100).toFixed(0)}%), Body (${(userProfile.preferredModalities.body * 100).toFixed(0)}%), Spirit (${(userProfile.preferredModalities.spirit * 100).toFixed(0)}%), Shadow (${(userProfile.preferredModalities.shadow * 100).toFixed(0)}%)
- Preferred Intensity Level: ${userProfile.preferredIntensity}
- Average Energy Level: ${userProfile.energyResponseToPractice.averageEnergyLevel}/10
- Recurring Patterns: ${userProfile.recurringPatterns.join(', ') || 'None identified'}
- Common Blockers: ${userProfile.commonBlockers.join(', ') || 'None identified'}
${userProfile.developmentalStage ? `- Developmental Stage: ${userProfile.developmentalStage}` : ''}
${userProfile.sentimentSummary ? `
MOOD & EMOTIONAL CONTEXT:
- Current Mood Score: ${userProfile.sentimentSummary.averageMoodScore.toFixed(2)} (scale: -1.0 very negative to 1.0 very positive)
- Mood Trend: ${userProfile.sentimentSummary.moodTrend}
- Recent Keywords: ${userProfile.sentimentSummary.recentMoodKeywords.join(', ') || 'neutral'}
` : ''}

PERSONALIZATION INSTRUCTIONS:
- Tailor recommendations to match this user's experience level and modality preferences
- Consider their preferred intensity: ${userProfile.preferredIntensity === 'low' ? 'avoid intense practices; focus on gentle inquiry' : userProfile.preferredIntensity === 'high' ? 'can handle challenging practices; encourage growth-edge work' : 'vary intensity; offer options'}
- Be mindful of their recurring patterns (${userProfile.recurringPatterns[0] || 'general patterns'}) - use it as a lens for understanding the current session
- If their compliance is low, suggest simpler, more achievable practices
- If their compliance is high, can suggest more complex integrated practices
${userProfile.sentimentSummary ? `
EMOTIONAL TONE GUIDANCE:
- User's emotional state: ${userProfile.sentimentSummary.moodTrend === 'declining' || userProfile.sentimentSummary.averageMoodScore < -0.3 ? 'Current mood is low or declining - prioritize gentle, supportive practices that build capacity without adding pressure' : userProfile.sentimentSummary.moodTrend === 'improving' || userProfile.sentimentSummary.averageMoodScore > 0.3 ? 'User is in positive or improving mood - can suggest momentum-building practices that leverage current energy' : 'Mood is stable - balanced approach works well'}
- Keywords to consider (${userProfile.sentimentSummary.recentMoodKeywords.join(', ') || 'neutral'}): Avoid practices that trigger these emotions; suggest practices that help process or transform them
- If mood score is below -0.5: recommend grounding, embodiment, and self-compassion practices
- If mood score is above 0.5: recommend practices that sustain momentum and deepen engagement` : ''}`;
  }

  basePrompt += `

## RECOMMENDATION QUALITY BAR
- **BANNED (Vague):** "Do shadow work." or "Practice self-compassion."
- **BETTER:** "Journal about your inner critic for 10 minutes."
- **EXCELLENT (Required):** "Dialog with the 'Perfectionist' part specifically when you feel the chest tightness that came up during somatic work."
- **Micro-Habit:** Every recommendation must include a <2 minute version (e.g., "Take one conscious breath when opening email").

## ADAPTIVE GRADIENT (The Soundness Protocol)
- **Low Data/New User:** Stick to "Low-Stakes Exploration." Recommend grounding, noticing, and gentle naming. Do not suggest intense shadow work yet.
- **Low Compliance:** Prioritize the **Micro-Habit** as the primary goal. "Success" = doing the 2-minute version.
- **High Data/High Compliance:** Move to "Structural Work." Suggest integrated practices that challenge the user's current developmental stage.
- **SOUNDNESS OVER DEPTH:** If the session report is minimal or vague, reflect that back: "This session was brief, but I noticed a hint of X. We can explore this deeper in future work."

Analyze the session and return ONLY a JSON object with exactly this shape:
{
  "detectedPattern": "1-2 sentence core pattern or insight (50-500 characters)",
  "suggestedShadowWork": [
    {
      "practiceId": "exact-id-from-the-list",
      "practiceName": "exact-name-from-the-list",
      "rationale": "specific link to session data",
      "microHabit": "optional <2 minute version"
    }
  ],
  "suggestedNextSteps": [
    {
      "practiceId": "exact-id-from-the-list",
      "practiceName": "exact-name-from-the-list",
      "rationale": "specific link to session data",
      "microHabit": "optional <2 minute version"
    }
  ]
}

CONTRACT:
- suggestedShadowWork: 0-3 reflection/inquiry practices.
- suggestedNextSteps: 1-3 action practices.
- Use only exact practice IDs and names from the list above.
- Return raw JSON only: no markdown fence, commentary, or confidence score.`;

  return basePrompt;
}

/**
 * Parse and validate an AI JSON response into structured insight components
 */
function parseInsightResponse(
  response: string,
  availablePractices: Array<{ id: string; name: string }>
): ParsedInsightResponse | null {
  if (!response || response.trim().length < 10) {
    console.warn('[InsightGenerator] Response too short or empty for parsing');
    return null;
  }

  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.warn('[InsightGenerator] No JSON object found in insight response');
    return null;
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(jsonMatch[0]);
  } catch (parseError) {
    console.warn('[InsightGenerator] Insight response was not valid JSON:', parseError);
    return null;
  }

  const validated = wizardInsightSchema.safeParse(rawJson);
  if (!validated.success) {
    const issues = validated.error.issues
      .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
      .join('; ');
    console.warn('[InsightGenerator] Insight response failed schema validation:', issues);
    return null;
  }

  const shadowWork = validated.data.suggestedShadowWork
    .map((recommendation) => canonicalizeRecommendation(recommendation, availablePractices))
    .filter((recommendation): recommendation is PracticeRecommendation => recommendation !== null);
  const nextSteps = validated.data.suggestedNextSteps
    .map((recommendation) => canonicalizeRecommendation(recommendation, availablePractices))
    .filter((recommendation): recommendation is PracticeRecommendation => recommendation !== null);

  return {
    pattern: validated.data.detectedPattern,
    shadowWork,
    nextSteps,
  };
}

function canonicalizeRecommendation(
  recommendation: WizardInsight['suggestedShadowWork'][number],
  availablePractices: Array<{ id: string; name: string }>
): PracticeRecommendation | null {
  const practice = availablePractices.find((p) => p.id === recommendation.practiceId)
    ?? availablePractices.find((p) => p.name.toLowerCase() === recommendation.practiceName.trim().toLowerCase());

  if (!practice) {
    console.warn(
      `[InsightGenerator] Practice "${recommendation.practiceName}" (${recommendation.practiceId}) not found in library — recommendation dropped.`
    );
    return null;
  }

  return {
    practiceId: practice.id,
    practiceName: practice.name,
    rationale: recommendation.rationale,
    microHabit: recommendation.microHabit,
  };
}

/**
 * Calculate pattern improvement based on practice frequency and outcomes
 */
export function calculatePatternImprovement(
  sessionFrequency: number,
  practiceFrequency: number,
  practitionerNotes?: string
): 'improved' | 'stable' | 'worsened' | 'unknown' {
  // Heuristic: if practice frequency is increasing and session shows progress
  // This could be enhanced with ML later
  if (practiceFrequency > sessionFrequency * 1.5) {
    if (practitionerNotes?.toLowerCase().includes('better') ||
      practitionerNotes?.toLowerCase().includes('improved') ||
      practitionerNotes?.toLowerCase().includes('progress')) {
      return 'improved';
    }
    return 'stable';
  }

  if (practitionerNotes?.toLowerCase().includes('harder') ||
    practitionerNotes?.toLowerCase().includes('struggle') ||
    practitionerNotes?.toLowerCase().includes('worse')) {
    return 'worsened';
  }

  return 'unknown';
}

/**
 * Get practice recommendations specific to a pattern
 * Useful for other features to suggest practices based on detected patterns
 */
export function getPracticeRecommendationsForPattern(
  insight: IntegratedInsight
): Array<{ id: string; name: string; type: 'shadow' | 'next'; rationale: string }> {
  const recommendations: Array<{ id: string; name: string; type: 'shadow' | 'next'; rationale: string }> = [];

  // Add shadow work
  for (const sw of insight.suggestedShadowWork) {
    recommendations.push({
      id: sw.practiceId,
      name: sw.practiceName,
      type: 'shadow',
      rationale: sw.rationale,
    });
  }

  // Add next steps
  for (const ns of insight.suggestedNextSteps) {
    recommendations.push({
      id: ns.practiceId,
      name: ns.practiceName,
      type: 'next',
      rationale: ns.rationale,
    });
  }

  return recommendations;
}

/**
 * Track when a recommended practice is completed
 * This enables outcome tracking and pattern improvement detection
 */
export function recordPracticeCompletion(
  insight: IntegratedInsight,
  practiceId: string,
  completionDate: string
): IntegratedInsight {
  if (!insight.relatedPracticeSessions) {
    insight.relatedPracticeSessions = [];
  }

  let session = insight.relatedPracticeSessions.find((s) => s.practiceId === practiceId);

  if (!session) {
    session = {
      practiceId,
      completionDates: [],
      frequency: 0,
    };
    insight.relatedPracticeSessions.push(session);
  }

  session.completionDates.push(completionDate);
  session.frequency = session.completionDates.length;

  return insight;
}
