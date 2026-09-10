import fs from 'node:fs';
import { describe, it, expect } from 'vitest';

const SRC = 'components/wizards/ShadowJournalingWizard.tsx';
const src = () => fs.readFileSync(SRC, 'utf8');

describe('ShadowJournalingWizard contemplative loading (SJ-P1-3)', () => {
  it('names the reflection process and reassures the draft is safe', () => {
    const s = src();
    expect(s).toMatch(/Holding your words/);
    expect(s).toMatch(/weaving a reflection/);
    expect(s).toMatch(/draft is safe/);
  });

  it('uses breathing sacred geometry with a polite live region', () => {
    const s = src();
    expect(s).toMatch(/NigredoIcon/);
    expect(s).toMatch(/animate-pulse/);
    expect(s).toMatch(/aria-live="polite"/);
  });

  it('does not use a harsh Lucide loader in this ritual', () => {
    expect(src()).not.toMatch(/Loader2/);
  });
});
