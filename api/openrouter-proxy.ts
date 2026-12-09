import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { getVerifiedFreeModels } from '../lib/openRouterFreeCatalog.server';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS_PER_MINUTE = 30;
const FREE_ROUTER = 'openrouter/free';
const FREE_MODEL = /^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*:free$/i;

const ContentPartSchema = z.union([
  z.string().min(1),
  z.array(z.object({
    type: z.string(),
    text: z.string().optional(),
    image_url: z.object({ url: z.string() }).optional(),
    input_audio: z.object({ data: z.string(), format: z.string() }).optional(),
  })),
]);

const OpenRouterRequestSchema = z.object({
  model: z.string().min(1).default(FREE_ROUTER),
  messages: z.array(z.object({ role: z.string().min(1), content: ContentPartSchema })).min(1),
  temperature: z.number().optional(),
  max_tokens: z.number().int().min(1).max(4000).default(4000),
  stream: z.boolean().optional(),
  reasoning: z.object({ enabled: z.boolean().optional(), effort: z.string().optional() }).optional(),
  response_format: z.object({ type: z.string() }).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.headers.origin === 'https://auraos.space') {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let record = rateLimitMap.get(ip);
  if (!record || now >= record.resetAt) {
    record = { count: 0, resetAt: now + 60_000 };
    rateLimitMap.set(ip, record);
  }
  if (record.count >= MAX_REQUESTS_PER_MINUTE) {
    res.setHeader('Retry-After', String(Math.ceil((record.resetAt - now) / 1000)));
    return res.status(429).json({ error: 'Too many requests', code: 'local_rate_limited' });
  }
  record.count++;

  const result = OpenRouterRequestSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'Invalid request', code: 'invalid_request' });
  const parsed = result.data;
  if (parsed.model !== FREE_ROUTER) {
    if (!FREE_MODEL.test(parsed.model)) return res.status(400).json({ error: 'Model not allowed', code: 'model_not_allowed' });
    try {
      if (!(await getVerifiedFreeModels()).has(parsed.model)) {
        return res.status(400).json({ error: 'Model not allowed', code: 'model_not_allowed' });
      }
    } catch {
      return res.status(503).json({ error: 'Free model catalog unavailable', code: 'free_catalog_unavailable' });
    }
  }
  const totalChars = parsed.messages.reduce((sum, message) => sum + (
    typeof message.content === 'string' ? message.content.length : message.content.reduce((n, part) => n + (part.text?.length ?? 0), 0)
  ), 0);
  if (totalChars > 32_000) return res.status(400).json({ error: 'Prompt too long', code: 'prompt_too_long' });
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return res.status(500).json({ error: 'Server configuration error', code: 'proxy_unavailable' });

  const body = {
    model: parsed.model,
    messages: parsed.messages,
    max_tokens: parsed.max_tokens,
    ...(parsed.temperature !== undefined && { temperature: parsed.temperature }),
    ...(parsed.stream !== undefined && { stream: parsed.stream }),
    ...(parsed.reasoning && { reasoning: parsed.reasoning }),
    ...(parsed.response_format && { response_format: parsed.response_format }),
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error('[openrouter-proxy] Upstream error', response.status);
      return res.status(response.status).json({ error: 'AI service unavailable', code: 'upstream_error' });
    }
    if (parsed.stream) {
      if (!response.body) return res.status(502).json({ error: 'AI service unavailable', code: 'upstream_error' });
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(decoder.decode(value, { stream: true }));
        }
      } catch {
        console.error('[openrouter-proxy] Stream error');
      } finally {
        reader.releaseLock();
        if (!res.writableEnded) res.end();
      }
      return;
    }
    return res.status(200).json(await response.json());
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return res.status(504).json({ error: 'AI service timed out', code: 'upstream_timeout' });
    }
    console.error('[openrouter-proxy] Upstream request failed');
    return res.status(502).json({ error: 'AI service unavailable', code: 'upstream_error' });
  } finally {
    clearTimeout(timeout);
  }
}
