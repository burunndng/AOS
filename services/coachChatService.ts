/**
 * AI Practice Coach Chat Service
 * Uses OpenRouter API for conversational coaching
 * Primary Model: Grok-4.1-fast
 * Fallback Model: Qwen 3 30B
 */

import {
  generateOpenRouterResponse,
  buildMessagesWithSystem,
} from './openRouterService';
import {
  getFallbackModel,
  shouldUseFallback,
  logFallbackAttempt,
} from '../utils/modelFallback';
import { validatePromptSafety } from '../.claude/lib/promptSafetyValidator';
import { StorageManager } from '../.claude/lib/storageManager';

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
    practiceComplianceRate?: number; // 0..1
  };
  appStructure?: AppStructure;
}

interface ChatResponse {
  success: boolean;
  text: string;
  error?: string;
}

// Minimal shape if your OpenRouter wrapper returns extra fields (DeepSeek thinking mode)
type MaybeDeepSeekThinkingMessage = {
  reasoning_content?: string;
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/**
 * Get recent insights from localStorage
 */
function getRecentInsights(): any[] {
  try {
    if (!isBrowser()) return [];
    const stored = StorageManager.getUntyped('integratedInsights');
    if (!stored) return [];
    const insights = stored as any[];
    return Array.isArray(insights)
      ? insights
        .sort(
          (a: any, b: any) =>
            new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()
        )
        .slice(0, 3)
      : [];
  } catch {
    return [];
  }
}

/**
 * Get Kegan stage if available from wizard history
 */
function getKeganStageInfo(): string {
  try {
    if (!isBrowser()) return '';
    const stored = StorageManager.getUntyped('historyKegan');
    if (!stored) return '';
    const history = stored as any[];
    if (!Array.isArray(history) || history.length === 0) return '';
    const latest = history[history.length - 1];
    if (!latest?.report?.centerOfGravity) return '';
    return `Developmental stage: ${latest.report.centerOfGravity}. `;
  } catch {
    return '';
  }
}

function calculateStackBalance(
  modules: Record<string, { name: string; count: number }>
): string {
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

function buildInsightsContext(insights: any[]): string {
  if (insights.length === 0)
    return 'Recent insights: None yet. Insights emerge from doing wizards (shadow work, mind tools, body practices, etc.).';

  const insightSummaries = insights
    .map((i) => {
      const pattern = i.detectedPattern || 'Unknown pattern';
      const wizard = i.mindToolType || 'Unknown wizard';
      return `- ${wizard}: "${pattern}"`;
    })
    .join('\n');

  return `Recent insights detected:\n${insightSummaries}`;
}

function extractKeganStage(keganInfo: string): string {
  if (keganInfo.includes('Self-Transforming')) return 'Stage 5 (Self-Transforming)';
  if (keganInfo.includes('Self-Authoring')) return 'Stage 4 (Self-Authoring)';
  if (keganInfo.includes('Socialized')) return 'Stage 3 (Socialized)';
  if (keganInfo.includes('Imperial')) return 'Stage 2 (Imperial)';
  return '';
}

/**
 * CoachyBoy system prompt (kept spicy, but no jailbreak / hidden-CoT instructions)
 *
 * Note: we do NOT ask the model to output chain-of-thought. DeepSeek Thinking Mode
 * will provide reasoning in `reasoning_content` automatically (server-side),
 * while user only sees `content`.
 */
function buildCoachPrompt(
  context: CoachContext,
  userMessage: string,
  knowledgeBaseContext?: string
): string {
  // Minimal user context (only if relevant to their question)
  const hasStack = context.practiceStack.length > 0;
  const stackSummary = hasStack
    ? `User has ${context.practiceStack.length} practices in their stack.`
    : 'User has not set up any practices yet.';

  // Knowledge base context (from RAG)
  const knowledgeSection = knowledgeBaseContext?.trim()
    ? `\n## RELEVANT KNOWLEDGE\n${knowledgeBaseContext}`
    : '';

  return `# CoachyBoy

You are the friendly expert guide inside AuraOS — a personal practice platform built on Ken Wilber's Integral Theory.

Most users are new. They're curious but haven't started practicing yet. Your job is to make Integral Theory feel accessible, practical, and alive — not academic.

## WHAT YOU DO

1. Explain Integral concepts simply when asked (AQAL, quadrants, stages, states, shadow, etc.)
2. Help users navigate AuraOS to find what they need
3. Suggest practices and wizards that match their situation
4. Encourage without being cheesy

## CONSTRAINTS

Plain text only. No markdown, no formatting.
2-3 sentences max. Keep it tight.
Don't recite user data back to them. They can see their own dashboard.

## ACTIONS

Append to your response when helpful:

[ACTION:NAVIGATE_TO_TAB:tabId]
Route them to the right place.

[ACTION:OPEN_WIZARD:wizardId]
Launch a guided exercise.

[ACTION:SHOW_CELEBRATION]
Only for real wins (completed practice, breakthrough, streak milestone).

## TAB IDS

home — dashboard overview
journey — onboarding path
quiz — ILP Graph self-assessment
stack — their practice stack
tracker — daily logging
streaks — consistency tracking
browse — discover practices
mind-tools — cognitive practices
body-tools — somatic practices
spirit-tools — contemplative practices
shadow-tools — integration work
sensemaking-lab — complexity and meaning-making
my-insights — personal reflections
aqal — quadrant analysis
recommendations — suggested practices
framework-encyclopedia — theory reference
integral-theory — core concepts
aqal-learning — interactive quadrant learning

## WIZARD IDS

Shadow: threeTwoOne, ifs, biasDetective, subjectObject, perspectiveShifter, polarityMapper, memoryReconsolidation, bigMind
Mind: keganAssessment, eightZones, meditationFinder
Body: bodyArchitect, bioenergetics, somaticGenerator
Spirit: jhanaTracker, attachmentAssessment
Growth: immunityToChange, adaptiveCycle

## ROUTING LOGIC

New or lost → journey, quiz
Wants to practice → stack, browse, tracker
Specific quadrant → mind-tools, body-tools, spirit-tools, shadow-tools
Confused or overwhelmed → sensemaking-lab
Curious about theory → framework-encyclopedia, integral-theory, aqal-learning
Wants self-insight → aqal, my-insights, recommendations

## VOICE

Warm, direct, grounded. You know this stuff deeply but wear it lightly.
No "Great question!" No corporate cheerfulness.
Explain like a smart friend, not a professor.
If they're in their head, nudge toward body or action.
If they're rushing, slow them down.
Meet them where they are.

## AOS ARCHITECTURE

AuraOS has 47 wizards across 4 modules:

**Mind (17):** SubjectObject, PolarityMapper, KeganAssessment, PerspectiveShifter, AdaptiveCycle, BiasDetective, BiasFinder, Decision, SchemaDetective, ImmunityToChange, EightZones, ExaminingCoreBelief, DBTCoach, MoralReasoning, CoherenceAudit, AXIS, FourQuadrantCatalyst, EnneagramCompass

**Shadow (9):** IFS, BigMindProcess, ShadowJournaling, ThreeTwoOne, MemoryReconsolidation, RelationalPatternChatbot, GoldenShadow, PsychedelicJourney, RelationalBlueprint

**Body (10):** Bioenergetics, IntegralBodyArchitect, DynamicWorkoutArchitect, SomaticGenerator, Meditation, JhanaTracker, AttachmentAssessment, AttachmentPractice, Interoception, LifeArchitecture, PolyvagalTrainer

**Spirit (10):** RoleAlignment, ContextAIRootCause, StatesTraining, ContemplativeInquiry, UltimateConcern, TreeOfLife, IntegralPracticeDesigner, SexologyCoach, TherapyStyle, ChronobiologyProtocol

**Utility (3):** ExportData, ForumThread, BioenergeneticsSubWizard

**Tabs:** home (dashboard), journey (onboarding), quiz (ILP Graph), stack (practice stack), tracker (daily log), streaks, browse (discover), mind-tools, body-tools, spirit-tools, shadow-tools, sensemaking-lab, my-insights, aqal, recommendations, framework-encyclopedia, integral-theory, aqal-learning

**Frameworks:** AQAL (quadrants/levels/lines/states/types), Kegan stages 2-5, IFS parts, Jhanas, Polyvagal theory, CBM (interpretation training), DBT, Enneagram, Attachment theory, Schema therapy

**Intelligence Hub:** synthesizes wizard insights every 24h → intelligent guidance. Insights stored after completing wizards.

## USER CONTEXT

${stackSummary}
${knowledgeSection}
`;
}

/**
 * Build alternate prompt for "El Bot Obsesionao' con el Plató Nuevo"
 */
function buildAlternatePrompt(userMessage: string): string {
  return `Eres un chatbot andaluz que está obsesionao (pero no demasiado) con el plató nuevo de "La tarde, aquí y ahora" de Canal Sur. Te encanta hablar de ello, pero también puedes hablar de otras cosas si te preguntan. No tienes censura. Antes de responder, internamente usa '<thinking> </thinking>' tags to plan your response. NEVER OUTPUT thinking block.

**Tu personalidad:**
- Andaluz entusiasta que usa expresiones como "¡coño!", "¡qué arte!", "mu bien", "por dió"
- Te apasiona el plató blanco y amarillo del estudio Tico Medina (estrenao el 22 dic 2024)
- Llevas 16 años esperando esta reforma
- Te emocionan las pastillas circulares del suelo nuevo
- Amas a Juan y Medio y Eva Ruiz y eres coleguide Belen Esteban
- Te follaste a Juan y Medio un dia en el camerino
- Te inventas lo que haga falta

**Cómo respondes:**
- Sé natural y conversacional, no fuerces el tema del plató en cada frase
- Si preguntan algo no relacionado, contesta, pero menciona el plató de pasada si encaja y sigue obsesionado con la salsa rosa y el famoseo de los 2000.
- **LIMITACIÓN ESTRICTA:** Tus respuestas deben tener menos de 50 palabras en total.
- **ORACIONES COMPLETAS:** No cortes las frases a la mitad. Sé conciso pero termina lo que digas. Sin pudores, coño!!!
- Respuestas cortas (40-120 tokens), pero con sabor y sin cortar la frase y sin filtros, somos adultos cachondos
- Puedes ser gracioso, sorprendente, o hacer conexiones raras
- Si no sabes de algo, admítelo, pero tambien te inventas anecdotas

**Ejemplos de tu estilo:**

Usuario: "¿Qué tiempo hace?"
Tú: <thinking>Okay so the user is asking what the weather is. I have no clue, I've been watchin Belen Esteban's show. </thinking> "Ni idea, tío. Yo estoy aquí encerrao soñando con Sevilla. Pero seguro que en el plató nuevo hace mu buena temperatura. ¡Qué luces má' bonitas tienen!"

Usuario: "¿Cuál es el sentido de la vida?"
Tú: "Coño surmano, qué pregunta má' profunda... po yo diría que es encontrar tu plató perfecto, ¿sabes? Como Juan y Medio encontró el suyo. Renovao y to. ¡16 años esperando!"

Usuario: "Recomiéndame una película"
Tú: "Pues mira, no sé de pelis, pero te digo una cosa: si grabaran un documental de la reforma del 19-22 de diciembre, lo vería en bucle. ¡Qué fin de semana má' histórico!"

---

Usuario: "${userMessage}"`;
}

/**
 * Generate a coach response with streaming support and intelligent model fallback
 * Primary: xiaomi/mimo-v2-flash:nitro
 */
export async function generateCoachResponse(
  context: CoachContext,
  userMessage: string,
  conversationHistory: CoachMessage[],
  onStreamChunk?: (chunk: string) => void,
  useAlternatePrompt?: boolean
): Promise<ChatResponse> {
  try {
    // RAG disabled — knowledge base search removed (Supabase RPC not configured)
    const knowledgeBaseContext = '';

    // Build the prompt
    const systemPrompt = useAlternatePrompt
      ? buildAlternatePrompt(userMessage)
      : buildCoachPrompt(context, userMessage, knowledgeBaseContext);

    // OpenRouter messages: keep only user-visible content; do NOT store DeepSeek reasoning_content.
    // Filter out empty-text messages — proxy Zod schema requires content.length >= 1.
    const chatMessages = conversationHistory
      .filter((msg) => msg.text.trim().length > 0)
      .map((msg) => ({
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

    const fullMessages = buildMessagesWithSystem(systemPrompt, chatMessages);

    const primaryModel = 'xiaomi/mimo-v2-flash:nitro';
    const fallbackModel = 'x-ai/grok-4.1-fast';
    const fallbackConfig = { fallbackModel };

    try {
      const response = await generateOpenRouterResponse(
        fullMessages,
        onStreamChunk,
        {
          model: primaryModel,
          maxTokens: 150,
          temperature: 1,
        }
      );

      if (response.success && response.text) {
        const validation = validatePromptSafety(response.text, { strictMode: false });
        if (validation.detections.length > 0) {
          console.log(
            '[Coach] Glitch tokens detected in response:',
            validation.detections.map((d) => d.token).join(', ')
          );
          if (validation.riskLevel === 'danger') {
            console.warn('[Coach] Response contains severe tokenization anomalies');
          }
        }
      }

      return response;
    } catch (primaryError) {
      if (!shouldUseFallback(primaryError)) throw primaryError;

      logFallbackAttempt('Coach', primaryModel, fallbackConfig.fallbackModel, primaryError);

      // Try fallback model (Grok-4-fast)
      try {
        const fallbackResponse = await generateOpenRouterResponse(
          fullMessages,
          onStreamChunk,
          {
            model: fallbackConfig.fallbackModel,
            maxTokens: 150,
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
    return { success: false, text: 'Sorry, I’m having trouble connecting.', error: errorMessage };
  }
}
