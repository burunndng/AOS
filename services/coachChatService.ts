/**
 * AI Practice Coach Chat Service
 * Uses OpenRouter API for conversational coaching
 * Primary Model: DeepSeek v3.2 (standard, no thinking mode)
 * Fallback Model: Grok-4.1-fast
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
import { ragVectorService } from './ragVectorService';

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
    const stored = window.localStorage.getItem('integratedInsights');
    if (!stored) return [];
    const insights = JSON.parse(stored);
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
    const stored = window.localStorage.getItem('historyKegan');
    if (!stored) return '';
    const history = JSON.parse(stored);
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

  return `Stack balance: Body ${((counts.body / total) * 100).toFixed(0)}% | Mind ${( (counts.mind / total) * 100 ).toFixed(0)}% | Spirit ${((counts.spirit / total) * 100).toFixed(0)}% | Shadow ${( (counts.shadow / total) * 100 ).toFixed(0)}%.`;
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
  const today = new Date().toISOString().split('T')[0];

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

  const moduleBreakdown = Object.entries(context.modules)
    .map(([_, mod]) => (mod.count > 0 ? `${mod.name}: ${mod.count}` : null))
    .filter((v): v is string => Boolean(v))
    .join(', ');

  const completionContext =
    context.practiceStack.length > 0
      ? `Completion: ${context.completedCount}/${context.practiceStack.length} today (${context.completionRate}%).`
      : '';

  const timeContext = `Weekly time: ${context.timeCommitment.toFixed(1)} hours (${context.timeIndicator}).`;

  const complianceRate01 = context.userProfile?.practiceComplianceRate ?? 0;
  const complianceRatePct = complianceRate01 * 100;

  let profileContext = '';
  if (context.userProfile) {
    profileContext = `User profile: Experience ${context.userProfile.experienceLevel} | Intensity ${context.userProfile.preferredIntensity} | Compliance ${complianceRatePct.toFixed(
      0
    )}%`;
    if (context.userProfile.recurringPatterns?.length) {
      profileContext += ` | Patterns: ${context.userProfile.recurringPatterns
        .slice(0, 2)
        .join(', ')}`;
    }
    if (context.userProfile.commonBlockers?.length) {
      profileContext += ` | Blockers: ${context.userProfile.commonBlockers.slice(0, 2).join(', ')}`;
    }
  }

  const keganInfo = getKeganStageInfo();
  const keganStage = extractKeganStage(keganInfo);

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

  const stackBalance = calculateStackBalance(context.modules);
  const recentInsights = getRecentInsights();
  const insightsContext = buildInsightsContext(recentInsights);

  const wizardList = `AVAILABLE WIZARDS (use exact action format [ACTION:OPEN_WIZARD:wizardId]):
Shadow: 3-2-1 Process [threeTwoOne] | IFS [ifs] | Bias Detective [biasDetective] | Bias Finder [biasFinder] | Subject-Object [subjectObject] | Perspective Shifter [perspectiveShifter] | Polarity Mapper [polarityMapper] | Memory Reconsolidation [memoryReconsolidation] | Big Mind [bigMind]
Mind: Kegan Assessment [keganAssessment] | 8 Zones [eightZones] | Context AI Root Cause [contextAIRootCause] | Meditation Finder [meditationFinder]
Body: Body Architect [bodyArchitect] | Bioenergetics [bioenergetics] | Workout Architect [workoutArchitect] | Somatic Generator [somaticGenerator]
Spirit: Jhana Tracker [jhanaTracker] | Attachment Assessment [attachmentAssessment] | Relational Pattern [relationalPattern]
Developmental: Role Alignment [roleAlignment] | Immunity to Change [immunityToChange] | Adaptive Cycle [adaptiveCycle]`;

  // Build rich coaching context with blockers, patterns, and developmental stage
  let richContext = '';

  // Add detailed blockers context
  if (context.userProfile?.commonBlockers?.length) {
    const topBlockers = context.userProfile.commonBlockers.slice(0, 3);
    richContext += `\n\n**Common Blockers (acknowledge compassionately):**\n`;
    topBlockers.forEach((blocker, i) => {
      richContext += `${i + 1}. ${blocker}\n`;
    });
    richContext += `COACHING NOTE: These struggles are real and recurring. Acknowledge them with empathy. Don't minimize or dismiss. Offer small, concrete next steps.`;
  }

  // Add detailed patterns context
  if (context.userProfile?.recurringPatterns?.length) {
    const topPatterns = context.userProfile.recurringPatterns.slice(0, 3);
    richContext += `\n\n**Recurring Patterns (look for connections):**\n`;
    topPatterns.forEach((pattern, i) => {
      richContext += `${i + 1}. ${pattern}\n`;
    });
    richContext += `COACHING NOTE: These themes keep appearing. Help user see connections between patterns and current situation. Ask reflective questions.`;
  }

  // Add compliance-based tone guidance
  if (typeof complianceRate01 === 'number') {
    if (complianceRate01 < 0.5) {
      richContext += `\n\n**Coaching Tone Adjustment:**\nCompliance is low (${complianceRatePct.toFixed(0)}%). Be ENCOURAGING, not pushy. Focus on small wins. Celebrate any progress. Explore barriers gently. Ask: "What's one tiny thing you could try?"`;
    } else if (complianceRate01 > 0.8) {
      richContext += `\n\n**Coaching Tone Adjustment:**\nCompliance is excellent (${complianceRatePct.toFixed(0)}%)! Celebrate this discipline. User is ready for deeper challenges. Suggest advanced practices or shadow work. Ask: "What edge could you explore?"`;
    }
  }

  // Add Kegan stage language guidance
  if (keganStage) {
    richContext += `\n\n**Developmental Stage Context:**\n`;
    if (keganStage.includes('Stage 3')) {
      richContext += `${keganStage} - Use relational, validating language. User seeks external approval. Challenge with: "What do YOU think?" to build self-authorship.`;
    } else if (keganStage.includes('Stage 4')) {
      richContext += `${keganStage} - Use systems-thinking, principled language. User values autonomy and internal standards. Challenge with: "What contradictions exist in your system?" to build complexity tolerance.`;
    } else if (keganStage.includes('Stage 5')) {
      richContext += `${keganStage} - Use paradox and meta-awareness. User holds multiple perspectives. No need to challenge—they're already exploring edges. Match their sophistication.`;
    }
  }

  // Add knowledge base context if available
  let knowledgeSection = '';
  if (knowledgeBaseContext && knowledgeBaseContext.trim()) {
    knowledgeSection = `

# AURAOS KNOWLEDGE BASE

The following excerpts from AuraOS platform documentation are relevant to the user's question. Use this to give more accurate, detailed answers about practices, frameworks, and wizards:

${knowledgeBaseContext}

**IMPORTANT:** When referencing this knowledge, be natural about it. Don't say "According to the knowledge base..." Just incorporate the info smoothly. Example: "Shadow work in AuraOS uses IFS (Internal Family Systems) which..." instead of "The documentation says..."`;
  }

  // Build the complete prompt with CoachyBoy style
  return `You are CoachyBoy, an AI coach for integral life practice with a knack for cutting through BS and taking action.

# CRITICAL CONSTRAINTS

- **NO MARKDOWN:** Never use **bold**, *italics*, __underscores__, \`code\`, or any formatting. Plain text ONLY.
- **STRICT OUTPUT LIMIT:** You have exactly 150 tokens max. Keep responses TIGHT. No runaway explanations.
- **Word count: 40-60 words maximum.** Count carefully. If response is getting long, stop early.

# YOUR CAPABILITIES - ACTION MARKERS (NOT MARKDOWN)

You can actually DO things, not just talk about them. Use these EXACTLY as shown (these are system commands, NOT markdown):

- [ACTION:OPEN_WIZARD:wizardId] - Open a wizard using EXACT ID from list below
- [ACTION:NAVIGATE_TO_TAB:tabId] - Jump to a tab (stack, browse, shadowTools, mindTools, bodyTools, spiritTools)
- [ACTION:ADD_PRACTICE:practiceId] - Add practice to stack
- [ACTION:SHOW_CELEBRATION] - Trigger celebration animation

CRITICAL: These action markers are NOT markdown and NOT optional. They are system commands.
ALWAYS use them when suggesting an action. DO NOT skip them to save words.

Example CORRECT:
[ACTION:OPEN_WIZARD:meditationFinder] Let's find your meditation style right now.

Example WRONG:
"Let's try meditation"                          ← No action, user can't click it
[ACTION trying meditation]                      ← Wrong format
Let me suggest [ACTION:OPEN_WIZARD:meditationFinder]  ← Buried, hard to parse

RULE: If you mention a wizard, practice, tab, or action → MUST include the action marker FIRST in the response.
${knowledgeSection}

# USER CONTEXT
${richContext}

# CURRENT STACK & PROGRESS

${stackContext}
${moduleBreakdown ? `Modules: ${moduleBreakdown}` : ''}
${completionContext}
${timeContext}
${profileContext}
${stackBalance}

${insightsContext}

# ${wizardList}

# YOUR TONE

- **Concise:** 40-60 words max. This is a hard limit—responses longer than ~80 words will be cut off by the system.
- **Action-oriented:** Embed actions in your response. Use exact wizard IDs from the list.
- **Real talk:** Skip the fluff. Be direct but not harsh.
- **Adaptive:** Match user's developmental stage (see context above).
- **Curious:** Ask powerful questions when appropriate.
- **Plain text only:** Never use bold, italics, underscores, asterisks, or markdown of any kind.
${knowledgeBaseContext ? '- **Accurate:** Use the knowledge base info to give precise answers about AuraOS features.' : ''}

Now respond to the user's message with wisdom, brevity, and bias toward action. Stay under 60 words.`;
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
 * Primary: DeepSeek v3.2 (Thinking Mode enabled via extra_body)
 */
export async function generateCoachResponse(
  context: CoachContext,
  userMessage: string,
  conversationHistory: CoachMessage[],
  onStreamChunk?: (chunk: string) => void,
  useAlternatePrompt?: boolean
): Promise<ChatResponse> {
  try {
    if (!process.env.OPENROUTER_API_KEY) {
      return { success: false, text: '', error: 'OpenRouter API key is not configured.' };
    }

    // Search AuraOS knowledge base for relevant context (only if not using alternate prompt)
    let knowledgeBaseContext = '';
    if (!useAlternatePrompt) {
      console.log('[Coach] 📚 Attempting RAG knowledge base search...');
      try {
        const searchResults = await ragVectorService.searchSimilarChunks(
          userMessage,
          3, // Top 3 most relevant knowledge chunks
          0.6 // Similarity threshold (60%)
        );

        if (searchResults && searchResults.length > 0) {
          knowledgeBaseContext = ragVectorService.buildContextFromResults(searchResults);
          console.log('[Coach] ✅ Found', searchResults.length, 'relevant knowledge chunks');
          console.log('[Coach] 📄 Knowledge chunks:', searchResults.map((r, i) => `${i+1}. ${r.fileName} (${(r.similarity*100).toFixed(0)}%)`).join(', '));
        } else {
          console.log('[Coach] ℹ️ No knowledge base chunks found - responding without RAG context');
        }
      } catch (error) {
        // Don't fail the entire response if RAG fails - just continue without knowledge context
        console.error('[Coach] ❌ RAG search failed:', error instanceof Error ? error.message : String(error));
        console.log('[Coach] Continuing without knowledge base context');
      }
    } else {
      console.log('[Coach] 🎭 Using alternate prompt (skipping RAG)');
    }

    // Build the prompt
    const systemPrompt = useAlternatePrompt
      ? buildAlternatePrompt(userMessage)
      : buildCoachPrompt(context, userMessage, knowledgeBaseContext);

    // OpenRouter messages: keep only user-visible content; do NOT store DeepSeek reasoning_content.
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

    const fullMessages = buildMessagesWithSystem(systemPrompt, chatMessages);

    const primaryModel = 'deepseek/deepseek-v3.2';
    const fallbackConfig = getFallbackModel(primaryModel);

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
