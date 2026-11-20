/**
 * Minimal Vercel handler test harness.
 *
 * Serverless handlers in `api/` are plain `(req, res)` functions that rely on
 * Vercel's `.status()/.json()/.setHeader()` helpers. These builders construct
 * just enough of that contract to drive a handler in Vitest without a socket,
 * a server, or any network access.
 *
 * Tests using this harness must mock Supabase and upstream `fetch`; nothing
 * here performs I/O.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';

export interface TestRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  url?: string;
}

/** Build a VercelRequest-shaped object for direct handler invocation. */
export function createRequest(options: TestRequestOptions = {}): VercelRequest {
  const { method = 'POST', headers = {}, body = {}, url = '/api/test' } = options;

  return {
    method,
    url,
    headers: Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
    ),
    body,
    query: {},
    cookies: {},
  } as unknown as VercelRequest;
}

export interface ResponseState {
  statusCode: number;
  headers: Record<string, string>;
  body: unknown;
  ended: boolean;
}

export interface TestResponse {
  res: VercelResponse;
  state: ResponseState;
}

/**
 * Build a VercelResponse-shaped object with chainable helpers.
 *
 * `state` is mutated in place and read after the handler returns, so callers
 * always observe the final status/headers/body.
 */
export function createResponse(): TestResponse {
  const state: ResponseState = {
    statusCode: 200,
    headers: {},
    body: undefined,
    ended: false,
  };

  const res = {
    get statusCode() {
      return state.statusCode;
    },
    set statusCode(code: number) {
      state.statusCode = code;
    },
    get headersSent() {
      return state.ended;
    },
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      state.body = payload;
      state.ended = true;
      return res;
    },
    send(payload: unknown) {
      state.body = payload;
      state.ended = true;
      return res;
    },
    setHeader(name: string, value: string | number | readonly string[]) {
      state.headers[name.toLowerCase()] = Array.isArray(value)
        ? value.join(', ')
        : String(value);
      return res;
    },
    end(payload?: unknown) {
      if (payload !== undefined) state.body = payload;
      state.ended = true;
      return res;
    },
    write() {
      return true;
    },
  };

  return { res: res as unknown as VercelResponse, state };
}
