/**
 * Centralized AI Model Configuration
 * Single source of truth for all model identifiers used across AOS
 *
 * NOTE ON MODEL ROUTING (honest as of 2026-08-10):
 * All AI traffic currently routes through the `/api/openrouter-proxy` endpoint,
 * which targets the OpenRouter free tier. Every named model alias below resolves
 * to the same canonical constant because the proxy whitelist does not yet expose
 * multiple models. "Fallback" calls therefore retry with the same model to
 * recover from transient failures — they do NOT switch providers or models.
 *
 * When the proxy whitelist supports distinct models, update ONLY this file and
 * `OPENROUTER_FREE`'s consumers will pick up the real hierarchy automatically.
 */

/**
 * Primary model — DeepSeek V4.1 Flash. Tried FIRST on every AI call.
 * NOTE: paid model ($0.00000015/$0.0000006 per token as of 2026-09).
 * Explicitly allowlisted in api/openrouter-proxy.ts.
 */
export const DEEPSEEK_V41_FLASH = 'deepseek/deepseek-v4.1-flash';

/**
 * Canonical model identifier — the shared free router (last resort).
 * Prefer entries from the live session chain (utils/freeModelCatalog),
 * which resolves distinct `:free` models fresh every browser session.
 */
export const OPENROUTER_FREE = 'openrouter/free';

/**
 * Static fallback chain — curated free-model ids used when the live
 * catalog fetch fails, and as the preferred ordering for live results.
 * Entries missing from the live catalog are skipped automatically, so
 * stale ids here are harmless (they simply never get picked).
 * The shared router stays last as the final last resort.
 */
export const FREE_MODEL_FALLBACK_CHAIN: string[] = [
  // OpenCode Zen free model — first fallback when the primary (paid) model
  // fails (e.g. 402 out-of-credits). Served by the Zen gateway via the proxy
  // (requires ZEN_API_KEY server-side); not part of the OpenRouter catalog.
  'opencode/muse-spark-1.3-contributor-free',
  'opencode/nemotron-3.5-lightning-free',
  'opencode/mimo-v2.6-flash-free',
  'openai/gpt-oss-120b:free',
  'openai/gpt-oss-20b:free',
  'deepseek/deepseek-chat-v3.1:free',
  'x-ai/grok-4.1-fast:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemma-3-27b-it:free',
  'qwen/qwen3-235b-a22b:free',
  'qwen/qwen3-30b-a3b:free',
  'xiaomi/mimo-v2-flash:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  OPENROUTER_FREE,
];

/**
 * Primary models - DeepSeek V4.1 Flash FIRST, free chain as fallback.
 * All aliases resolve to DEEPSEEK_V41_FLASH so every caller tries it
 * before walking the live free chain (see services/openRouterService
 * buildAttemptList: explicit pin first, then chain).
 */
export const PRIMARY_MODELS = {
  /** DeepSeek V4.1 Flash - Default model for all tasks */
  FREE: DEEPSEEK_V41_FLASH,

  /** Default primary model for most tasks (named for intent, not for the wire) */
  GROK_4_1_FAST: DEEPSEEK_V41_FLASH,

  /** For tasks that don't need chain-of-thought */
  GROK_4_1_NON_REASONING: DEEPSEEK_V41_FLASH,

  /** Used in some specialized services */
  GPT_OSS_120B: DEEPSEEK_V41_FLASH,

  /** Used in bias detection */
  GPT_OSS_120B_EXACTO: DEEPSEEK_V41_FLASH,

  /** Used in Integral Practice Designer (fast) */
  GPT_OSS_120B_NITRO: DEEPSEEK_V41_FLASH,

  /** Used in DBT Coach */
  DEEPSEEK_V3_2: DEEPSEEK_V41_FLASH,

  /** Used for slow multi-step wizards */
  INCEPTION_MERCURY_2: DEEPSEEK_V41_FLASH,
} as const;

/**
 * Fallback models - used when primary model calls fail.
 * Same-model retry for transient failures; real model fallback pending proxy whitelist.
 */
export const FALLBACK_MODELS = {
  /** Default retry model for most tasks */
  QWEN_3_30B: OPENROUTER_FREE,

  /** Retry model for Relational Blueprint wizard */
  MIMO_V2_FLASH_NITRO: OPENROUTER_FREE,
} as const;

/**
 * Default model configuration
 */
export const DEFAULT_MODELS = {
  /** Standard primary model — DeepSeek V4.1 Flash first */
  PRIMARY: DEEPSEEK_V41_FLASH,

  /** Standard retry model — free router (resolves to live free chain) */
  FALLBACK: OPENROUTER_FREE,
} as const;

/**
 * Model type for TypeScript type safety
 */
export type PrimaryModel = typeof PRIMARY_MODELS[keyof typeof PRIMARY_MODELS];
export type FallbackModel = typeof FALLBACK_MODELS[keyof typeof FALLBACK_MODELS];
export type AIModel = PrimaryModel | FallbackModel | string;

/**
 * Checks if a model string is a valid primary model
 */
export function isPrimaryModel(model: string): model is PrimaryModel {
  return Object.values(PRIMARY_MODELS).includes(model as PrimaryModel);
}

/**
 * Checks if a model string is a valid fallback model
 */
export function isFallbackModel(model: string): model is FallbackModel {
  return Object.values(FALLBACK_MODELS).includes(model as FallbackModel);
}

/**
 * Checks if a model string is a valid model
 */
export function isValidModel(model: string): model is AIModel {
  return isPrimaryModel(model) || isFallbackModel(model);
}
