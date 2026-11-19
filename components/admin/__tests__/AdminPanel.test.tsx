import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminPanel from '../AdminPanel';
import * as adminService from '../../../services/adminService';

// AdminPanel is a monolith: tabs are inline components that consume these
// services directly (since 3a9c54bc). Mock every named import it declares.
vi.mock('../../../services/adminService', () => ({
  fetchAllUsers: vi.fn(),
  updateUserSubscription: vi.fn(),
  fetchAppStats: vi.fn(),
  deleteForumPost: vi.fn(),
  deleteForumThread: vi.fn(),
  getBotConfigFromDB: vi.fn(),
  updateBotConfigInDB: vi.fn(),
  DEFAULT_PERSONAS: [{ name: 'Aethon' }],
}));

vi.mock('../../../services/promoCodeService', () => ({
  generatePromoCode: vi.fn(),
  listPromoCodes: vi.fn(),
  revokePromoCode: vi.fn(),
}));

describe('AdminPanel', () => {
  const mockOnClose = vi.fn();

  const mockUsers = [
    {
      id: 'admin-123',
      email: 'admin@example.com',
      display_name: 'Admin User',
      is_admin: true,
      preferences: { subscription_tier: 'founding' },
      created_at: '2026-03-01T10:00:00Z',
    },
    {
      id: 'user-456',
      email: 'user@example.com',
      display_name: 'Regular User',
      is_admin: false,
      preferences: { subscription_tier: 'free' },
      created_at: '2026-03-05T10:00:00Z',
    },
  ];

  const mockStats = {
    totalUsers: 1540,
    newUsersLast7d: 120,
    newUsersLast30d: 400,
    totalSessions: 12500,
    totalInsights: 8900,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (adminService.fetchAllUsers as any).mockResolvedValue(mockUsers);
    (adminService.fetchAppStats as any).mockResolvedValue(mockStats);
    (adminService.updateUserSubscription as any).mockResolvedValue(true);
  });

  it('does not render anything when isOpen is false', () => {
    const { container } = render(<AdminPanel isOpen={false} onClose={mockOnClose} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the dialog shell and default Users tab when open', async () => {
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    // Dialog + branded header
    expect(screen.getByRole('dialog', { name: 'Admin Panel' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'AOS Admin Console' })
    ).toBeInTheDocument();

    // All six nav buttons exist
    for (const tab of ['Users', 'Insights', 'Forum', 'Stats', 'Bot', 'Codes']) {
      expect(screen.getByRole('button', { name: tab })).toBeInTheDocument();
    }

    // Default tab is Users, populated from fetchAllUsers
    expect(await screen.findByText('Showing 2 of 2 accounts')).toBeInTheDocument();
    expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
  });

  it('switches to Stats tab when the Stats nav button is clicked', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    // Wait for the default tab to settle first
    await screen.findByText('Showing 2 of 2 accounts');

    await user.click(screen.getByRole('button', { name: 'Stats' }));

    expect(await screen.findByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('Wizard Sessions')).toBeInTheDocument();
    expect(screen.getByText('1540')).toBeInTheDocument();

    // Users content unmounts when switching tabs
    expect(screen.queryByText('Showing 2 of 2 accounts')).not.toBeInTheDocument();
  });

  it('updates a user tier via the row select', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    await screen.findByText('Showing 2 of 2 accounts');

    // combobox[0] = tier filter; row selects follow in table order
    const selects = screen.getAllByRole('combobox');
    expect(selects[1]).toHaveValue('founding');
    expect(selects[2]).toHaveValue('free');

    await user.selectOptions(selects[2], 'pro');

    await waitFor(() => {
      expect(adminService.updateUserSubscription).toHaveBeenCalledWith('user-456', 'pro');
    });
    await waitFor(() => {
      expect(screen.getAllByRole('combobox')[2]).toHaveValue('pro');
    });
  });

  it('shows the empty state when no users are found', async () => {
    (adminService.fetchAllUsers as any).mockResolvedValue([]);
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    expect(await screen.findByText('Showing 0 of 0 accounts')).toBeInTheDocument();
    expect(screen.getByText(/No users found/i)).toBeInTheDocument();
  });

  it('calls onClose when the header close button is clicked', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the backdrop is clicked', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    const backdrop = document.querySelector('[aria-hidden="true"]');
    expect(backdrop).not.toBeNull();
    await user.click(backdrop as Element);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape key is pressed', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    await user.keyboard('{Escape}');
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
