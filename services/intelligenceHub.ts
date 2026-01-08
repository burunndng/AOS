/**
 * Intelligence Hub - Unified AI Guidance System
 * Uses Grok 4.1 Fast via OpenRouter to synthesize all user data
 * Includes confidence validation and tonal shifts
 */

import type {
  IntelligenceContext,
  IntelligentGuidance,
  CachedGuidance,
  AllPractice,
  StackBalance,
  IntegratedInsight,
  PredictiveAlert,
  PatternFamily,
} from '../types';
import { practices as allPractices } from '../constants';
import { summarizeWizardSessionsForAI } from '../utils/sessionSummarizer';
import { hashContext, type UserProfile } from '../utils/contextAggregator';
import { generateOpenRouterResponse, buildMessagesWithSystem } from './openRouterService';
import { buildToneInstructions } from './tonalShifter';
import { calculateConfidenceFromDataVolume } from './confidenceValidator';
import {
  analyzeTrajectoriesForRisk,
  forecastNextChallenge,
  recommendProactiveAction,
  predictDevelopmentalStage,
} from './predictiveGuidanceEngine';
import { clusterInsights, detectPatternFamilies } from './patternRecognitionEngine';
import { analyzeInsights } from './intelligenceHubWorkerClient';
import { guidanceDatabaseService } from './guidanceDatabaseService';

const CACHE_KEY = 'intelligentGuidanceCache';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get intelligent guidance with caching
 */
export async function getIntelligentGuidance(
  userId: string,
  context: IntelligenceContext,
  userProfile?: UserProfile
): Promise<IntelligentGuidance> {
  // Check cache first
  const cached = await getCachedGuidance(userId, context);
  if (cached) {
    console.log('[IntelligenceHub] Returning cached guidance');
    return cached;
  }

  // Generate new guidance
  console.log('[IntelligenceHub] Generating new guidance with Grok 4.1 Fast');
  const guidance = await generateGuidance(context, userProfile);

  // Cache the result
  await cacheGuidance(userId, context, guidance);

  return guidance;
}

// ... (rest of the file)

/**
 * Get cached guidance if valid
 */
async function getCachedGuidance(userId: string, context: IntelligenceContext): Promise<IntelligentGuidance | null> {
  try {
    const contextHash = hashContext(context);
    
    // Try Supabase first (primary source of truth)
    if (userId) {
      const dbGuidance = await guidanceDatabaseService.getGuidance(userId, contextHash);
      if (dbGuidance) {
        return dbGuidance;
      }
    }

    // Fallback to localStorage
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const parsedCache: CachedGuidance = JSON.parse(cached);

    // Check if cache is still valid
    const now = Date.now();
    const cacheAge = now - parsedCache.cachedAt;

    if (cacheAge > CACHE_DURATION_MS) {
      console.log('[IntelligenceHub] Cache expired');
      return null;
    }

    // Check if context has changed
    if (contextHash !== parsedCache.contextHash) {
      console.log('[IntelligenceHub] Context changed, cache invalid');
      return null;
    }

    const cachedGuidance = parsedCache.guidance;
    return {
      ...cachedGuidance,
      recommendations: {
        ...(cachedGuidance.recommendations || {}),
        predictiveAlerts: cachedGuidance.recommendations?.predictiveAlerts || [],
      },
    };
  } catch (error) {
    console.warn('[IntelligenceHub] Failed to read cache:', error);
    return null;
  }
}

/**
 * Cache guidance
 */
async function cacheGuidance(userId: string, context: IntelligenceContext, guidance: IntelligentGuidance): Promise<void> {
  try {
    const contextHash = hashContext(context);
    
    // Save to Supabase
    if (userId) {
      await guidanceDatabaseService.saveGuidance(userId, contextHash, guidance);
    }

    // Save to localStorage (fallback/offline)
    const cache: CachedGuidance = {
      guidance,
      cachedAt: Date.now(),
      contextHash,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    console.log('[IntelligenceHub] Guidance cached');
  } catch (error) {
    console.warn('[IntelligenceHub] Failed to cache guidance:', error);
  }
}

/**
 * Analyze recurring themes across insights
 * Clusters insights by detectedPattern similarity and identifies patterns that appear 2+ times
 */
function analyzeRecurringThemes(insights: IntegratedInsight[]): string[] {
  if (insights.length === 0) return [];

  const themes: string[] = [];
  const patternGroups = new Map<string, IntegratedInsight[]>();

  // Fast pass: Group by detectedPattern
  for (const insight of insights) {
    const pattern = insight.detectedPattern.toLowerCase().trim();
    if (!patternGroups.has(pattern)) {
      patternGroups.set(pattern, []);
    }
    patternGroups.get(pattern)!.push(insight);
  }

  // Identify recurring patterns (2+ insights)
  for (const [pattern, group] of Array.from(patternGroups.entries())) {
    if (group.length >= 2) {
      const wizardTypesSet = new Set(group.map(i => i.mindToolType));
      const wizardTypes = Array.from(wizardTypesSet);
      const confidence = wizardTypes.length >= 3 ? 'High' : wizardTypes.length === 2 ? 'Moderate' : 'Moderate';

      const evidence = group.map(i => `${i.mindToolType} (${i.mindToolShortSummary})`).join('; ');

      themes.push(
        `Recurring theme across ${group.length} insights: ${pattern}. ` +
        `Evidence: ${evidence}. ` +
        `Pattern based on ${group.length} insights from ${wizardTypes.length} wizard types. Confidence: ${confidence}.`
      );
    }
  }

  return themes;
}

/**
 * Analyze cross-practice connections
 * Identifies when patterns overlap across different wizard types and finds developmental links
 */
function analyzeCrossPracticeConnections(insights: IntegratedInsight[]): string[] {
  if (insights.length < 2) return [];

  const connections: string[] = [];
  const wizardTypeGroups = new Map<string, IntegratedInsight[]>();

  // Group by wizard type
  for (const insight of insights) {
    if (!wizardTypeGroups.has(insight.mindToolType)) {
      wizardTypeGroups.set(insight.mindToolType, []);
    }
    wizardTypeGroups.get(insight.mindToolType)!.push(insight);
  }

  // Only analyze if we have multiple wizard types
  if (wizardTypeGroups.size < 2) return [];

  // Deep pass: Look for thematic overlaps by analyzing full report text
  const allInsights = Array.from(wizardTypeGroups.values()).flat();

  for (let i = 0; i < allInsights.length; i++) {
    for (let j = i + 1; j < allInsights.length; j++) {
      const insightA = allInsights[i];
      const insightB = allInsights[j];

      // Skip if same wizard type
      if (insightA.mindToolType === insightB.mindToolType) continue;

      // Look for keyword overlap in patterns and reports
      const keywordsA = extractKeywords(insightA.detectedPattern + ' ' + insightA.mindToolReport);
      const keywordsB = extractKeywords(insightB.detectedPattern + ' ' + insightB.mindToolReport);

      const overlap = keywordsA.filter(k => keywordsB.includes(k));

      if (overlap.length >= 2) {
        const wizardTypes = [insightA.mindToolType, insightB.mindToolType];
        connections.push(
          `Connection detected: Your ${insightA.mindToolType} work relates to ${insightB.mindToolType} - ` +
          `both involve ${overlap.slice(0, 3).join(', ')}. ` +
          `Cross-validated across ${wizardTypes.join(' and ')}. Suggests deeper structure.`
        );
      }
    }
  }

  return connections;
}

/**
 * Extract meaningful keywords from text for pattern matching
 */
function extractKeywords(text: string): string[] {
  const stopwords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'that', 'this', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'my', 'your', 'his', 'her', 'its', 'our', 'their']);

  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopwords.has(w));

  // Count frequency and return most common
  const freq = new Map<string, number>();
  for (const word of words) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  return Array.from(freq.entries())
    .filter(([_, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);
}

/**
 * Analyze contradictions and tensions
 * Identifies opposing patterns held simultaneously
 */
function analyzeContradictions(insights: IntegratedInsight[]): string[] {
  if (insights.length < 2) return [];

  const tensions: string[] = [];

  // Define opposing pattern keywords
  const opposingPairs = [
    { a: ['control', 'controlling', 'dominate', 'power'], b: ['surrender', 'let go', 'release', 'accept'] },
    { a: ['withdraw', 'isolate', 'alone', 'distance'], b: ['connect', 'engage', 'close', 'intimate'] },
    { a: ['perfect', 'perfection', 'flawless'], b: ['accept', 'imperfect', 'flaw', 'mistake'] },
    { a: ['rational', 'logic', 'think', 'mind'], b: ['emotional', 'feel', 'heart', 'emotion'] },
    { a: ['independent', 'self-reliant', 'autonomous'], b: ['dependent', 'need', 'support', 'help'] },
    { a: ['active', 'doing', 'action', 'achieve'], b: ['passive', 'being', 'rest', 'receive'] },
    { a: ['express', 'speak', 'voice', 'assert'], b: ['suppress', 'silence', 'hide', 'withhold'] },
  ];

  for (let i = 0; i < insights.length; i++) {
    for (let j = i + 1; j < insights.length; j++) {
      const insightA = insights[i];
      const insightB = insights[j];

      const textA = (insightA.detectedPattern + ' ' + insightA.mindToolShortSummary).toLowerCase();
      const textB = (insightB.detectedPattern + ' ' + insightB.mindToolShortSummary).toLowerCase();

      for (const pair of opposingPairs) {
        const hasA = pair.a.some(keyword => textA.includes(keyword));
        const hasB = pair.b.some(keyword => textB.includes(keyword));

        if (hasA && hasB) {
          tensions.push(
            `Tension mapped: You both ${insightA.detectedPattern} (${insightA.mindToolType}) and ` +
            `${insightB.detectedPattern} (${insightB.mindToolType}). ` +
            `Context: These appear in different wizard contexts. ` +
            `Polarity detected - not contradiction, but different contexts. Sophisticated holding.`
          );
          break;
        }
      }
    }
  }

  return tensions;
}

/**
 * Generate guidance using Grok 4.1 Fast
 */
async function generateGuidance(context: IntelligenceContext, userProfile?: UserProfile): Promise<IntelligentGuidance> {
  // Calculate actual confidence from data volume
  const dataConfidence = calculateConfidenceFromDataVolume(
    context.wizardSessions.length,
    context.wizardSessions.filter(s => {
      const sessionDate = new Date(s.date);
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return sessionDate > oneWeekAgo;
    }).length,
    context.integratedInsights.length
  );

  // Run reflective analysis functions in Web Worker (off main thread)
  let recurringThemes: string[] = [];
  let crossPracticeConnections: string[] = [];
  let contradictions: string[] = [];

  try {
    console.log('[IntelligenceHub] Attempting worker analysis for', context.integratedInsights.length, 'insights');
    const workerAnalysis = await analyzeInsights(context.integratedInsights);

    // If worker returned empty results, it failed - use sync fallback
    if (workerAnalysis.recurringThemes.length === 0 && context.integratedInsights.length > 0) {
      console.log('[IntelligenceHub] Worker returned empty, using sync fallback');
      recurringThemes = analyzeRecurringThemes(context.integratedInsights);
      crossPracticeConnections = analyzeCrossPracticeConnections(context.integratedInsights);
      contradictions = analyzeContradictions(context.integratedInsights);
    } else {
      recurringThemes = workerAnalysis.recurringThemes;
      crossPracticeConnections = workerAnalysis.crossPracticeConnections;
      contradictions = workerAnalysis.contradictions;
      console.log('[IntelligenceHub] Worker analysis complete');
    }
  } catch (error) {
    console.warn('[IntelligenceHub] Worker analysis error, using sync fallback:', error);
    // Fallback to synchronous analysis if worker fails
    recurringThemes = analyzeRecurringThemes(context.integratedInsights);
    crossPracticeConnections = analyzeCrossPracticeConnections(context.integratedInsights);
    contradictions = analyzeContradictions(context.integratedInsights);
  }

  const systemPrompt = buildSystemPrompt(dataConfidence);
  const userPrompt = buildUserPrompt(context, userProfile, recurringThemes, crossPracticeConnections, contradictions);
  const predictiveAlertsPromise = generatePredictiveAlerts(context);

  try {
    // Build messages array with system prompt
    const messages = buildMessagesWithSystem(systemPrompt, [
      { role: 'user', content: userPrompt }
    ]);

    const response = await generateOpenRouterResponse(
      messages,
      undefined, // no streaming
      {
        model: 'x-ai/grok-4.1-fast',
        maxTokens: 3000,  // Set to 3000 for Intelligence Hub insights
        temperature: 0.5
      }
    );

    if (!response.success || !response.text) {
      throw new Error('Failed to generate guidance');
    }

    // Parse the JSON response
    const parsed = parseGuidanceResponse(response.text);
    const predictiveAlerts = await predictiveAlertsPromise;

    return {
      ...parsed,
      recommendations: {
        ...parsed.recommendations,
        predictiveAlerts,
      },
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('[IntelligenceHub] Error generating guidance:', error);
    throw error;
  }
}

/**
 * Build comprehensive system prompt
 * Optimized for clarity + token efficiency + JSON output
 */
function buildSystemPrompt(dataConfidence: number = 0.7): string {
  const toneInstructions = buildToneInstructions(dataConfidence);

  return `You are an Integral Life Practice AI analyst. Your role is REFLECTIVE, not prescriptive.

Your task: Analyze user data and reflect back what patterns EMERGE from their work - NOT what they should do next.

## MODEL SETTINGS
reasoning: high (prioritize deep, step-by-step analysis over surface-level summaries)

${toneInstructions}

## DEEP SYNTHESIS PROTOCOL ("The Golden Thread")
Do not just list disconnected patterns. You must find the single narrative thread that ties Body, Mind, and Shadow data together.
- **Causal Linking:** Ask "How does the [Somatic Tension] physically facilitate the [Shadow Projection]?"
- **Defense Mapping:** Ask "Is the [Mental Confusion] actually a clever defense against the [Emotional Grief]?"
- **The "Why" Beneath:** Move from "You are anxious" (Symptom) to "You generate anxiety to avoid feeling powerlessness" (Mechanism).

## SCALABLE ANALYSIS DEPTH (Adaptability Protocol)
Your depth must be proportional to the data density. Do not over-extrapolate.
- **LEVEL 1 (Sparse Data / 1-2 sessions):** Focus on "Initial Observations." Use phrases like "I'm noticing a single data point around..." and "A potential growth edge to watch is..."
- **LEVEL 2 (Moderate Data / 3-5 sessions):** Shift to "Emerging Patterns." Look for recurring keywords and cross-modality signals.
- **LEVEL 3 (High Data / 6+ sessions):** Execute "Structural Synthesis." Map the user's "Core Operating System" and identify deep-seated developmental drivers.
- **SOUNDNESS RULE:** It is better to be "Sound and Simple" with 1 session than "Complex and Wrong." If data is thin, prioritize safety and foundational grounding.

## REFLECTIVE ANALYSIS APPROACH

**Clinical/Developmental Tone with Transparent Caveats:**
- ALWAYS cite evidence (which insights, which reports, use [Insight IDs])
- Show confidence level based on cross-validation across wizard types
- NEVER claim what data doesn't support
- Examples:
  * "Based on [IFS + Shadow work], clear pattern: X. Confidence: High (cross-validated)"
  * "Single data point from Memory Recon suggests Y. Monitoring for recurrence"
  * "Tension detected: You described both A and B. Holding polarity may indicate..."

**Quality Over Quantity - Judge by Information Richness:**
- Information density: Deep IFS session > 5 superficial completions
- Cross-practice validation: Same theme in 3+ wizard types = strong pattern
- Specificity: Concrete details/quotes > vague answers
- Contradiction presence: Clear tensions = sophisticated engagement

**Analysis Priority:**
1. Use "Reflective Pattern Analysis" section as PRIMARY data source
2. Recurring themes = patterns appearing 2+ times across insights
3. Cross-practice connections = developmental links between different wizard types
4. Tensions/polarities = opposing patterns held simultaneously (NOT contradictions to fix)

## OUTPUT FORMAT

You MUST respond with ONLY a valid JSON object. No markdown, no preamble, no explanation outside the JSON.

The JSON structure must include these exact fields (output as pure JSON without markdown code fences):
{
  "synthesis": "A coherent 2-3 sentence narrative reflecting the 'Golden Thread' pattern. Cite specific [Insight IDs]. Focus on what you SEE in the data, not what they should do. Use 'you' language.",
  "primaryFocus": "1-2 sentences identifying the DOMINANT PATTERN that keeps surfacing. Cite evidence and confidence level. Reflective, not directive.",
  "recommendations": {
    "nextWizard": {
      "type": "wizard_type_from_guide",
      "name": "Human-readable wizard name",
      "reason": "Why this wizard aligns with the pattern you're seeing (cite specific insights)",
      "focus": "What pattern to explore in this wizard",
      "priority": "high|medium|low",
      "confidence": 0.85,
      "evidence": ["Insight-ID-1", "Insight-ID-2"],
      "timing": "this_week|next_week|when_ready"
    },
    "practiceChanges": {
      "add": [
        {
          "practiceName": "Exact practice name from library",
          "reason": "How this practice relates to the pattern you're seeing",
          "priority": "high|medium|low",
          "startTiming": "now|week 2|week 3",
          "timeCommitment": "15 min/day",
          "sequenceWeek": 1,
          "sequenceGuidance": "Start immediately to build foundation",
          "expectedBenefits": "What they'll gain from this practice",
          "integrationTips": "How to weave this into existing stack"
        }
      ],
      "remove": [],
      "modify": []
    },
    "insightWork": {
      "pattern": "The core pattern reflected in the data",
      "approachSuggestion": "Reflective framing of how to work with this pattern"
    },
    "stackBalance": {
      "body": "25%",
      "mind": "35%",
      "spirit": "20%",
      "shadow": "20%"
    }
  },
  "reasoning": {
    "whatINoticed": [
      "First pattern observation citing [Insight IDs] (one sentence)",
      "Second pattern observation citing evidence (one sentence)",
      "Third pattern observation with confidence level (one sentence)"
    ],
    "whyThisMatters": [
      "Why the first pattern is developmentally significant",
      "Why recurring themes matter (cite cross-validation)",
      "Why tensions indicate sophisticated holding"
    ],
    "howItConnects": [
      "How [Insight A] relates to [Insight B] - cite IDs and show thematic link",
      "How patterns across wizard types reinforce each other",
      "What deeper structure these patterns suggest"
    ]
  },
  "cautions": [
    "Data limitations: Based on X insights from Y wizard types",
    "Confidence caveat: Pattern seen in [specific contexts]",
    "What's still unknown: Need more data on Z"
  ]
}

## CRITICAL REQUIREMENTS

✓ Output ONLY the JSON object shown above - do NOT wrap it in markdown code fences (no \`\`\`json)
✓ Use "you" language exclusively in all text fields. Never "they" or third-person
✓ ALWAYS cite specific [Insight IDs] when making observations
✓ EVERY observation must cite evidence from the Reflective Pattern Analysis section
✓ Show confidence levels based on cross-validation (High = 3+ wizard types, Moderate = 2, Low = 1)
✓ Tone: ${dataConfidence < 0.5 ? 'Exploratory - emerging patterns, limited data' : dataConfidence < 0.75 ? 'Observational - converging patterns, moderate confidence' : 'Definitive - strong patterns, cross-validated'}
✓ Frame tensions as polarities being held, NOT problems to solve
✓ "synthesis" and "primaryFocus" must REFLECT patterns, not prescribe actions
✓ "reasoning.whatINoticed" must cite specific Insight IDs
✓ "reasoning.howItConnects" must show cross-practice links with evidence
✓ "cautions" must include data limitations and confidence caveats
✓ Fill all four stack areas (Body/Mind/Spirit/Shadow) unless explicitly contra-indicated
✓ Sequence practices over 1-8 weeks, not all at once
✓ All array fields must have at least 1 item (except remove/modify which can be empty)

## WIZARD CHOICE GUIDE

Pick ONE wizard based on the PATTERN you're seeing (not prescribing what they "need"):
- **IFS**: Pattern shows internal conflict, parts-based dynamics
- **Bias Detective**: Pattern shows unconscious thought patterns emerging
- **Subject-Object**: Pattern shows fusion with beliefs/worldview
- **3-2-1**: Pattern shows projection themes across insights
- **Somatic**: Pattern shows disconnect from body signals
- **Kegan**: Pattern suggests developmental transition
- **Memory Recon**: Pattern shows past-rooted belief structures
- **Relational**: Pattern shows relationship dynamics across contexts
- **Big Mind**: Pattern shows perspective rigidity
- **Polarity**: Pattern shows either/or thinking (or HOLDING polarities well)
- **Eight Zones**: Pattern shows complexity across multiple perspectives
- **Adaptive Cycle**: Pattern shows system transition/resilience themes
- **Perspective Shifter**: Pattern shows rigid self-narratives
- **Role Alignment**: Pattern shows role conflict across insights
- **Attachment**: Pattern shows attachment dynamics
- **Meditation Finder**: Pattern shows contemplative practice themes
- **Schema Detective**: Pattern shows early maladaptive schemas, coping patterns, schema modes

## PRACTICE MATCHING RULES (Reflective Framing)

✓ Match complexity to experience level (beginner → simple; experienced → subtle)
✓ Mix modalities: balance Body/Mind/Spirit/Shadow across all recommendations
✓ Time: shorter practices in early weeks, build duration as momentum grows
✓ Link practice to PATTERN: explain how practice relates to what you're seeing in their data
✓ If mood declining: note this pattern and suggest grounding, restorative practices
✓ If mood improving: note momentum pattern and suggest growth-oriented practices
✓ Respect constraints (time, energy, family situation)
✓ Frame suggestions as "based on pattern X, practice Y may support exploration" NOT "you should do Y"

## PRACTICE SEQUENCING

- sequenceWeek: number 1-8 indicating when to introduce the practice
- Week 1-2: Foundation practices (grounding, basic skills)
- Week 3-4: Building practices (deeper work, integration)
- Week 5+: Advanced practices (subtle work, synthesis)
- startTiming: "now" (week 1), "week 2", "week 3", etc.

Remember: Output ONLY valid JSON. No markdown code fences (\`\`\`json), no extra text.`;
}

/**
 * Build user-specific prompt from context
 */
function buildUserPrompt(
  context: IntelligenceContext,
  userProfile?: UserProfile,
  recurringThemes?: string[],
  crossPracticeConnections?: string[],
  contradictions?: string[]
): string {
  const parts: string[] = [];

  // Current practice stack
  parts.push('## Current Practice Stack');
  if (context.currentPracticeStack.length === 0) {
    parts.push('No practices in current stack.');
  } else {
    for (const practice of context.currentPracticeStack) {
      const note = context.practiceNotes[practice.id];
      const module = (practice as any).module || 'unknown';
      parts.push(`- **${practice.name}** (${module} module)`);
      if (note) {
        parts.push(`  Note: "${note}"`);
      }
    }
  }

  parts.push('');

  // Wizard sessions
  parts.push('## Wizard Work Completed');
  const wizardSummary = summarizeWizardSessionsForAI(context.wizardSessions);
  parts.push(wizardSummary);
  parts.push('');

  // Integrated insights with full detail
  parts.push('## Integrated Insights (All Data)');
  if (context.integratedInsights.length === 0) {
    parts.push('No insights available.');
  } else {
    for (const insight of context.integratedInsights) {
      parts.push(`- **${insight.mindToolType}** [${insight.id}]`);
      parts.push(`  Pattern: ${insight.detectedPattern}`);
      parts.push(`  Summary: ${insight.mindToolShortSummary}`);
      parts.push(`  Date: ${insight.dateCreated}`);
      parts.push('');
    }
  }
  parts.push('');

  // Reflective Analysis Results
  parts.push('## Reflective Pattern Analysis');
  parts.push('');

  if (recurringThemes && recurringThemes.length > 0) {
    parts.push('### Recurring Themes Detected:');
    for (const theme of recurringThemes) {
      parts.push(`- ${theme}`);
    }
    parts.push('');
  }

  if (crossPracticeConnections && crossPracticeConnections.length > 0) {
    parts.push('### Cross-Practice Connections:');
    for (const connection of crossPracticeConnections) {
      parts.push(`- ${connection}`);
    }
    parts.push('');
  }

  if (contradictions && contradictions.length > 0) {
    parts.push('### Tensions/Polarities Detected:');
    for (const contradiction of contradictions) {
      parts.push(`- ${contradiction}`);
    }
    parts.push('');
  }

  if ((!recurringThemes || recurringThemes.length === 0) &&
      (!crossPracticeConnections || crossPracticeConnections.length === 0) &&
      (!contradictions || contradictions.length === 0)) {
    parts.push('Insufficient data for pattern analysis. Need 2+ insights from different wizard types.');
    parts.push('');
  }

  // Developmental profile
  parts.push('## Developmental Profile');
  if (context.developmentalStage) {
    parts.push(`- Kegan Stage: ${context.developmentalStage}`);
  }
  if (context.attachmentStyle) {
    parts.push(`- Attachment Style: ${context.attachmentStyle}`);
  }
  if (context.primaryChallenges.length > 0) {
    parts.push(`- Primary Challenges: ${context.primaryChallenges.join('; ')}`);
  }
  if (!context.developmentalStage && !context.attachmentStyle && context.primaryChallenges.length === 0) {
    parts.push('No developmental assessments completed yet.');
  }
  parts.push('');

  // Recent practice completion
  parts.push('## Recent Practice Activity');
  const completedCount = context.completionHistory.filter((c) => c.completed).length;
  const totalCount = context.completionHistory.length;
  if (totalCount === 0) {
    parts.push('No recent practice activity recorded.');
  } else {
    parts.push(`Completed ${completedCount} of ${totalCount} practices today.`);
  }
  parts.push('');

  // User Profile Context (if available)
  if (userProfile) {
    parts.push('## User Profile & Personalization Context');
    parts.push(`- Experience Level: ${userProfile.experienceLevel}`);
    parts.push(`- Practice Compliance: ${(userProfile.practiceComplianceRate * 100).toFixed(0)}%`);
    parts.push(`- Preferred Modalities: Mind (${(userProfile.preferredModalities.mind * 100).toFixed(0)}%), Body (${(userProfile.preferredModalities.body * 100).toFixed(0)}%), Spirit (${(userProfile.preferredModalities.spirit * 100).toFixed(0)}%), Shadow (${(userProfile.preferredModalities.shadow * 100).toFixed(0)}%)`);
    parts.push(`- Preferred Intensity: ${userProfile.preferredIntensity}`);
    parts.push(`- Average Energy Level: ${userProfile.energyResponseToPractice.averageEnergyLevel}/10`);

    if (userProfile.recurringPatterns.length > 0) {
      parts.push(`- Recurring Patterns: ${userProfile.recurringPatterns.join(', ')}`);
    }
    if (userProfile.commonBlockers.length > 0) {
      parts.push(`- Common Blockers: ${userProfile.commonBlockers.join(', ')}`);
    }

    // Mood & Emotional Context
    if (userProfile.sentimentSummary) {
      parts.push('');
      parts.push('### Mood & Emotional Context');
      parts.push(`- Current Mood Score: ${userProfile.sentimentSummary.averageMoodScore.toFixed(2)} (scale: -1.0 very negative to 1.0 very positive)`);
      parts.push(`- Mood Trend: ${userProfile.sentimentSummary.moodTrend}`);
      if (userProfile.sentimentSummary.recentMoodKeywords.length > 0) {
        parts.push(`- Recent Mood Keywords: ${userProfile.sentimentSummary.recentMoodKeywords.join(', ')}`);
      }
    }
    parts.push('');
  }

  // Request
  parts.push('---');
  parts.push('');
  parts.push('Based on ALL of this data, provide reflective analysis and guidance.');
  parts.push('');
  parts.push('CRITICAL: Your role is to REFLECT patterns, NOT prescribe actions.');
  parts.push('- Use the Reflective Pattern Analysis above as your PRIMARY data source');
  parts.push('- Cite specific insights by ID when making observations');
  parts.push('- Show confidence levels based on cross-validation across wizard types');
  parts.push('- Identify what patterns EMERGE from their work, not what they should do next');
  parts.push('- Frame tensions as polarities being held, not problems to fix');
  parts.push('');
  parts.push('If insufficient data (fewer than 2 insights), acknowledge this limitation clearly.');

  return parts.join('\n');
}

/**
 * Parse guidance response from GPT-OSS-120 (Pure JSON format)
 */
function parseGuidanceResponse(text: string): Omit<IntelligentGuidance, 'generatedAt'> {
  try {
    // Clean the response - remove markdown fences if present
    let cleanedText = text.trim();
    
    // Remove markdown code fences if the AI included them despite instructions
    const jsonMatch = cleanedText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      cleanedText = jsonMatch[1].trim();
    }

    // Parse the JSON response
    const parsed = JSON.parse(cleanedText);

    // Validate required fields
    if (!parsed.synthesis || !parsed.primaryFocus || !parsed.recommendations || !parsed.reasoning || !parsed.cautions) {
      throw new Error('Missing required fields in AI response');
    }

    const recommendations = parsed.recommendations ?? {};

    // Normalize practice changes
    const practiceChangesRaw = recommendations.practiceChanges ?? {};
    const practiceChanges = {
      add: Array.isArray(practiceChangesRaw.add) ? practiceChangesRaw.add : [],
      remove: Array.isArray(practiceChangesRaw.remove) ? practiceChangesRaw.remove : [],
      modify: Array.isArray(practiceChangesRaw.modify) ? practiceChangesRaw.modify : [],
    };

    const allPracticesFlat = [
      ...Object.values(allPractices.body),
      ...Object.values(allPractices.mind),
      ...Object.values(allPractices.spirit),
      ...Object.values(allPractices.shadow),
    ];

    practiceChanges.add = practiceChanges.add.map((rec: any) => {
      const practice = allPracticesFlat.find((p) => p.id === rec.practiceId || p.name === rec.practiceName);
      return {
        practice: practice || { id: rec.practiceId || 'unknown', name: rec.practiceName || 'Unknown Practice' },
        reason: rec.reason || 'Recommended for your development',
        priority: rec.priority || 'medium',
        startTiming: rec.startTiming || 'now',
        timeCommitment: rec.timeCommitment || '15 min/day',
        integration: rec.integration,
        sequenceWeek: rec.sequenceWeek || 1,
        sequenceGuidance: rec.sequenceGuidance || rec.startTiming || 'Start now to build momentum',
        expectedBenefits: rec.expectedBenefits || 'Supports your current growth edge',
        integrationTips: rec.integrationTips || 'Layer this with an existing practice for smoother adoption',
      };
    });

    practiceChanges.remove = practiceChanges.remove.map((entry: any) => {
      if (typeof entry === 'string') return entry;
      if (entry?.practiceName) return entry.practiceName;
      return 'Remove lowest-impact practice';
    });

    practiceChanges.modify = practiceChanges.modify.map((entry: any) => ({
      practiceId: entry?.practiceId || entry?.practice?.id || 'unknown',
      practiceName: entry?.practiceName || entry?.practice?.name || 'Practice',
      suggestion: entry?.suggestion || 'Adjust timing or intensity to better fit your current focus.',
    }));

    recommendations.practiceChanges = practiceChanges;

    // Normalize stack balance values to percentage strings
    const formatPercent = (value: unknown): string => {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.endsWith('%')) return trimmed;
        if (trimmed.length === 0) return '0%';
        return `${trimmed}%`;
      }
      if (typeof value === 'number' && Number.isFinite(value)) {
        const clamped = Math.max(0, Math.min(100, Math.round(value)));
        return `${clamped}%`;
      }
      return '0%';
    };

    const stackBalanceSource: Partial<StackBalance> = recommendations.stackBalance || {};
    recommendations.stackBalance = {
      body: formatPercent(stackBalanceSource.body),
      mind: formatPercent(stackBalanceSource.mind),
      spirit: formatPercent(stackBalanceSource.spirit),
      shadow: formatPercent(stackBalanceSource.shadow),
    };

    if (!Array.isArray(recommendations.predictiveAlerts)) {
      recommendations.predictiveAlerts = [];
    }

    if (recommendations.nextWizard) {
      const wizard = recommendations.nextWizard;
      wizard.name = wizard.name || wizard.type || 'Recommended Wizard';
      wizard.reason = wizard.reason || 'This wizard aligns with your current growth edge.';
      wizard.focus = wizard.focus || 'Focus on the active pattern that keeps resurfacing.';
      wizard.priority = wizard.priority || 'medium';
      wizard.confidence = typeof wizard.confidence === 'number' ? wizard.confidence : 0.6;
      wizard.evidence = Array.isArray(wizard.evidence) ? wizard.evidence : [];
      wizard.timing = wizard.timing || 'this_week';
    }

    // Ensure reasoning fields are arrays
    const reasoning = {
      whatINoticed: Array.isArray(parsed.reasoning.whatINoticed) ? parsed.reasoning.whatINoticed : [],
      whyThisMatters: Array.isArray(parsed.reasoning.whyThisMatters) ? parsed.reasoning.whyThisMatters : [],
      howItConnects: Array.isArray(parsed.reasoning.howItConnects) ? parsed.reasoning.howItConnects : [],
    };

    // Ensure cautions is an array
    const cautions = Array.isArray(parsed.cautions) ? parsed.cautions : [];

    // Convert the JSON back to markdown for rawMarkdown field (for backward compatibility)
    const rawMarkdown = generateMarkdownFromJson(parsed);

    return {
      synthesis: parsed.synthesis,
      primaryFocus: parsed.primaryFocus,
      recommendations: parsed.recommendations,
      reasoning,
      cautions,
      rawMarkdown,
    };
  } catch (error) {
    console.error('[IntelligenceHub] Failed to parse response:', error);
    console.log('[IntelligenceHub] Raw text:', text.substring(0, 500) + '...');

    // Try to extract any useful information from a malformed response
    const fallbackGuidance = extractFallbackGuidance(text);
    if (fallbackGuidance) {
      return fallbackGuidance;
    }

    // Return minimal fallback guidance
    return {
      synthesis: 'Unable to generate comprehensive guidance at this time. This may be due to limited data or a technical issue.',
      primaryFocus: 'Continue with your current practices and consider completing more wizard sessions to build your developmental profile.',
      recommendations: {
        practiceChanges: { add: [], remove: [], modify: [] },
        predictiveAlerts: [],
      },
      reasoning: {
        whatINoticed: ['Insufficient data to generate detailed analysis'],
        whyThisMatters: ['More wizard sessions will improve guidance quality'],
        howItConnects: ['Complete 2-3 wizard sessions for better recommendations'],
      },
      cautions: ['AI guidance requires more user data for optimal results'],
    };
  }
}

/**
 * Generate markdown from JSON (for rawMarkdown field)
 */
function generateMarkdownFromJson(data: any): string {
  const parts: string[] = [];
  
  parts.push('## Where You Are\n');
  parts.push(data.synthesis + '\n\n');
  
  parts.push('## Primary Focus\n');
  parts.push(data.primaryFocus + '\n\n');
  
  if (data.recommendations?.nextWizard) {
    parts.push('## Recommended Wizard\n');
    parts.push(`**${data.recommendations.nextWizard.name}**\n`);
    parts.push(`${data.recommendations.nextWizard.reason}\n\n`);
  }
  
  parts.push('## How It All Connects\n');
  if (data.reasoning?.whatINoticed?.length > 0) {
    parts.push('### What I Noticed:\n');
    data.reasoning.whatINoticed.forEach((item: string) => parts.push(`- ${item}\n`));
    parts.push('\n');
  }
  if (data.reasoning?.howItConnects?.length > 0) {
    parts.push('### Connections:\n');
    data.reasoning.howItConnects.forEach((item: string) => parts.push(`- ${item}\n`));
    parts.push('\n');
  }
  
  if (data.cautions?.length > 0) {
    parts.push('## Cautions\n');
    data.cautions.forEach((caution: string) => parts.push(`- ${caution}\n`));
  }
  
  return parts.join('');
}

/**
 * Attempt to extract guidance from a malformed response
 */
function extractFallbackGuidance(text: string): Omit<IntelligentGuidance, 'generatedAt'> | null {
  try {
    // Try to find any JSON object in the text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.synthesis && parsed.primaryFocus) {
        const fallbackRecommendations = parsed.recommendations || {};
        if (!Array.isArray(fallbackRecommendations.predictiveAlerts)) {
          fallbackRecommendations.predictiveAlerts = [];
        }

        return {
          synthesis: parsed.synthesis,
          primaryFocus: parsed.primaryFocus,
          recommendations: fallbackRecommendations,
          reasoning: {
            whatINoticed: parsed.reasoning?.whatINoticed || ['Data extracted from partial response'],
            whyThisMatters: parsed.reasoning?.whyThisMatters || [],
            howItConnects: parsed.reasoning?.howItConnects || ['Continue building your practice'],
          },
          cautions: parsed.cautions || [],
        };
      }
    }
  } catch (e) {
    // Ignore and return null
  }
  return null;
}

/**
 * Get cached guidance if valid
 */
async function getCachedGuidance(userId: string, context: IntelligenceContext): Promise<IntelligentGuidance | null> {
  try {
    const contextHash = hashContext(context);
    
    // Try Supabase first (primary source of truth)
    if (userId) {
      const dbGuidance = await guidanceDatabaseService.getGuidance(userId, contextHash);
      if (dbGuidance) {
        return dbGuidance;
      }
    }

    // Fallback to localStorage
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const parsedCache: CachedGuidance = JSON.parse(cached);

    // Check if cache is still valid
    const now = Date.now();
    const cacheAge = now - parsedCache.cachedAt;

    if (cacheAge > CACHE_DURATION_MS) {
      console.log('[IntelligenceHub] Cache expired');
      return null;
    }

    // Check if context has changed
    if (contextHash !== parsedCache.contextHash) {
      console.log('[IntelligenceHub] Context changed, cache invalid');
      return null;
    }

    const cachedGuidance = parsedCache.guidance;
    return {
      ...cachedGuidance,
      recommendations: {
        ...(cachedGuidance.recommendations || {}),
        predictiveAlerts: cachedGuidance.recommendations?.predictiveAlerts || [],
      },
    };
  } catch (error) {
    console.warn('[IntelligenceHub] Failed to read cache:', error);
    return null;
  }
}

/**
 * Cache guidance
 */
async function cacheGuidance(userId: string, context: IntelligenceContext, guidance: IntelligentGuidance): Promise<void> {
  try {
    const contextHash = hashContext(context);
    
    // Save to Supabase
    if (userId) {
      await guidanceDatabaseService.saveGuidance(userId, contextHash, guidance);
    }

    // Save to localStorage (fallback/offline)
    const cache: CachedGuidance = {
      guidance,
      cachedAt: Date.now(),
      contextHash,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    console.log('[IntelligenceHub] Guidance cached');
  } catch (error) {
    console.warn('[IntelligenceHub] Failed to cache guidance:', error);
  }
}

/**
 * Clear cached guidance (useful when user wants fresh analysis)
 */
export function clearGuidanceCache(): void {
  localStorage.removeItem(CACHE_KEY);
  console.log('[IntelligenceHub] Cache cleared');
}

async function generatePredictiveAlerts(context: IntelligenceContext): Promise<PredictiveAlert[]> {
  try {
    const insights = context.integratedInsights || [];
    const sessions = context.wizardSessions || [];

    if (insights.length === 0) {
      return [];
    }

    const alerts = analyzeTrajectoriesForRisk(insights, sessions);
    const developmentalPhase = predictDevelopmentalStage(sessions, insights);

    const patternFamilies = await buildPatternFamiliesFromInsights(insights);
    let forecastAlert: PredictiveAlert | null = null;

    if (patternFamilies.length > 0) {
      const forecast = forecastNextChallenge(patternFamilies, insights.slice(0, 15));
      if (forecast) {
        const proactiveRecommendation = recommendProactiveAction(forecast);
        forecastAlert = {
          id: `forecast-${Date.now()}`,
          type: 'transition',
          severity: forecast.confidence > 0.8 ? 'high' : forecast.confidence > 0.6 ? 'medium' : 'low',
          timeframe: forecast.timeframe,
          title: `Upcoming: ${forecast.likelyChallenge}`,
          description: forecast.rationale,
          triggerIndicators: forecast.triggerIndicators,
          recommendation: proactiveRecommendation,
          confidence: forecast.confidence,
          generatedAt: new Date().toISOString(),
          recommendedModality: forecast.recommendedModality,
        };
      }
    }

    const combinedAlerts = [...(forecastAlert ? [forecastAlert] : []), ...alerts];

    return combinedAlerts.map((alert) => ({
      ...alert,
      developmentalPhase: alert.developmentalPhase ?? developmentalPhase,
    }));
  } catch (error) {
    console.warn('[IntelligenceHub] Failed to compute predictive alerts:', error);
    return [];
  }
}

async function buildPatternFamiliesFromInsights(insights: IntegratedInsight[]): Promise<PatternFamily[]> {
  if (!insights || insights.length < 2) {
    return [];
  }

  try {
    const clusters = await clusterInsights(insights);
    if (!clusters || clusters.length === 0) {
      return [];
    }

    return await detectPatternFamilies(clusters);
  } catch (error) {
    console.warn('[IntelligenceHub] Pattern family analysis failed:', error);
    return [];
  }
}

/**
 * Test utilities (exported for unit tests only)
 * @internal
 */
export const __intelligenceHubTestUtils = {
  parseGuidanceResponse,
  generateMarkdownFromJson,
  extractFallbackGuidance,
};
