/**
 * JhanaTracker Smoke Tests
 *
 * Smoke-level coverage: renders without crash, guide mode visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import JhanaTracker from '@/components/wizards/JhanaTracker';

// ---------------------------------------------------------------------------
// Component mocks
// ---------------------------------------------------------------------------

// JhanaSpiralVisualizer3D uses Three.js/WebGL — stub it for jsdom
vi.mock('@/components/visualizations/JhanaSpiralVisualizer3D', () => ({
  default: () => <div data-testid="jhana-spiral-stub" />,
}));

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const defaultProps = {
  onClose: vi.fn(),
  onSave: vi.fn(),
  insightContext: null,
  markInsightAsAddressed: vi.fn(),
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('JhanaTracker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the Jhana/Samadhi Guide heading', () => {
    render(<JhanaTracker {...defaultProps} />);

    expect(screen.getByText('Jhana/Samadhi Guide')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<JhanaTracker {...defaultProps} onClose={onClose} />);

    // The close button has no accessible name (X icon only) — it is the first button in the header
    const buttons = screen.getAllByRole('button');
    const closeBtn = buttons[0];
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the 3D visualizer stub and jhana level info on initial render', () => {
    render(<JhanaTracker {...defaultProps} />);

    expect(screen.getByTestId('jhana-spiral-stub')).toBeInTheDocument();
    // Default selected jhana is "1st Jhana"
    expect(screen.getByText('1st Jhana')).toBeInTheDocument();
  });
});
