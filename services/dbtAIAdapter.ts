import type { z } from 'zod';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'x-ai/grok-2-1212';
const FALLBACK_MODEL = 'qwen/qwen3-30b-a3b-instruct-2507';
const DEFAULT_TEMP = 0.6;
const CALL_TIMEOUT = 30_000;

export async function dbtAICall<T>(
  systemPrompt: string,
  userMessage: string,
  schema: z.ZodSchema<T>,
  options?: { model?: string; temperature?: number }
): Promise<T> {
  // Try existing AOS AI service first
  try {
    const { callGrokThenAIJson } = await import('./aiService');
    if (typeof callGrokThenAIJson === 'function') {
      return await callGrokThenAIJson(systemPrompt, userMessage, schema);
    }
  } catch {
    // Fall through to direct call
  }

  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('No OpenRouter API key configured');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALL_TIMEOUT);

  const tryModel = async (model: string): Promise<T> => {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'AuraOS DBT Coach',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt + '\n\nRespond with valid JSON only. No markdown, no code fences.' },
          { role: 'user', content: userMessage },
        ],
        temperature: options?.temperature ?? DEFAULT_TEMP,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter error:', errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty AI response');

    // Strip any <think> blocks (DeepSeek reasoning models)
    const cleaned = content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

    // Strip markdown code fences if present
    const jsonStr = cleaned.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();

    const parsed = JSON.parse(jsonStr);
    return schema.parse(parsed);
  };

  try {
    try {
      // Try primary model
      return await tryModel(options?.model || DEFAULT_MODEL);
    } catch (primaryError) {
      console.warn('Primary model failed, trying fallback:', primaryError);
      // Try fallback model
      return await tryModel(FALLBACK_MODEL);
    }
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new Error('AI response timed out. Please try again.');
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}
