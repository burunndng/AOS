/**
 * Intelligence Hub - Unified AI Guidance System
 * Uses DeepSeek V3.2 Special via OpenRouter to synthesize all user data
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

const CACHE_KEY = 'intelligentGuidanceCache';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get intelligent guidance with caching
 */
export async function getIntelligentGuidance(
  context: IntelligenceContext,
  userProfile?: UserProfile
): Promise<IntelligentGuidance> {
  // Check cache first
  const cached = getCachedGuidance(context);
  if (cached) {
    console.log('[IntelligenceHub] Returning cached guidance');
    return cached;
  }

  // Generate new guidance
  console.log('[IntelligenceHub] Generating new guidance with DeepSeek V3.2 Special');
  const guidance = await generateGuidance(context, userProfile);

  // Cache the result
  cacheGuidance(context, guidance);

  return guidance;
}

/**
 * Generate guidance using DeepSeek V3.2 Special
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

  const systemPrompt = buildSystemPrompt(dataConfidence);
  const userPrompt = buildUserPrompt(context, userProfile);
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
        model: 'deepseek/deepseek-v3.2-speciale',
        maxTokens: 3000,  // Set to 3000 for Intelligence Hub insights
        temperature: 0.7,
        reasoning: { enabled: true },
        provider: {
          quantizations: ['bf16'],
          sort: 'throughput'
        }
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

  return `You are an Integral Life Practice AI coach. Analyze user data systematically and generate structured, evidence-backed guidance that helps users grow.

## MODEL SETTINGS
reasoning: high (prioritize deep, step-by-step analysis over surface-level summaries)

${toneInstructions}

## OUTPUT FORMAT

You MUST respond with ONLY a valid JSON object. No markdown, no preamble, no explanation outside the JSON.

The JSON structure must include these exact fields (output as pure JSON without markdown code fences):
{
  "synthesis": "A coherent 2-3 sentence narrative of where the user is. Ground in specific data (session counts, practice patterns, observed growth). Use 'you' language.",
  "primaryFocus": "1-2 sentences identifying the highest-leverage growth edge based on evidence.",
  "recommendations": {
    "nextWizard": {
      "type": "wizard_type_from_guide",
      "name": "Human-readable wizard name",
      "reason": "Why this wizard now, citing specific evidence",
      "focus": "What to focus on in this wizard",
      "priority": "high|medium|low",
      "confidence": 0.85,
      "evidence": ["Session-ID or Insight-ID"],
      "timing": "this_week|next_week|when_ready"
    },
    "practiceChanges": {
      "add": [
        {
          "practiceName": "Exact practice name from library",
          "reason": "Why this practice addresses their growth edge",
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
      "pattern": "The core pattern to work with",
      "approachSuggestion": "How to approach this pattern"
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
      "First key observation about their work (one sentence)",
      "Second observation about patterns (one sentence)",
      "Third observation about growth trajectory (one sentence)"
    ],
    "whyThisMatters": [
      "Why the first observation is significant",
      "Why the patterns matter for development",
      "Why timing is important now"
    ],
    "howItConnects": [
      "How insight A connects to practice B",
      "How wizard work reinforces practice stack",
      "How everything points to the same growth edge"
    ]
  },
  "cautions": [
    "Brief, specific caution #1 (1-2 sentences max)",
    "Brief, specific caution #2",
    "Brief, specific caution #3"
  ]
}

## CRITICAL REQUIREMENTS

✓ Output ONLY the JSON object shown above - do NOT wrap it in markdown code fences (no \`\`\`json)
✓ Use "you" language exclusively in all text fields. Never "they" or third-person
✓ Cite specific [Session IDs] and [Insight labels] in text where relevant
✓ EVERY recommendation must have evidence in synthesis/reasoning
✓ Tone matches data strength: ${dataConfidence < 0.5 ? 'exploratory (emerging data)' : dataConfidence < 0.75 ? 'observational (converging data)' : 'definitive (strong patterns)'}
✓ Fill all four stack areas (Body/Mind/Spirit/Shadow) unless explicitly contra-indicated
✓ Sequence practices over 1-8 weeks, not all at once
✓ All array fields must have at least 1 item (except remove/modify which can be empty)

## WIZARD CHOICE GUIDE

Pick ONE wizard based on the dominant growth edge:
- **IFS**: Internal conflict, harsh self-criticism, or warring parts
- **Bias Detective**: Unconscious thought patterns or blind spots in reasoning
- **Subject-Object**: Person fused with beliefs; ready to examine worldview
- **3-2-1**: Projection; externalizing inner conflict onto others
- **Somatic**: Disconnected from body signals; needs embodiment
- **Kegan**: Unsure of developmental stage or readiness for growth
- **Memory Recon**: Limiting beliefs rooted in past events
- **Relational**: Patterns in relationships (romantic, family, professional)
- **Big Mind**: Ego defensiveness; need for perspective expansion
- **Polarity**: Stuck in either/or thinking; needs polarity work
- **Eight Zones**: Need multi-perspective analysis of complex situation
- **Adaptive Cycle**: Life transition, system change, building resilience
- **Perspective Shifter**: Rigid narratives about self or life
- **Role Alignment**: Overwhelm from role conflict or expectations
- **Attachment**: Attachment patterns driving behavior
- **Meditation Finder**: Deepening meditation practice or finding right technique
- **Schema Detective**: Early Maladaptive Schemas from childhood driving emotional reactions; coping patterns (surrender, avoidance, overcompensation); recurring emotional triggers; schema modes (vulnerable child, detached protector, etc.)

## PRACTICE MATCHING RULES

✓ Match complexity to experience level (beginner → simple; experienced → subtle)
✓ Mix modalities: balance Body/Mind/Spirit/Shadow across all recommendations
✓ Time: shorter practices in early weeks, build duration as momentum grows
✓ Link practice to wizard outcome: explain how practice prepares for wizard work
✓ If mood declining: prioritize grounding, gentle, restorative practices
✓ If mood improving: add momentum-building, growth-oriented practices
✓ Respect constraints (time, energy, family situation)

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
function buildUserPrompt(context: IntelligenceContext, userProfile?: UserProfile): string {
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

  // Integrated insights
  parts.push('## Integrated Insights (Pending Action)');
  if (context.integratedInsights.length === 0) {
    parts.push('No pending insights.');
  } else {
    for (const insight of context.integratedInsights.filter((i) => i.status === 'pending')) {
      parts.push(`- **${insight.mindToolType}**: ${insight.detectedPattern}`);
      if (insight.suggestedShadowWork && insight.suggestedShadowWork.length > 0) {
        parts.push(`  Suggested: ${insight.suggestedShadowWork.map((s) => s.practiceName).join(', ')}`);
      }
    }
  }
  parts.push('');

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
  parts.push('Based on ALL of this data, provide comprehensive guidance.');
  parts.push('');
  parts.push('IMPORTANT: For "How It All Connects", identify cross-tool patterns:');
  parts.push('- How insights from different wizards reinforce each other');
  parts.push('- How practices in the stack support the identified growth edge');
  parts.push('- Developmental arc: where they were vs. where growth is heading');
  parts.push('');
  parts.push('If insufficient data (fewer than 2 wizard sessions OR fewer than 5 practices), keep this section minimal.');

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
function getCachedGuidance(context: IntelligenceContext): IntelligentGuidance | null {
  try {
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
    const currentHash = hashContext(context);
    if (currentHash !== parsedCache.contextHash) {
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
function cacheGuidance(context: IntelligenceContext, guidance: IntelligentGuidance): void {
  try {
    const cache: CachedGuidance = {
      guidance,
      cachedAt: Date.now(),
      contextHash: hashContext(context),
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
