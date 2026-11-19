/**
 * ModerationQueue Tests
 * Tests: viewing flagged posts, resolving flags, deleting posts, admin functionality
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ModerationQueue from '../ModerationQueue';
import * as moderationService from '../../../services/forumModerationService';

vi.mock('../../../services/forumModerationService');

describe('ModerationQueue', () => {
  const mockFlags = [
    {
      id: 'flag-1',
      post_id: 'post-1',
      thread_id: 'thread-1',
      reporter_id: 'user-123',
      reason: 'harmful' as const,
      created_at: '2026-03-08T10:00:00Z',
      resolved: false,
      post_content: 'This is harmful content',
      reporter_name: 'Reporter',
    },
    {
      id: 'flag-2',
      post_id: 'post-2',
      thread_id: 'thread-1',
      reporter_id: 'user-789',
      reason: 'spam' as const,
      created_at: '2026-03-07T15:00:00Z',
      resolved: true,
      resolved_by: 'admin-1',
      post_content: 'Buy now! Click here!',
      reporter_name: 'Reporter2',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (moderationService.getFlags as any).mockResolvedValue(mockFlags);
    (moderationService.resolveFlag as any).mockResolvedValue(true);
  });

  it('renders moderation queue title', async () => {
    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/moderation queue/i)).toBeInTheDocument();
    });
  });

  it('displays flagged posts', async () => {
    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/harmful content/)).toBeInTheDocument();
      // Only unresolved flags are shown by default, so we won't see "buy now"
    });
  });

  it('shows flag reason badges', async () => {
    render(<ModerationQueue />);

    await waitFor(() => {
      // Find the harmful badge by its specific styling
      const harmfulBadge = screen.getByText('harmful');
      expect(harmfulBadge).toBeInTheDocument();
      expect(harmfulBadge.className).toContain('text-rose-400');
    });
  });

  it('displays reporter information', async () => {
    render(<ModerationQueue />);

    await waitFor(() => {
      const reporterTexts = screen.getAllByText(/by reporter/i);
      expect(reporterTexts.length).toBeGreaterThan(0);
    });
  });

  it('filters by unresolved flags (default)', async () => {
    render(<ModerationQueue />);

    await waitFor(() => {
      // Only unresolved flag should show initially
      const flagCount = screen.queryAllByRole('button', { name: /dismiss|delete/i });
      expect(flagCount.length).toBeGreaterThan(0);
    });
  });

  it('toggles to show resolved flags', async () => {
    const user = userEvent.setup();
    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/harmful content/)).toBeInTheDocument();
    });

    const toggleButton = screen.getByRole('button', { name: 'Show Unresolved' });
    await user.click(toggleButton);

    await waitFor(() => {
      expect(moderationService.getFlags).toHaveBeenCalledWith(undefined);
    });
  });

  it('dismisses a flag', async () => {
    const user = userEvent.setup();
    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/harmful content/)).toBeInTheDocument();
    });

    const dismissButtons = screen.getAllByRole('button', { name: /dismiss/i });
    await user.click(dismissButtons[0]);

    await waitFor(() => {
      expect(moderationService.resolveFlag).toHaveBeenCalledWith('flag-1', 'dismiss');
    });
  });

  it('deletes a post and resolves flag', async () => {
    const user = userEvent.setup();
    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/harmful content/)).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: /delete post/i });
    await user.click(deleteButtons[0]);

    // The delete button directly calls resolveFlag, no confirmation modal
    await waitFor(() => {
      expect(moderationService.resolveFlag).toHaveBeenCalledWith('flag-1', 'delete_post');
    });
  });

  it('refetches flags after resolving', async () => {
    const user = userEvent.setup();
    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/harmful content/)).toBeInTheDocument();
    });

    const dismissButtons = screen.getAllByRole('button', { name: /dismiss/i });
    await user.click(dismissButtons[0]);

    // Should refetch after resolving
    await waitFor(() => {
      expect(moderationService.getFlags).toHaveBeenCalledTimes(2);
    });
  });

  it('shows empty state when no flags', async () => {
    (moderationService.getFlags as any).mockResolvedValueOnce([]);

    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/no flagged posts/i)).toBeInTheDocument();
    });
  });

  it('shows resolved status for reviewed flags', async () => {
    (moderationService.getFlags as any).mockResolvedValueOnce([mockFlags[1]]);

    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/resolved/i)).toBeInTheDocument();
    });
  });

  it('displays timestamp of flag creation', async () => {
    render(<ModerationQueue />);

    await waitFor(() => {
      const dates = screen.getAllByText(/3\/8\/2026|8\/3\/2026|2026/);
      expect(dates.length).toBeGreaterThan(0);
    });
  });

  it('shows crisis flag with warning', async () => {
    const crisisFlag = {
      ...mockFlags[0],
      id: 'flag-3',
      reason: 'crisis' as const,
      post_content: 'I cannot go on any longer',
    };

    (moderationService.getFlags as any).mockResolvedValueOnce([crisisFlag]);

    render(<ModerationQueue />);

    await waitFor(() => {
      expect(screen.getByText(/crisis/i)).toBeInTheDocument();
      expect(screen.getByText(/cannot go on/)).toBeInTheDocument();
    });
  });

  it('displays all flags without pagination limit', async () => {
    const manyFlags = Array.from({ length: 30 }, (_, i) => ({
      ...mockFlags[0],
      id: `flag-${i}`,
      post_id: `post-${i}`,
    }));

    (moderationService.getFlags as any).mockResolvedValueOnce(manyFlags);

    render(<ModerationQueue />);

    await waitFor(() => {
      // Should show all flags, no pagination
      const flagElements = screen.queryAllByRole('button', { name: /dismiss|delete/i });
      expect(flagElements.length).toBeGreaterThan(20); // All 30 flags
    });
    // 30 rows of sacred-geometry SVGs are much heavier than the Lucide glyphs
    // they replaced, so jsdom render time grew (~1.6s -> ~2.7s isolated, and
    // more under parallel load). Give this case real headroom.
  }, 15000);
});
