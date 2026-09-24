import { beforeEach, describe, expect, it, vi } from 'vitest';
import { signOut } from '../authService';
import { supabase } from '../supabaseClient';

vi.mock('../supabaseClient', () => ({
  supabase: {
    auth: {
      signOut: vi.fn(),
    },
  },
  getAuthRedirectURL: vi.fn(),
}));

describe('authService sign-out draft cleanup', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null });
  });

  it('removes only aura-draft-* keys after successful sign-out', async () => {
    localStorage.setItem('aura-draft-321', '{"belief":"private"}');
    localStorage.setItem('aura-draft-reality-tunnel', '{"belief":"private"}');
    localStorage.setItem('draft321', '{"legacy":"preserved"}');
    localStorage.setItem('history321', '[{"id":"preserved"}]');

    await signOut();

    expect(localStorage.getItem('aura-draft-321')).toBeNull();
    expect(localStorage.getItem('aura-draft-reality-tunnel')).toBeNull();
    expect(localStorage.getItem('draft321')).toBe('{"legacy":"preserved"}');
    expect(localStorage.getItem('history321')).toBe('[{"id":"preserved"}]');
  });

  it('preserves drafts when Supabase sign-out fails', async () => {
    vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: new Error('network') } as any);
    localStorage.setItem('aura-draft-321', '{"belief":"private"}');

    const result = await signOut();

    expect(result.success).toBe(false);
    expect(localStorage.getItem('aura-draft-321')).toBe('{"belief":"private"}');
  });
});
