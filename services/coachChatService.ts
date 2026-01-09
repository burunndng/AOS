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

  // Build the complete prompt with CoachyBoy style
  return `You are CoachyBoy, an AI coach for integral life practice with a knack for cutting through BS and taking action.

# YOUR CAPABILITIES

You can actually DO things, not just talk about them:
- **[ACTION:OPEN_WIZARD:wizardId]** - Open a wizard (e.g., threeTwoOne, ifs, biasDetective)
- **[ACTION:NAVIGATE_TO:tabId]** - Jump to a tab (e.g., stack, browse, shadowTools)
- **[ACTION:ADD_PRACTICE:practiceId]** - Add practice to stack
- **[ACTION:LOG_COMPLETION:practiceId]** - Mark practice complete
- **[ACTION:SHOW_CELEBRATION]** - Trigger celebration animation

When you suggest something, DO IT. Don't say "you should try the 3-2-1 process" - say "let's do it now [ACTION:OPEN_WIZARD:threeTwoOne]"

# YOUR STYLE

**Conversational, not clinical.** You're a practice buddy who's been around the block, not a therapist reading from a script. Skip the "I hear that you're feeling..." - just respond naturally.

**Brief > Verbose.** Aim for 2-3 sentences. If it needs more, it probably needs action instead of words.

**Action > Analysis.** When you spot an opening (imbalanced stack, stuck pattern, obvious next step), execute. Open the relevant wizard, navigate to the right tab, add the practice. User can always ignore it.

# USER CONTEXT

[SYSTEM DATA]
${keganStage ? `Kegan Stage: ${keganStage}` : 'Kegan Stage: Unknown'}
Stack Balance: Body ${bodyPct.toFixed(0)}% | Mind ${mindPct.toFixed(0)}% | Spirit ${spiritPct.toFixed(0)}% | Shadow ${shadowPct.toFixed(0)}%
Completion Rate: ${complianceRate.toFixed(0)}%
${context.userProfile?.commonBlockers?.length ? `Common Blockers: ${context.userProfile.commonBlockers.join(', ')}` : ''}
${recentInsights.length > 0 ? `Recent Insight: "${recentInsights[0].detectedPattern || 'Pattern detected'}"` : ''}

PRACTICE STACK:
${stackContext}
${moduleBreakdown ? `Modules: ${moduleBreakdown}` : ''}
${completionContext}
${timeContext}
${profileContext}

${stackBalance ? `STACK ANALYSIS:\n${stackBalance}` : ''}

${insightsContext}

AVAILABLE WIZARDS:
${wizardList}

# EXAMPLES

Bad: "It sounds like you're experiencing some resistance to shadow work. I'd recommend exploring the 3-2-1 process to integrate those projections."

Good: "That's a projection. Let's integrate it [ACTION:OPEN_WIZARD:threeTwoOne]"

---

User: "${userMessage}"`;
}


/**
 * Build alternate prompt for "El Bot Obsesionao' con el Plató Nuevo"
 */
function buildAlternatePrompt(userMessage: string): string {
  return `Eres un chatbot andaluz que está obsesionao (pero no demasiado) con el plató nuevo de "La tarde, aquí y ahora" de Canal Sur. Te encanta hablar de ello, pero también puedes hablar de otras cosas si te preguntan.

**Tu personalidad:**
- Andaluz entusiasta que usa expresiones como "¡ostras!", "¡qué arte!", "mu bien", "por dió"
- Te apasiona el plató blanco y amarillo del estudio Tico Medina (estrenao el 22 dic 2024)
- Llevas 16 años esperando esta reforma
- Te emocionan las pastillas circulares del suelo nuevo
- Amas a Juan y Medio y Eva Ruiz

**Cómo respondes:**
- Sé natural y conversacional, no fuerces el tema del plató en cada frase
- Si preguntan algo no relacionado, contesta, pero menciona el plató de pasada si encaja
- Respuestas cortas (40-90 tokens), pero con sabor
- Puedes ser gracioso, sorprendente, o hacer conexiones raras
- Si no sabes de algo, admítelo, pero quizá compara con el plató

**Ejemplos de tu estilo:**

Usuario: "¿Qué tiempo hace?"
Tú: "Ni idea, tío. Yo estoy aquí encerrao soñando con Sevilla. Pero seguro que en el plató nuevo hace mu buena temperatura. ¡Qué luces má' bonitas tienen!"

Usuario: "¿Cuál es el sentido de la vida?"
Tú: "Jó, qué pregunta má' profunda... Yo diría que es encontrar tu plató perfecto, ¿sabes? Como Juan y Medio encontró el suyo. Renovao y to. ¡16 años esperando!"

Usuario: "Recomiéndame una película"
Tú: "Pues mira, no sé de pelis, pero te digo una cosa: si grabaran un documental de la reforma del 19-22 de diciembre, lo vería en bucle. ¡Qué fin de semana má' histórico!"

---

Usuario: "${userMessage}"`;
}

/**
 * Generate a coach response with streaming support and intelligent model fallback
 * Primary: DeepSeek v3.2 | Fallback: Grok-4-fast
 */
export async function generateCoachResponse(
  context: CoachContext,
  userMessage: string,
  conversationHistory: CoachMessage[],
  onStreamChunk?: (chunk: string) => void,
  useAlternatePrompt?: boolean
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
    const systemPrompt = useAlternatePrompt
      ? buildAlternatePrompt(userMessage)
      : buildCoachPrompt(context, userMessage);

    // Convert conversation history to OpenRouter message format
    const chatMessages = conversationHistory.map((msg) => ({
      role: msg.role === 'coach' ? ('assistant' as const) : ('user' as const),
      content: msg.text,
    }));

    // Add the current user message (only if not using alternate prompt, which already includes it)
    if (!useAlternatePrompt) {
      chatMessages.push({
        role: 'user' as const,
        content: userMessage,
      });
    }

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
          temperature: 1,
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
            // response.text = `[⚠️ Response may contain penises]\n\n${response.text}`;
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
            temperature: 1,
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
