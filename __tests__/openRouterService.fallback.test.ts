import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateOpenRouterResponse } from '../services/openRouterService';
import { getFreeModelChain } from '../utils/freeModelCatalog';

vi.mock('../utils/freeModelCatalog', () => ({ getFreeModelChain: vi.fn() }));
const messages = [{ role: 'user' as const, content: 'hello' }];
const success = () => ({ ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }] }) });
const failure = (status: number, code?: string) => ({ ok: false, status, json: async () => ({ code, details: 'FICTIONAL REFLECTION SENTINEL' }) });
const models = () => vi.mocked(fetch).mock.calls.map(call => JSON.parse(call[1]!.body as string).model);

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(getFreeModelChain).mockReset().mockResolvedValue(['vendor/one:free', 'vendor/two:free']);
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('free-only client fallback', () => {
  it('uses the router first without loading the catalog, even for a paid pin', async () => {
    vi.mocked(fetch).mockResolvedValue(success() as Response);
    expect((await generateOpenRouterResponse(messages, undefined, { model: 'vendor/paid' })).success).toBe(true);
    expect(models()).toEqual(['openrouter/free']);
    expect(getFreeModelChain).not.toHaveBeenCalled();
  });
  it('attempts at most three distinct free models', async () => {
    vi.mocked(fetch).mockResolvedValue(failure(503, 'upstream_error') as Response);
    const pending = generateOpenRouterResponse(messages);
    await vi.runAllTimersAsync();
    expect((await pending).success).toBe(false);
    expect(models()).toEqual(['openrouter/free', 'vendor/one:free', 'vendor/two:free']);
  });
  it('honors a free pin and then uses the router', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(failure(503, 'free_catalog_unavailable') as Response).mockResolvedValueOnce(success() as Response);
    const pending = generateOpenRouterResponse(messages, undefined, { model: 'vendor/one:free' });
    await vi.runAllTimersAsync();
    expect((await pending).success).toBe(true);
    expect(models()).toEqual(['vendor/one:free', 'openrouter/free']);
  });
  it.each([['local_rate_limited', 429], ['invalid_request', 400], ['proxy_unavailable', 500], [undefined, 429]])('stops on terminal error %s', async (code, status) => {
    vi.mocked(fetch).mockResolvedValue(failure(status, code) as Response);
    const response = await generateOpenRouterResponse(messages);
    expect(response.error).not.toContain('SENTINEL');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('does not retry after a visible stream chunk', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({ start(controller) { controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"hello"}}]}\n\n')); }, pull(controller) { controller.error(new Error('private')); } });
    vi.mocked(fetch).mockResolvedValue({ ok: true, body: stream } as Response);
    const onChunk = vi.fn();
    expect((await generateOpenRouterResponse(messages, onChunk)).success).toBe(false);
    expect(onChunk).toHaveBeenCalledWith('hello');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
