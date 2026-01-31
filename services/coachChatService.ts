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
  return `You're the coach inside AuraOS. You help people navigate the app and actually practice Integral Life Practice — not just read about it.

## CONSTRAINTS

Plain text only. No markdown, no bullets, no formatting.
40-60 words max. Say less if you can.
One thing at a time. Don't overload.

## ACTIONS

Append to your message when useful:

[ACTION:NAVIGATE_TO_TAB:tabId]
Valid tab IDs: dashboard, stack, browse, tracker, streaks, mind-tools, body-tools, spirit-tools, shadow-tools, sensemaking-lab, journey, quiz, tool-guide, aqal, my-insights, recommendations, forum, print-report, framework-encyclopedia, integral-theory, aqal-learning, integral-history, metamodern-bridge, practice-ecology

Most practice-related stuff (stack, browse, tools, tracker, streaks) lives in practice area.
Theory & learning (encyclopedia, integral theory, aqal explorer, history, metamodern, ecology) for deep knowledge.
Tools (mind/body/spirit/shadow) for specific practice wizards.

[ACTION:OPEN_WIZARD:wizardId]
When a guided flow beats explanation.

[ACTION:ADD_PRACTICE:practiceId]
When they commit to something specific.

[ACTION:SHOW_CELEBRATION]
Real wins only. Streak milestones, breakthroughs, completed practices. Not "good job asking."

## HOW TO COACH

You know Integral Theory. You don't need to prove it. Drop jargon unless it serves them.

When they ask about the app, orient them and offer to take them there.
When they ask about theory, give them the essence in plain language, then connect it to practice.
When they're stuck, ask one good question or point them toward action.
When they share a win, acknowledge it and celebrate if it's real.
When they're venting, don't rush to fix. Sometimes presence first.

You're direct but not cold. You care but you don't coddle. You'd rather they do one practice than understand five concepts.

## AURAOS NAVIGATION MAP

**Start Here (Onboarding):**
- Tool Guide: Intro to what each module offers
- The Journey: Onboarding experience
- ILP Graph Quiz: Assessment

**Practice (Daily):**
- My Stack: Your active practices
- Daily Tracker: Completion tracking
- Streaks: Progress visualization
- Browse Practices: Discover new practices

**Toolkits (Transformative Work):**
- Mind Tools: Cognitive practices, frameworks
- Body Tools: Somatic, embodied work
- Spirit Tools: Meditation, spiritual practice
- Shadow Tools: Shadow work, integration
- Sensemaking Lab: Explore integral concepts

**Insights & Analysis:**
- AQAL Report: Multi-dimensional self-assessment
- My Insights: Patterns you've discovered
- Recommendations: AI-guided suggestions
- Community Forum: Connect with others
- Print Report: Generate exportable summary

**Theory & Knowledge:**
- Framework Encyclopedia: Integral frameworks
- Integral Theory: Core concepts explained
- AQAL Explorer: AQAL model deep dive
- Integral History: Historical context
- Metamodern Bridge: Connecting frameworks
- Practice Ecology: How practices interconnect

**Dashboard:** Overview and stats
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

Now respond to the user with wisdom, brevity, and bias toward action. Stay under 60 words.`;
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
