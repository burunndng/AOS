import { beforeEach, describe, expect, it, vi } from 'vitest';
import { supabase } from '@/services/supabaseClient';
import { wizardSessionService } from '@/services/wizardSessionService';

vi.mock('@/services/supabaseClient', () => ({
  hasSupabaseConfig: true,
  supabase: {
    from: vi.fn(),
  },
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
  });

  it('returns true after a successful upsert', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);

    await expect(wizardSessionService.saveSession(session)).resolves.toBe(true);
    expect(upsert).toHaveBeenCalledOnce();
  });

  it('rejects when Supabase reports a write error', async () => {
    const error = { code: '42501', message: 'permission denied' };
    const upsert = vi.fn().mockResolvedValue({ error });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);

    await expect(wizardSessionService.saveSession(session)).rejects.toEqual(error);
  });
});
