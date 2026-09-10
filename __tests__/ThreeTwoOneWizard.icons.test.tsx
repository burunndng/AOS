import fs from 'node:fs';
import { describe, it, expect } from 'vitest';

const SRC = 'components/wizards/ThreeTwoOneWizard.tsx';
const src = () => fs.readFileSync(SRC, 'utf8');

describe('ThreeTwoOneWizard — no Lucide (321-P0-1)', () => {
  it('has no lucide imports', () => {
    const s = src();
    expect(s).not.toMatch(/from 'lucide-react'/);
    expect(s).not.toMatch(/lucide-react/);
  });

  it('uses sacred geometry replacements', () => {
    const s = src();
    expect(s).toMatch(/ThirdEyeIcon/);
    expect(s).toMatch(/EchoSphereIcon/);
    expect(s).toMatch(/SenseMandalaIcon/);
    expect(s).toMatch(/AOSReject/);
    expect(s).toMatch(/AegisIcon/);
    expect(s).toMatch(/EngramArchiveIcon/);
  });

  it('has no dead Lucide names left', () => {
    const s = src();
    for (const name of ['<Eye', '<Ear', '<Hand', '<Save', '<Info', 'AlertTriangle', 'ChevronRight', 'Loader2']) {
      expect(s).not.toContain(name);
    }
  });
});
