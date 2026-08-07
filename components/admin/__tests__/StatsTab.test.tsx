import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminPanel from '../AdminPanel';
import * as adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  fetchAppStats: vi.fn(),
  fetchAllUsers: vi.fn(() => Promise.resolve([])),
  updateUserSubscription: vi.fn(),
  deleteForumPost: vi.fn(),
  deleteForumThread: vi.fn(),
  getBotConfigFromDB: vi.fn(() => Promise.resolve({})),
  updateBotConfigInDB: vi.fn(),
  DEFAULT_PERSONAS: [],
}));

vi.mock('../../../services/promoCodeService', () => ({
  generatePromoCode: vi.fn(),
  listPromoCodes: vi.fn(() => Promise.resolve([])),
  revokePromoCode: vi.fn(),
}));

vi.mock('../../../services/forumService', () => ({
  getThreads: vi.fn(() => Promise.resolve({ threads: [] })),
}));

describe('StatsTab', () => {
  const mockStats = {
    totalUsers: 1540,
    newUsersLast7d: 120,
    newUsersLast30d: 400,
    totalSessions: 12500,
    totalInsights: 8900,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (adminService.fetchAppStats as any).mockResolvedValue(mockStats);
  });

  it('renders loading text initially', async () => {
    let resolveStats: any;
    (adminService.fetchAppStats as any).mockImplementation(() => new Promise(res => { resolveStats = res; }));

    render(<AdminPanel isOpen={true} onClose={() => {}} />);

    // Click on Stats tab to see loading state
    const statsTab = screen.getByRole('button', { name: 'Stats' });
    await userEvent.click(statsTab);

    await waitFor(() => {
      expect(screen.getByText('Loading…')).toBeInTheDocument();
    });
  });

  it('loads and displays total statistics correctly', async () => {
    render(<AdminPanel isOpen={true} onClose={() => {}} />);

    // Click on Stats tab
    const statsTab = screen.getByRole('button', { name: 'Stats' });
    statsTab.click();

    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
      expect(screen.getByText('1540')).toBeInTheDocument();

      expect(screen.getByText('New (7d)')).toBeInTheDocument();
      expect(screen.getByText('120')).toBeInTheDocument();

      expect(screen.getByText('New (30d)')).toBeInTheDocument();
      expect(screen.getByText('400')).toBeInTheDocument();

      expect(screen.getByText('Wizard Sessions')).toBeInTheDocument();
      expect(screen.getByText('12500')).toBeInTheDocument();

      // 'Insights' appears both as a tab label and a stat card label
      expect(screen.getAllByText('Insights').length).toBeGreaterThan(0);
      expect(screen.getByText('8900')).toBeInTheDocument();
    });
  });

  it('handles empty stats gracefully', async () => {
    (adminService.fetchAppStats as any).mockResolvedValue({
      totalUsers: 0,
      newUsersLast7d: 0,
      newUsersLast30d: 0,
      totalSessions: 0,
      totalInsights: 0,
    });

    render(<AdminPanel isOpen={true} onClose={() => {}} />);

    // Click on Stats tab
    const statsTab = screen.getByRole('button', { name: 'Stats' });
    statsTab.click();

    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
      // All five stats are 0 — multiple cards show '0'
      expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(5);
    });
  });
});
