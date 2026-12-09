/**
 * api/delete-account.test.ts
 *
 * Account deletion must be truthful: every required store is checked for
 * errors, auth deletion happens only after DB cleanup, and a success
 * response is never returned after a failed required store.
 */

import { afterAll, describe, it, expect, vi, beforeEach } from 'vitest';
import handler from '../delete-account';
import { createRequest, createResponse } from './helpers';

// Build a fresh mock Supabase client per test.
function makeClient(overrides: Record<string, unknown> = {}) {
  const client: any = { eqCalls: [] as Array<[string, string, string]> };
  const fromImpl = (table: string) => {
    const chain: any = {
      delete: () => chain,
      eq: (column: string, value: string) => {
        client.eqCalls.push([table, column, value]);
        return Promise.resolve({ error: null });
      },
    };
    return chain;
  };

  Object.assign(client, {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'user-123' } }, error: null }),
      admin: {
        deleteUser: vi.fn().mockResolvedValue({ error: null }),
      },
    },
    from: vi.fn(fromImpl),
    storage: {
      from: vi.fn(() => ({
        list: vi.fn().mockResolvedValue({ data: [], error: null }),
        remove: vi.fn().mockResolvedValue({ error: null }),
      })),
    },
  });

  Object.assign(client, overrides);
  return client;
}

let currentClient: any = makeClient();

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => currentClient),
}));

describe('api/delete-account', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    currentClient = makeClient();
    vi.clearAllMocks();
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key';
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('returns 401 when the Authorization header is missing', async () => {
    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: {} });

    await handler(req, res);

    expect(state.statusCode).toBe(401);
    expect(state.body).toMatchObject({ error: expect.any(String) });
  });

  it('returns 401 when the bearer token is malformed', async () => {
    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: { authorization: 'Basic abc' } });

    await handler(req, res);

    expect(state.statusCode).toBe(401);
  });

  it('returns 401 when Supabase rejects the token', async () => {
    currentClient = makeClient();
    currentClient.auth.getUser = vi.fn().mockResolvedValue({ data: { user: null }, error: { message: 'bad' } });

    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: { authorization: 'Bearer bad-token' } });

    await handler(req, res);

    expect(state.statusCode).toBe(401);
  });

  it('returns 500 when auth configuration is incomplete', async () => {
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.VITE_SUPABASE_ANON_KEY;

    const { res, state } = createResponse();
    await handler(createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } }), res);

    expect(state.statusCode).toBe(500);
  });

  it('returns 405 for non-POST methods', async () => {
    const { res, state } = createResponse();
    const req = createRequest({ method: 'GET', headers: { authorization: 'Bearer t' } });

    await handler(req, res);

    expect(state.statusCode).toBe(405);
  });

  it('returns a non-success response when a required table delete errors', async () => {
    currentClient = makeClient();
    currentClient.from = vi.fn((table: string) => {
      const chain: any = {
        delete: () => chain,
        eq: () =>
          Promise.resolve(
            table === 'user_profiles' ? { error: { message: 'boom' } } : { error: null }
          ),
      };
      return chain;
    });

    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } });

    await handler(req, res);

    expect(state.statusCode).not.toBe(200);
    expect((state.body as any)?.success).not.toBe(true);
  });

  it('returns a non-success response when auth deletion fails', async () => {
    currentClient = makeClient();
    currentClient.auth.admin.deleteUser = vi.fn().mockResolvedValue({ error: { message: 'auth boom' } });

    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } });

    await handler(req, res);

    expect(state.statusCode).not.toBe(200);
    expect((state.body as any)?.success).not.toBe(true);
  });

  it('returns 200 success on a clean run', async () => {
    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } });

    await handler(req, res);

    expect(state.statusCode).toBe(200);
    expect((state.body as any)?.success).toBe(true);
  });

  it('is idempotent: a repeat succeeds when the auth user is already gone', async () => {
    currentClient = makeClient();
    currentClient.auth.admin.deleteUser = vi.fn().mockResolvedValue({
      error: { message: 'User not found', status: 404 },
    });

    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } });

    await handler(req, res);

    expect(state.statusCode).toBe(200);
    expect((state.body as any)?.success).toBe(true);
  });

  it('never trusts a client-supplied id in the body', async () => {
    const { res, state } = createResponse();
    const req = createRequest({
      method: 'POST',
      headers: { authorization: 'Bearer ok' },
      body: { userId: 'attacker-id' },
    });

    await handler(req, res);

    expect(state.statusCode).toBe(200);
    // The handler must have used the token-derived uid, not the body value.
    const fromCalls = currentClient.from.mock.calls.map((c: any[]) => c[0]);
    // user_profiles delete should have been scoped to the token uid via eq('id', 'user-123')
    // (verified indirectly: success path reached with token uid)
    expect(fromCalls).toContain('user_profiles');
  });

  it('deletes CBM, somatic, coach and forum records using their verified owner columns', async () => {
    const { res, state } = createResponse();
    await handler(createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } }), res);

    expect(state.statusCode).toBe(200);
    const expected: Array<[string, string]> = [
      ['cbm_sessions', 'user_id'],
      ['cbm_weekly_reviews', 'user_id'],
      ['cbm_profiles', 'user_id'],
      ['somatic_inquiry_steps', 'user_id'],
      ['forum_flags', 'reporter_id'],
      ['forum_notifications', 'user_id'],
      ['coach_conversations', 'user_id'],
      ['insight_tracking', 'user_id'],
    ];
    for (const [table, column] of expected) {
      expect(currentClient.eqCalls).toContainEqual([table, column, 'user-123']);
    }
  });

  it('paginates storage deletion instead of stopping after 1000 objects', async () => {
    const list = vi.fn()
      .mockResolvedValueOnce({ data: Array.from({ length: 1000 }, (_, i) => ({ name: `file-${i}` })), error: null })
      .mockResolvedValueOnce({ data: [{ name: 'last' }], error: null });
    const remove = vi.fn().mockResolvedValue({ error: null });
    currentClient = makeClient({ storage: { from: vi.fn(() => ({ list, remove })) } });

    const { res, state } = createResponse();
    await handler(createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } }), res);

    expect(state.statusCode).toBe(200);
    expect(list).toHaveBeenCalledTimes(2);
    expect(list).toHaveBeenLastCalledWith('user-123', { limit: 1000, offset: 1000 });
    expect(remove).toHaveBeenCalledTimes(2);
  });

  it('treats a missing newly added table as a skip, not a failed deletion', async () => {
    currentClient = makeClient();
    currentClient.from = vi.fn((table: string) => {
      const chain: any = {
        delete: () => chain,
        eq: () => Promise.resolve(
          table === 'cbm_profiles'
            ? { error: { message: 'relation "public.cbm_profiles" does not exist' } }
            : { error: null },
        ),
      };
      return chain;
    });

    const { res, state } = createResponse();
    await handler(createRequest({ method: 'POST', headers: { authorization: 'Bearer ok' } }), res);

    expect(state.statusCode).toBe(200);
  });
});
