/**
 * Intelligence Cache Service
 * Surgical cache invalidation - only clear affected segments
 */

import type { IntelligentGuidance } from '../types';

export interface CacheInvalidationHint {
  type: 'new-session' | 'insight-addressed' | 'practice-completed';
  addsNewPattern?: boolean;
  practiceId?: string;
}

/**
 * Surgical cache invalidation - only clear affected segments
 * Instead of clearing entire cache, only invalidate what changed
 */
export async function invalidateCacheForChanges(
  userId: string,
  changes: CacheInvalidationHint[]
): Promise<void> {
  for (const change of changes) {
    switch (change.type) {
      case 'new-session':
        // If session adds NEW pattern, invalidate guidance
        // Otherwise just update metadata
        if (change.addsNewPattern) {
          await invalidateGuidanceCache(userId);
        } else {
          await updateCacheMetadata(userId, { sessionCount: 1 });
        }
        break;

      case 'insight-addressed':
        // Only invalidate recommendations, keep synthesis cached
        await invalidateRecommendationsOnly(userId);
        break;

      case 'practice-completed':
        // Just update completion stats, don't clear cache
        await updateCompletionStats(userId, change.practiceId);
        break;
    }
  }
}

async function invalidateGuidanceCache(userId: string): Promise<void> {
  // Clear the full guidance cache for user
  console.log('[CacheService] Invalidating full guidance cache:', userId);

  // Implementation: clear from Supabase/localStorage
  const cacheKey = `intelligenceGuidanceCache_${userId}`;
  localStorage.removeItem(cacheKey);

  // TODO: Also invalidate from Supabase if stored there
  // This will be implemented when we add database-level caching
}

async function invalidateRecommendationsOnly(userId: string): Promise<void> {
  // Clear just the recommendations portion
  console.log('[CacheService] Invalidating recommendations only:', userId);

  // For now, this is equivalent to full invalidation since we cache the entire guidance object
  // Future optimization: split cache into synthesis and recommendations
  const cacheKey = `intelligenceGuidanceCache_${userId}`;
  const cachedData = localStorage.getItem(cacheKey);

  if (cachedData) {
    try {
      const parsed = JSON.parse(cachedData);
      // Mark recommendations as stale without clearing synthesis
      parsed.recommendationsStale = true;
      localStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch (error) {
      console.warn('[CacheService] Failed to parse cache data:', error);
      localStorage.removeItem(cacheKey);
    }
  }
}

async function updateCacheMetadata(userId: string, updates: any): Promise<void> {
  // Update cache entry metadata without clearing
  console.log('[CacheService] Updating cache metadata:', userId, updates);

  const cacheKey = `intelligenceGuidanceCache_${userId}`;
  const cachedData = localStorage.getItem(cacheKey);

  if (cachedData) {
    try {
      const parsed = JSON.parse(cachedData);
      parsed.metadata = { ...parsed.metadata, ...updates };
      localStorage.setItem(cacheKey, JSON.stringify(parsed));
    } catch (error) {
      console.warn('[CacheService] Failed to update cache metadata:', error);
    }
  }
}

async function updateCompletionStats(userId: string, practiceId?: string): Promise<void> {
  // Update stats without cache invalidation
  console.log('[CacheService] Updating completion stats:', userId, practiceId);

  // This is a lightweight update that doesn't require cache invalidation
  // Stats are tracked separately from guidance
}

/**
 * Get cache age in milliseconds
 */
export function getCacheAge(guidance: IntelligentGuidance): number {
  if (!guidance.generatedAt) {
    return Infinity;
  }
  return Date.now() - new Date(guidance.generatedAt).getTime();
}

/**
 * Check if cache is fresh enough to use
 */
export function isCacheFresh(guidance: IntelligentGuidance, maxAgeMs: number = 24 * 60 * 60 * 1000): boolean {
  return getCacheAge(guidance) < maxAgeMs;
}
