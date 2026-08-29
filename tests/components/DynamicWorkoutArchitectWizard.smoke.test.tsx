/**
 * DynamicWorkoutArchitectWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, INTAKE step visible first,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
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

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/shared/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn() }),
  ToastProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/hooks/useWizardDraft', () => ({
  useWizardDraft: () => [{
    userGoals: '',
    intensity: 'moderate',
    duration: '45',
    equipment: ['bodyweight', 'dumbbells'],
    experienceLevel: 'intermediate',
    focusAreas: ['full-body'],
    bodyAwareness: '',
    injuries: '',
    preferences: '',
    isWeeklyProgram: false,
    intakeEnergyLevel: 3,
    intakeSorenessLevel: 1,
    intakeBodyReflection: '',
    reflection: '',
    reflectionAdjustments: '',
  }, vi.fn(), vi.fn(), vi.fn()],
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

  it('shows the somatic check-in on the initial intake step', () => {
    render(<DynamicWorkoutArchitectWizard {...defaultProps} />);

    expect(screen.getByText(/How Does Your Body Feel Today/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Begin Blueprint/i })).toBeInTheDocument();
  });
});
