/**
 * Intelligence Hub Cache Service
 * Provides granular cache invalidation for Intelligence Hub guidance
 * Splits cache into sub-components for selective regeneration
 */

import type { IntelligentGuidance, IntelligenceContext } from '../types';
import { hashContext } from '../utils/contextAggregator';

const CACHE_KEY = 'intelligenceHubCache';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export type CacheSection = 'synthesis' | 'wizard_recommendations' | 'practice_recommendations' | 'reasoning' | 'stack_balance';

export interface CacheMetadata {
  // Individual section timestamps
  synthesis: { cachedAt: number; contextHash: string };
  wizard_recommendations: { cachedAt: number; contextHash: string };
  practice_recommendations: { cachedAt: number; contextHash: string };
  reasoning: { cachedAt: number; contextHash: string };
  stack_balance: { cachedAt: number; contextHash: string };
  
  // Overall cache metadata
  lastUpdate: number;
  insightHash: string; // Hash of insights for delta detection
}

export interface GranularCacheEntry {
  guidance: IntelligentGuidance;
  metadata: CacheMetadata;
}

/**
 * Cache guidance with sub-component tracking
 */
export function cacheGuidance(context: IntelligenceContext, guidance: IntelligentGuidance): void {
  try {
    const contextHash = hashContext(context);
    const insightHash = generateInsightHash(guidance);
    const now = Date.now();

    // Create metadata for each section
    const metadata: CacheMetadata = {
      synthesis: { cachedAt: now, contextHash },
      wizard_recommendations: { cachedAt: now, contextHash },
      practice_recommendations: { cachedAt: now, contextHash },
      reasoning: { cachedAt: now, contextHash },
      stack_balance: { cachedAt: now, contextHash },
      lastUpdate: now,
      insightHash,
    };

    const cacheEntry: GranularCacheEntry = {
      guidance,
      metadata,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheEntry));
    console.log('[IntelligenceCache] Guidance cached with granular metadata');
  } catch (error) {
    console.warn('[IntelligenceCache] Failed to cache guidance:', error);
  }
}

/**
 * Invalidate specific cache sections only
 */
export function invalidateSection(context: IntelligenceContext, section: CacheSection): void {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      console.log('[IntelligenceCache] No cache found to invalidate');
      return;
    }

    const cacheEntry: GranularCacheEntry = JSON.parse(cached);
    const contextHash = hashContext(context);
    const now = Date.now();

    // Reset only the specified section
    cacheEntry.metadata[section] = { cachedAt: now, contextHash };
    cacheEntry.metadata.lastUpdate = now;

    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheEntry));
    console.log(`[IntelligenceCache] Invalidated cache section: ${section}`);
  } catch (error) {
    console.warn('[IntelligenceCache] Failed to invalidate section:', error);
  }
}

/**
 * Check if any sub-component needs refresh based on delta analysis
 */
export function shouldRegenerate(newData: IntelligenceContext): {
  shouldRegenerate: boolean;
  sectionsToRegenerate: CacheSection[];
  cachedGuidance?: IntelligentGuidance;
} {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      return { shouldRegenerate: true, sectionsToRegenerate: ['synthesis', 'wizard_recommendations', 'practice_recommendations', 'reasoning', 'stack_balance'] };
    }

    const cacheEntry: GranularCacheEntry = JSON.parse(cached);
    const contextHash = hashContext(newData);
    const insightHash = generateInsightHashFromContext(newData);
    const now = Date.now();

    // Check if overall cache is expired
    const cacheAge = now - cacheEntry.metadata.lastUpdate;
    if (cacheAge > CACHE_DURATION_MS) {
      console.log('[IntelligenceCache] Overall cache expired');
      return { shouldRegenerate: true, sectionsToRegenerate: ['synthesis', 'wizard_recommendations', 'practice_recommendations', 'reasoning', 'stack_balance'] };
    }

    const sectionsToRegenerate: CacheSection[] = [];

    // Check each section for context changes
    for (const section of ['synthesis', 'wizard_recommendations', 'practice_recommendations', 'reasoning', 'stack_balance'] as CacheSection[]) {
      const sectionMetadata = cacheEntry.metadata[section];
      const sectionAge = now - sectionMetadata.cachedAt;
      
      // Section is expired or context has changed
      if (sectionAge > CACHE_DURATION_MS || sectionMetadata.contextHash !== contextHash) {
        sectionsToRegenerate.push(section);
      }
    }

    // Check for insight changes (delta detection)
    if (cacheEntry.metadata.insightHash !== insightHash) {
      console.log('[IntelligenceCache] Insights changed significantly');
      // Add reasoning and synthesis since they depend on insights
      if (!sectionsToRegenerate.includes('reasoning')) sectionsToRegenerate.push('reasoning');
      if (!sectionsToRegenerate.includes('synthesis')) sectionsToRegenerate.push('synthesis');
    }

    const shouldRegenerate = sectionsToRegenerate.length > 0;

    if (shouldRegenerate) {
      console.log(`[IntelligenceCache] Need to regenerate sections: ${sectionsToRegenerate.join(', ')}`);
    } else {
      console.log('[IntelligenceCache] Cache hit - all sections valid');
    }

    return {
      shouldRegenerate,
      sectionsToRegenerate,
      cachedGuidance: cacheEntry.guidance,
    };
  } catch (error) {
    console.warn('[IntelligenceCache] Failed to check regeneration status:', error);
    return { shouldRegenerate: true, sectionsToRegenerate: ['synthesis', 'wizard_recommendations', 'practice_recommendations', 'reasoning', 'stack_balance'] };
  }
}

/**
 * Get cached guidance if available
 */
export function getCachedGuidance(): IntelligentGuidance | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const cacheEntry: GranularCacheEntry = JSON.parse(cached);
    return cacheEntry.guidance;
  } catch (error) {
    console.warn('[IntelligenceCache] Failed to retrieve cached guidance:', error);
    return null;
  }
}

/**
 * Update specific sections in cached guidance
 */
export function updateCachedSections(
  context: IntelligenceContext,
  sections: Partial<{
    synthesis: string;
    wizard_recommendations: IntelligentGuidance['recommendations']['nextWizard'];
    practice_recommendations: IntelligentGuidance['recommendations']['practiceChanges'];
    reasoning: IntelligentGuidance['reasoning'];
    stack_balance: IntelligentGuidance['recommendations']['stackBalance'];
  }>
): void {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      console.log('[IntelligenceCache] No cache found to update');
      return;
    }

    const cacheEntry: GranularCacheEntry = JSON.parse(cached);
    const contextHash = hashContext(context);
    const now = Date.now();

    // Update guidance sections
    if (sections.synthesis !== undefined) {
      cacheEntry.guidance.synthesis = sections.synthesis;
      cacheEntry.metadata.synthesis = { cachedAt: now, contextHash };
    }

    if (sections.wizard_recommendations !== undefined) {
      if (!cacheEntry.guidance.recommendations) cacheEntry.guidance.recommendations = {};
      cacheEntry.guidance.recommendations.nextWizard = sections.wizard_recommendations;
      cacheEntry.metadata.wizard_recommendations = { cachedAt: now, contextHash };
    }

    if (sections.practice_recommendations !== undefined) {
      if (!cacheEntry.guidance.recommendations) cacheEntry.guidance.recommendations = {};
      cacheEntry.guidance.recommendations.practiceChanges = sections.practice_recommendations;
      cacheEntry.metadata.practice_recommendations = { cachedAt: now, contextHash };
    }

    if (sections.reasoning !== undefined) {
      cacheEntry.guidance.reasoning = sections.reasoning;
      cacheEntry.metadata.reasoning = { cachedAt: now, contextHash };
    }

    if (sections.stack_balance !== undefined) {
      if (!cacheEntry.guidance.recommendations) cacheEntry.guidance.recommendations = {};
      cacheEntry.guidance.recommendations.stackBalance = sections.stack_balance;
      cacheEntry.metadata.stack_balance = { cachedAt: now, contextHash };
    }

    // Update overall metadata
    cacheEntry.metadata.lastUpdate = now;
    cacheEntry.metadata.insightHash = generateInsightHash(cacheEntry.guidance);

    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheEntry));
    console.log('[IntelligenceCache] Updated cache sections successfully');
  } catch (error) {
    console.warn('[IntelligenceCache] Failed to update cache sections:', error);
  }
}

/**
 * Clear all cached guidance
 */
export function clearCache(): void {
  localStorage.removeItem(CACHE_KEY);
  console.log('[IntelligenceCache] Cache cleared');
}

/**
 * Get cache metadata for debugging
 */
export function getCacheMetadata(): CacheMetadata | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const cacheEntry: GranularCacheEntry = JSON.parse(cached);
    return cacheEntry.metadata;
  } catch (error) {
    console.warn('[IntelligenceCache] Failed to retrieve cache metadata:', error);
    return null;
  }
}

// Helper functions

/**
 * Generate hash of insights for delta detection
 */
function generateInsightHash(guidance: IntelligentGuidance): string {
  const key = JSON.stringify({
    synthesisLength: guidance.synthesis.length,
    reasoningLengths: {
      whatINoticed: guidance.reasoning.whatINoticed.length,
      whyThisMatters: guidance.reasoning.whyThisMatters.length,
      howItConnects: guidance.reasoning.howItConnects.length,
    },
    cautionsCount: guidance.cautions.length,
    hasWizardRec: !!guidance.recommendations.nextWizard,
    practiceChangesCount: guidance.recommendations.practiceChanges?.add?.length || 0,
  });

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    const char = key.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  return Math.abs(hash).toString(36);
}

/**
 * Generate insight hash from context for comparison
 */
function generateInsightHashFromContext(context: IntelligenceContext): string {
  const key = JSON.stringify({
    insightsCount: context.integratedInsights.length,
    pendingPatternsCount: context.pendingPatterns.length,
    wizardSessionsCount: context.wizardSessions.length,
    lastWizardDate: context.wizardSessions[0]?.date || '',
    // Include first few insight patterns for more sensitive detection
    topPatterns: context.integratedInsights.slice(0, 3).map(i => i.detectedPattern),
  });

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    const char = key.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  return Math.abs(hash).toString(36);
}