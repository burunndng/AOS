export const OPENROUTER_FREE = 'openrouter/free';
export const DEEPSEEK_V41_FLASH = OPENROUTER_FREE;

export const FREE_MODEL_FALLBACK_CHAIN: string[] = [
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

export const PRIMARY_MODELS = {
  FREE: OPENROUTER_FREE,
  GROK_4_1_FAST: OPENROUTER_FREE,
  GROK_4_1_NON_REASONING: OPENROUTER_FREE,
  GPT_OSS_120B: OPENROUTER_FREE,
  GPT_OSS_120B_EXACTO: OPENROUTER_FREE,
  GPT_OSS_120B_NITRO: OPENROUTER_FREE,
  DEEPSEEK_V3_2: OPENROUTER_FREE,
  INCEPTION_MERCURY_2: OPENROUTER_FREE,
} as const;

export const FALLBACK_MODELS = {
  QWEN_3_30B: OPENROUTER_FREE,
  MIMO_V2_FLASH_NITRO: OPENROUTER_FREE,
} as const;

export const DEFAULT_MODELS = {
  PRIMARY: OPENROUTER_FREE,
  FALLBACK: OPENROUTER_FREE,
} as const;

export type PrimaryModel = typeof PRIMARY_MODELS[keyof typeof PRIMARY_MODELS];
export type FallbackModel = typeof FALLBACK_MODELS[keyof typeof FALLBACK_MODELS];
export type AIModel = PrimaryModel | FallbackModel | string;

export function isPrimaryModel(model: string): model is PrimaryModel {
  return Object.values(PRIMARY_MODELS).includes(model as PrimaryModel);
}

export function isFallbackModel(model: string): model is FallbackModel {
  return Object.values(FALLBACK_MODELS).includes(model as FallbackModel);
}

export function isValidModel(model: string): model is AIModel {
  return isPrimaryModel(model) || isFallbackModel(model);
}
