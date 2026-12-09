import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../api/openrouter-proxy';
import { getVerifiedFreeModels } from '../lib/openRouterFreeCatalog.server';

vi.mock('../lib/openRouterFreeCatalog.server', () => ({ getVerifiedFreeModels: vi.fn() }));

let sequence = 0;
function request(body: unknown) {
  const response = {
    statusCode: 200, headers: {} as Record<string, string>, body: undefined as any,
    status(code: number) { this.statusCode = code; return this; },
    setHeader(key: string, value: string) { this.headers[key] = value; return this; },
    json(value: unknown) { this.body = value; return this; },
    end() { return this; }, write: vi.fn(), writableEnded: false,
  };
  const req = { method: 'POST', headers: { 'x-forwarded-for': `test-${sequence++}` }, socket: {}, body };
  return { req, response };
}
const messages = [{ role: 'user', content: 'hello' }];
async function invoke(body: unknown) {
  const { req, response } = request(body);
  await handler(req as any, response as any);
  return response;
}

beforeEach(() => {
  vi.stubEnv('OPENROUTER_API_KEY', 'test-key');
  vi.mocked(getVerifiedFreeModels).mockReset();
  vi.mocked(getVerifiedFreeModels).mockResolvedValue(new Set(['provider/model:free']));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ choices: [] }) }));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('OpenRouter proxy', () => {
  it('defaults to the free router and caps output without catalog access', async () => {
    const res = await invoke({ messages, preset: 'unsafe', provider: { order: ['paid'] } });
    expect(res.statusCode).toBe(200);
    expect(getVerifiedFreeModels).not.toHaveBeenCalled();
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string);
    expect(body).toMatchObject({ model: 'openrouter/free', max_tokens: 4000 });
    expect(body).not.toHaveProperty('preset');
    expect(body).not.toHaveProperty('provider');
  });
  it.each([0, -1, 1.5, 4001, '2000', null])('rejects invalid token limit %s', async max_tokens => {
    const res = await invoke({ messages, max_tokens });
    expect(res.statusCode).toBe(400);
    expect(res.body.code).toBe('invalid_request');
    expect(fetch).not.toHaveBeenCalled();
  });
  it.each([1, 4000])('forwards valid token limit %s', async max_tokens => {
    expect((await invoke({ messages, max_tokens })).statusCode).toBe(200);
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string).max_tokens).toBe(max_tokens);
  });
  it.each(['deepseek/deepseek-v4.1-flash', 'provider/paid', 'opencode/model-free'])('rejects paid or unsupported model %s', async model => {
    expect((await invoke({ messages, model })).body.code).toBe('model_not_allowed');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('requires catalog membership for named free models', async () => {
    expect((await invoke({ messages, model: 'provider/model:free' })).statusCode).toBe(200);
    expect((await invoke({ messages, model: 'provider/other:free' })).body.code).toBe('model_not_allowed');
    vi.mocked(getVerifiedFreeModels).mockRejectedValueOnce(new Error('private'));
    expect((await invoke({ messages, model: 'provider/model:free' })).body.code).toBe('free_catalog_unavailable');
  });
  it('does not expose or read upstream error bodies', async () => {
    const text = vi.fn().mockResolvedValue('FICTIONAL REFLECTION SENTINEL');
    vi.mocked(fetch).mockResolvedValueOnce({ ok: false, status: 429, text } as any);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await invoke({ messages });
    expect(res.statusCode).toBe(429);
    expect(res.body.code).toBe('upstream_error');
    expect(JSON.stringify([res.body, log.mock.calls])).not.toContain('FICTIONAL REFLECTION SENTINEL');
    expect(text).not.toHaveBeenCalled();
  });
  it('distinguishes timeouts from transport failures', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(Object.assign(new Error('private'), { name: 'AbortError' }));
    expect((await invoke({ messages })).body.code).toBe('upstream_timeout');
    vi.mocked(fetch).mockRejectedValueOnce(new Error('private'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await invoke({ messages })).body.code).toBe('upstream_error');
    expect(JSON.stringify(log.mock.calls)).not.toContain('private');
  });
  it('returns a local rate limit and retry delay', async () => {
    const { req, response } = request({ messages });
    for (let i = 0; i < 30; i++) await handler(req as any, response as any);
    await handler(req as any, response as any);
    expect(response.statusCode).toBe(429);
    expect(response.body.code).toBe('local_rate_limited');
    expect(Number(response.headers['Retry-After'])).toBeGreaterThan(0);
  });
  it('passes through successful event streams', async () => {
    const bytes = new TextEncoder().encode('data: hello\n\n');
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, body: new ReadableStream({ start(c) { c.enqueue(bytes); c.close(); } }) } as any);
    const res = await invoke({ messages, stream: true });
    expect(res.write).toHaveBeenCalledWith('data: hello\n\n');
  });
  it('rejects oversized prompts and reports missing keys', async () => {
    expect((await invoke({ messages: [{ role: 'user', content: 'x'.repeat(32001) }] })).body.code).toBe('prompt_too_long');
    vi.stubEnv('OPENROUTER_API_KEY', '');
    expect((await invoke({ messages })).body.code).toBe('proxy_unavailable');
  });
});
