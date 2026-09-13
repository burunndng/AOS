import fs from 'node:fs';
import { describe, it, expect } from 'vitest';

describe('DashboardTab foyer hierarchy (DB-P0-1, DB-P1-1, DB-P1-2)', () => {
  const s = fs.readFileSync('components/tabs/DashboardTab.tsx', 'utf8');

  it('has no lucide FileText import', () => {
    expect(s).not.toMatch(/lucide-react/);
    expect(s).not.toMatch(/FileText/);
  });

  it('uses sacred SealedDocumentIcon', () => {
    expect(s).toMatch(/SealedDocumentIcon/);
  });

  it('primary CTA keeps btn-luminous', () => {
    expect(s).toMatch(/btn-luminous/);
  });

  it('secondary Browse is ghost (transparent border)', () => {
    expect(s).toMatch(/bg-transparent/);
    expect(s).toMatch(/border-slate-700\/50/);
  });

  it('AQAL heading is demoted to text-2xl light', () => {
    expect(s).toMatch(/text-2xl font-light tracking-wide text-stone-200/);
  });

  it('AQAL section is wrapped in card container', () => {
    expect(s).toMatch(/bg-stone-900\/30/);
    expect(s).toMatch(/border-stone-800\/50/);
  });

  it('decorative Merkaba has aria-hidden', () => {
    expect(s).toMatch(/aria-hidden="true"/);
  });
});
