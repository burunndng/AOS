/**
 * SomaticGeneratorWizard Smoke Tests
 *
 * Smoke-level coverage: renders without crash, define step visible,
 * close callback fires on user interaction.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../utils/test-utils';
import SomaticGeneratorWizard from '@/components/wizards/SomaticGeneratorWizard';

// ---------------------------------------------------------------------------
// Browser API stubs (jsdom does not implement AudioContext)
// ---------------------------------------------------------------------------

class MockAudioContext {
  createBuffer = vi.fn();
  createBufferSource = vi.fn(() => ({ connect: vi.fn(), start: vi.fn(), stop: vi.fn(), disconnect: vi.fn() }));
  createGain = vi.fn(() => ({ connect: vi.fn(), gain: { value: 1 } }));
  destination = {};
  sampleRate = 24000;
  state = 'running';
  resume = vi.fn().mockResolvedValue(undefined);
  suspend = vi.fn().mockResolvedValue(undefined);
}
Object.defineProperty(window, 'AudioContext', { value: MockAudioContext, writable: true });
Object.defineProperty(window, 'webkitAudioContext', { value: MockAudioContext, writable: true });

// ---------------------------------------------------------------------------
// Service mocks
// ---------------------------------------------------------------------------

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
}));

vi.mock('@/services/somaticPracticeService', () => ({
  generateSomaticScript: vi.fn().mockResolvedValue({
    id: 'mock-practice',
    title: 'Mock Somatic Practice',
    practiceType: 'Breathwork',
    duration: 10,
    script: 'Begin by breathing deeply...',
    safetyLevel: 'strong',
  }),
  validatePracticeContent: vi.fn().mockResolvedValue({ warnings: [], isValid: true }),
}));

vi.mock('@/services/geminiAudioService', () => ({
  generateAudioWithGemini: vi.fn().mockResolvedValue(null),
  arrayBufferToBase64: vi.fn().mockReturnValue(''),
  base64ToArrayBuffer: vi.fn().mockReturnValue(new ArrayBuffer(0)),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' } }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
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

describe('SomaticGeneratorWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing and shows the wizard title', () => {
    render(<SomaticGeneratorWizard {...defaultProps} />);

    expect(screen.getByText('Somatic Practice Generator')).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();
    render(<SomaticGeneratorWizard {...defaultProps} onClose={onClose} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the Generate button on the define step', () => {
    render(<SomaticGeneratorWizard {...defaultProps} />);

    expect(screen.getByRole('button', { name: /generate/i })).toBeInTheDocument();
  });
});
