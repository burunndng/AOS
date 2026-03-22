/**
 * Centralized AI Model Configuration
 * Single source of truth for all model identifiers used across AOS
 */

/**
 * Primary models - used for most AI generation tasks
 */
export const PRIMARY_MODELS = {
  /** Grok 4.1 Fast - Default primary model for most tasks */
  GROK_4_1_FAST: 'x-ai/grok-4.1-fast',

  /** Grok 4.1 Non-Reasoning - For tasks that don't need chain-of-thought */
  GROK_4_1_NON_REASONING: 'grok-4.1-fast-non-reasoning',

  /** GPT OSS 120B - Used in some specialized services */
  GPT_OSS_120B: 'openai/gpt-oss-120b',

  /** GPT OSS 120B Exacto - Used in bias detection */
  GPT_OSS_120B_EXACTO: 'openai/gpt-oss-120b:exacto',

  /** GPT OSS 120B Nitro - Used in Integral Practice Designer (fast) */
  GPT_OSS_120B_NITRO: 'openai/gpt-oss-120b:nitro',

  /** DeepSeek V3.2 - Used in DBT Coach */
  DEEPSEEK_V3_2: 'deepseek-v3.2@preset/32exp',

  /** Inception Mercury 2 - Used for slow multi-step wizards */
  INCEPTION_MERCURY_2: 'inception/mercury-2',
} as const;

/**
 * Fallback models - used when primary models fail
 */
export const FALLBACK_MODELS = {
  /** Qwen 3 30B - Default fallback for most tasks */
  QWEN_3_30B: 'qwen/qwen3-30b-a3b-instruct-2507',

  /** MiMo V2 Flash Nitro - Fallback for Relational Blueprint wizard */
  MIMO_V2_FLASH_NITRO: 'xiaomi/mimo-v2-flash:nitro',
} as const;

/**
 * Default model configuration
 */
export const DEFAULT_MODELS = {
  /** Standard primary model (Grok 4.1 Fast) */
  PRIMARY: PRIMARY_MODELS.GROK_4_1_FAST,

  /** Standard fallback model (Qwen 3 30B) */
  FALLBACK: FALLBACK_MODELS.QWEN_3_30B,
} as const;

/**
 * Model type for TypeScript type safety
 */
export type PrimaryModel = typeof PRIMARY_MODELS[keyof typeof PRIMARY_MODELS];
export type FallbackModel = typeof FALLBACK_MODELS[keyof typeof FALLBACK_MODELS];
export type AIModel = PrimaryModel | FallbackModel;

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
