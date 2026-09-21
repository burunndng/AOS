/**
 * Vercel Serverless Function: OpenRouter Free-Model Catalog
 *
 * Returns the live list of $0/token chat models so the client can spread
 * load across distinct free models instead of hammering the single
 * `openrouter/free` router (which 504s under congestion).
 *
 * Endpoint: GET /api/openrouter-models
 * Response: { models: string[], fetchedAt: string }
 *
 * - No API key required: OpenRouter's /models catalog is public.
 * - Free-only: only ids ending in `:free` are returned, so the client
 *   can never wander onto a paid model from this list.
 * - The client caches the result in sessionStorage, so this endpoint is
 *   hit once per browser session ("list refreshed every session").
 */

import { VercelRequest, VercelResponse } from '@vercel/node';

const MODELS_URL = 'https://openrouter.ai/api/v1/models';
const FETCH_TIMEOUT_MS = 10_000;

const ALLOWED_ORIGINS = new Set(['https://auraos.space']);

function setCorsHeaders(res: VercelResponse, origin?: string): void {
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

interface CatalogModel {
  id?: string;
  pricing?: { prompt?: string; completion?: string };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin as string | undefined;
  setCorsHeaders(res, origin);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(MODELS_URL, {
      signal: controller.signal,
      headers: {
        'HTTP-Referer': 'https://auraos.space',
        'X-Title': 'AuraOS',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[openrouter-models] Catalog fetch failed: ${response.status}`, errorText.slice(0, 200));
      return res.status(502).json({ error: 'Catalog unavailable', details: `Upstream ${response.status}` });
    }

    const data = (await response.json()) as { data?: CatalogModel[] };
    const models: string[] = [];
    for (const m of data?.data ?? []) {
      if (typeof m?.id !== 'string' || !m.id.endsWith(':free')) continue;
      // Belt-and-braces: confirm $0 pricing when the field is present.
      const prompt = m.pricing?.prompt;
      const completion = m.pricing?.completion;
      if (prompt !== undefined && completion !== undefined) {
        if (Number(prompt) !== 0 || Number(completion) !== 0) continue;
      }
      models.push(m.id);
    }

    if (models.length === 0) {
      return res.status(502).json({ error: 'Catalog unavailable', details: 'No free models returned' });
    }

    // Short edge cache: fresh enough per session, cheap on repeated loads.
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(200).json({ models, fetchedAt: new Date().toISOString() });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return res.status(504).json({ error: 'Gateway Timeout', details: 'Model catalog took too long' });
    }
    console.error('[openrouter-models] Unexpected error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  } finally {
    clearTimeout(timeoutId);
  }
}
