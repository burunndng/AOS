/**
 * GateScreen Smoke Tests
 *
 * Smoke-level coverage of the first-open access gate:
 * - Happy path: click skips the ceremony, prefilled code submits, grant fires.
 * - Error path: a wrong code shows the denied message and clears the input.
 *
 * Heavy visual layers (WebGL seed, Pixi dust, R3F merkaba) and gsap are mocked;
 * the canvas 2D context and Audio are stubbed for jsdom.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import GateScreen from '@/components/GateScreen';

// ---------------------------------------------------------------------------
// Visual layer mocks — smoke tests cover gate logic, not renderers
// ---------------------------------------------------------------------------

vi.mock('@/components/visualizations/GateSeedOfLife3D', () => ({ default: () => null }));
vi.mock('@/components/visualizations/GateDust', () => ({ default: () => null }));
vi.mock('@/components/visualizations/GateMerkaba', () => ({ default: () => null }));

// gsap: run .call() immediately so the grant callback fires without the 3.8s wait
vi.mock('gsap', () => ({
  gsap: {
    timeline: () => ({
      to() { return this; },
      call(fn: () => void) { fn(); return this; },
      kill() {},
    }),
  },
}));

// ---------------------------------------------------------------------------
// jsdom stubs
// ---------------------------------------------------------------------------

const gradientStub = { addColorStop: vi.fn() };

const ctx2dStub = {
  clearRect: vi.fn(),
  fillRect: vi.fn(),
  setTransform: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  closePath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  fill: vi.fn(),
  arc: vi.fn(),
  ellipse: vi.fn(),
  createRadialGradient: vi.fn(() => gradientStub),
  createLinearGradient: vi.fn(() => gradientStub),
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  shadowBlur: 0,
  shadowColor: '',
};

class MockAudio {
  loop = false;
  volume = 1;
  src = '';
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
}

beforeEach(() => {
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx2dStub as unknown as CanvasRenderingContext2D
  );
  vi.stubGlobal('Audio', MockAudio);
  // Short, deterministic rays so the skip path reaches the input quickly
  vi.spyOn(Math, 'random').mockReturnValue(0);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('GateScreen', () => {
  it('happy path: skip ceremony, prefilled code grants access', async () => {
    const onAccessGranted = vi.fn();
    render(<GateScreen onAccessGranted={onAccessGranted} />);

    // Click anywhere to skip the ceremonial draw
    fireEvent.click(screen.getByRole('dialog'));

    const input = await screen.findByLabelText('Access code', {}, { timeout: 8000 });
    expect(input).toHaveValue('enter');

    const form = input.closest('form');
    expect(form).not.toBeNull();
    fireEvent.submit(form!);

    await waitFor(() => expect(onAccessGranted).toHaveBeenCalledTimes(1));
  });

  it('error path: wrong code shows denied message and clears input', async () => {
    const onAccessGranted = vi.fn();
    render(<GateScreen onAccessGranted={onAccessGranted} />);

    fireEvent.click(screen.getByRole('dialog'));
    const input = await screen.findByLabelText('Access code', {}, { timeout: 8000 });

    fireEvent.change(input, { target: { value: 'wrong' } });
    fireEvent.submit(input.closest('form')!);

    expect(await screen.findByText(/access code not recognized/i)).toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onAccessGranted).not.toHaveBeenCalled();
  });
});
