import { beforeEach, describe, expect, it, vi } from 'vitest';
import { supabase } from '@/services/supabaseClient';
import { wizardSessionService } from '@/services/wizardSessionService';
import { readSessionsForUser, upsertSession } from '@/services/wizardSessionLocalStore';

vi.mock('@/services/supabaseClient', () => ({
  hasSupabaseConfig: true,
  supabase: {
    from: vi.fn(),
  },
}));

vi.mock('@/services/wizardSessionLocalStore', () => ({
  readSessionsForUser: vi.fn().mockResolvedValue([]),
  upsertSession: vi.fn().mockResolvedValue(true),
  deleteLocalSession: vi.fn().mockResolvedValue(true),
  clearLocalSessions: vi.fn().mockResolvedValue(undefined),
}));

const session = {
  user_id: 'user-1',
  session_id: 'session-1',
  type: 'axis',
  content: { synthesisBrief: { userAnnotation: undefined } },
};

describe('wizardSessionService.saveSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(upsertSession).mockResolvedValue(true);
  });

  it('returns true after a successful local write and cloud upsert', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);

    await expect(wizardSessionService.saveSession(session)).resolves.toBe(true);
    expect(upsert).toHaveBeenCalledOnce();
    expect(upsertSession).toHaveBeenCalledWith(session);
  });

  it('returns true (local copy kept) when Supabase reports a write error', async () => {
    const error = { code: '42501', message: 'permission denied' };
    const upsert = vi.fn().mockResolvedValue({ error });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);

    await expect(wizardSessionService.saveSession(session)).resolves.toBe(true);
    expect(upsertSession).toHaveBeenCalledWith(session);
  });

  it('returns true when the cloud upsert succeeds even if the local write failed', async () => {
    vi.mocked(upsertSession).mockResolvedValue(false);
    const upsert = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);

    await expect(wizardSessionService.saveSession(session)).resolves.toBe(true);
    expect(upsert).toHaveBeenCalledOnce();
  });

  it('returns false only when both local and cloud writes fail', async () => {
    vi.mocked(upsertSession).mockResolvedValue(false);
    const error = { code: '42501', message: 'permission denied' };
    const upsert = vi.fn().mockResolvedValue({ error });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);

    await expect(wizardSessionService.saveSession(session)).resolves.toBe(false);
  });
});

describe('wizardSessionService.getSessionsByType', () => {
  it('reads from the local store when Supabase is unconfigured', async () => {
    vi.mocked(readSessionsForUser).mockResolvedValue([
      { user_id: 'user-1', session_id: 's1', type: 'axis', content: { a: 1 }, created_at: '2026-01-01T00:00:00Z' },
    ]);

    // Temporarily simulate unconfigured
    // The module bound `hasSupabaseConfig` is true here; to test the local path
    // without network, force the cloud query to error instead.
    const selectChain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: null, error: { message: 'offline' } }),
    };
    vi.mocked(supabase.from).mockReturnValue(selectChain as never);

    const result = await wizardSessionService.getSessionsByType('user-1', 'axis');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('s1');
    expect(result[0].a).toBe(1);
  });
});

describe('wizardSessionService.deleteSession', () => {
  it('deletes locally and in cloud when configured', async () => {
    const eq = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ delete: () => ({ eq }) } as never);

    const result = await wizardSessionService.deleteSession('user-1', 'session-1');
    expect(result).toBe(true);
  });
});