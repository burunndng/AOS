// services/ai/aiCore.ts
// Core LLM functions extracted from aiService.ts
// Primary: Grok 4.1 via OpenRouter
// Fallback: Qwen 3 30B Instruct
import OpenAI from 'openai';
import { z } from 'zod';
import { ErrorHandler } from '../../lib/errorHandler';
import { safeJsonParse } from '../../lib/safeJson';
import { executeWithFallback } from '../../utils/modelFallback';

// Initialize OpenRouter client for fallback (lazy initialization)
let openRouter: OpenAI | null = null;

export function getOpenRouterClient(): OpenAI {
  if (!openRouter) {
    const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    if (!openRouterKey) {
      throw new Error('VITE_OPENROUTER_API_KEY is not set. Please configure your API key.');
    }
    openRouter = new OpenAI({
      apiKey: openRouterKey,
      baseURL: 'https://openrouter.ai/api/v1',
      dangerouslyAllowBrowser: true,
      defaultHeaders: {
        "HTTP-Referer": import.meta.env.VITE_SITE_URL || "https://auraos.app",
        "X-Title": "Aura OS - Integral Life Practice"
      }
    });
  }
  return openRouter;
}

/**
 * Helper function to call OpenRouter API for fallback from Gemini
 */
export async function callOpenRouterFallback(prompt: string, maxTokens: number = 2000): Promise<string> {
  try {
    const response = await (getOpenRouterClient().chat.completions as any).create({
      model: 'openai/gpt-oss-120b:exacto',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: maxTokens
    });
    return response.choices[0]?.message?.content || '';
  } catch (error) {
    throw new Error(`OpenRouter fallback failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Helper function to call OpenRouter Grok 4.1 as PRIMARY model
 * Used for most text generation tasks where Grok is preferred
 */
export async function callOpenRouterGrokPrimary(prompt: string, maxTokens: number = 2000): Promise<string> {
  try {
    const response = await getOpenRouterClient().chat.completions.create({
      model: 'x-ai/grok-4.1-fast',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: maxTokens,
    });
    return response.choices[0]?.message?.content || '';
  } catch (error) {
    throw new Error(`OpenRouter Grok 4.1 call failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Helper function to call OpenRouter Qwen as FALLBACK model
 * Used when Grok 4.1 fails
 */
export async function callOpenRouterQwenFallback(prompt: string, maxTokens: number = 2000): Promise<string> {
  try {
    const response = await getOpenRouterClient().chat.completions.create({
      model: 'qwen/qwen3-30b-a3b-instruct-2507',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: maxTokens,
    });
    return response.choices[0]?.message?.content || '';
  } catch (error) {
    throw new Error(`OpenRouter Qwen fallback failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Helper function to call OpenRouter DeepSeek R1 Distill Qwen 32B
 * Used for automated forum posts and creative content generation
 */
export async function callOpenRouterDeepSeek(prompt: string, maxTokens: number = 2000): Promise<string> {
  try {
    const response = await getOpenRouterClient().chat.completions.create({
      model: 'deepseek/deepseek-r1-distill-qwen-32b',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: maxTokens,
    });
    return response.choices[0]?.message?.content || '';
  } catch (error) {
    throw new Error(`OpenRouter DeepSeek call failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Helper function for Gemini fallback (DEPRECATED - use Qwen instead)
 */
export async function callGeminiFallback(
  model: string,
  prompt: string,
  maxTokens: number = 2000
): Promise<string> {
  // Redirect all Gemini fallbacks to Qwen via OpenRouter
  return await callOpenRouterQwenFallback(prompt, maxTokens);
}

/**
 * Helper function for JSON schema calls with Grok primary, Qwen fallback
 * Tries Grok 4.1 first, falls back to Qwen for JSON parsing
 * (Gemini deprecated in favor of Qwen for better reliability)
 * @exported for use by wizards requiring structured JSON responses
 */
export async function callGrokThenAIJson<T>(
  wizardName: string,
  prompt: string,
  _geminiModel: string = 'qwen-fallback-default', // Ignored, kept for compat
  responseSchema?: z.ZodSchema<T>
): Promise<T> {
  const parseAndValidate = (text: string, source: string): T => {
    const parsed = safeJsonParse(text, null, `${wizardName}.${source}`);
    if (!parsed) throw new Error(`${source} JSON parsing failed`);
    
    if (responseSchema) {
      const result = responseSchema.safeParse(parsed);
      if (!result.success) {
        console.error(`[AI] ${source} validation failed for ${wizardName}:`, result.error);
        throw new Error(`${source} schema validation failed`);
      }
      return result.data;
    }
    return parsed as T;
  };

  try {
    // Try Grok first
    const grokResponse = await callOpenRouterGrokPrimary(prompt);
    return parseAndValidate(grokResponse, 'Grok');
  } catch (grokError) {
    console.warn(`[AI] Grok failed for ${wizardName}, falling back to Qwen:`, grokError);
    // Fallback to Qwen (more reliable than Gemini)
    try {
      const qwenResponse = await callOpenRouterQwenFallback(prompt);
      return parseAndValidate(qwenResponse, 'Qwen');
    } catch (qwenError) {
      throw new Error(
        `Both Grok and Qwen failed for ${wizardName}. ` +
        `Final error: ${String(qwenError).substring(0, 100)}`
      );
    }
  }
}

// Helper function to generate text
// PRIMARY: Grok 4.1 via OpenRouter
// FALLBACK: Qwen 2.5 72B Instruct via OpenRouter
export async function generateText(prompt: string): Promise<string> {
  const { data, error } = await ErrorHandler.wrapAsync(
    async () => {
      return await executeWithFallback(
        'GeminiService',
        'x-ai/grok-4.1-fast',
        async (primaryModel) => {
          // Call Grok 4.1 as primary
          return await callOpenRouterGrokPrimary(prompt);
        },
        async (fallbackModel) => {
          // Fallback to Qwen (was Gemini)
          return await callOpenRouterQwenFallback(prompt);
        }
      );
    },
    {
      context: 'aiService.generateText',
      fallback: ''
    }
  );

  return data || '';
}
