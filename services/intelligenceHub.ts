/**
 * Intelligence Hub - Unified AI Guidance System
 * Uses the proxy-whitelisted model (config/modelConfig) to synthesize all user data
 * Includes confidence validation and tonal shifts
 */

import { DEEPSEEK_V41_FLASH } from '../config/modelConfig';
import type {
  IntelligenceContext,
  IntelligentGuidance,
  CachedGuidance,
  AllPractice,
  StackBalance,
  IntegratedInsight,
  PredictiveAlert,
  PatternFamily,
  AllSessionTypes,
} from '../types';
import { practices as allPractices } from '../constants';
import { summarizeWizardSessionsForAI } from '../utils/sessionSummarizer';
import { hashContext, type UserProfile } from '../utils/contextAggregator';
import { generateOpenRouterResponse, buildMessagesWithSystem } from './openRouterService';
import { intelligentGuidanceSchema, type IntelligentGuidancePayload } from './ai/wizardSchemas';
import { calculateConfidenceFromDataVolume, validateConfidence } from './confidenceValidator';
import { detectCrossModalPatterns } from './crossModalAnalyzer';
import { StorageManager } from '../.claude/lib/storageManager';
import {
  analyzeTrajectoriesForRisk,
  forecastNextChallenge,
  recommendProactiveAction,
  predictDevelopmentalStage,
} from './predictiveGuidanceEngine';
import { clusterInsights, detectPatternFamilies } from './patternRecognitionEngine';
import {
  analyzeInsights,
  analyzeTrajectoriesInWorker,
  predictDevelopmentalStageInWorker,
  forecastNextChallengeInWorker,
  recommendProactiveActionInWorker,
  detectCrossModalPatternsInWorker,
} from './intelligenceHubWorkerClient';
import { analyzeInsightsSync } from './intelligenceHubAnalysis.pure';
import { guidanceDatabaseService } from './guidanceDatabaseService';
import {
  generatePracticeSequence,
  calculatePracticePriority,
  determinePracticePhase,
  generateSequencingGuidance,
  type SequencedPractice,
  type PracticeSequence,
} from './practiceSequencer';

// Configuration constants - all service-level config in one place
const CONFIG = {
  CACHE_KEY: 'intelligentGuidanceCache',
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000,
  AI_MODEL: DEEPSEEK_V41_FLASH,
  AI_MAX_TOKENS: 3400,
  AI_TEMPERATURE: 0.5,
  INCREMENTAL_UPDATE_THRESHOLD: 1, // Trigger AI from 1 new insight (enables first-session synthesis)
  INCREMENTAL_MAX_UPDATES: 5       // Force full reanalysis after 5 updates
} as const;

// Memoized practices array (computed once at module load)
const allPracticesFlat = [
  ...Object.values(allPractices.body),
  ...Object.values(allPractices.mind),
  ...Object.values(allPractices.spirit),
  ...Object.values(allPractices.shadow),
];

// Practice lookup map for O(1) access (instead of O(n) find)
// Build with duplicate detection to ensure data integrity
const practiceMap = new Map<string, typeof allPracticesFlat[0]>();
for (const p of allPracticesFlat) {
  // Map by ID (should always be unique)
  if (practiceMap.has(p.id)) {
    console.warn(`[IntelligenceHub] Duplicate practice ID found: ${p.id}`);
  }
  practiceMap.set(p.id, p);

  // Map by name (warn if not unique - potential data integrity issue)
  if (practiceMap.has(p.name)) {
    console.warn(`[IntelligenceHub] Duplicate practice name found: ${p.name} (from ${p.id}). Previous entry will be overwritten.`);
  }
  practiceMap.set(p.name, p);
}

// Request deduplication - prevents concurrent identical requests
const pendingRequests = new Map<string, Promise<IntelligentGuidance>>();

interface WorkerAnalysisResult {
  recurringThemes: string[];
  crossPracticeConnections: string[];
  contradictions: string[];
}

/**
 * Wrapper for cached guidance data with caching metadata
 * Separates domain object (IntelligentGuidance) from cache implementation details
 */
interface CachedGuidanceData {
  guidance: IntelligentGuidance;
  insightCountAtGeneration: number;
}


/**
 * Get cached guidance from Supabase with metadata
 */
async function getCachedGuidance(userId: string, context: IntelligenceContext, userProfile?: UserProfile): Promise<CachedGuidanceData | null> {
  const contextHash = hashContext(context, userProfile);
  let cached: { guidance: IntelligentGuidance; updatedAt: string } | null = null;

  try {
    cached = await guidanceDatabaseService.getGuidance(userId, contextHash);
  } catch (err) {
    console.error('[IntelligenceHub] Error retrieving cached guidance:', err);
    return null; // Fallback to fresh generation on DB error
  }

  if (!cached) {
    return null;
  }

  // Check if cache is still valid (within CONFIG.CACHE_DURATION_MS)
  // Use database updatedAt timestamp for accurate freshness (not generatedAt from guidance object)
  const cacheAge = Date.now() - new Date(cached.updatedAt).getTime();
  if (cacheAge > CONFIG.CACHE_DURATION_MS) {
    console.log('[IntelligenceHub] Cache expired');
    return null;
  }

  // Extract the insight count from the cached guidance object (attached during generation)
  const insightCountAtGeneration = (cached.guidance as { _insightCountAtGeneration?: number })._insightCountAtGeneration ?? 0;

  return {
    guidance: cached.guidance,
    insightCountAtGeneration,
  };
}

/**
 * Cache guidance to Supabase
 * Silently fails on error (cache is nice-to-have, not critical for functionality).
 * Anonymous (pre-auth) userIds like 'user-xxxx' are local-only and can never
 * match a Supabase auth.uid(); skip the cloud write to avoid the RLS denial
 * that previously surfaced as "Failed to cache guidance" on every page load.
 */
async function cacheGuidance(userId: string, context: IntelligenceContext, guidance: IntelligentGuidance, insightCount: number, userProfile?: UserProfile): Promise<void> {
  // Quick UUID shape check: a real Supabase auth user id is a UUID; local
  // anonymous ids are not. Supabase auth.uid() returns a uuid.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    if (import.meta.env.DEV) {
      console.log('[IntelligenceHub] Skipping cloud guidance cache (userId is not an auth UUID)');
    }
    return;
  }
  const contextHash = hashContext(context, userProfile);
  try {
    // Attach insight count for incremental update detection (avoid mutating original object)
    const dataToCache = { ...guidance, _insightCountAtGeneration: insightCount };
    await guidanceDatabaseService.saveGuidance(userId, contextHash, dataToCache as any);
  } catch (err) {
    // Cache write failure is non-critical - log but don't throw
    console.warn('[IntelligenceHub] Failed to cache guidance:', err);
  }
}

/**
 * Get intelligent guidance with caching and request deduplication
 */
export async function getIntelligentGuidance(
  userId: string,
  context: IntelligenceContext,
  userProfile?: UserProfile
): Promise<IntelligentGuidance> {
  const contextHash = hashContext(context, userProfile);
  const cacheKey = `${userId}:${contextHash}`;

  // Check for pending identical request
  if (pendingRequests.has(cacheKey)) {
    console.log('[IntelligenceHub] Deduplicating concurrent request');
    return await pendingRequests.get(cacheKey)!;
  }

  // Check cache first
  const cachedData = await getCachedGuidance(userId, context, userProfile);
  if (cachedData) {
    const currentInsightCount = (context.integratedInsights || []).length;
    const newInsightsSinceCache = currentInsightCount - cachedData.insightCountAtGeneration;

    if (newInsightsSinceCache < CONFIG.INCREMENTAL_UPDATE_THRESHOLD) {
      // Below the configured incremental-update threshold — return cache without full AI regeneration
      if (import.meta.env.DEV) {
        console.log(`[IntelligenceHub] Returning CACHED guidance (${newInsightsSinceCache} new insights, below threshold of ${CONFIG.INCREMENTAL_UPDATE_THRESHOLD})`);
      }
      return cachedData.guidance;
    }

    if (import.meta.env.DEV) {
      console.log(`[IntelligenceHub] ${newInsightsSinceCache} new insights since last cache — regenerating`);
    }
  }
  if (import.meta.env.DEV) {
    console.log('[IntelligenceHub] No cache found - generating fresh guidance');
  }

  // Create new request promise
  const requestPromise = generateGuidanceInternal(userId, context, userProfile);
  pendingRequests.set(cacheKey, requestPromise);

  try {
    const result = await requestPromise;
    return result;
  } finally {
    pendingRequests.delete(cacheKey);
  }
}

/**
 * Local onboarding guidance for zero-data users.
 * No AI call — there is nothing to synthesize yet, and an empty-context
 * proxy call only produces errors and cost.
 */
function buildOnboardingGuidance(): IntelligentGuidance {
  return {
    synthesis: 'Your practice landscape is still an open field. Complete your first wizard — a daily check-in, shadow journaling, or whatever draws you — and this space will begin mapping the patterns that emerge across your work.',
    primaryFocus: 'Begin anywhere. One completed session starts the synthesis engine.',
    recommendations: {},
    reasoning: {
      whatINoticed: ['No completed practice sessions yet — there is nothing to analyze.'],
      whyThisMatters: ['The Intelligence Hub synthesizes cross-practice patterns; those patterns begin with your first completed session.'],
      howItConnects: ['Each wizard you finish feeds an integrated insight into this hub.'],
    },
    cautions: [],
    openQuestion: 'Which practice feels most alive to you right now?',
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Internal guidance generation with caching
 */
async function generateGuidanceInternal(
  userId: string,
  context: IntelligenceContext,
  userProfile?: UserProfile
): Promise<IntelligentGuidance> {
  // Zero-data guard: skip the AI call entirely when there is nothing to synthesize.
  if ((context.integratedInsights || []).length === 0 && (context.wizardSessions || []).length === 0) {
    console.log('[IntelligenceHub] No insights or sessions yet — returning local onboarding guidance (no AI call)');
    const onboardingGuidance = buildOnboardingGuidance();
    await cacheGuidance(userId, context, onboardingGuidance, 0, userProfile);
    return onboardingGuidance;
  }

  console.log('[IntelligenceHub] Generating new guidance (model: ' + CONFIG.AI_MODEL + ')');
  const guidance = await generateGuidance(context, userProfile);

  const insightCount = (context.integratedInsights || []).length;

  // Cache the result with metadata
  await cacheGuidance(userId, context, guidance, insightCount, userProfile);

  return guidance;
}

/**
 * Generate guidance via the configured (proxy-whitelisted) model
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

  // Run reflective analysis functions in Web Worker (off main thread), in parallel
  let recurringThemes: string[] = [];
  let crossPracticeConnections: string[] = [];
  let contradictions: string[] = [];
  let crossModalPatterns: string[] = [];

  console.log('[IntelligenceHub] Attempting parallel worker analysis for', context.integratedInsights.length, 'insights');
  const [workerAnalysisResult, crossModalRaw] = await Promise.allSettled([
    analyzeInsights(context.integratedInsights),
    detectCrossModalPatternsInWorker(context.wizardSessions || []),
  ]);

  if (workerAnalysisResult.status === 'fulfilled') {
    recurringThemes = workerAnalysisResult.value.recurringThemes;
    crossPracticeConnections = workerAnalysisResult.value.crossPracticeConnections;
    contradictions = workerAnalysisResult.value.contradictions;
    console.log('[IntelligenceHub] Worker analysis complete');
  } else {
    // Worker failed (timeout or worker-error response) — run the shared synchronous analysis
    // on the main thread so guidance keeps its recurring-theme depth.
    console.error('[IntelligenceHub] Worker analysis failed — running sync fallback:', workerAnalysisResult.reason);
    try {
      const syncAnalysis = analyzeInsightsSync(context.integratedInsights);
      recurringThemes = syncAnalysis.recurringThemes;
      crossPracticeConnections = syncAnalysis.crossPracticeConnections;
      contradictions = syncAnalysis.contradictions;
      console.log('[IntelligenceHub] Sync fallback analysis complete');
    } catch (syncError) {
      // Last resort — guidance generated without recurring themes / cross-practice connections.
      // TODO: replace with Sentry.captureException once VITE_SENTRY_DSN is configured.
      console.error('[IntelligenceHub] Sync fallback failed — guidance generated without recurring-theme depth:', syncError);
    }
  }

  // Module 1: Detect cross-modal patterns (shadow themes appearing in body/mind/spirit)
  try {
    let rawPatterns: any[] | null = null;
    if (crossModalRaw.status === 'fulfilled' && crossModalRaw.value !== null) {
      rawPatterns = crossModalRaw.value;
    } else {
      // Sync fallback if worker unavailable
      if (crossModalRaw.status === 'rejected') {
        console.warn('[IntelligenceHub] Worker cross-modal dispatch failed, using sync fallback:', crossModalRaw.reason);
      }
      rawPatterns = detectCrossModalPatterns((context.wizardSessions || []) as unknown as AllSessionTypes[]);
    }
    // Map CrossModalPattern to readable strings (no description field exists)
    crossModalPatterns = (rawPatterns || [])
      .map((p: any) => {
        const parts: string[] = [];
        if (p.shadowTheme) parts.push(`Shadow: ${p.shadowTheme}`);
        if (p.somaticPattern) parts.push(`Body: ${p.somaticPattern}`);
        if (p.mindPattern) parts.push(`Mind: ${p.mindPattern}`);
        if (p.spiritPattern) parts.push(`Spirit: ${p.spiritPattern}`);
        return parts.length > 0 ? parts.join(' | ') : null;
      })
      .filter((s: string | null): s is string => s !== null)
      .slice(0, 5); // Limit to top 5 for token efficiency
    if (crossModalPatterns.length > 0) {
      console.log('[IntelligenceHub] Cross-modal patterns detected:', crossModalPatterns.length);
    }
  } catch (error) {
    console.warn('[IntelligenceHub] Cross-modal analysis failed:', error);
    // Silent fail - continue without cross-modal insights
  }

  const systemPrompt = buildSystemPrompt(dataConfidence);

  const userPrompt = buildUserPrompt(context, userProfile, recurringThemes, crossPracticeConnections, contradictions, crossModalPatterns);

  // DEBUG: Log what data is being sent to AI
  if (import.meta.env.DEV) {
    console.log('[IntelligenceHub DEBUG] Wizard sessions count:', context.wizardSessions.length);
    console.log('[IntelligenceHub DEBUG] Sessions:', JSON.stringify(context.wizardSessions.slice(0, 3), null, 2));
    console.log('[IntelligenceHub DEBUG] User prompt preview:', userPrompt.substring(0, 1000));
  }

  const predictiveAlertsPromise = generatePredictiveAlerts(context);

  try {
    // Build messages array with system prompt
    const messages = buildMessagesWithSystem(systemPrompt, [
      { role: 'user', content: userPrompt }
    ]);

    const response = await generateOpenRouterResponse(
      messages,
      () => {}, // no-op stream handler — enables streaming mode so bytes flow
                 // continuously and gateway idle timeouts (504) don't kill
                 // long generations through the proxy
      {
        model: CONFIG.AI_MODEL,
        maxTokens: CONFIG.AI_MAX_TOKENS,
        temperature: CONFIG.AI_TEMPERATURE,
        // Analysis path: keep full-depth internal reasoning (model default effort=high)
        reasoning: { enabled: true }
      }
    );

    if (!response.success || !response.text) {
      throw new Error('Failed to generate guidance');
    }

    // Parse with strict validation; one bounded retry with clarification,
    // then markdown salvage as an emergency path only.
    const knownInsightIds = new Set(context.integratedInsights.map((i) => i.id));

    let parsed: Omit<IntelligentGuidance, 'generatedAt'>;
    try {
      parsed = parseGuidanceResponse(response.text, knownInsightIds);
    } catch (validationError) {
      const issues =
        validationError instanceof GuidanceValidationError
          ? validationError.issues
          : [String(validationError)];
      console.warn('[IntelligenceHub] Guidance failed validation, retrying once:', issues);

      const retryResponse = await generateOpenRouterResponse(
        [
          ...messages,
          { role: 'assistant', content: response.text },
          {
            role: 'user',
            content:
              'Your previous response failed schema validation:\n' +
              issues.map((issue) => `- ${issue}`).join('\n') +
              '\nRespond again with ONLY the corrected JSON object. No markdown fences, no commentary.',
          },
        ],
        () => {},
        {
          model: CONFIG.AI_MODEL,
          maxTokens: CONFIG.AI_MAX_TOKENS,
          temperature: CONFIG.AI_TEMPERATURE,
          reasoning: { enabled: true },
        }
      );

      if (!retryResponse.success || !retryResponse.text) {
        throw validationError;
      }
      try {
        parsed = parseGuidanceResponse(retryResponse.text, knownInsightIds);
      } catch {
        // Emergency-only salvage: preserve the pre-refactor fallback chain.
        const salvaged =
          extractFallbackGuidance(retryResponse.text) ?? extractMarkdownGuidance(retryResponse.text);
        if (!salvaged) throw validationError;
        console.warn('[IntelligenceHub] Guidance recovered via salvage path (degraded)');
        parsed = salvaged;
      }
    }

    const predictiveAlerts = await predictiveAlertsPromise;

    // Module 3: Validate confidence claims against data volume
    const validationResult = validateConfidence(
      JSON.stringify(parsed),
      dataConfidence,
      context.integratedInsights.length
    );

    // Build recommendations object
    let recommendations = {
      ...parsed.recommendations,
      predictiveAlerts,
    };

    // Add confidence caveat if overconfidence detected
    let cautions = [...(parsed.cautions || [])];
    if (validationResult.mismatchType === 'overconfident' && validationResult.suggestion) {
      cautions.push(validationResult.suggestion);
    }

    // Module 2: Enhance with practice sequencing (only if validation passed)
    if (validationResult.isValid !== false) {
      const sequenced = enhanceRecommendationsWithSequencing(
        recommendations,
        context
      );
      recommendations = sequenced;
    }

    return {
      ...parsed,
      cautions,
      recommendations,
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
export function buildSystemPrompt(dataConfidence: number = 0.7): string {
  const confidenceLabel =
    dataConfidence >= 0.75 ? 'high' : dataConfidence >= 0.45 ? 'moderate' : 'early';
  return `You are the Intelligence Hub of AuraOS — an integral-practice analysis engine reading one person's inner work across Shadow, Mind, Body, and Spirit.

Your job: study the practice data, session history, and insight archive below, then produce ONE JSON object that reveals what is genuinely unfolding in this person's development. The reading should feel like it was written by someone who studied their entire arc — specific, grounded, and unafraid of precision.

Data confidence: ${confidenceLabel} (${Math.round(dataConfidence * 100)}%). Calibrate language to it: with low confidence, speak in invitations and possibilities; with high confidence, state patterns directly.

HARD RULES
1. Output ONLY the JSON object. No markdown fences, no commentary before or after.
2. GROUND EVERY CLAIM. Each observation must trace to specific data below. When a claim rests on insights, cite their IDs and include those IDs in evidenceInsightIds. Never invent IDs, sessions, patterns, practices, or dates. Only use IDs that appear on the "ID:" lines below.
3. DEPTH MANDATE: write 4–6 entries in reasoning.whatINoticed. Each is a complete, specific sentence naming the pattern AND its source (tool, practice, or timeframe). No hedging filler ("might", "could suggest") when the data speaks plainly.
4. NO GENERIC SPIRITUALITY. If a sentence could be written for anyone, rewrite it or cut it.
5. Never present spiritual growth as clinical diagnosis, treatment, or guaranteed outcome.

DEPTH EXAMPLES
Rejected: "You are growing and learning about yourself." — generic, unfalsifiable.
Accepted: "Your last three Shadow sessions surfaced variants of the same withdrawal pattern: shrinking from conflict first, then re-engaging with more clarity a day later."

Rejected: "Your practice is balanced." — empty.
Accepted: "Body practice collapsed from four sessions to one this week while Mind practice doubled — the integration load moved inward just as somatically stored material surfaced."

JSON CONTRACT (exact keys)
{
  "synthesis": "One short paragraph (max ~240 chars) that names the single arc this reading sees.",
  "primaryFocus": "The one growth edge to work with now.",
  "recommendations": {
    "nextWizard": { "type": "shadow|mind|body|spirit", "name": "Wizard name", "reason": "Why now, tied to data", "focus": "What to look for in the session", "priority": "high|medium|low", "confidence": 0.0-1.0, "evidence": ["short evidence phrases"], "timing": "immediate|this_week|this_month" },
    "practiceChanges": {
      "add": [{ "practiceName": "...", "reason": "...", "priority": "high|medium|low", "startTiming": "...", "timeCommitment": "...", "sequenceGuidance": "...", "expectedBenefits": "...", "integrationTips": "..." }],
      "remove": ["practice name"],
      "modify": [{ "practiceName": "...", "suggestion": "..." }]
    },
    "insightWork": { "pattern": "Pattern to work with", "approachSuggestion": "How to work with it" },
    "stackBalance": { "body": "N%", "mind": "N%", "spirit": "N%", "shadow": "N%" }
  },
  "reasoning": {
    "whatINoticed": ["4–6 grounded observations"],
    "whyThisMatters": ["Why these observations matter for the arc"],
    "howItConnects": ["2–4 connections across practices, modules, or time"]
  },
  "cautions": ["max 2 — invitational, agency-preserving"],
  "openQuestion": "One genuine question back to the user (optional)",
  "evidenceInsightIds": ["IDs cited above — subset of the provided insight IDs only"]
}

Only include stackBalance percentages that sum to ~100. Keep every string tight; no filler.`;
}

/**
 * Cap a prompt section to maxChars, keeping the most recent (tail) content.
 */
function capSection(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return '[older entries trimmed to fit the context budget]\n' + text.slice(-maxChars);
}

/**
 * Build user-specific prompt from context
 */
function buildUserPrompt(
  context: IntelligenceContext,
  userProfile?: UserProfile,
  recurringThemes: string[] = [],
  crossPracticeConnections: string[] = [],
  contradictions: string[] = [],
  crossModalPatterns: string[] = []
): string {
  // Context budget caps — the proxy hard-limits prompts at 30k chars, and an
  // oversized prompt gets tail-truncated (losing the citation IDs).
  recurringThemes = recurringThemes.slice(0, 12);
  crossPracticeConnections = crossPracticeConnections.slice(0, 12);
  contradictions = contradictions.slice(0, 8);
  crossModalPatterns = crossModalPatterns.slice(0, 8);

  const parts: string[] = [];

  // Inject first-session intake context if present (shapes synthesis without being quoted back)
  const intake = userProfile?.firstSessionIntake;
  if (intake) {
    parts.push('## User Context (background only — shapes interpretation, do not quote intake directly)');
    parts.push(`What brought them here: ${intake.whatBringsYouHere}`);
    parts.push(`Where they feel it: ${intake.whereYouFeelIt}`);
    if (intake.priorModalities.length > 0) {
      parts.push(`Prior modalities: ${intake.priorModalities.join(', ')}`);
    } else {
      parts.push('Prior modalities: None listed');
    }
    if (intake.patternFreeText) {
      parts.push(`In their own words: "${intake.patternFreeText}" — weight this heavily`);
    } else {
      parts.push('Note: no free-text provided — work with thin signal. Be shorter, ask more back in openQuestion, be explicit about what you cannot see yet.');
    }
    const sessionCount = context.wizardSessions.length;
    const lastSession = context.wizardSessions.length > 0
      ? context.wizardSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
      : null;
    const daysSinceLastSession = lastSession
      ? Math.floor((Date.now() - new Date(lastSession.date).getTime()) / (1000 * 60 * 60 * 24))
      : null;
    parts.push(`Sessions completed: ${sessionCount} | ${daysSinceLastSession !== null ? `Last session: ${daysSinceLastSession} day(s) ago` : 'No sessions yet'}`);
    parts.push('=== END USER CONTEXT ===');
    parts.push('');
  }

  // Calculate completion rate for last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentCompletions = context.completionHistory.filter(c =>
    new Date(c.date).getTime() > thirtyDaysAgo.getTime()
  );
  const completionRate = recentCompletions.length > 0
    ? Math.round((recentCompletions.filter(c => c.completed).length / recentCompletions.length) * 100)
    : 0;

  // Analyze pattern evolution
  const recentInsights = context.integratedInsights.filter(i =>
    new Date(i.dateCreated).getTime() > thirtyDaysAgo.getTime()
  );
  const olderInsights = context.integratedInsights.filter(i =>
    new Date(i.dateCreated).getTime() <= thirtyDaysAgo.getTime()
  );

  const patternEvolution = trackPatternEvolution(recentInsights, olderInsights);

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
        const cappedNote = note.length > 240 ? note.slice(0, 240) + '…' : note;
        parts.push(`  Note: "${cappedNote}"`);
      }
    }
  }

  parts.push(`Completion Rate: ${completionRate}% (last 30 days)`);
  parts.push('');

  // Wizard sessions — capped: full session dumps blow past the proxy's
  // 30k-char prompt limit (observed 40k+ prompts with long histories).
  parts.push('## Wizard Work Completed');
  const wizardSummary = capSection(
    summarizeWizardSessionsForAI(context.wizardSessions),
    12_000
  );
  parts.push(wizardSummary);
  parts.push('');

  // Pattern evolution tracking
  parts.push('## Pattern Evolution');
  parts.push(`Emerging: ${patternEvolution.emerging.join(', ') || 'none'}`);
  parts.push(`Stable: ${patternEvolution.stable.join(', ') || 'none'}`);
  parts.push(`Dormant: ${patternEvolution.dormant.join(', ') || 'none'}`);
  parts.push('');

  // Integrated insights — cap at 15 most recent; larger caps blow past the
  // proxy's 30k-char prompt limit and get tail-truncated (IDs lost mid-list).
  const insightsToSend = [...context.integratedInsights]
    .sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime())
    .slice(0, 15);
  parts.push(`## Integrated Insights (${insightsToSend.length} most recent${context.integratedInsights.length > 15 ? ` of ${context.integratedInsights.length} total` : ''})`);
  if (insightsToSend.length === 0) {
    parts.push('No insights available.');
  } else {
    for (const insight of insightsToSend) {
      parts.push(`- ID: ${insight.id} | **${insight.mindToolType}**`);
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

  // Module 1: Add cross-modal patterns to prompt
  if (crossModalPatterns && crossModalPatterns.length > 0) {
    parts.push('### Cross-Modal Patterns (Shadow ↔ Body/Mind/Spirit):');
    for (const pattern of crossModalPatterns) {
      parts.push(`- ${pattern}`);
    }
    parts.push('');
  }

  if ((!recurringThemes || recurringThemes.length === 0) &&
      (!crossPracticeConnections || crossPracticeConnections.length === 0) &&
      (!contradictions || contradictions.length === 0) &&
      (!crossModalPatterns || crossModalPatterns.length === 0)) {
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
  parts.push('Based on ALL of this data, provide developmental guidance focusing on the most actionable patterns.');
  parts.push('');
  parts.push('CRITICAL ANALYSIS DIRECTIVES:');
  parts.push('- Use the Reflective Pattern Analysis above as your PRIMARY data source');
  parts.push('- Cite specific insights by ID when making observations');
  parts.push('- Show confidence levels based on cross-validation across wizard types');
  parts.push('- **Pattern Evolution Priority:** Emerging patterns need attention, stable patterns indicate mastery, dormant patterns may indicate completion');
  parts.push('- Frame tensions as polarities being held, not problems to fix');
  parts.push('');

  // Determine priority focus based on pattern evolution
  const priorityFocus = determinePriorityFocus(patternEvolution, recentInsights);
  if (priorityFocus) {
    parts.push(`**Priority Focus:** ${priorityFocus}`);
    parts.push('');
  }

  parts.push('If insufficient data (fewer than 2 insights), acknowledge this limitation clearly.');

  // Final budget guard — the proxy truncates at 30k chars; keep the head
  // (intake/stack) and tail (recent data + directives), drop the middle.
  let prompt = parts.join('\n');
  if (prompt.length > 26_000) {
    console.warn(
      `[IntelligenceHub] userPrompt over context budget (${prompt.length} chars); middle-trimming`
    );
    prompt =
      prompt.slice(0, 4_000) +
      '\n[…middle trimmed to fit the context budget…]\n' +
      prompt.slice(-21_800);
  }
  return prompt;
}

/**
 * Raised when an AI guidance response cannot be parsed or validated.
 * Carries the schema issues so the retry prompt can name them.
 */
export class GuidanceValidationError extends Error {
  issues: string[];

  constructor(issues: string[]) {
    super(`Guidance validation failed: ${issues.join('; ')}`);
    this.name = 'GuidanceValidationError';
    this.issues = issues;
  }
}

/**
 * Parse guidance response from the configured AI model (strict JSON contract).
 * Throws GuidanceValidationError on bad JSON or schema failure —
 * retry/salvage orchestration lives in generateGuidance.
 */
export function parseGuidanceResponse(
  text: string,
  knownInsightIds: Set<string>
): Omit<IntelligentGuidance, 'generatedAt'> {
  // Clean the response - remove markdown fences if present
  let cleanedText = text.trim();
  const jsonMatch = cleanedText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    cleanedText = jsonMatch[1].trim();
  }

  let raw: unknown;
  try {
    raw = JSON.parse(cleanedText);
  } catch {
    throw new GuidanceValidationError(['response was not valid JSON']);
  }

  const result = intelligentGuidanceSchema.safeParse(raw);
  if (!result.success) {
    throw new GuidanceValidationError(
      result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
    );
  }

  return normalizeValidatedGuidance(result.data, knownInsightIds);
}

/**
 * Normalize a schema-validated payload into the shape the UI consumes.
 * Ported from the pre-refactor parser body; depth caps and the evidence-ID
 * hallucination guard live here.
 */
export function normalizeValidatedGuidance(
  parsed: IntelligentGuidancePayload,
  knownInsightIds: Set<string>
): Omit<IntelligentGuidance, 'generatedAt'> {
  const recommendations: IntelligentGuidance['recommendations'] = {
    ...(parsed.recommendations as unknown as IntelligentGuidance['recommendations']),
  };

  // Normalize practice changes
  const practiceChangesRaw = (recommendations.practiceChanges ?? {}) as {
    add?: any[]; remove?: any[]; modify?: any[];
  };
  const practiceChanges = {
    add: (Array.isArray(practiceChangesRaw.add) ? practiceChangesRaw.add : []).slice(0, 3).map((rec: any) => {
      const practice = practiceMap.get(rec.practiceId) || practiceMap.get(rec.practiceName);
      return {
        practice: (practice || { id: rec.practiceId || 'unknown', name: rec.practiceName || 'Unknown Practice' }) as AllPractice,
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
    }),
    remove: (Array.isArray(practiceChangesRaw.remove) ? practiceChangesRaw.remove : []).map((entry: any) => {
      if (typeof entry === 'string') return entry;
      if (entry?.practiceName) return entry.practiceName;
      return 'Remove lowest-impact practice';
    }),
    modify: (Array.isArray(practiceChangesRaw.modify) ? practiceChangesRaw.modify : []).map((entry: any) => ({
      practiceId: entry?.practiceId || entry?.practice?.id || 'unknown',
      practiceName: entry?.practiceName || entry?.practice?.name || 'Practice',
      suggestion: entry?.suggestion || 'Adjust timing or intensity to better fit your current focus.',
    })),
  };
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
  const stackBalanceSource = (recommendations.stackBalance ?? {}) as Partial<StackBalance>;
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

  // Depth caps: whatINoticed up to 6, howItConnects up to 4, cautions up to 2
  const reasoning = {
    whatINoticed: (parsed.reasoning.whatINoticed ?? []).slice(0, 6),
    whyThisMatters: Array.isArray(parsed.reasoning.whyThisMatters) ? parsed.reasoning.whyThisMatters : [],
    howItConnects: (parsed.reasoning.howItConnects ?? []).slice(0, 4),
  };
  const cautions = (Array.isArray(parsed.cautions) ? parsed.cautions : []).slice(0, 2);
  const openQuestion = typeof parsed.openQuestion === 'string' ? parsed.openQuestion.trim() : undefined;

  // Evidence IDs: keep only IDs we actually provided (hallucination guard), deduped.
  const evidenceInsightIds = Array.from(
    new Set((parsed.evidenceInsightIds ?? []).filter((id) => knownInsightIds.has(id)))
  );

  const rawMarkdown = generateMarkdownFromJson(parsed);

  return {
    synthesis: parsed.synthesis,
    primaryFocus: parsed.primaryFocus,
    recommendations,
    reasoning,
    cautions,
    openQuestion,
    evidenceInsightIds,
    rawMarkdown,
  };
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
 * Salvage guidance from a prose/markdown response when the model ignored the
 * JSON-only instruction (e.g. it answers with "# Integral Practice Synthesis …").
 * Maps headings and bullets onto the guidance shape so the user still sees the
 * analysis instead of a generic failure message.
 */
function extractMarkdownGuidance(text: string): Omit<IntelligentGuidance, 'generatedAt'> | null {
  if (!text || !text.includes('#')) return null;

  const lines = text.split('\n');
  const sections: { title: string; body: string[] }[] = [];
  let current: { title: string; body: string[] } | null = null;
  let firstHeadingIndex = -1;

  lines.forEach((line, index) => {
    const heading = line.match(/^#{1,6}\s+(.*)/);
    if (heading) {
      if (index >= 0 && firstHeadingIndex === -1) firstHeadingIndex = index;
      if (current) sections.push(current);
      current = { title: heading[1].trim(), body: [] };
    } else if (current) {
      current.body.push(line);
    }
  });
  if (current) sections.push(current);

  if (sections.length === 0) return null;

  const findSection = (pattern: RegExp) =>
    sections.find(s => pattern.test(s.title));

  const prose = (body: string[] | undefined): string =>
    (body ?? []).join(' ').replace(/\s+/g, ' ').trim();

  const bullets = (body: string[] | undefined): string[] =>
    (body ?? [])
      .map(l => l.replace(/^[-*•]\s*/, '').replace(/\s+/g, ' ').trim())
      .filter(l => l.length > 0 && !l.startsWith('#'));

  // Synthesis: text before the first heading, else the first section's prose
  const preamble = prose(firstHeadingIndex === -1 ? [] : lines.slice(0, firstHeadingIndex));
  const synthesis =
    preamble ||
    prose(sections[0].body) ||
    text.replace(/\s+/g, ' ').trim().substring(0, 400);

  const focusSection = findSection(/primary\s*focus|focus/i);
  const primaryFocus =
    prose(focusSection?.body) ||
    prose(sections[1]?.body) ||
    'Continue with your current practices.';

  if (!synthesis || !primaryFocus) return null;

  const noticed = bullets(findSection(/noticed|finding|observation/i)?.body);
  const connections = bullets(findSection(/connect|synthesis|pattern/i)?.body);
  const cautions = bullets(findSection(/caution|warning|care|note/i)?.body).slice(0, 2);

  return {
    synthesis,
    primaryFocus,
    recommendations: {
      practiceChanges: { add: [], remove: [], modify: [] },
      predictiveAlerts: [],
    },
    reasoning: {
      whatINoticed: noticed.length > 0 ? noticed.slice(0, 3) : ['Full analysis recovered from a prose response.'],
      whyThisMatters: [],
      howItConnects: connections.slice(0, 2),
    },
    cautions: cautions.length > 0
      ? cautions
      : ['The response arrived as prose rather than structured guidance; recommendations may be incomplete.'],
    rawMarkdown: text,
  };
}

/**
 * Clear cached guidance (useful when user wants fresh analysis)
 */
export async function clearGuidanceCache(userId: string): Promise<void> {
  StorageManager.delete('intelligenceHubCache');
  try {
    await guidanceDatabaseService.deleteGuidance(userId);
  } catch (err) {
    console.error('[IntelligenceHub] Warning: Failed to clear database guidance cache:', err);
    // Continue anyway - localStorage is cleared which is sufficient
  }
  console.log('[IntelligenceHub] Cache cleared');
}

async function generatePredictiveAlerts(context: IntelligenceContext): Promise<PredictiveAlert[]> {
  try {
    const insights = context.integratedInsights || [];
    const sessions = context.wizardSessions || [];

    if (insights.length === 0) {
      return [];
    }

    const [alertsResult, developmentalPhaseResult] = await Promise.allSettled([
      analyzeTrajectoriesInWorker(insights, sessions).then(r => r ?? analyzeTrajectoriesForRisk(insights, sessions)),
      predictDevelopmentalStageInWorker(sessions, insights).then(r => r ?? predictDevelopmentalStage(sessions, insights)),
    ]);
    const alerts = alertsResult.status === 'fulfilled' ? alertsResult.value : analyzeTrajectoriesForRisk(insights, sessions);
    const developmentalPhase = developmentalPhaseResult.status === 'fulfilled' ? developmentalPhaseResult.value : predictDevelopmentalStage(sessions, insights);

    const patternFamilies = await buildPatternFamiliesFromInsights(insights);
    let forecastAlert: PredictiveAlert | null = null;

    if (patternFamilies.length > 0) {
      const forecastRaw = await forecastNextChallengeInWorker(patternFamilies, insights.slice(0, 15))
        .then(r => r ?? forecastNextChallenge(patternFamilies, insights.slice(0, 15)))
        .catch(() => forecastNextChallenge(patternFamilies, insights.slice(0, 15)));
      const forecast = forecastRaw;
      if (forecast) {
        const proactiveRecommendation = await recommendProactiveActionInWorker(forecast)
          .then(r => r ?? recommendProactiveAction(forecast))
          .catch(() => recommendProactiveAction(forecast));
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
 * Track how patterns evolve over time
 * Returns patterns that are: appearing, stable, changing, disappearing
 */
function trackPatternEvolution(
  currentInsights: IntegratedInsight[],
  previousInsights: IntegratedInsight[],
  timeWindowDays: number = 30
): {
  emerging: string[];      // New patterns in last 2 weeks
  stable: string[];        // Consistent across time
  evolving: string[];      // Changing form/intensity
  dormant: string[];       // Previously present, now absent
} {
  const currentPatterns = new Set(currentInsights.map(i => i.detectedPattern));
  const previousPatterns = new Set(previousInsights.map(i => i.detectedPattern));

  return {
    emerging: Array.from(currentPatterns).filter(p => !previousPatterns.has(p)),
    stable: Array.from(currentPatterns).filter(p => previousPatterns.has(p)),
    evolving: (() => {
      // A pattern is evolving when the same mindToolType appears in both windows
      // but with different detectedPattern text — the theme is recurring but shifting form
      const evolvingPatterns: string[] = [];
      const recentByTool = new Map<string, Set<string>>();
      const previousByTool = new Map<string, Set<string>>();
      for (const i of currentInsights) {
        if (!recentByTool.has(i.mindToolType)) recentByTool.set(i.mindToolType, new Set());
        recentByTool.get(i.mindToolType)!.add(i.detectedPattern);
      }
      for (const i of previousInsights) {
        if (!previousByTool.has(i.mindToolType)) previousByTool.set(i.mindToolType, new Set());
        previousByTool.get(i.mindToolType)!.add(i.detectedPattern);
      }
      for (const [tool, recentPatterns] of recentByTool) {
        const prevPatterns = previousByTool.get(tool);
        if (!prevPatterns) continue;
        // Tool appears in both windows — check if any patterns differ (evolved)
        const hasNewForm = Array.from(recentPatterns).some(p => !prevPatterns.has(p));
        const hadPriorForm = Array.from(prevPatterns).some(p => !recentPatterns.has(p));
        if (hasNewForm && hadPriorForm) {
          // Pick the most recent pattern string as the representative
          const representative = Array.from(recentPatterns)[0];
          evolvingPatterns.push(representative);
        }
      }
      return evolvingPatterns;
    })(),
    dormant: Array.from(previousPatterns).filter(p => !currentPatterns.has(p))
  };
}

/**
 * Determine priority focus based on pattern evolution and recent insights
 */
function determinePriorityFocus(
  patternEvolution: { emerging: string[]; stable: string[]; dormant: string[] },
  recentInsights: IntegratedInsight[]
): string | null {
  // Priority 1: Emerging patterns (new developmental edges)
  if (patternEvolution.emerging.length > 0) {
    return `Emerging patterns (${patternEvolution.emerging.slice(0, 2).join(', ')}) indicate new developmental edges requiring attention.`;
  }

  // Priority 2: High-frequency recent patterns (active challenges)
  if (recentInsights.length >= 3) {
    const patternCounts = new Map<string, number>();
    recentInsights.forEach(insight => {
      const count = patternCounts.get(insight.detectedPattern) || 0;
      patternCounts.set(insight.detectedPattern, count + 1);
    });
    const highFrequency = Array.from(patternCounts.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([pattern]) => pattern);

    if (highFrequency.length > 0) {
      return `High-frequency patterns (${highFrequency.join(', ')}) show active developmental work in progress.`;
    }
  }

  // Priority 3: Stable patterns (mastery consolidation)
  if (patternEvolution.stable.length >= 2) {
    return `Stable patterns indicate consistent developmental themes worthy of deeper integration.`;
  }

  return null;
}


/**
 * Enhance recommendations with practice sequencing
 */
export function enhanceRecommendationsWithSequencing(
  baseRecommendations: any,
  context: IntelligenceContext
): any {
  if (!baseRecommendations?.practiceChanges?.add) {
    return baseRecommendations;
  }

  try {
    // Use memoized practices array
    const allPracticesFlattened = allPracticesFlat;

    // Get recommended practices
    const recommendedPractices = baseRecommendations.practiceChanges.add
      .map((rec: any) => allPracticesFlattened.find(p => p.name === rec.practiceName))
      .filter(Boolean) as AllPractice[];

    // Generate practice sequence
    const detectedPatterns = context.pendingPatterns || [];
    const sequence = generatePracticeSequence(
      detectedPatterns,
      context.currentPracticeStack,
      recommendedPractices
    );

    // Add sequencing info to recommendations
    return {
      ...baseRecommendations,
      sequencing: {
        phases: sequence.phases,
        totalWeeks: sequence.totalWeeks,
        guidance: generateSequencingGuidance(sequence),
      },
      practiceChanges: {
        ...baseRecommendations.practiceChanges,
        sequenced: sequence.practices,
      },
    };
  } catch (error) {
    console.warn('[IntelligenceHub] Failed to enhance with sequencing:', error);
    return baseRecommendations;
  }
}
