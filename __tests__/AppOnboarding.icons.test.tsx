import fs from 'node:fs';
import { describe, it, expect } from 'vitest';

describe('AppOnboarding — no Lucide (AO-P0-1)', () => {
  it('has no lucide imports', () => {
    const src = fs.readFileSync('components/shared/AppOnboarding.tsx', 'utf8');
    expect(src).not.toMatch(/from 'lucide-react'/);
    expect(src).not.toMatch(/lucide-react/);
  });

  it('uses sacred geometry replacements', () => {
    const src = fs.readFileSync('components/shared/AppOnboarding.tsx', 'utf8');
    expect(src).toMatch(/AOSArrow/);
    expect(src).toMatch(/AOSConfirm/);
    expect(src).toMatch(/SeedOfLifeIcon/);
  });
});
