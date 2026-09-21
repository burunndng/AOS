/**
 * Model Fallback Utility
 * Manages fallback models for wizards and key features
 *
 * Model Hierarchy (as of 2026-09):
 * PRIMARY: first live `:free` model from the per-session catalog
 *   (utils/freeModelCatalog — refreshed every browser session, max 24h old).
 * FALLBACK: next model in the cached session chain — a DISTINCT free model,
 *   not a same-model retry.
 *
 * Fallback Rules:
 * - Transient failures (429 / 5xx / 504 / timeouts) → next `:free` model in chain
 * - Dead model ids (404 / "no endpoints") → next `:free` model in chain
 * - Client errors (bad shape, prompt too long) and key issues → fail fast, no retry
 * - Free-only always: the chain contains only `:free` ids (+ the shared
 *   `openrouter/free` router as last resort); the proxy enforces the same rule.
 */

import { OPENROUTER_FREE } from '../config/modelConfig';
import { getCachedFreeChain } from './freeModelCatalog';

export type ModelProvider = 'google' | 'openrouter' | 'groq' | 'grok' | 'anthropic';

export interface ModelConfig {
  model: string;
  provider: ModelProvider;
}

export interface FallbackConfig extends ModelConfig {
  fallbackModel: string;
  fallbackProvider: ModelProvider;
}

/**
 * Determine if a model is a DeepSeek or Grok model
 */
export function isDeepSeekOrGrokModel(model: string): boolean {
  const lowerModel = model.toLowerCase();
  return (
    lowerModel.includes('deepseek') ||
    lowerModel.includes('grok') ||
    lowerModel.includes('deepseek-v3')
  );
}

/**
 * Determine if a model is a Gemini model
 */
export function isGeminiModel(model: string): boolean {
  const lowerModel = model.toLowerCase();
  return lowerModel.includes('gemini');
}

/**
 * Get the fallback model for a given primary model.
 *
 * Returns the NEXT model after the primary in the cached per-session free
 * chain — a distinct `:free` model, so fallback actually switches models.
 * If the primary isn't in the chain (e.g. the legacy 'openrouter/free'
 * router id), fallback starts at the head of the chain.
 */
export function getFallbackModel(primaryModel: string): FallbackConfig {
  const chain = getCachedFreeChain();
  const idx = chain.indexOf(primaryModel);
  const fallbackModel = chain[(idx + 1) % chain.length] ?? OPENROUTER_FREE;

  return {
    model: primaryModel,
    provider: 'openrouter',
    fallbackModel,
    fallbackProvider: 'openrouter',
  };
}

/**
 * Check if we should attempt fallback based on error
 */
export function shouldUseFallback(error: unknown): boolean {
  const errorStr = String(error).toLowerCase();

  // Rate limit errors
  if (errorStr.includes('429') || errorStr.includes('rate limit')) {
    return true;
  }

  // Quota errors
  if (errorStr.includes('quota') || errorStr.includes('out of quota')) {
    return true;
  }

  // Service unavailable
  if (errorStr.includes('503') || errorStr.includes('service unavailable')) {
    return true;
  }

  // Gateway timeouts / bad gateway (free-tier model slowness through proxy)
  if (
    errorStr.includes('504') ||
    errorStr.includes('502') ||
    errorStr.includes('bad gateway') ||
    errorStr.includes('gateway time-out')
  ) {
    return true;
  }

  // Timeout errors
  if (errorStr.includes('timeout') || errorStr.includes('timed out')) {
    return true;
  }

  // Resource exhausted
  if (errorStr.includes('resource exhausted') || errorStr.includes('exhausted')) {
    return true;
  }

  // API Key issues (might indicate service unavailable)
  if (errorStr.includes('api key') && errorStr.includes('invalid')) {
    return false; // Don't fallback, this is a config issue
  }

  return false;
}

/**
 * Log fallback attempt for monitoring
 */
export function logFallbackAttempt(
  wizardName: string,
  primaryModel: string,
  fallbackModel: string,
  error: unknown
): void {
  console.warn(
    `[Model Fallback] ${wizardName}: Switching from ${primaryModel} to ${fallbackModel}`,
    `Error: ${String(error).substring(0, 200)}`
  );
}

/**
 * Create a retry config with fallback
 */
export function createRetryConfig(
  primaryModel: string,
  maxRetries: number = 3,
  fallbackEnabled: boolean = true
) {
  const fallbackConfig = getFallbackModel(primaryModel);

  return {
    primaryModel,
    fallbackModel: fallbackEnabled ? fallbackConfig.fallbackModel : primaryModel,
    maxRetries,
    fallbackEnabled,
    models: fallbackEnabled ? [primaryModel, fallbackConfig.fallbackModel] : [primaryModel],
  };
}

/**
 * Safe model execution with automatic fallback
 */
export async function executeWithFallback<T>(
  wizardName: string,
  primaryModel: string,
  primaryFn: (model: string) => Promise<T>,
  fallbackFn?: (model: string) => Promise<T>
): Promise<T> {
  try {
    return await primaryFn(primaryModel);
  } catch (primaryError) {
    if (!shouldUseFallback(primaryError)) {
      throw primaryError;
    }

    const fallbackConfig = getFallbackModel(primaryModel);
    const fallbackModel = fallbackConfig.fallbackModel;

    logFallbackAttempt(wizardName, primaryModel, fallbackModel, primaryError);

    if (!fallbackFn) {
      throw new Error(
        `Fallback to ${fallbackModel} not implemented for ${wizardName}`
      );
    }

    try {
      return await fallbackFn(fallbackModel);
    } catch (fallbackError) {
      // Attach original error context
      const combinedError = new Error(
        `Both primary (${primaryModel}) and fallback (${fallbackModel}) models failed. ` +
        `Primary: ${String(primaryError).substring(0, 100)}. ` +
        `Fallback: ${String(fallbackError).substring(0, 100)}`
      );
      throw combinedError;
    }
  }
}
