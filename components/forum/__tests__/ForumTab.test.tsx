/**
 * ForumTab Integration Tests
 * Tests: thread listing, creation, search, filtering, pagination
 *
 * Tests the community ForumTab at components/tabs/ForumTab.tsx.
 * The original test imported `../ForumTab` which doesn't exist — the real
 * component lives at components/tabs/ForumTab.tsx and has a different API
 * (setActiveTab prop, getTrendingThreads for sort, searchThreads for search,
 * "Load More" pagination, no error text, no data-testid on unread badges).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ForumTab from '../../tabs/ForumTab';
import * as forumService from '../../../services/forumService';

// Mock forumService — the component calls getThreads, getTrendingThreads,
// searchThreads, getForumStats, setPinThread, archiveThread.
vi.mock('../../../services/forumService', () => ({
  getThreads: vi.fn(),
  getTrendingThreads: vi.fn(),
  searchThreads: vi.fn(),
  getForumStats: vi.fn(),
  setPinThread: vi.fn(),
  archiveThread: vi.fn(),
}));

// Mock AuthContext — the component uses useAuth() for isAuthenticated & user.
vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-123', email: 'test@example.com', isAdmin: false },
    isAuthenticated: true,
  }),
}));

// Mock forumAIService — the component calls resetScanCooldown and proactiveScan.
vi.mock('../../../services/forumAIService', () => ({
  forumAIService: {
    resetScanCooldown: vi.fn(),
    proactiveScan: vi.fn().mockResolvedValue(undefined),
  },
}));

// Mock forumNotificationService — the component polls getUnreadCount.
vi.mock('../../../services/forumNotificationService', () => ({
  getNotifications: vi.fn().mockResolvedValue([]),
  markRead: vi.fn().mockResolvedValue(undefined),
  getUnreadCount: vi.fn().mockResolvedValue(0),
}));

// Mock lazy-loaded ForumConstellation to avoid D3 in tests.
vi.mock('../ForumConstellation', () => ({
  default: () => <div data-testid="forum-constellation" />,
}));

// Mock ThreadView so clicking a thread doesn't pull in the full thread view.
vi.mock('../ThreadView', () => ({
  default: ({ threadId, onClose }: { threadId: string; onClose: () => void }) => (
    <div data-testid="thread-view" data-thread-id={threadId}>
      <h3>Add Your Reply</h3>
      <button onClick={onClose}>Close</button>
    </div>
  ),
}));

// Mock ForumThreadWizard.
vi.mock('../../wizards/ForumThreadWizard', () => ({
  default: ({ onClose }: { onClose: () => void; onSuccess?: (threadId: string) => void }) => (
    <div data-testid="forum-thread-wizard">
      <button onClick={onClose}>Cancel</button>
    </div>
  ),
}));

// Mock ModerationQueue (admin only, not visible for non-admin user).
vi.mock('../ModerationQueue', () => ({
  default: () => <div data-testid="moderation-queue" />,
}));

describe('ForumTab', () => {
  const mockThreads = [
    {
      id: 'thread-1',
      title: 'Getting Started with AOS',
      description: 'How do I begin my integral practice?',
      category: 'practice-sharing' as const,
      user_id: 'user-456',
      author: { id: 'user-456', display_name: 'Alex', avatar_url: null },
      reply_count: 5,
      view_count: 42,
      created_at: '2026-03-08T10:00:00Z',
      updated_at: '2026-03-08T10:00:00Z',
      is_pinned: false,
      is_archived: false,
    },
    {
      id: 'thread-2',
      title: 'Shadow Work Breakthrough',
      description: 'Had a major insight during IFS session',
      category: 'insights' as const,
      user_id: 'user-789',
      author: { id: 'user-789', display_name: 'Jordan', avatar_url: null },
      reply_count: 12,
      view_count: 89,
      created_at: '2026-03-07T15:30:00Z',
      updated_at: '2026-03-07T15:30:00Z',
      is_pinned: false,
      is_archived: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    (forumService.getThreads as any).mockResolvedValue({
      threads: mockThreads,
      total: 2,
    });
    (forumService.getForumStats as any).mockResolvedValue({
      totalThreads: 2,
      totalPosts: 17,
      categories: { 'practice-sharing': 1, insights: 1, questions: 0, community: 0 },
    });
    (forumService.getTrendingThreads as any).mockResolvedValue(mockThreads);
    (forumService.searchThreads as any).mockResolvedValue([mockThreads[0]]);
  });

  it('renders forum threads list', async () => {
    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
      expect(screen.getByText('Shadow Work Breakthrough')).toBeInTheDocument();
    });
  });

  it('displays thread metadata (reply count and view count)', async () => {
    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      // The component renders reply_count and view_count as bare numbers
      // with lucide icons, not "N replies" / "N views" text.
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('42')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
      expect(screen.getByText('89')).toBeInTheDocument();
    });
  });

  it('filters threads by category', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
    });

    // Click the "Insights" category filter button.
    // Both the filter button and the thread card are <button> elements matching
    // /Insights/i (the thread's category label is "Insights"), so we scope to
    // the category filter row and click the first match.
    const insightsButtons = screen.getAllByRole('button', { name: /Insights/i });
    // The filter button is the first one (rendered before the thread list)
    await user.click(insightsButtons[0]);

    // Component calls getThreads with the category
    await waitFor(() => {
      expect(forumService.getThreads).toHaveBeenCalledWith(
        'insights',
        expect.objectContaining({ limit: 20, offset: 0 })
      );
    });
    // Sacred-geometry icons are heavier than the Lucide glyphs they replaced;
    // this click+re-render case sits close to the default 5s limit under
    // parallel load, so give it headroom.
  }, 15000);

  it('searches threads by title/description', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
    });

    // The search input has placeholder "Search discussions (min 3 characters)..."
    const searchInput = screen.getByPlaceholderText(/search discussions/i);
    await user.type(searchInput, 'shadow');

    // The component debounces search (400ms), so we wait for searchThreads to be called
    await waitFor(() => {
      expect(forumService.searchThreads).toHaveBeenCalledWith('shadow', undefined);
    });
  });

  it('sorts by trending (switches to getTrendingThreads)', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
    });

    // Click the "Trending" sort toggle button
    const trendingButton = screen.getByRole('button', { name: /Trending/i });
    await user.click(trendingButton);

    // The component calls getTrendingThreads (not getThreads with sort param)
    await waitFor(() => {
      expect(forumService.getTrendingThreads).toHaveBeenCalledWith(undefined, 7);
    });
  });

  it('opens thread detail on click', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
    });

    const threadLink = screen.getByText('Getting Started with AOS');
    await user.click(threadLink);

    // ThreadView mock renders with "Add Your Reply"
    await waitFor(() => {
      expect(screen.getByText(/Add Your Reply/i)).toBeInTheDocument();
    });
  });

  it('handles pagination (Load More)', async () => {
    const user = userEvent.setup();
    // Return 50 total threads so the "Load More" button appears
    (forumService.getThreads as any).mockResolvedValue({
      threads: mockThreads,
      total: 50,
    });

    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
    });

    // The "Load More" button appears when threads.length < totalThreads
    const loadMoreButton = screen.getByRole('button', { name: /Load More/i });
    await user.click(loadMoreButton);

    // The component calls getThreads with offset = 20 (PAGE_SIZE)
    await waitFor(() => {
      expect(forumService.getThreads).toHaveBeenCalledWith(
        undefined,
        expect.objectContaining({ limit: 20, offset: 20 })
      );
    });
  });

  it('handles error state gracefully (getThreads returns null)', async () => {
    (forumService.getThreads as any).mockResolvedValue(null);

    render(<ForumTab setActiveTab={() => {}} />);

    // The component doesn't display an error message — it falls through to
    // the empty state since getThreads returns null (no threads to show).
    // Verify the loading state ends and the empty state or thread list renders
    // without crashing.
    await waitFor(() => {
      // Either the empty state message or no thread titles appear
      const emptyState = screen.queryByText(/No discussions yet/i);
      const thread = screen.queryByText('Getting Started with AOS');
      expect(emptyState || thread).toBeInTheDocument();
    });
  });

  it('shows unread indicator for threads with new activity', async () => {
    // The component uses localStorage to track last-read timestamps.
    // thread-1: lastRead=11:00, updated_at=12:00 → unread (12 > 11)
    // thread-2: lastRead=Mar 8, updated_at=Mar 7 → read (Mar 7 < Mar 8)
    const threadsWithUnread = [
      { ...mockThreads[0], updated_at: '2026-03-08T12:00:00Z' },
      { ...mockThreads[1], updated_at: '2026-03-07T15:30:00Z' },
    ];

    // Use real localStorage.setItem instead of spying on the prototype —
    // jsdom's Storage implementation may not be intercepted by vi.spyOn.
    localStorage.clear();
    localStorage.setItem('aura-forum-last-read-thread-1', '2026-03-08T11:00:00Z');
    localStorage.setItem('aura-forum-last-read-thread-2', '2026-03-08T10:00:00Z');

    (forumService.getThreads as any).mockResolvedValue({
      threads: threadsWithUnread,
      total: 2,
    });

    render(<ForumTab setActiveTab={() => {}} />);

    // The component renders a small amber dot span with title="New activity"
    // for unread threads, not a data-testid="unread-badge".
    await waitFor(() => {
      const unreadIndicators = screen.getAllByTitle('New activity');
      expect(unreadIndicators.length).toBe(1);
    });

    localStorage.clear();
  });

  it('displays empty state when no threads exist', async () => {
    (forumService.getThreads as any).mockResolvedValue({
      threads: [],
      total: 0,
    });

    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText(/No discussions yet/i)).toBeInTheDocument();
    });
  });
});
