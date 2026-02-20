/**
 * DynamicWorkoutArchitectWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, blueprint step visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DynamicWorkoutArchitectWizard from '@/components/wizards/DynamicWorkoutArchitectWizard';

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/services/dynamicWorkoutArchitectService', () => ({
  generateDynamicWorkout: vi.fn().mockResolvedValue({
    id: 'mock-program',
    title: 'Mock Workout',
    date: new Date().toISOString(),
    summary: 'A mock workout plan',
    workouts: [],
  }),
}));

vi.mock('@/services/planExportUtils', () => ({
  formatWorkoutProgramAsText: vi.fn().mockReturnValue(''),
  downloadAsFile: vi.fn(),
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

describe('DynamicWorkoutArchitectWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the wizard title', () => {
    render(<DynamicWorkoutArchitectWizard {...defaultProps} />);

    expect(screen.getByText('Dynamic Workout Architect')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<DynamicWorkoutArchitectWizard {...defaultProps} onClose={onClose} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the welcome text on the initial blueprint step', () => {
    render(<DynamicWorkoutArchitectWizard {...defaultProps} />);

    expect(screen.getByText(/Welcome to the Dynamic Workout Architect/i)).toBeInTheDocument();
  });
});
