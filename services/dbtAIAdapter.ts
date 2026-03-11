import type { z } from 'zod';
import { callGrokThenAIJson } from './ai/aiCore';

/**
 * Structured JSON call for DBT Coach using Grok → MiMo → Qwen fallback chain
 * Routes through /api/openrouter-proxy to keep API key server-side.
 */
export async function dbtAICall<T>(
  systemPrompt: string,
  userMessage: string,
  schema: z.ZodSchema<T>,
  options?: { model?: string; temperature?: number }
): Promise<T> {
  return callGrokThenAIJson<T>(
    'DBTCoach',
    systemPrompt + '\n\n' + userMessage,
    'unused-param',
    schema
  );
}

/**
 * Conversational text call for DBT Coach chat using Grok → MiMo → Qwen fallback chain
 * Uses callGrokThenAIJson under the hood, delivering response as one chunk via onChunk callback.
 */
export async function dbtAIStream(
  systemPrompt: string,
  userMessage: string,
  onChunk: (text: string) => void,
  options?: { model?: string; temperature?: number; reasoning?: boolean }
): Promise<string> {
  // For plain text (non-JSON), use the AI core to generate text directly
  const response = await callGrokThenAIJson<{ text: string }>(
    'DBTCoach',
    `${systemPrompt}\n\nUser: ${userMessage}\n\nRespond with a JSON object: { "text": "your conversational response here" }`,
    'unused-param',
    z.object({ text: z.string() })
  );

  const text = response.text || '';
  onChunk(text);
  return text;
}
