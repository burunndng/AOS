/**
 * ForumTab Integration Tests
 * Tests: thread listing, creation, search, filtering, pagination
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ForumTab from '../../tabs/ForumTab';
import * as forumService from '../../../services/forumService';
import * as authService from '../../../services/authService';

// Mock dependencies
vi.mock('../../../services/forumService');
vi.mock('../../../services/authService');
vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-123', email: 'test@example.com', isAdmin: false },
    isAuthenticated: true,
  }),
}));

describe('ForumTab', () => {
  const mockThreads = [
    {
      id: 'thread-1',
      title: 'Getting Started with AOS',
      description: 'How do I begin my integral practice?',
      category: 'practice-sharing',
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
      category: 'insights',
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
    (forumService.getThreads as any).mockResolvedValue({
      threads: mockThreads,
      total: 2,
    });
    (forumService.getTrendingThreads as any).mockResolvedValue(mockThreads);
    (forumService.searchThreads as any).mockResolvedValue(mockThreads);
    (forumService.getThread as any).mockResolvedValue({
      ...mockThreads[0],
      posts: [],
    });
    (forumService.getPostReactions as any).mockResolvedValue(new Map());
    (forumService.getForumStats as any).mockResolvedValue({
      totalThreads: 2,
      totalPosts: 17,
      categories: { 'practice-sharing': 1, insights: 1 },
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders forum threads list', async () => {
    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
      expect(screen.getByText('Shadow Work Breakthrough')).toBeInTheDocument();
    });
  });

  it('displays thread metadata (replies, views)', async () => {
    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      // Thread 1: 5 replies, 42 views
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('42')).toBeInTheDocument();
      // Thread 2: 12 replies, 89 views
      expect(screen.getByText('12')).toBeInTheDocument();
      expect(screen.getByText('89')).toBeInTheDocument();
    });
  });

  it('filters threads by category', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    // Click the Insights category filter (label-based)
    const insightsFilter = await screen.findByRole('button', { name: /insights/i });
    await user.click(insightsFilter);

    await waitFor(() => {
      expect(forumService.getThreads).toHaveBeenCalledWith('insights', expect.any(Object));
    });
  });

  it('searches threads by title/description', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    const searchInput = await screen.findByPlaceholderText(/search discussions/i);
    await user.type(searchInput, 'shadow');

    // Debounced search — wait for searchThreads to be called
    await waitFor(() => {
      expect(forumService.searchThreads).toHaveBeenCalledWith('shadow', undefined);
    });
  });

  it('sorts by trending (most recent engagement)', async () => {
    const user = userEvent.setup();
    render(<ForumTab setActiveTab={() => {}} />);

    const sortButton = await screen.findByRole('button', { name: /trending/i });
    await user.click(sortButton);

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

    // ThreadView modal should open
    await waitFor(() => {
      expect(screen.getByText(/add your reply/i)).toBeInTheDocument();
    });
  });

  it('handles pagination', async () => {
    const user = userEvent.setup();
    (forumService.getThreads as any).mockResolvedValueOnce({
      threads: mockThreads,
      total: 50, // 3 pages
    });

    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Getting Started with AOS')).toBeInTheDocument();
    });

    // Click Load More (next page)
    const loadMoreButton = screen.getByRole('button', { name: /load more/i });
    await user.click(loadMoreButton);

    await waitFor(() => {
      expect(forumService.getThreads).toHaveBeenCalledWith(
        undefined,
        expect.objectContaining({ offset: 20 })
      );
    });
  });

  it('handles error state gracefully', async () => {
    (forumService.getThreads as any).mockRejectedValue(new Error('Network error'));

    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText(/could not load threads/i)).toBeInTheDocument();
    });
  });

  it('shows unread indicator for threads with new activity', async () => {
    // Mark thread-1 as read (last read after its updated_at)
    localStorage.setItem('aura-forum-last-read-thread-1', '2026-03-08T12:00:00Z');
    // thread-2 was never read → unread indicator

    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      const unreadIndicators = screen.getAllByTitle('New activity');
      expect(unreadIndicators.length).toBe(1);
    });
  });

  it('displays empty state when no threads exist', async () => {
    (forumService.getThreads as any).mockResolvedValueOnce({
      threads: [],
      total: 0,
    });

    render(<ForumTab setActiveTab={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText(/no discussions yet/i)).toBeInTheDocument();
    });
  });
});
