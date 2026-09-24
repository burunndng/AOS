const MOBILE_BREAKPOINT = 640;
const DESKTOP_MIN_DPR = 1.5;
const MOBILE_MIN_DPR = 1.25;
const DESKTOP_MAX_DPR = 3;
const MOBILE_MAX_DPR = 2;

/**
 * Shared high-DPI policy for the gate's stacked renderers.
 * A small supersampling floor keeps hairlines smooth on standard-DPI displays,
 * while the caps prevent 3×/4× screens from creating unnecessarily large buffers.
 */
export function getGateRenderDpr(): number {
  if (typeof window === 'undefined') return 1;

  const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
  const nativeDpr = Math.max(1, window.devicePixelRatio || 1);
  const minDpr = isMobile ? MOBILE_MIN_DPR : DESKTOP_MIN_DPR;
  const maxDpr = isMobile ? MOBILE_MAX_DPR : DESKTOP_MAX_DPR;

  return Math.min(Math.max(nativeDpr, minDpr), maxDpr);
}
