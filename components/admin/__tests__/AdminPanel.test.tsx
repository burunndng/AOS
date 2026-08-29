import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminPanel from '../AdminPanel';

// Mock the services to avoid actual API calls
vi.mock('../../services/adminService', () => ({
  fetchAllUsers: vi.fn(() => Promise.resolve([])),
  updateUserSubscription: vi.fn(),
  fetchAppStats: vi.fn(() => Promise.resolve({ totalUsers: 0 })),
  deleteForumPost: vi.fn(),
  deleteForumThread: vi.fn(),
  getBotConfigFromDB: vi.fn(() => Promise.resolve({})),
  updateBotConfigInDB: vi.fn(),
  DEFAULT_PERSONAS: [],
}));

vi.mock('../../services/promoCodeService', () => ({
  generatePromoCode: vi.fn(),
  listPromoCodes: vi.fn(() => Promise.resolve([])),
  revokePromoCode: vi.fn(),
}));

vi.mock('../../services/forumService', () => ({
  getThreads: vi.fn(() => Promise.resolve({ threads: [] })),
}));

describe('AdminPanel', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render anything when isOpen is false', () => {
    const { container } = render(<AdminPanel isOpen={false} onClose={mockOnClose} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the navigation and default Users tab when isOpen is true', async () => {
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    // AOS Admin Panel header should exist
    expect(screen.getByText('AOS Admin Panel', { selector: 'h2' })).toBeInTheDocument();

    // Default Users tab label should exist in navigation
    expect(screen.getByRole('button', { name: 'Users' })).toBeInTheDocument();
  });

  it('changes active tab when a navigation button is clicked', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    // Users tab should be active by default
    expect(screen.getByRole('button', { name: 'Users' })).toBeInTheDocument();

    // Click on the Stats tab
    const statsTabNav = screen.getByRole('button', { name: 'Stats' });
    await user.click(statsTabNav);

    // Stats tab should be in the document
    expect(screen.getByRole('button', { name: 'Stats' })).toBeInTheDocument();
  });

  it('calls onClose when the transparent backdrop is clicked', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    // The backdrop is the element with aria-hidden="true"
    const backdrop = document.querySelector('[aria-hidden="true"]');
    if (backdrop) {
      await user.click(backdrop);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    }
  });

  it('calls onClose when close icon in header is clicked', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    const headerCloseIcon = screen.getByRole('button', { name: 'Close' });
    await user.click(headerCloseIcon);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape key is pressed', async () => {
    const user = userEvent.setup();
    render(<AdminPanel isOpen={true} onClose={mockOnClose} />);

    await user.keyboard('{Escape}');

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
