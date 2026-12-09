/**
 * Vercel Serverless Function: OpenRouter Free-Model Catalog
 *
 * Returns the live list of verified $0/token chat models so the client can
 * spread load across distinct free models instead of hammering the single
 * `openrouter/free` router (which 504s under congestion).
 *
 * Endpoint: GET /api/openrouter-models
 * Response: { models: string[], fetchedAt: string }
 *
 * - No API key required: OpenRouter's /models catalog is public.
 * - Free-only: an id must look like `vendor/model:free` *and* carry explicit
 *   zero prompt and completion pricing in the live catalog. The `:free` suffix
 *   alone is not proof of current pricing, so nothing is inferred.
 * - Verification lives in `lib/openRouterFreeCatalog.server`, shared with
 *   `api/openrouter-proxy` so the public list and server-side authorization
 *   can never disagree. That module caches successful reads for five minutes
 *   and collapses parallel fetches into one request per instance.
 * - The client caches the result in sessionStorage, so this endpoint is
 *   hit once per browser session ("list refreshed every session").
 *
 * Diagnostics never include provider response bodies.
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import {
  FreeCatalogUnavailableError,
  getVerifiedFreeCatalog,
} from '../lib/openRouterFreeCatalog.server';

const ALLOWED_ORIGINS = new Set(['https://auraos.space']);

function setCorsHeaders(res: VercelResponse, origin?: string): void {
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

  try {
    const catalog = await getVerifiedFreeCatalog();

    // Short edge cache: fresh enough per session, cheap on repeated loads.
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(200).json({
      models: [...catalog.modelList],
      fetchedAt: new Date(catalog.fetchedAt).toISOString(),
    });
  } catch (err) {
    // Fixed-wording diagnostics only: reason + upstream status, never a body.
    if (err instanceof FreeCatalogUnavailableError) {
      console.error(
        `[openrouter-models] Catalog unavailable (${err.reason}${err.status === undefined ? '' : ` ${err.status}`})`
      );
      if (err.reason === 'timeout') {
        return res.status(504).json({ error: 'Gateway Timeout', details: 'Model catalog took too long' });
      }
      if (err.reason === 'empty') {
        return res.status(502).json({ error: 'Catalog unavailable', details: 'No free models returned' });
      }
      if (err.reason === 'upstream_status') {
        return res.status(502).json({ error: 'Catalog unavailable', details: `Upstream ${err.status}` });
      }
      return res.status(502).json({ error: 'Catalog unavailable', details: 'Malformed catalog' });
    }
    console.error('[openrouter-models] Unexpected catalog failure');
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
