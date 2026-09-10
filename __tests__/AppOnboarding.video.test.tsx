import fs from 'node:fs';
import { describe, it, expect } from 'vitest';

const SRC = 'components/shared/AppOnboarding.tsx';
const src = () => fs.readFileSync(SRC, 'utf8');

describe('AppOnboarding video hardening (AO-P0-2)', () => {
  it('showcase video is not catbox.moe', () => {
    expect(src()).not.toMatch(/catbox\.moe/);
  });

  it('video has poster + onError fallback affordance', () => {
    const s = src();
    expect(s).toMatch(/poster/);
    expect(s).toMatch(/onError/);
  });

  it('video URL is env-overridable', () => {
    expect(src()).toMatch(/VITE_SHOWCASE_VIDEO_URL/);
  });
});

describe('IntakeSlide nav + freeText (AO-P1-1, AO-P1-2)', () => {
  it('has a Back affordance inside the intake flow', () => {
    expect(src()).toMatch(/← Back/);
  });

  it('freeText textarea has maxLength + aria-live count', () => {
    const s = src();
    expect(s).toMatch(/maxLength/);
    expect(s).toMatch(/aria-live/);
  });
});
