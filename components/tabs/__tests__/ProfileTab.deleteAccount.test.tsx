import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '../../../tests/utils/test-utils';
import ProfileTab from '../ProfileTab';

const signOutMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const getSessionMock = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-1', email: 'test@example.test', user_metadata: {} },
    signOut: signOutMock,
    isAuthenticated: true,
  }),
}));

vi.mock('@/services/authService', () => ({
  authService: {
    getSession: getSessionMock,
    getUserProfile: vi.fn().mockResolvedValue(null),
    updatePreferences: vi.fn().mockResolvedValue(undefined),
    updateProfile: vi.fn().mockResolvedValue({ success: true }),
    updatePassword: vi.fn().mockResolvedValue({ success: true }),
  },
}));

vi.mock('@/services/wizardSessionService', () => ({
  wizardSessionService: {
    getUserStats: vi.fn().mockResolvedValue({ sessionCount: 0, insightCount: 0 }),
    getTopPractices: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('@/services/forumService', () => ({
  getUserThreads: vi.fn().mockResolvedValue([]),
  getUserPosts: vi.fn().mockResolvedValue([]),
}));

vi.mock('@/services/adminService', () => ({
  fetchAppStats: vi.fn().mockResolvedValue({}),
  fetchBotConfig: vi.fn().mockResolvedValue(null),
  updateBotConfig: vi.fn(),
  getBotConfigFromDB: vi.fn().mockResolvedValue(null),
  updateBotConfigInDB: vi.fn(),
  fetchRecentBotPosts: vi.fn().mockResolvedValue([]),
}));

vi.mock('@/services/forumAIService', () => ({
  forumAIService: { getBotUserId: vi.fn().mockReturnValue('bot') },
  BOT_PERSONA_NAMES: [],
}));

vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => ({ tier: 'free' }) }));

vi.mock('@/services/wizardSessionLocalStore', () => ({ clearLocalSessions: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/services/cbmSessionLocalStore', () => ({ clearLocalSessions: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/services/AXISStorage', () => ({ clearAllLocalData: vi.fn().mockResolvedValue(undefined) }));

async function confirmDeletion() {
  fireEvent.click(screen.getByText('Danger Zone'));
  fireEvent.change(screen.getByPlaceholderText('delete my account'), {
    target: { value: 'delete my account' },
  });
  fireEvent.click(screen.getByRole('button', { name: /delete account/i }));
}

describe('ProfileTab account deletion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSessionMock.mockResolvedValue({ access_token: 'valid-token' });
    localStorage.clear();
    localStorage.setItem('history321', '[{"id":"keep"}]');
  });

  it('calls the deletion endpoint with the bearer token and clears device data only after confirmed success', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true }) });
    vi.stubGlobal('fetch', fetchMock);

    render(<ProfileTab />);
    await confirmDeletion();
    await new Promise(resolve => setTimeout(resolve, 200));

    expect(fetchMock).toHaveBeenCalledWith('/api/delete-account', {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-token' },
    });
    expect(screen.getAllByText(/have been deleted/i).length).toBeGreaterThan(0);
    expect(localStorage.getItem('history321')).toBeNull();
    expect(signOutMock).toHaveBeenCalled();
  });

  it('keeps the user signed in and reports an uncertain outcome when deletion partially fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ success: false, failedStores: ['cbm_sessions'] }),
    }));

    render(<ProfileTab />);
    await confirmDeletion();

    await new Promise(resolve => setTimeout(resolve, 200));
    expect(screen.getAllByText(/couldn't confirm that every part/i).length).toBeGreaterThan(0);
    expect(signOutMock).not.toHaveBeenCalled();
    expect(localStorage.getItem('history321')).toBe('[{"id":"keep"}]');
  });
});
