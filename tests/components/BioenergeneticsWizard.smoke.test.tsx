/**
 * BioenergeneticsWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, menu visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BioenergeneticsWizard from '@/components/wizards/BioenergeneticsWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/services/bioenergeneticsSessionService', () => ({
  saveBioenergeneticsSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/../.claude/lib/storageManager.ts', () => ({
  StorageManager: {
    getUntyped: vi.fn().mockReturnValue(null),
    setUntyped: vi.fn(),
    delete: vi.fn(),
  },
}));

// Stub the dynamic import of bioenergetics data
vi.mock('@/data/bioenergeneticsLibrary', () => ({
  bioenergeneticsPractices: [],
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  onSessionSave: vi.fn(),
  insightContext: null,
  markInsightAsAddressed: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('BioenergeneticsWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the Bioenergetics heading', async () => {
    render(<BioenergeneticsWizard {...defaultProps} />);

    // While data loads it shows a loading spinner; after load the menu renders.
    // The heading "Bioenergetics & Breathing" comes from BioenergeneticsMenu.
    // We wait for the loading state to resolve by checking either state.
    const heading = await screen.findByText(/Bioenergetics/i);
    expect(heading).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    render(<BioenergeneticsWizard {...defaultProps} onClose={onClose} />);

    const closeBtn = await screen.findByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
