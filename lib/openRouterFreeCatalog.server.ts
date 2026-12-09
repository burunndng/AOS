/**
 * Server-only OpenRouter free-model catalog verification.
 *
 * `:free` in a model id is OpenRouter marketing metadata, not proof of current
 * pricing, so the proxy does not trust the suffix on its own. This module is
 * the single server-side source of truth: it fetches OpenRouter's public
 * `/models` catalog and returns the ids that are *verified* free — a valid
 * `vendor/model:free` id **with** explicitly-listed decimal-zero prompt and
 * completion pricing.
 *
 * Consumers:
 *   - `api/openrouter-models.ts` (public list for the browser client)
 *   - `api/openrouter-proxy.ts` (authorization for named `:free` variants)
 *
 * Contract:
 *   - `getVerifiedFreeModels()` resolves a `ReadonlySet<string>` of verified
 *     ids, or rejects with `FreeCatalogUnavailableError`. It never resolves
 *     when verification is unavailable, so callers fail closed.
 *   - One successful fetch is cached per serverless instance for five minutes;
 *     concurrent callers share a single in-flight fetch.
 *   - Expired data is never used as authorization: once the TTL lapses the
 *     module re-fetches and a failure propagates instead of serving stale ids.
 *   - The 10-second timeout covers reading the body as well as the headers.
 *   - Raw provider response bodies never appear in logs or thrown errors.
 *
 * SERVER ONLY. Never import this from browser code (components, hooks,
 * contexts, App.tsx); it would pull a Node-oriented fetch/caching module into
 * the client bundle. The `.server.ts` suffix is the marker for that rule.
 */

/** Public OpenRouter catalog endpoint (no API key required). */
export const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';

/** Upper bound for the whole catalog request, headers *and* body. */
export const FREE_CATALOG_TIMEOUT_MS = 10_000;

/** How long a successful verification stays authoritative. */
export const FREE_CATALOG_CACHE_TTL_MS = 5 * 60 * 1_000;

/** `vendor/model:free` — same shape the proxy accepts, nothing looser. */
const FREE_MODEL_ID_PATTERN = /^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*:free$/i;

/** Decimal zero only: `0`, `0.0`, `00.000`. Blank/garbage must not coerce. */
const DECIMAL_ZERO_PATTERN = /^0+(?:\.0+)?$/;

/** Why verification could not be completed. Fixed values — no provider text. */
export type FreeCatalogFailureReason =
  | 'timeout'
  | 'network'
  | 'upstream_status'
  | 'malformed'
  | 'empty';

/**
 * Verification is unavailable. Carries only a fixed reason (plus the upstream
 * status code when there was one) — never a provider body or parser detail.
 */
export class FreeCatalogUnavailableError extends Error {
  readonly reason: FreeCatalogFailureReason;
  readonly status?: number;

  constructor(reason: FreeCatalogFailureReason, status?: number) {
    super(
      status === undefined
        ? `Free model catalog unavailable (${reason})`
        : `Free model catalog unavailable (${reason} ${status})`
    );
    this.name = 'FreeCatalogUnavailableError';
    this.reason = reason;
    this.status = status;
  }
}

/** A verified catalog read, with the instant it was fetched. */
export interface VerifiedFreeCatalog {
  /** Verified `:free` ids, in upstream order, de-duplicated. */
  models: ReadonlySet<string>;
  /** Same ids as an ordered list (endpoint payloads keep upstream order). */
  modelList: readonly string[];
  /** Epoch ms of the successful fetch this snapshot came from. */
  fetchedAt: number;
}

/** True for a syntactically valid `vendor/model:free` id (pricing unchecked). */
export function isWellFormedFreeModelId(model: unknown): model is string {
  return typeof model === 'string' && FREE_MODEL_ID_PATTERN.test(model);
}

/**
 * A price is "explicit zero" only when the provider actually says zero.
 * Numbers must be `0`; strings must be decimal zeros. Missing, `null`, blank
 * strings and any nonzero value are rejected — nothing is coerced.
 */
function isExplicitZeroPrice(value: unknown): boolean {
  if (typeof value === 'number') return value === 0;
  if (typeof value === 'string') return DECIMAL_ZERO_PATTERN.test(value);
  return false;
}

/**
 * A catalog entry is verified free when its id is well formed and *both*
 * prompt and completion prices are explicitly zero.
 */
export function isVerifiedFreeCatalogEntry(entry: unknown): entry is { id: string } {
  if (!entry || typeof entry !== 'object') return false;
  const { id, pricing } = entry as { id?: unknown; pricing?: unknown };
  if (!isWellFormedFreeModelId(id)) return false;
  if (!pricing || typeof pricing !== 'object') return false;
  const { prompt, completion } = pricing as { prompt?: unknown; completion?: unknown };
  return isExplicitZeroPrice(prompt) && isExplicitZeroPrice(completion);
}

/**
 * Extract verified free ids from a parsed catalog payload.
 *
 * Throws `FreeCatalogUnavailableError('malformed')` when the payload is not a
 * catalog, and `('empty')` when the catalog lists no verified free models — an
 * empty verification result is unusable for authorization, so callers must
 * treat it as an outage rather than as "nothing is allowed, carry on".
 */
export function extractVerifiedFreeModelIds(payload: unknown): string[] {
  const data = (payload as { data?: unknown } | null | undefined)?.data;
  if (!Array.isArray(data)) {
    throw new FreeCatalogUnavailableError('malformed');
  }

  const ids: string[] = [];
  const seen = new Set<string>();
  for (const entry of data) {
    if (!isVerifiedFreeCatalogEntry(entry)) continue;
    const id = (entry as { id: string }).id;
    if (seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }

  if (ids.length === 0) {
    throw new FreeCatalogUnavailableError('empty');
  }
  return ids;
}

function isAbortError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as { name?: unknown }).name === 'AbortError'
  );
}

// Per-instance cache. Serverless functions get fresh module state per cold
// start; within a warm instance this caps catalog traffic at one fetch per
// five minutes across every consumer (proxy + models endpoint).
let cachedCatalog: VerifiedFreeCatalog | null = null;
let inflightCatalog: Promise<VerifiedFreeCatalog> | null = null;

/**
 * Test-only: drop the cache and any in-flight promise so each test starts from
 * a cold instance. Not called from production code.
 */
export function resetFreeCatalogCache(): void {
  cachedCatalog = null;
  inflightCatalog = null;
}

/** Single catalog request. The abort timer spans the body read as well. */
async function fetchVerifiedFreeCatalog(): Promise<VerifiedFreeCatalog> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FREE_CATALOG_TIMEOUT_MS);

  try {
    let response: Response;
    try {
      response = await fetch(OPENROUTER_MODELS_URL, {
        signal: controller.signal,
        headers: {
          'HTTP-Referer': 'https://auraos.space',
          'X-Title': 'AuraOS',
        },
      });
    } catch (err) {
      if (isAbortError(err)) throw new FreeCatalogUnavailableError('timeout');
      throw new FreeCatalogUnavailableError('network');
    }

    // Never read the body of a failed response: it is provider diagnostics.
    if (!response.ok) {
      throw new FreeCatalogUnavailableError('upstream_status', response.status);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch (err) {
      if (isAbortError(err)) throw new FreeCatalogUnavailableError('timeout');
      throw new FreeCatalogUnavailableError('malformed');
    }

    const modelList = extractVerifiedFreeModelIds(payload);
    return { models: new Set(modelList), modelList, fetchedAt: Date.now() };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Verified free catalog snapshot, shared by the proxy and the models endpoint.
 *
 * Resolves from cache while the snapshot is younger than
 * `FREE_CATALOG_CACHE_TTL_MS`, otherwise (re)fetches. Concurrent callers share
 * one in-flight request. Rejects with `FreeCatalogUnavailableError` when
 * verification cannot be completed — an expired snapshot is never returned.
 */
export function getVerifiedFreeCatalog(): Promise<VerifiedFreeCatalog> {
  if (cachedCatalog && Date.now() - cachedCatalog.fetchedAt < FREE_CATALOG_CACHE_TTL_MS) {
    return Promise.resolve(cachedCatalog);
  }

  if (inflightCatalog) return inflightCatalog;

  const pending = fetchVerifiedFreeCatalog()
    .then((snapshot) => {
      cachedCatalog = snapshot;
      return snapshot;
    })
    .finally(() => {
      // Always release the slot on settle: a failed fetch must not pin a
      // rejected promise (or a stale snapshot) in place of future retries.
      if (inflightCatalog === pending) inflightCatalog = null;
    });

  inflightCatalog = pending;
  return pending;
}

/**
 * Verified free model ids for server-side authorization.
 *
 * This is the authoritative membership set: a named `:free` model may reach
 * completion only if it is in this set. Rejects when verification is
 * unavailable so callers can fail closed.
 */
export async function getVerifiedFreeModels(): Promise<ReadonlySet<string>> {
  const snapshot = await getVerifiedFreeCatalog();
  return snapshot.models;
}
