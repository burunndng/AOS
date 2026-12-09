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

  it('removes every wizard draft key after successful sign-out and keeps non-draft data', async () => {
    const draftKeys = [
      'aura-draft-321',
      'aura-draft-reality-tunnel',
      'aura-ifs-session-draft',
      'aura-immunity-draft',
      'draft321',
      'draftIFS',
      'memoryReconDraft',
    ];
    for (const key of draftKeys) localStorage.setItem(key, '{"belief":"private"}');
    localStorage.setItem('history321', '[{"id":"preserved"}]');

    await signOut();

    for (const key of draftKeys) expect(localStorage.getItem(key)).toBeNull();
    expect(localStorage.getItem('history321')).toBe('[{"id":"preserved"}]');
  });

  it('does not leak a previous account\'s sentinel draft into the next account', async () => {
    const sentinel = 'BLUE ORCHID SAMPLE 731';
    localStorage.setItem('aura-draft-interpretation-lens', sentinel);
    localStorage.setItem('draftIFS', sentinel);

    await signOut();

    for (let index = 0; index < localStorage.length; index += 1) {
      expect(localStorage.key(index)).not.toContain(sentinel);
      expect(localStorage.getItem(localStorage.key(index)!)).not.toContain(sentinel);
    }
  });

  it('preserves drafts when Supabase sign-out fails', async () => {
    vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: new Error('network') } as any);
    localStorage.setItem('aura-draft-321', '{"belief":"private"}');

    const result = await signOut();

    expect(result.success).toBe(false);
    expect(localStorage.getItem('aura-draft-321')).toBe('{"belief":"private"}');
  });
});
