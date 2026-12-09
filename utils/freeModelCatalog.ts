/**
 * Free-model catalog (client-side, per-session).
 *
 * Fetches the live list of OpenRouter `:free` models ONCE per browser
 * session (sessionStorage cache — a new tab session re-fetches, so the
 * list is refreshed every session) and exposes it as an ordered chain
 * that AI callers walk for real distinct-model fallback.
 *
 * Why: every wizard previously sent `model: 'openrouter/free'` (the single
 * shared free router), so "fallback" was a same-model retry and congestion
 * surfaced as 504s in AXIS / DBT Coach. Spreading attempts across distinct
 * free models fixes both problems at once.
 *
 * Safety: only `:free`-suffixed ids (plus the `openrouter/free` router as a
 * last resort) ever enter the chain, and the server proxy enforces the same
 * rule — paid models are unreachable from app code.
 */

import { FREE_MODEL_FALLBACK_CHAIN, OPENROUTER_FREE } from '../config/modelConfig';

const SESSION_KEY = 'aos:free-model-chain:v2';
const CATALOG_URL = '/api/openrouter-models';
/**
 * Max age of a cached list. A brand-new tab session always re-fetches;
 * this TTL additionally covers long-lived/restored tabs so a stale list
 * (deprecated or no-longer-free models) can never linger past 24 hours.
 */
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000;

/** In-memory copy so concurrent callers share one in-flight fetch. */
let memoryChain: string[] | null = null;
let inflight: Promise<string[]> | null = null;
/** Round-robin cursor: sequential pipeline stages land on distinct models. */
let cursor = 0;

interface CachedChain {
  models: string[];
  fetchedAt: number;
}

function readSessionCache(): string[] | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    // Back-compat: v1 stored a bare string array (no timestamp → treat as fresh).
    const ids = Array.isArray(parsed)
      ? parsed
      : (parsed as CachedChain)?.models;
    const fetchedAt = Array.isArray(parsed) ? Date.now() : (parsed as CachedChain)?.fetchedAt;
    if (!Array.isArray(ids) || ids.length === 0) return null;
    if (typeof fetchedAt === 'number' && Date.now() - fetchedAt > MAX_CACHE_AGE_MS) {
      console.log('[FreeModelCatalog] Cached list older than 24h — re-fetching.');
      return null;
    }
    const valid = ids.filter((m): m is string => typeof m === 'string' && m.length > 0);
    return valid.length > 0 ? valid : null;
  } catch {
    return null;
  }
}

function writeSessionCache(chain: string[]): void {
  try {
    const payload: CachedChain = { models: chain, fetchedAt: Date.now() };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Private-mode / quota failure: in-memory chain still works for this page.
  }
}

/** Preferred ordering: curated quality picks first, then the rest alphabetically. */
function orderByPriority(ids: string[]): string[] {
  const set = new Set(ids);
  const ordered: string[] = [];
  for (const preferred of FREE_MODEL_FALLBACK_CHAIN) {
    if (set.has(preferred)) {
      ordered.push(preferred);
      set.delete(preferred);
    }
  }
  const rest = [...set].filter((id) => id !== OPENROUTER_FREE).sort();
  ordered.push(...rest);
  // The Zen free model is served outside the OpenRouter catalog — keep it in
  // the chain even when the live catalog doesn't list it (proxy routes it).
  const zenModel = FREE_MODEL_FALLBACK_CHAIN.find((id) => id.startsWith('opencode/'));
  if (zenModel && !ordered.includes(zenModel)) ordered.unshift(zenModel);
  // The shared free router stays available as the final last resort.
  if (!ordered.includes(OPENROUTER_FREE)) ordered.push(OPENROUTER_FREE);
  return ordered;
}

async function fetchLiveChain(): Promise<string[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(CATALOG_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    const data = (await res.json()) as { models?: unknown };
    if (!Array.isArray(data?.models)) throw new Error('bad catalog shape');
    const ids = data.models.filter(
      (m): m is string => typeof m === 'string' && (m.endsWith(':free') || m === OPENROUTER_FREE)
    );
    if (ids.length === 0) throw new Error('empty catalog');
    return orderByPriority(ids);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ordered free-model chain for this session. Resolves from memory →
 * sessionStorage → live endpoint → static fallback, in that order.
 */
export function getFreeModelChain(): Promise<string[]> {
  if (memoryChain) return Promise.resolve(memoryChain);
  const cached = readSessionCache();
  if (cached) {
    memoryChain = orderByPriority(cached);
    return Promise.resolve(memoryChain);
  }
  if (!inflight) {
    inflight = fetchLiveChain()
      .catch(() => {
        console.warn('[FreeModelCatalog] Live catalog unavailable');
        return [];
      })
      .then((chain) => {
        if (chain.length) {
          memoryChain = chain;
          writeSessionCache(chain);
        }
        console.log(`[FreeModelCatalog] Session chain ready (${chain.length} models). Primary: ${chain[0]}`);
        return chain;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/**
 * Synchronous access to the last-resolved chain (or the static fallback
 * before the first fetch completes). For sync fallback paths only.
 */
export function getCachedFreeChain(): string[] {
  if (memoryChain) return memoryChain;
  const cached = readSessionCache();
  if (cached) {
    memoryChain = orderByPriority(cached);
    return memoryChain;
  }
  return [...FREE_MODEL_FALLBACK_CHAIN];
}

/**
 * Next model in round-robin order — sequential pipeline stages
 * (Grok → MiMo → Qwen) automatically land on distinct free models.
 */
export async function nextFreeModel(): Promise<string> {
  const chain = await getFreeModelChain();
  const model = chain.length ? chain[cursor % chain.length] : OPENROUTER_FREE;
  cursor += 1;
  return model;
}
