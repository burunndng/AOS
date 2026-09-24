import { afterEach, describe, expect, it } from 'vitest';
import { getGateRenderDpr } from '@/components/visualizations/renderQuality';

const originalDevicePixelRatio = window.devicePixelRatio;
const originalInnerWidth = window.innerWidth;

function setViewport(innerWidth: number, devicePixelRatio: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: innerWidth,
  });
  Object.defineProperty(window, 'devicePixelRatio', {
    configurable: true,
    value: devicePixelRatio,
  });
}

afterEach(() => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: originalInnerWidth,
  });
  Object.defineProperty(window, 'devicePixelRatio', {
    configurable: true,
    value: originalDevicePixelRatio,
  });
});

describe('getGateRenderDpr', () => {
  it('raises a low desktop DPR to the desktop minimum', () => {
    setViewport(1024, 1);

    expect(getGateRenderDpr()).toBe(1.5);
  });

  it('keeps a supported desktop DPR without unnecessary scaling', () => {
    setViewport(1024, 2);

    expect(getGateRenderDpr()).toBe(2);
  });

  it('applies the mobile minimum and cap', () => {
    setViewport(375, 1);
    expect(getGateRenderDpr()).toBe(1.25);

    setViewport(375, 3);
    expect(getGateRenderDpr()).toBe(2);
  });
});
