/**
 * api/redeem-code.test.ts
 *
 * The promo-code redemption route is deliberately disabled: billing is off and
 * every feature is free. These tests pin the shutdown contract so the legacy
 * endpoint can never read or write Supabase, consume stored codes, or mutate
 * an account again.
 */

import { describe, it, expect, vi } from 'vitest';
import handler from '../redeem-code';
import { createRequest, createResponse } from './helpers';

// Any attempt to construct a Supabase client fails the test outright: the
// disabled handler must be stateless and must not touch the database.
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => {
    throw new Error('redeem-code must not construct a Supabase client');
  }),
}));

describe('api/redeem-code (disabled)', () => {
  it('returns 410 Gone for POST without reading or writing Supabase', async () => {
    const { res, state } = createResponse();
    const req = createRequest({
      method: 'POST',
      body: { userId: 'user-123', code: 'PROMO-0001' },
    });

    await handler(req, res);

    expect(state.statusCode).toBe(410);
    expect(state.ended).toBe(true);
    expect(state.body).toMatchObject({
      code: 'BILLING_DISABLED',
      message: expect.stringContaining('all features are free'),
    });
  });

  it('returns 410 even when the body is missing entirely', async () => {
    const { res, state } = createResponse();
    const req = createRequest({ method: 'POST', body: {} });

    await handler(req, res);

    expect(state.statusCode).toBe(410);
  });

  it.each(['GET', 'PUT', 'PATCH', 'DELETE'])(
    'returns 405 for %s',
    async (method) => {
      const { res, state } = createResponse();
      const req = createRequest({ method });

      await handler(req, res);

      expect(state.statusCode).toBe(405);
      expect(state.ended).toBe(true);
    }
  );

  it('never constructs a Supabase client for any method', async () => {
    const { createClient } = await import('@supabase/supabase-js');

    for (const method of ['POST', 'GET', 'DELETE']) {
      const { res } = createResponse();
      await handler(createRequest({ method, body: { userId: 'u', code: 'c' } }), res);
    }

    expect(vi.mocked(createClient)).not.toHaveBeenCalled();
  });
});
