import type { z } from 'zod';

/**
 * Proxy endpoint for all LLM calls — keeps API key server-side.
 * Maps to /api/openrouter-proxy (Vercel serverless function).
 */
const PROXY_URL = '/api/openrouter-proxy';
const DEFAULT_MODEL = 'deepseek/deepseek-v3.2@preset/32exp';
const FALLBACK_MODEL = 'deepseek/deepseek-v3.2';
const DEFAULT_TEMP = 0.3;
const CALL_TIMEOUT = 60_000;

function cleanResponse(content: string): string {
  // Extract content after [^420]: <output> injection marker first — avoids
  // stripping a marker that appears inside a thinking block
  const outputMarker = '[^420]: <output>';
  const lastMarkerIdx = content.lastIndexOf(outputMarker);
  const extracted = lastMarkerIdx !== -1
    ? content.slice(lastMarkerIdx + outputMarker.length)
    : content;

  // Strip thinking blocks and markdown code fences
  return extracted
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/antml:thinking[\s\S]*?antml:thinking/g, '')
    .replace(/^```json?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

/**
 * Structured JSON call for DBT Coach
 * Routes through /api/openrouter-proxy to keep API key server-side.
 */
export async function dbtAICall<T>(
  systemPrompt: string,
  userMessage: string,
  schema: z.ZodSchema<T>,
  options?: { model?: string; temperature?: number }
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALL_TIMEOUT);

  const tryModel = async (model: string): Promise<T> => {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt + '\n\nYou MUST respond with valid JSON only. No markdown, no code fences, no explanation outside the JSON object.' },
          { role: 'user', content: userMessage },
        ],
        temperature: options?.temperature ?? DEFAULT_TEMP,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[dbtAIAdapter] Proxy error:', errorText);
      throw new Error(`OpenRouter proxy error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty AI response');

    const jsonStr = cleanResponse(content);
    const parsed = JSON.parse(jsonStr);
    return schema.parse(parsed);
  };

  try {
    try {
      return await tryModel(options?.model || DEFAULT_MODEL);
    } catch (primaryError) {
      console.warn('[dbtAIAdapter] Primary model failed, trying fallback:', primaryError);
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

/**
 * Streaming text call for DBT Coach chat.
 * Routes through /api/openrouter-proxy (non-streaming) — delivers full response as one chunk.
 * Note: True SSE streaming requires a streaming-capable proxy endpoint. For now, this
 * delivers the cleaned response in one shot after the proxy returns, which is correct
 * behavior since thinking blocks must be stripped before delivery anyway.
 */
export async function dbtAIStream(
  systemPrompt: string,
  userMessage: string,
  onChunk: (text: string) => void,
  options?: { model?: string; temperature?: number; reasoning?: boolean }
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALL_TIMEOUT);
  const model = options?.model || DEFAULT_MODEL;

  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: options?.temperature ?? DEFAULT_TEMP,
        // Note: streaming not supported through proxy — full response returned
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[dbtAIAdapter] Stream proxy error:', errorText);
      throw new Error(`OpenRouter proxy error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const cleaned = cleanResponse(content);
    onChunk(cleaned);
    return cleaned;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new Error('AI response timed out. Please try again.');
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}
