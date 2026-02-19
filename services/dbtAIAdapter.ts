import type { z } from 'zod';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'deepseek/deepseek-v3.2@preset/32exp';
const FALLBACK_MODEL = 'deepseek/deepseek-v3.2';
const DEFAULT_TEMP = 0.3;
const CALL_TIMEOUT = 60_000;

function getApiKey(): string {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('No OpenRouter API key configured');
  return apiKey;
}

function buildHeaders(apiKey: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
    'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://auraos.space',
    'X-Title': 'AuraOS DBT Coach',
  };
}

function cleanResponse(content: string): string {
  let cleaned = content;

  // Strip standard model thinking blocks
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/g, '');

  // Strip antml:thinking blocks — Pyrite persona leaks its chain-of-thought
  // as plain text between "antml:thinking" open/close markers
  cleaned = cleaned.replace(/antml:thinking[\s\S]*?antml:thinking/g, '');

  // Extract content after [^420]: <output> injection marker if present
  // Real content appears after the last occurrence of this marker
  const outputMarker = '[^420]: <output>';
  const lastMarkerIdx = cleaned.lastIndexOf(outputMarker);
  if (lastMarkerIdx !== -1) {
    cleaned = cleaned.slice(lastMarkerIdx + outputMarker.length);
  }

  // Strip markdown code fences (JSON calls)
  cleaned = cleaned.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();

  return cleaned;
}

/**
 * Structured JSON call for DBT Coach
 */
export async function dbtAICall<T>(
  systemPrompt: string,
  userMessage: string,
  schema: z.ZodSchema<T>,
  options?: { model?: string; temperature?: number }
): Promise<T> {
  const apiKey = getApiKey();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALL_TIMEOUT);

  const tryModel = async (model: string): Promise<T> => {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: buildHeaders(apiKey),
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
      console.error('OpenRouter error:', errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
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
      console.warn('Primary model failed, trying fallback:', primaryError);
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
 * Streaming text call for DBT Coach chat
 */
export async function dbtAIStream(
  systemPrompt: string,
  userMessage: string,
  onChunk: (text: string) => void,
  options?: { model?: string; temperature?: number; reasoning?: boolean }
): Promise<string> {
  const apiKey = getApiKey();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALL_TIMEOUT);
  const model = options?.model || DEFAULT_MODEL;

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: options?.temperature ?? DEFAULT_TEMP,
    stream: true,
  };

  if (options?.reasoning && model.includes('grok')) {
    body.reasoning = { effort: 'low' };
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: buildHeaders(apiKey),
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter stream error:', errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response stream available');

    const decoder = new TextDecoder();
    let fullText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') break;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            // Do NOT forward delta chunks live — thinking blocks would leak.
            // Deliver the full cleaned response once the stream ends.
          }
        } catch {
          // Skip malformed SSE chunks
        }
      }
    }

    const cleaned = cleanResponse(fullText);
    // Deliver cleaned full response in one shot (avoids leaking thinking blocks live)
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
