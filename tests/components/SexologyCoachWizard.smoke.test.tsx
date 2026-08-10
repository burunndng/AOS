/**
 * SexologyCoachWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, age gate visible,
 * Continue + Close callbacks behave.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import SexologyCoachWizard from '@/components/wizards/SexologyCoachWizard';

// ---------------------------------------------------------------------------
// Context & service mocks
// ---------------------------------------------------------------------------

vi.mock('@/hooks/useSubscription', () => ({
  useSubscription: () => ({
    isProOrAbove: true,
    isPremiumWizard: () => false,
    subscription: null,
  }),
}));

vi.mock('@/services/sexologyCoachService', () => ({
  callScarlettVex: vi.fn().mockResolvedValue({ success: true, text: 'Hello.' }),
}));

vi.mock('@/../.claude/lib/storageManager.ts', () => ({
  StorageManager: {
    getUntyped: vi.fn().mockReturnValue(null),
    setUntyped: vi.fn(),
    delete: vi.fn(),
  },
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  userId: 'test-user',
};

describe('SexologyCoachWizard', () => {
  beforeEach(() => {
    localStorage.clear();
    if (!Element.prototype.scrollIntoView) {
      Element.prototype.scrollIntoView = vi.fn();
    }
  });

  it('renders without crashing and shows the age gate', () => {
    render(<SexologyCoachWizard {...defaultProps} />);
    expect(screen.getByText(/Scarlett Vex/i)).toBeTruthy();
    expect(screen.getByText(/18\+ Only/i)).toBeTruthy();
  });

  it('reveals the chat after passing the age gate', () => {
    render(<SexologyCoachWizard {...defaultProps} />);
    fireEvent.click(screen.getByText(/I understand · Continue/i));
    expect(screen.getByPlaceholderText('Speak freely…')).toBeTruthy();
  });

  it('fires onClose from the age gate Close button', () => {
    const onClose = vi.fn();
    render(<SexologyCoachWizard {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalled();
  });
});
