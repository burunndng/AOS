import fs from 'node:fs';
import { describe, it, expect } from 'vitest';

const SRC = 'components/wizards/ShadowJournalingWizard.tsx';
const src = () => fs.readFileSync(SRC, 'utf8');

describe('ShadowJournalingWizard — no Lucide (SJ-P0-1)', () => {
  it('has no lucide imports', () => {
    const s = src();
    expect(s).not.toMatch(/from 'lucide-react'/);
    expect(s).not.toMatch(/lucide-react/);
  });

  it('uses sacred geometry replacements', () => {
    const s = src();
    expect(s).toMatch(/CelestialRoseIcon/);
    expect(s).toMatch(/EngramArchiveIcon/);
  });

  it('has no dead BookOpen/ArrowLeft/ArrowRight imports', () => {
    const s = src();
    expect(s).not.toMatch(/BookOpen/);
    expect(s).not.toMatch(/ArrowLeft/);
    expect(s).not.toMatch(/ArrowRight/);
  });
});
