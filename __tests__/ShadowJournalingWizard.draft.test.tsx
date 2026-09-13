/**
 * @vitest-environment jsdom
 */
import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import DraftStatus from '../components/shared/DraftStatus';

const SRC = 'components/wizards/ShadowJournalingWizard.tsx';
const src = () => fs.readFileSync(SRC, 'utf8');

describe('DraftStatus component (SJ-P1-1)', () => {
  it('renders nothing when there is no save yet', () => {
    const { container } = render(<DraftStatus lastSavedAt={null} />);
    expect(container.textContent).toBe('');
  });

  it('shows a polite live-region "Draft saved" affordance after save', () => {
    render(<DraftStatus lastSavedAt={new Date('2026-09-10T12:04:00').toISOString()} />);
    expect(screen.getByText(/Draft saved/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('uses sacred geometry, not Lucide', () => {
    const s = fs.readFileSync('components/shared/DraftStatus.tsx', 'utf8');
    expect(s).not.toMatch(/lucide-react/);
    expect(s).toMatch(/AOSConfirm/);
  });
});

describe('ShadowJournalingWizard draft wiring (SJ-P1-1)', () => {
  it('imports and renders DraftStatus', () => {
    const s = src();
    expect(s).toMatch(/import DraftStatus/);
    expect(s).toMatch(/<DraftStatus/);
  });

  it('tracks lastSavedAt alongside updateDraft', () => {
    const s = src();
    expect(s).toMatch(/lastSavedAt/);
    expect(s).toMatch(/setLastSavedAt/);
  });
});
