// services/openRouterService.ts
import { validatePromptSafety } from '../.claude/lib/promptSafetyValidator';
import { DEFAULT_MODELS, OPENROUTER_FREE } from '../config/modelConfig';
import { getFreeModelChain } from '../utils/freeModelCatalog';

// Default model — resolved per session to a live free-model chain via the proxy
export const DEFAULT_MODEL = DEFAULT_MODELS.PRIMARY;

// Fast model alias for consistency (same canonical model; see config/modelConfig.ts)
export const QWEN_FAST_MODEL = DEFAULT_MODELS.PRIMARY;

// Default retry model (kept for backward compatibility)
export const DEEPSEEK_MODEL = DEFAULT_MODELS.PRIMARY;

const OPENROUTER_URL = '/api/openrouter-proxy';
const OPENROUTER_HEADERS = () => ({
  'Content-Type': 'application/json',
});
const MAX_ATTEMPTS = 3;
const MAX_PROXY_TOKENS = 4000;
const MAX_PROXY_PROMPT_CHARS = 30_000;

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
  preset?: string;
  reasoning?: {
    enabled?: boolean;
    /** OpenRouter reasoning effort: 'max' | 'high' | 'low' (DeepSeek V4.1 Flash) */
    effort?: string;
  };
  provider?: {
    quantizations?: string[];
    sort?: string;
  };
}

interface ChatResponse {
  success: boolean;
  text: string;
  error?: string;
}

interface ProxyAttemptError extends Error {
  proxyStatus: number | null;
  proxyBody: string;
}

function attemptError(message: string, status: number | null, body: string): ProxyAttemptError {
  const err = new Error(message) as ProxyAttemptError;
  err.proxyStatus = status;
  err.proxyBody = body;
  return err;
}

/**
 * Should a failed attempt move on to the next free model?
 * Fail fast only for client-side request problems no model can fix
 * (validation errors, prompt limits, key/config issues). Everything
 * else — 5xx, 504s, rate limits, dead model ids — tries the next model.
 */
function shouldTryNextModel(err: unknown): boolean {
  const status = (err as ProxyAttemptError)?.proxyStatus ?? null;
  const body = ((err as ProxyAttemptError)?.proxyBody ?? String(err)).toLowerCase();
  if (status === null) return true; // network failure / timeout
  if (status === 402) return true; // out of credits on the primary — walk the free chain
  if (status === 429 || status === 502 || status === 503 || status === 504) return true;
  if (status >= 500) return true;
  if (status === 404) return true; // unknown / decommissioned model id
  if (status === 400) {
    // Upstream "no endpoints" for a dead id → try next; validation errors → fail fast.
    if (body.includes('no endpoints') || body.includes('not found') || body.includes('no longer')) return true;
    if (body.includes('prompt too long')) return false; // our guard — same fate on every model
    // Other 400s (route/shape mismatches, e.g. a gateway's native API) → try next.
    return true;
  }
  if (status === 401 || status === 403) return false; // key / config problem
  return true;
}

/**
 * Ordered distinct models to attempt: an explicit `:free` pin first,
 * then the live per-session chain (deduped, capped).
 */
function buildAttemptList(requested: string, chain: string[]): string[] {
  const list: string[] = [];
  if (requested && requested !== OPENROUTER_FREE && !list.includes(requested)) {
    list.push(requested);
  }
  for (const m of chain) {
    if (!list.includes(m)) list.push(m);
    if (list.length >= MAX_ATTEMPTS) break;
  }
  // The shared free router is the terminal last resort — always attempt it,
  // regardless of the cap (observed: a 3-model cap could exclude it entirely).
  if (!list.includes(OPENROUTER_FREE)) list.push(OPENROUTER_FREE);
  return list;
}

interface RequestShape {
  maxTokens: number;
  temperature: number;
  preset?: string;
  reasoning?: { enabled?: boolean };
  provider?: { quantizations?: string[]; sort?: string };
}

function fitMessagesToProxyLimit(messages: OpenRouterMessage[]): OpenRouterMessage[] {
  const totalChars = messages.reduce((sum, message) => sum + message.content.length, 0);
  if (totalChars <= MAX_PROXY_PROMPT_CHARS) return messages;
  if (messages.length === 1) {
    return [{ ...messages[0], content: messages[0].content.slice(0, MAX_PROXY_PROMPT_CHARS) }];
  }

  const firstMessage = messages[0];
  const lastMessage = messages[messages.length - 1];
  const middleMessages = messages.slice(1, -1);
  const latestContent = lastMessage?.content.slice(-MAX_PROXY_PROMPT_CHARS) ?? '';
  const firstBudget = Math.max(
    0,
    MAX_PROXY_PROMPT_CHARS - latestContent.length
  );
  const firstContent = firstMessage?.content.slice(0, firstBudget) ?? '';
  const middleBudget = Math.max(
    0,
    MAX_PROXY_PROMPT_CHARS - firstContent.length - latestContent.length
  );
  let remaining = middleBudget;

  const fittedMiddle = middleMessages.map((message) => {
    if (remaining <= 0) return null;
    const content = message.content.slice(0, remaining);
    remaining -= content.length;
    return { ...message, content };
  }).filter((message): message is OpenRouterMessage => message !== null && message.content.length > 0);

  const fitted = firstMessage === lastMessage
    ? [{ ...firstMessage, content: firstContent }]
    : [
        ...(firstContent ? [{ ...firstMessage, content: firstContent }] : []),
        ...fittedMiddle,
        ...(latestContent ? [{ ...lastMessage, content: latestContent }] : []),
      ];

  console.warn(
    `[OpenRouter] Prompt exceeded proxy limit (${totalChars} chars); truncated to ${MAX_PROXY_PROMPT_CHARS} chars`
  );
  return fitted.filter((message) => message.content.length > 0);
}

/** Single proxy attempt against one model — throws ProxyAttemptError on failure. */
async function requestOnce(
  model: string,
  messages: OpenRouterMessage[],
  shape: RequestShape,
  onStreamChunk?: (chunk: string) => void
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: OPENROUTER_HEADERS(),
      body: JSON.stringify({
        model,
        messages,
        max_tokens: shape.maxTokens,
        temperature: shape.temperature,
        ...(shape.preset ? { preset: shape.preset } : {}),
        ...(shape.reasoning ? { reasoning: shape.reasoning } : {}),
        ...(shape.provider ? { provider: shape.provider } : {}),
        ...(onStreamChunk ? { stream: true } : {}),
      })
    });
  } catch (networkErr) {
    throw attemptError(
      `Network error: ${networkErr instanceof Error ? networkErr.message : String(networkErr)}`,
      null,
      ''
    );
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw attemptError(`Proxy error: ${response.status}`, response.status, bodyText);
  }

  if (onStreamChunk) {
    let fullText = '';
    let chunkCount = 0;
    const reader = response.body?.getReader();
    if (!reader) throw attemptError('No response stream available', null, '');

    const decoder = new TextDecoder();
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
        if (!data) continue; // Skip empty lines

        try {
          const parsed = JSON.parse(data);
          const text = parsed.choices[0]?.delta?.content || '';
          fullText += text;
          chunkCount++;
          if (text) {
            onStreamChunk(text);
          }
        } catch {
          // Skip malformed SSE chunks
        }
      }
    }

    console.log('[OpenRouter] Stream completed. Model:', model, 'Chunks:', chunkCount, 'Total length:', fullText.length);
    // Empty completion = failed attempt (e.g. reasoning consumed the whole
    // max_tokens budget) — fall through to the next model in the chain.
    if (!fullText.trim()) {
      throw attemptError('Empty completion (possible reasoning budget exhaustion)', null, '');
    }
    return fullText;
  }

  const data = await response.json();
  const text = data.choices[0]?.message?.content || '';
  console.log('[OpenRouter] Response received. Model:', model, 'Length:', text.length);
  // Empty completion = failed attempt (see streaming branch above).
  if (!text.trim()) {
    throw attemptError('Empty completion (possible reasoning budget exhaustion)', null, '');
  }
  return text;
}

/**
 * Generate a response via the proxy, walking up to 3 DISTINCT live free
 * models on transient failure (5xx / 504 / 429 / dead ids). The model list
 * is resolved fresh every browser session — see utils/freeModelCatalog.
 */
export async function generateOpenRouterResponse(
  messages: OpenRouterMessage[],
  onStreamChunk?: (chunk: string) => void,
  options: OpenRouterOptions = {}
): Promise<ChatResponse> {
  const {
    model = DEEPSEEK_MODEL,
    maxTokens = 1000,
    temperature = 0.7,
    preset,
    // Keep reasoning opt-in: DeepSeek counts reasoning against max_tokens, and
    // enabling it by default can leave the user-facing content empty.
    reasoning = { enabled: false },
    provider,
    systemPrompt,
  } = options;

  // Prepend system message if provided
  if (systemPrompt) {
    messages = [{ role: 'system', content: systemPrompt }, ...messages];
  }
  messages = fitMessagesToProxyLimit(messages);

  // Validate messages for glitch tokens and log encounters
  messages.forEach((msg, idx) => {
    const validation = validatePromptSafety(msg.content, { strictMode: false });
    if (validation.detections.length > 0) {
      console.log(`[GlitchValidator] Message ${idx} (${msg.role}): ${validation.recommendation}`);
      if (validation.riskLevel === 'danger') {
        console.warn(`[GlitchValidator] ⚠️ DANGER: Severe tokens detected in message ${idx}`);
      }
    }
  });

  const chain = await getFreeModelChain();
  const attempts = buildAttemptList(model, chain);
  const boundedMaxTokens = Math.min(Math.max(1, maxTokens), MAX_PROXY_TOKENS);
  if (boundedMaxTokens !== maxTokens) {
    console.warn(
      `[OpenRouter] maxTokens ${maxTokens} exceeds proxy limit; using ${boundedMaxTokens}`
    );
  }
  const shape: RequestShape = {
    maxTokens: boundedMaxTokens,
    temperature,
    preset,
    reasoning,
    provider,
  };

  let lastError = '';
  for (let i = 0; i < attempts.length; i++) {
    const attemptModel = attempts[i];
    try {
      console.log(`[OpenRouter] Attempt ${i + 1}/${attempts.length} — model: ${attemptModel}`);
      const text = await requestOnce(attemptModel, messages, shape, onStreamChunk);
      return { success: true, text };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`[OpenRouter] Attempt ${i + 1} (${attemptModel}) failed:`, message);
      lastError = message;
      if (!shouldTryNextModel(error)) break;
      if (i < attempts.length - 1) {
        // Brief breather before the next model — backs off rate-limited keys
        // without stalling the distinct-model walk.
        await new Promise(resolve => setTimeout(resolve, 800));
      }
    }
  }

  console.error('[OpenRouter] All free-model attempts failed:', lastError);
  return {
    success: false,
    text: 'Unable to generate response. Please try again.',
    error: lastError
  };
}

/**
 * Helper function to build messages array with system prompt
 */
export function buildMessagesWithSystem(
  systemPrompt: string,
  conversationMessages: Array<{ role: 'user' | 'assistant'; content: string }>
): OpenRouterMessage[] {
  return [
    { role: 'system', content: systemPrompt },
    ...conversationMessages
  ];
}

/**
 * Generate a print report using Deepseek-v3.2-speciale via proxy
 */
export async function callDeepseekReport(dataText: string): Promise<string> {
  const messages: OpenRouterMessage[] = [
    {
      role: 'system',
      content: 'You are an analysis assistant that generates concise practice reports. Analyze the provided user practice data and generate a brief, actionable report. Focus on patterns, progress, and recommendations.'
    },
    {
      role: 'user',
      content: `Please analyze this practice data and generate a concise report with insights and recommendations:\n\n${dataText}`
    }
  ];

  // Intelligence Hub reports require quality output — use DeepSeek v4 Pro
  const response = await generateOpenRouterResponse(messages, undefined, {
    model: 'deepseek/deepseek-v4.1-flash',
    maxTokens: 2000,
    temperature: 0.7
  });

  if (!response.success) {
    throw new Error(`Report generation failed: ${response.error}`);
  }

  return response.text;
}
