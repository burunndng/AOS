/**
 * Task 1 focused tests — server-side free catalog verification and the
 * public `/api/openrouter-models` response contract.
 *
 * Everything here is mocked: no network, no key, no live OpenRouter call.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FREE_CATALOG_CACHE_TTL_MS,
  FREE_CATALOG_TIMEOUT_MS,
  FreeCatalogUnavailableError,
  extractVerifiedFreeModelIds,
  getVerifiedFreeCatalog,
  getVerifiedFreeModels,
  isVerifiedFreeCatalogEntry,
  isWellFormedFreeModelId,
  resetFreeCatalogCache,
} from '../lib/openRouterFreeCatalog.server';
import handler from '../api/openrouter-models';
import { createRequest, createResponse } from '../api/__tests__/helpers';

function catalogPayload(entries: unknown[]): { data: unknown[] } {
  return { data: entries };
}

function freeEntry(id: string, prompt: unknown = '0', completion: unknown = '0') {
  return { id, pricing: { prompt, completion } };
}

function okResponse(payload: unknown) {
  return { ok: true, status: 200, json: async () => payload };
}

function abortError(): Error {
  const err = new Error('aborted');
  err.name = 'AbortError';
  return err;
}

beforeEach(() => {
  resetFreeCatalogCache();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetFreeCatalogCache();
});

describe('free model id and pricing rules', () => {
  it('accepts only vendor/model:free ids', () => {
    expect(isWellFormedFreeModelId('acme/model-1:free')).toBe(true);
    expect(isWellFormedFreeModelId('acme/model_1.2-beta:free')).toBe(true);
    expect(isWellFormedFreeModelId('acme/model-1')).toBe(false);
    expect(isWellFormedFreeModelId('openrouter/free')).toBe(false);
    expect(isWellFormedFreeModelId('acme/model:free:free')).toBe(false);
    expect(isWellFormedFreeModelId('acme/:free')).toBe(false);
    expect(isWellFormedFreeModelId(42)).toBe(false);
  });

  it('requires explicit decimal-zero prompt and completion pricing', () => {
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free'))).toBe(true);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', 0, 0))).toBe(true);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', '0.00000000', '00.0'))).toBe(true);
    // Nonzero in either direction.
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', '0.000001', '0'))).toBe(false);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', '0', '-0.0001'))).toBe(false);
    // Missing prices must not be treated as zero (no defaulting to '0').
    expect(isVerifiedFreeCatalogEntry({ id: 'a/b:free', pricing: { completion: '0' } })).toBe(false);
    expect(isVerifiedFreeCatalogEntry({ id: 'a/b:free', pricing: { prompt: '0' } })).toBe(false);
    // Blank strings, null and junk must not coerce to zero.
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', '', '0'))).toBe(false);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', ' 0', '0'))).toBe(false);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', null, '0'))).toBe(false);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', 'free', '0'))).toBe(false);
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b:free', false, '0'))).toBe(false);
    // Missing pricing object entirely.
    expect(isVerifiedFreeCatalogEntry({ id: 'a/b:free' })).toBe(false);
    expect(isVerifiedFreeCatalogEntry({ id: 'a/b:free', pricing: null })).toBe(false);
    // Paid id with zero pricing still fails the id rule.
    expect(isVerifiedFreeCatalogEntry(freeEntry('a/b', '0', '0'))).toBe(false);
  });
});

describe('extractVerifiedFreeModelIds', () => {
  it('keeps verified free ids in upstream order and de-duplicates', () => {
    const ids = extractVerifiedFreeModelIds(
      catalogPayload([
        freeEntry('zeta/one:free', '0.00000000', '0.00000000'),
        { id: 'paid/two', pricing: { prompt: '0.000001', completion: '0.000001' } },
        freeEntry('alpha/two:free', 0, 0),
        freeEntry('zeta/one:free', '0', '0'),
        { id: 'half/three:free', pricing: { prompt: '0', completion: '0.000002' } },
        { id: 'suffix/only:free' },
      ])
    );
    expect(ids).toEqual(['zeta/one:free', 'alpha/two:free']);
  });

  it('fails closed on a malformed payload', () => {
    for (const payload of [null, {}, { data: {} }, { data: 'nope' }, []]) {
      expect(() => extractVerifiedFreeModelIds(payload)).toThrow(FreeCatalogUnavailableError);
      try {
        extractVerifiedFreeModelIds(payload);
      } catch (err) {
        expect((err as FreeCatalogUnavailableError).reason).toBe('malformed');
      }
    }
  });

  it('treats a catalog with no verified free models as unavailable', () => {
    expect(() =>
      extractVerifiedFreeModelIds(catalogPayload([freeEntry('a/b', '0', '0')]))
    ).toThrow(/unavailable/i);
  });
});

describe('getVerifiedFreeCatalog', () => {
  it('fetches once and serves the cache to every consumer', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse(catalogPayload([freeEntry('a/b:free')])));
    vi.stubGlobal('fetch', fetchMock);

    const first = await getVerifiedFreeCatalog();
    const second = await getVerifiedFreeCatalog();
    const models = await getVerifiedFreeModels();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://openrouter.ai/api/v1/models');
    expect([...first.models]).toEqual(['a/b:free']);
    expect(first.modelList).toEqual(['a/b:free']);
    expect(second).toBe(first);
    expect(models).toBe(first.models);
    expect(typeof first.fetchedAt).toBe('number');
  });

  it('re-fetches after the five-minute cache expires', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const fetchMock = vi.fn().mockResolvedValue(okResponse(catalogPayload([freeEntry('a/b:free')])));
    vi.stubGlobal('fetch', fetchMock);

    await getVerifiedFreeCatalog();
    await vi.advanceTimersByTimeAsync(FREE_CATALOG_CACHE_TTL_MS - 1);
    await getVerifiedFreeCatalog();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    await getVerifiedFreeCatalog();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('never authorizes with an expired snapshot when refetch fails', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(okResponse(catalogPayload([freeEntry('a/b:free')])))
      .mockResolvedValueOnce({ ok: false, status: 503, text: async () => 'PROVIDER SENTINEL' });
    vi.stubGlobal('fetch', fetchMock);

    expect([...(await getVerifiedFreeModels())]).toEqual(['a/b:free']);

    await vi.advanceTimersByTimeAsync(FREE_CATALOG_CACHE_TTL_MS);
    await expect(getVerifiedFreeModels()).rejects.toBeInstanceOf(FreeCatalogUnavailableError);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shares a single in-flight fetch across parallel readers', async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    const fetchMock = vi.fn(
      () => new Promise((resolve) => {
        resolveFetch = resolve;
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const readers = [getVerifiedFreeCatalog(), getVerifiedFreeCatalog(), getVerifiedFreeModels()];
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch(okResponse(catalogPayload([freeEntry('a/b:free')])));
    const [a, b, c] = await Promise.all(readers);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
    expect(c).toBe(a.models);
  });

  it('clears the in-flight slot on failure so the next call retries', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('socket hang up'))
      .mockResolvedValueOnce(okResponse(catalogPayload([freeEntry('a/b:free')])));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getVerifiedFreeModels()).rejects.toBeInstanceOf(FreeCatalogUnavailableError);
    await expect(getVerifiedFreeModels()).resolves.toBeInstanceOf(Set);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reports fixed reasons without leaking provider bodies', async () => {
    const text = vi.fn().mockResolvedValue('FICTIONAL REFLECTION SENTINEL');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, text }));

    const err = await getVerifiedFreeModels().catch((e) => e);
    expect(err).toBeInstanceOf(FreeCatalogUnavailableError);
    expect(err.reason).toBe('upstream_status');
    expect(err.status).toBe(500);
    expect(err.message).not.toContain('FICTIONAL REFLECTION SENTINEL');
    expect(text).not.toHaveBeenCalled();
  });

  it('classifies network failures and malformed bodies', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
    const network = await getVerifiedFreeModels().catch((e) => e);
    expect(network.reason).toBe('network');

    resetFreeCatalogCache();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ nope: true }) })
    );
    const malformed = await getVerifiedFreeModels().catch((e) => e);
    expect(malformed.reason).toBe('malformed');
  });

  it('bounds the request at ten seconds, including the body read', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit) => {
        const signal = init.signal as AbortSignal;
        return new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(abortError()));
        });
      })
    );

    const pending = getVerifiedFreeModels();
    const settled = expect(pending).rejects.toMatchObject({ reason: 'timeout' });
    await vi.advanceTimersByTimeAsync(FREE_CATALOG_TIMEOUT_MS);
    await settled;

    // Headers arrived but the body read hit the same deadline.
    resetFreeCatalogCache();
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit) => {
        const signal = init.signal as AbortSignal;
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            new Promise((_resolve, reject) => {
              signal.addEventListener('abort', () => reject(abortError()));
            }),
        });
      })
    );

    const bodyPending = getVerifiedFreeModels();
    const bodySettled = expect(bodyPending).rejects.toMatchObject({ reason: 'timeout' });
    await vi.advanceTimersByTimeAsync(FREE_CATALOG_TIMEOUT_MS);
    await bodySettled;
  });
});

describe('GET /api/openrouter-models', () => {
  it('returns the verified list with the documented shape', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        okResponse(catalogPayload([freeEntry('zeta/one:free'), freeEntry('alpha/two:free', 0, 0)]))
      )
    );

    const { res, state } = createResponse();
    await handler(createRequest({ method: 'GET' }), res);

    expect(state.statusCode).toBe(200);
    expect(state.body).toEqual({
      models: ['zeta/one:free', 'alpha/two:free'],
      fetchedAt: expect.any(String),
    });
    expect(Number.isNaN(Date.parse((state.body as { fetchedAt: string }).fetchedAt))).toBe(false);
    expect(state.headers['cache-control']).toBe('public, max-age=300');
  });

  it('shares one catalog fetch across repeated requests', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse(catalogPayload([freeEntry('a/b:free')])));
    vi.stubGlobal('fetch', fetchMock);

    const first = createResponse();
    await handler(createRequest({ method: 'GET' }), first.res);
    const second = createResponse();
    await handler(createRequest({ method: 'GET' }), second.res);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(second.state.body).toEqual(first.state.body);
  });

  it('keeps CORS and method handling intact', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okResponse(catalogPayload([freeEntry('a/b:free')])));
    vi.stubGlobal('fetch', fetchMock);

    const preflight = createResponse();
    await handler(createRequest({ method: 'OPTIONS', headers: { origin: 'https://auraos.space' } }), preflight.res);
    expect(preflight.state.statusCode).toBe(200);
    expect(preflight.state.headers['access-control-allow-origin']).toBe('https://auraos.space');
    expect(preflight.state.headers['access-control-allow-methods']).toBe('GET, OPTIONS');
    expect(fetchMock).not.toHaveBeenCalled();

    const notAllowed = createResponse();
    await handler(createRequest({ method: 'POST' }), notAllowed.res);
    expect(notAllowed.state.statusCode).toBe(405);
    expect(notAllowed.state.body).toEqual({ error: 'Method Not Allowed' });
    expect(fetchMock).not.toHaveBeenCalled();

    const rejectedOrigin = createResponse();
    await handler(createRequest({ method: 'GET', headers: { origin: 'https://evil.example' } }), rejectedOrigin.res);
    expect(rejectedOrigin.state.headers['access-control-allow-origin']).toBeUndefined();

    const allowedOrigin = createResponse();
    await handler(createRequest({ method: 'GET', headers: { origin: 'https://auraos.space' } }), allowedOrigin.res);
    expect(allowedOrigin.state.headers['access-control-allow-origin']).toBe('https://auraos.space');
    expect(allowedOrigin.state.headers['vary']).toBe('Origin');
  });

  it('maps catalog failures to fixed statuses without provider text', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        text: async () => 'FICTIONAL REFLECTION SENTINEL',
      })
    );
    const upstream = createResponse();
    await handler(createRequest({ method: 'GET' }), upstream.res);
    expect(upstream.state.statusCode).toBe(502);
    expect(upstream.state.body).toEqual({ error: 'Catalog unavailable', details: 'Upstream 503' });

    resetFreeCatalogCache();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(okResponse(catalogPayload([{ id: 'paid/model', pricing: { prompt: '0.000001', completion: '0.000001' } }])))
    );
    const empty = createResponse();
    await handler(createRequest({ method: 'GET' }), empty.res);
    expect(empty.state.statusCode).toBe(502);
    expect(empty.state.body).toEqual({ error: 'Catalog unavailable', details: 'No free models returned' });

    resetFreeCatalogCache();
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit) => {
        const signal = init.signal as AbortSignal;
        return new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(abortError()));
        });
      })
    );
    const timeout = createResponse();
    const pending = handler(createRequest({ method: 'GET' }), timeout.res);
    await vi.advanceTimersByTimeAsync(FREE_CATALOG_TIMEOUT_MS);
    await pending;
    expect(timeout.state.statusCode).toBe(504);
    expect(timeout.state.body).toEqual({ error: 'Gateway Timeout', details: 'Model catalog took too long' });

    expect(JSON.stringify(consoleError.mock.calls)).not.toContain('FICTIONAL REFLECTION SENTINEL');
  });

  it('never returns an unverified paid id', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        okResponse(
          catalogPayload([
            { id: 'paid/model:free', pricing: { prompt: '0.0000001', completion: '0' } },
            { id: 'paid/other', pricing: { prompt: '0', completion: '0' } },
            freeEntry('real/free:free', '0.00000000', '0.00000000'),
          ])
        )
      )
    );

    const { res, state } = createResponse();
    await handler(createRequest({ method: 'GET' }), res);
    expect((state.body as { models: string[] }).models).toEqual(['real/free:free']);
  });
});
