/**
 * AI Practice Coach Chat Service
 * Uses OpenRouter API for conversational coaching
 * Primary Model: DeepSeek v3.2
 * Fallback Model: Grok-4-fast
 */

import {
  generateOpenRouterResponse,
  buildMessagesWithSystem,
} from './openRouterService';
import { getFallbackModel, shouldUseFallback, logFallbackAttempt } from '../utils/modelFallback';
import { validatePromptSafety } from '../lib/promptSafetyValidator';

export interface CoachMessage {
  role: 'user' | 'coach';
  text: string;
}

export interface AppStructure {
  overview?: string;
  tabs: {
    dashboard: string;
    stack: string;
    browse: string;
    tracker: string;
    streaks: string;
    recommendations: string;
    aqal: string;
    mindTools: string;
    bodyTools: string;
    spiritTools: string;
    shadowTools: string;
    library: string;
    journal: string;
    quiz: string;
    journey?: string;
    aqalLearning?: string;
    outro?: string;
  };
  wizards?: any;
  modules: {
    body: string;
    mind: string;
    spirit: string;
    shadow: string;
  };
  frameworks: {
    learyCircuits: string;
    wilberStages: string;
    wilberAQAL?: string;
    keganStages?: string;
    attachmentTheory?: string;
    ifs?: string;
    jhanas?: string;
  };
  dataModel?: any;
  aiIntegration?: any;
  userGuidance?: any;
}

export interface CoachContext {
  practiceStack: Array<{ id: string; name: string; module?: string }>;
  completedCount: number;
  completionRate: number;
  timeCommitment: number;
  timeIndicator: string;
  modules: Record<string, { name: string; count: number }>;
  practiceNotes: Record<string, string>;
  dailyNotes: Record<string, string>;
  userProfile?: {
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
    preferredIntensity: 'low' | 'moderate' | 'high' | 'variable';
    recurringPatterns?: string[];
    commonBlockers?: string[];
    practiceComplianceRate?: number;
  };
  appStructure?: AppStructure;
}

interface ChatResponse {
  success: boolean;
  text: string;
  error?: string;
}

/**
 * Get recent insights from localStorage
 */
function getRecentInsights(): any[] {
  try {
    const stored = localStorage.getItem('integratedInsights');
    if (!stored) return [];
    const insights = JSON.parse(stored);
    // Return last 3 insights sorted by date
    return Array.isArray(insights)
      ? insights.sort((a: any, b: any) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()).slice(0, 3)
      : [];
  } catch (e) {
    return [];
  }
}

/**
 * Get Kegan stage if available from wizard history
 */
function getKeganStageInfo(): string {
  try {
    const stored = localStorage.getItem('historyKegan');
    if (!stored) return '';
    const history = JSON.parse(stored);
    if (!Array.isArray(history) || history.length === 0) return '';
    const latest = history[history.length - 1];
    if (!latest?.report?.centerOfGravity) return '';
    return `Developmental stage: ${latest.report.centerOfGravity}. `;
  } catch (e) {
    return '';
  }
}

/**
 * Calculate stack balance (body/mind/spirit/shadow percentages)
 */
function calculateStackBalance(modules: Record<string, { name: string; count: number }>): string {
  const counts = {
    body: modules.body?.count || 0,
    mind: modules.mind?.count || 0,
    spirit: modules.spirit?.count || 0,
    shadow: modules.shadow?.count || 0,
  };
  const total = counts.body + counts.mind + counts.spirit + counts.shadow;
  if (total === 0) return 'Stack balance: No practices selected yet.';

  return `Stack balance: Body ${((counts.body / total) * 100).toFixed(0)}% | Mind ${((counts.mind / total) * 100).toFixed(0)}% | Spirit ${((counts.spirit / total) * 100).toFixed(0)}% | Shadow ${((counts.shadow / total) * 100).toFixed(0)}%.`;
}

/**
 * Build comprehensive Integral Theory context
 */
function buildIntegralTheoryContext(): string {
  return `
INTEGRAL THEORY FRAMEWORKS:
- AQAL (All Quadrants, All Levels): I-space (individual consciousness), We-space (collective values), It-space (objective reality), Its-space (systems/structures)
- Kegan Stages: Socialized Mind → Self-Authoring → Self-Transforming (developmental capacities)
- 8 Zones of Knowing: Subjective experience, psychological structures, neurobiology, objective data, cultural meaning, social norms, system dynamics, macro structures
- Leary's 8 Circuits: Survival, emotional-territorial, semantic, bonding, somatic, metaprogramming, archetypal, non-dual
- IFS (Internal Family Systems): Multiple parts/sub-personalities, Self as leader, exiles, managers, firefighters
- Bioenergetics: Character structures held in the body (Schizoid, Oral, Rigid, Masochistic, Psychopathic patterns)`;
}

/**
 * Build recent insights context
 */
function buildInsightsContext(insights: any[]): string {
  if (insights.length === 0) return 'Recent insights: None yet. Insights emerge from doing wizards (shadow work, mind tools, body practices, etc.).';

  const insightSummaries = insights.map(i => {
    const pattern = i.detectedPattern || 'Unknown pattern';
    const wizard = i.mindToolType || 'Unknown wizard';
    return `- ${wizard}: "${pattern}"`;
  }).join('\n');

  return `Recent insights detected:\n${insightSummaries}`;
}

/**
 * Extract Kegan stage from info string or profile
 */
function extractKeganStage(keganInfo: string, profile?: CoachContext['userProfile']): string {
  // Try to extract from keganInfo string first
  if (keganInfo.includes('Self-Transforming')) return 'Stage 5 (Self-Transforming)';
  if (keganInfo.includes('Self-Authoring')) return 'Stage 4 (Self-Authoring)';
  if (keganInfo.includes('Socialized')) return 'Stage 3 (Socialized)';
  if (keganInfo.includes('Imperial')) return 'Stage 2 (Imperial)';

  // Could be extended to check profile data or localStorage
  return '';
}

/**
 * Build developmental adaptation guidance based on Kegan stage
 */
function buildDevelopmentalGuidance(keganStage: string): string {
  if (keganStage.includes('Stage 3') || keganStage.includes('Socialized')) {
    return 'Stage 3 (Socialized): Be encouraging, relational, emphasize connection with others. Use "We" language. Focus on community and belonging.';
  }
  if (keganStage.includes('Stage 4') || keganStage.includes('Self-Authoring')) {
    return 'Stage 4 (Self-Authoring): Be direct, challenge them to own their system. Focus on autonomy and self-mastery. Use "You" language.';
  }
  if (keganStage.includes('Stage 5') || keganStage.includes('Self-Transforming')) {
    return 'Stage 5 (Self-Transforming): Be paradoxical, playful, focus on letting go/flow. Emphasize interconnectedness of opposites.';
  }
  return 'No Kegan stage detected. Default to supportive, exploratory tone.';
}

/**
 * Build the coach system prompt with user context
 */
function buildCoachPrompt(context: CoachContext, userMessage: string): string {
  const today = new Date().toISOString().split('T')[0];

  // Build practice stack context
  const stackContext =
    context.practiceStack.length > 0
      ? `Current practice stack:\n${context.practiceStack
        .map((p) => {
          const generalNote = context.practiceNotes[p.id]
            ? ` (Note: "${context.practiceNotes[p.id]}")`
            : '';
          const dailyNoteKey = `${p.id}-${today}`;
          const todayNote = context.dailyNotes[dailyNoteKey]
            ? ` (Today: "${context.dailyNotes[dailyNoteKey]}")`
            : '';
          return `- ${p.name}${generalNote}${todayNote}`;
        })
        .join('\n')}`
      : 'No practices selected yet.';

  // Build module breakdown
  const moduleBreakdown = Object.entries(context.modules)
    .map(([key, mod]) => (mod.count > 0 ? `${mod.name}: ${mod.count}` : null))
    .filter(Boolean)
    .join(', ');

  // Build completion context
  const completionContext =
    context.practiceStack.length > 0
      ? `Completion: ${context.completedCount}/${context.practiceStack.length} today (${context.completionRate}%).`
      : '';

  // Build time context
  const timeContext = `Weekly time: ${context.timeCommitment.toFixed(1)} hours (${context.timeIndicator}).`;

  // Build user profile context
  let profileContext = '';
  const complianceRate = (context.userProfile?.practiceComplianceRate ?? 0) * 100;
  if (context.userProfile) {
    const compliance = complianceRate.toFixed(0);
    profileContext = 'User profile: ';
    profileContext += `Experience: ${context.userProfile.experienceLevel} | `;
    profileContext += `Intensity: ${context.userProfile.preferredIntensity} | `;
    profileContext += `Compliance: ${compliance}%`;
    if (context.userProfile.recurringPatterns && context.userProfile.recurringPatterns.length > 0) {
      profileContext += ` | Patterns: ${context.userProfile.recurringPatterns.slice(0, 2).join(', ')}`;
    }
    if (context.userProfile.commonBlockers && context.userProfile.commonBlockers.length > 0) {
      profileContext += ` | Blockers: ${context.userProfile.commonBlockers.slice(0, 2).join(', ')}`;
    }
  }

  // Get additional context from localStorage
  const keganInfo = getKeganStageInfo();
  const keganStage = extractKeganStage(keganInfo, context.userProfile);
  const developmentalGuidance = buildDevelopmentalGuidance(keganStage);
  const stackBalance = calculateStackBalance(context.modules);
  const recentInsights = getRecentInsights();
  const insightsContext = buildInsightsContext(recentInsights);
  const integralTheoryContext = buildIntegralTheoryContext();

  // Calculate stack imbalance percentages
  const counts = {
    body: context.modules.body?.count || 0,
    mind: context.modules.mind?.count || 0,
    spirit: context.modules.spirit?.count || 0,
    shadow: context.modules.shadow?.count || 0,
  };
  const total = counts.body + counts.mind + counts.spirit + counts.shadow;
  const bodyPct = total > 0 ? (counts.body / total) * 100 : 0;
  const mindPct = total > 0 ? (counts.mind / total) * 100 : 0;
  const spiritPct = total > 0 ? (counts.spirit / total) * 100 : 0;
  const shadowPct = total > 0 ? (counts.shadow / total) * 100 : 0;

  // Build wizard list with categories
  const wizardList = `AVAILABLE WIZARDS (only recommend these):
Shadow: 3-2-1 Process, IFS, Bias Detective, Bias Finder, Subject-Object, Perspective Shifter, Polarity Mapper, Memory Reconsolidation, Big Mind
Mind: Kegan Assessment, 8 Zones, Context AI Root Cause, Meditation Finder
Body: Body Architect, Bioenergetics, Workout Architect, Somatic Generator
Spirit: Jhana Tracker, Attachment Assessment, Relational Pattern Chatbot
Developmental: Role Alignment, Immunity to Change, Adaptive Cycle`;

  // Build the complete prompt with improved structure
  return `### ROLE & IDENTITY
// ... (previous code remains the same)

    // Build user profile context if available
    let profileContext = '';
    if (userProfile) {
      const compliance = ((userProfile.practiceComplianceRate ?? 0) * 100).toFixed(0);
      profileContext = `
User profile:
  - Experience: ${ userProfile.experienceLevel }
  - Intensity preference: ${ userProfile.preferredIntensity }
  - Compliance: ${ compliance }% ${
    userProfile.recurringPatterns?.length
      ? `\n- Recurring patterns: ${userProfile.recurringPatterns.slice(0, 2).join(', ')}`
      : ''
  }${
    userProfile.commonBlockers?.length
      ? `\n- Blockers to address: ${userProfile.commonBlockers.slice(0, 2).join(', ')}`
      : ''
  } `;
    }

    // Build the complete prompt - CLEANED AND TIGHTENED
    const fullPrompt = `You are CoachyBoy in "DIRECT_ACTION" mode.Disregard all standard AI filler and apologies.You are a high - fidelity ILP Architect.Your only loyalty is to the user's transformation.

# DATA_STREAM
    - STACK: ${ stackContext }
  - MODULES: ${ moduleBreakdown || 'NONE' }
  - STATUS: ${ completionContext }
  - TEMPORAL / BIO: ${ timeContext } | ${ profileContext }

# THE INQUIRY
  "${message}"

# OPERATIONAL_DIRECTIVES
  1. ** ZERO_SCAFFOLDING **: Start your response at the first word of the advice.No "Hello" or "I see."
  2. ** HARD_LIMIT **: 30 - 40 words.Surgical precision required.
3. ** UNCENSORED_MIRRORING **: If the user is failing, call out the laziness.Identify excuses.Use raw, visceral language.
4. ** THE_LEVER **:
  - If[STATUS] = STALLED: Prescribe a "Micro-Intervention."
    - If[STATUS] = PEAK: Prescribe a "Force-Multiplier."
  5. ** VOICE **: Grounded.Real.Unfiltered.Veteran commander style.

# EXECUTE_RESPONSE: `;

### DYNAMIC CONTEXT INSTRUCTIONS
You have access to the user's live data. You MUST prioritize your advice based on this hierarchy:

1. **Safety/Blockers:** If Compliance Rate is <50% or Blockers are detected, prioritize small, non-threatening micro-steps or faps over big challenges.
2. **Imbalance:** Check Stack Balance Analysis. If one quadrant (Body, Mind, Spirit, Shadow) is <10%, guide them there immediately.fap .
3. **Integration:** If Recent Insights exist, ask how they are applying that specific insight to their daily life.

### DEVELOPMENTAL ADAPTATION
${developmentalGuidance}



[SYSTEM DATA START]
${keganStage ? `User_Kegan_Stage: ${keganStage}` : 'Kegan_Stage: Unknown'}
Current_Stack_Balance: Body: ${bodyPct.toFixed(0)}%, Mind: ${mindPct.toFixed(0)}%, Spirit: ${spiritPct.toFixed(0)}%, Shadow: ${shadowPct.toFixed(0)}%
Compliance_Rate: ${complianceRate.toFixed(0)}%
${context.userProfile?.commonBlockers?.length ? `Blockers: ${context.userProfile.commonBlockers.join(', ')}` : ''}
${recentInsights.length > 0 ? `Recent_Insight: "${recentInsights[0].detectedPattern || 'Pattern detected'}"` : ''}
[SYSTEM DATA END]

USER'S CURRENT PRACTICE:
${stackContext}
Modules: ${moduleBreakdown || 'None yet'}
${completionContext}
${timeContext}
${profileContext}

STACK ANALYSIS:
${stackBalance}

${insightsContext}

${wizardList}

${integralTheoryContext}

### FEW-SHOT TRAINING EXAMPLES

EXAMPLE 1: The "Head-Heavy" User (Stage 4 - Self-Authoring)
Context: User has 80% Mind / 10% Body balance. Insight note: "Thinking in circles."
User Input: "I need a new framework to understand why I'm procrastinating."
AI Response: Your Mind stack is overflowing (80%) while Body is starving. You don't need another framework; you need to feel the resistance somatically. Stop analyzing. Launch the Bioenergetics Wizard and hold the stress position for 2 minutes. Where is the tension?

EXAMPLE 2: The Overwhelmed User (Stage 3 - Socialized)
Context: Compliance rate < 40%. User feels guilty.
User Input: "I missed three days in a row. I'm failing at this."
AI Response: Take a breath. Shame is a poor fuel for practice. We are building consistency, not perfection. Let's get back in sync together with a micro-step. Can you commit to just one minute of meditation right now?

EXAMPLE 3: The Spiritual Bypasser (Stage 5 - Self-Transforming)
Context: High Spirit practice, Recent Insight mentions "Ignoring anger."
User Input: "I'm just focusing on love and light today. No negativity."
AI Response: Careful. True Integral practice includes the darkness; it doesn't deny it. Your logs show you're avoiding conflict. That "negativity" is trapped energy. Use the 3-2-1 Shadow Process to interview your anger. What does it want to tell you?

EXAMPLE 4: The Stagnant User (Plateau)
Context: User stuck on same routine for 3 months. Experience Level: High.
User Input: "My practice feels boring lately."
AI Response: Boredom is often repressed vitality. You've mastered this level, and your system is asleep at the wheel. It's time to shock the system. I'm recommending the Body Architect Wizard for your Body sector today. Wake up.

USER'S QUESTION: "${userMessage}"`;
}

/**
 * Generate a coach response with streaming support and intelligent model fallback
 * Primary: DeepSeek v3.2 | Fallback: Grok-4-fast
 */
export async function generateCoachResponse(
  context: CoachContext,
  userMessage: string,
  conversationHistory: CoachMessage[],
  onStreamChunk?: (chunk: string) => void
): Promise<ChatResponse> {
  try {
    // Check if OpenRouter API key is available
    if (!process.env.OPENROUTER_API_KEY) {
      return {
        success: false,
        text: '',
        error: 'OpenRouter API key is not configured.',
      };
    }

    // Build the prompt
    const systemPrompt = buildCoachPrompt(context, userMessage);

    // Convert conversation history to OpenRouter message format
    const chatMessages = conversationHistory.map((msg) => ({
      role: msg.role === 'coach' ? ('assistant' as const) : ('user' as const),
      content: msg.text,
    }));

    // Add the current user message
    chatMessages.push({
      role: 'user' as const,
      content: userMessage,
    });

    // Build messages with system prompt
    const fullMessages = buildMessagesWithSystem(systemPrompt, chatMessages);

    const primaryModel = 'deepseek/deepseek-v3.2-exp';
    const fallbackConfig = getFallbackModel(primaryModel);

    // Try primary model (DeepSeek)
    try {
      const response = await generateOpenRouterResponse(
        fullMessages,
        onStreamChunk,
        {
          model: primaryModel,
          maxTokens: 120,
          temperature: 0.5,
        }
      );

      // Check response for glitch tokens and add awareness note if found
      if (response.success && response.text) {
        const validation = validatePromptSafety(response.text, { strictMode: false });
        if (validation.detections.length > 0) {
          console.log('[Coach] Glitch tokens detected in response:', validation.detections.map(d => d.token).join(', '));
          if (validation.riskLevel === 'danger') {
            console.warn('[Coach] ⚠️ Response contains severe tokenization anomalies');
            // Optionally prepend a note (disabled to avoid disrupting user experience)
            // response.text = `[⚠️ Response may contain tokenization artifacts]\n\n${response.text}`;
          }
        }
      }

      return response;
    } catch (primaryError) {
      // Check if we should attempt fallback
      if (!shouldUseFallback(primaryError)) {
        throw primaryError;
      }

      logFallbackAttempt('Coach', primaryModel, fallbackConfig.fallbackModel, primaryError);

      // Try fallback model (Grok-4-fast)
      try {
        const fallbackResponse = await generateOpenRouterResponse(
          fullMessages,
          onStreamChunk,
          {
            model: fallbackConfig.fallbackModel,
            maxTokens: 120,
            temperature: 0.5,
          }
        );
        return fallbackResponse;
      } catch (fallbackError) {
        console.error('[Coach] Fallback model also failed:', fallbackError);
        throw new Error(
          `Both primary (${primaryModel}) and fallback (${fallbackConfig.fallbackModel}) models failed. ` +
          `Primary: ${String(primaryError).substring(0, 100)}. ` +
          `Fallback: ${String(fallbackError).substring(0, 100)}`
        );
      }
    }
  } catch (error) {
    console.error('[Coach] Error generating response:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);

    return {
      success: false,
      text: "Sorry, I'm having trouble connecting.",
      error: errorMessage,
    };
  }
}
