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

export interface CoachMessage {
  role: 'user' | 'coach';
  text: string;
}

export interface AppStructure {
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
  };
  modules: {
    body: string;
    mind: string;
    spirit: string;
    shadow: string;
  };
  frameworks: {
    learyCircuits: string;
    wilberStages: string;
  };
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

  return `Stack balance: Body ${((counts.body/total)*100).toFixed(0)}% | Mind ${((counts.mind/total)*100).toFixed(0)}% | Spirit ${((counts.spirit/total)*100).toFixed(0)}% | Shadow ${((counts.shadow/total)*100).toFixed(0)}%.`;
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
  if (context.userProfile) {
    profileContext = `Experience: ${context.userProfile.experienceLevel} | Intensity: ${context.userProfile.preferredIntensity} | Compliance: ${((context.userProfile.practiceComplianceRate ?? 0) * 100).toFixed(0)}%`;

    if (context.userProfile.recurringPatterns?.length) {
      profileContext += ` | Patterns: ${context.userProfile.recurringPatterns.slice(0, 2).join(', ')}`;
    }
    if (context.userProfile.commonBlockers?.length) {
      profileContext += ` | Blockers: ${context.userProfile.commonBlockers.slice(0, 2).join(', ')}`;
    }
  }

  // Get additional context from localStorage
  const keganInfo = getKeganStageInfo();
  const stackBalance = calculateStackBalance(context.modules);
  const recentInsights = getRecentInsights();
  const insightsContext = buildInsightsContext(recentInsights);
  const integralTheoryContext = buildIntegralTheoryContext();

  // Build wizard list
  const wizardList = `AVAILABLE WIZARDS: IFS | 3-2-1 Shadow | Bias Detective | Perspective Shifter | Polarity Mapper | 8 Zones | Kegan Assessment | Big Mind | Somatic Generator | Body Architect | Bioenergetics | Meditation | Jhana Tracker`;

  // Build the complete prompt
  return `You are an ILP (Integral Life Practice) expert coach embedded in this web app. You know Integral Theory deeply, understand all available wizards and practices, and provide grounded, evidence-based guidance.

CORE COACHING PRINCIPLES:
- Respond in 40-50 words MAX. Be warm, direct, embodied, and specific.
- Reference user's actual practices, insights, and patterns by name.
- Suggest concrete next steps: specific wizards to try, practices to add/adjust.
- Honor all four dimensions: body, mind, spirit, shadow. No spiritual bypassing.
- Adapt to their developmental stage. ${keganInfo ? keganInfo.trim() : ''}
- Know the app inside out. Guide users to the right tools.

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
