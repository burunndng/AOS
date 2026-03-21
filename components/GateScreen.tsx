import React, { useEffect, useRef, useState, useCallback, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import AethonGatewayIcon from './visualizations/SacredGeometryIcons/AethonGatewayIcon';

const GateSeedOfLife3D = lazy(() => import('./visualizations/GateSeedOfLife3D'));
const GateDust = lazy(() => import('./visualizations/GateDust'));

// ── Configuration ──────────────────────────────────────────────────────────
const CORRECT_CODE = 'enter';
const AMBIENT_TRACK = 'https://files.catbox.moe/kbn0ap.mp3';
const FADE_INITIAL_VOLUME = 0.35;
const FADE_DURATION_MS = 800;
const FADE_INTERVAL_MS = 40;
const FADE_STEP = FADE_INITIAL_VOLUME / (FADE_DURATION_MS / FADE_INTERVAL_MS);

const DRAW_FRAMES = 200;      // ~3.3s at 60fps — octagram drawing duration
const HOLD_FRAMES = 20;       // ~0.3s pause before rays spawn
const DISSOLVE_FRAMES = 360;  // ~6s at 60fps — four-phase sacred geometry dissolution
const PARALLAX_PX = 8;        // max mouse-parallax offset in pixels
const IDLE_THROTTLE = 1;      // render every frame for smooth shimmer (was 3)
const OCTAGRAM_SCALE = 0.16;  // radius as fraction of min(W,H)
const OCTAGRAM_Y_OFFSET = 0.44; // vertical center as fraction of height
const RAYS_PER_VERTEX = 4;
const RAYS_FROM_CENTER = 10;
const RAY_SPREAD = 1.3;       // radians of angular spread per vertex ray

// ── Canonical Gold Palette (Tier 1: structural) ────────────────────────────
const GOLD = {
  DARK: { r: 210, g: 185, b: 115 },    // structure, shadows
  MID: { r: 220, g: 195, b: 130 },     // primary strokes, glows
  LIGHT: { r: 240, g: 225, b: 165 },   // active edges, highlights
  WHITE: { r: 255, g: 248, b: 220 },   // glint, peak luminance
};

// Cool countertemperature for darks (Tier 1: structural)
const DARK_BG = { r: 4, g: 5, b: 12 };   // cool navy instead of pure black
const DARK_VIGNETTE_BASE = { r: 2, g: 3, b: 8 }; // barely-perceptible navy

// Deny tone base frequency (Tier 3: technical)
const DENY_TONE_START_HZ = 240; // raised from 160 for audibility

// Easing for organic octagram drawing — fast start, gentle end
const easeInOutSine = (x: number): number => -(Math.cos(Math.PI * x) - 1) / 2;

// ── Types ──────────────────────────────────────────────────────────────────
interface GateScreenProps {
  onAccessGranted: () => void;
}

type Phase = 'animating' | 'input' | 'strobing' | 'granted';

// ── Component ──────────────────────────────────────────────────────────────
export default function GateScreen({ onAccessGranted }: GateScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const transitionedRef = useRef(false);
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const frameControl = useRef({ frame: 0, skip: false });
  const dimRef = useRef({ pulse: 1.0, scale: 1.0 }); // Tier 2: interpolated dimming
  const errorFlashRef = useRef({ active: false, frame: 0 }); // Tier 1: error feedback
  const dissolveRef = useRef({ active: false, frame: 0 }); // dissolution phase counter
  const dissolveSignalRef = useRef({ progress: 0 }); // shared signal for child components

  const [phase, setPhase] = useState<Phase>('animating');
  const [inputVal, setInputVal] = useState('');
  const [error, setError] = useState(false);

  // Keep phase accessible in animation closure
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // ── Reduced motion: skip straight to input ──────────────────────────────
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frameControl.current.skip = true;
      setPhase('input');
    }
  }, []);

  // ── Mouse + touch tracking for parallax (lerped for smoothness) ─────────
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      mouse.current.targetX = (touch.clientX / window.innerWidth) * 2 - 1;
      mouse.current.targetY = (touch.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  // ── Audio: create on mount, autoplay with gesture fallback ──────────────
  useEffect(() => {
    const audio = new Audio(AMBIENT_TRACK);
    audio.loop = true;
    audio.volume = FADE_INITIAL_VOLUME;
    audioRef.current = audio;

    let started = false;

    const removeGesture = () => {
      document.removeEventListener('touchstart', onGesture);
      document.removeEventListener('click', onGesture);
      document.removeEventListener('keydown', onGesture);
    };

    const tryPlay = () => {
      if (started) return;
      audio.play().then(() => {
        started = true;
        removeGesture();
      }).catch(() => {});
    };

    const onGesture = () => tryPlay();

    tryPlay();

    document.addEventListener('touchstart', onGesture, { passive: true });
    document.addEventListener('click', onGesture);
    document.addEventListener('keydown', onGesture);

    return () => {
      removeGesture();
      audio.pause();
      audio.src = '';
      audio.load();
    };
  }, []);

  // ── Audio fade-out when access granted ──────────────────────────────────
  useEffect(() => {
    if (phase !== 'granted' || !audioRef.current) return;

    const audio = audioRef.current;
    const fadeOut = setInterval(() => {
      if (audio.volume > FADE_STEP) {
        audio.volume -= FADE_STEP;
      } else {
        audio.volume = 0;
        audio.pause();
        clearInterval(fadeOut);
      }
    }, FADE_INTERVAL_MS);

    return () => clearInterval(fadeOut);
  }, [phase]);

  // ── GSAP cinematic grant transition ─────────────────────────────────────
  useEffect(() => {
    if (phase !== 'granted') return;
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    // Kick off canvas-layer dissolution immediately
    dissolveRef.current = { active: true, frame: 0 };

    const tl = gsap.timeline();
    // Canvas fades out slowly after dissolution is well underway (~4 breathing phases)
    tl.to(canvas, { opacity: 0, duration: 2.0, ease: 'power1.inOut' }, 2.2)
      .to(root,   { opacity: 0, duration: 1.2, ease: 'power2.inOut' }, 4.2)
      .call(onAccessGranted, undefined, 5.5);

    return () => { tl.kill(); };
  }, [phase, onAccessGranted]);

  // ── Focus input when phase transitions to 'input' ──────────────────────
  useEffect(() => {
    if (phase === 'input') {
      const timer = setTimeout(() => inputRef.current?.focus(), 150);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // ── Cleanup pending timers and AudioContext on unmount ──────────────────
  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // ── Error deny sound via Web Audio (reuses single context) ──────────────
  const playDenyTone = useCallback(() => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ac = audioCtxRef.current;

      // Resume if suspended (required on mobile/Safari after tab switch)
      if (ac.state === 'suspended') {
        ac.resume();
      }

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.connect(gain);
      gain.connect(ac.destination);

      // Frequency sweep: ominous descent (raised for audibility on laptop speakers)
      osc.frequency.setValueAtTime(DENY_TONE_START_HZ, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ac.currentTime + 0.3);

      gain.gain.setValueAtTime(0.1, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.4);

      osc.start(ac.currentTime);
      osc.stop(ac.currentTime + 0.4);
    } catch {
      // Web Audio not available — silent fail
    }
  }, []);

  // ── Canvas animation ───────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    let rafId: number;
    const dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2x for perf

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', resize);
    resize();

    // ── Geometry helpers ──────────────────────────────────────
    const octoPts = (cx: number, cy: number, r: number, rotOffset = 0) => {
      return Array.from({ length: 8 }, (_, i) => {
        const a = (Math.PI / 4) * i - Math.PI / 2 + rotOffset;
        return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
      });
    };

    const octoEdges = (): [number, number][] => {
      const e: [number, number][] = [];
      for (let i = 0; i < 8; i++) e.push([i, (i + 2) % 8]); // star
      for (let i = 0; i < 8; i++) e.push([i, (i + 1) % 8]); // ring
      return e;
    };

    // ── Screen dimensions ─────────────────────────────────────
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // ── Ray class ─────────────────────────────────────────────
    class Ray {
      x: number; y: number; angle: number;
      speed: number; len = 0; maxLen: number; done = false;
      opacity: number; width: number;

      constructor(x: number, y: number, angle: number) {
        this.x = x; this.y = y; this.angle = angle;
        this.speed = Math.random() * 4 + 2;
        this.maxLen = Math.random() * Math.max(W(), H()) * 0.5 + 80;
        this.opacity = Math.random() * 0.4 + 0.15;
        // Tier 2, item 10: Third ray width for depth perception (70% thin, 22% mid, 8% thick)
        const r = Math.random();
        this.width = r < 0.7 ? 0.4 : r < 0.92 ? 0.8 : 1.2;
      }

      update() {
        if (this.len < this.maxLen) this.len += this.speed;
        else this.done = true;
      }

      drawIdle(c: CanvasRenderingContext2D, shimmer: number) {
        const ex = this.x + Math.cos(this.angle) * this.maxLen;
        const ey = this.y + Math.sin(this.angle) * this.maxLen;
        const a = this.opacity * shimmer * 0.6;
        const g = c.createLinearGradient(this.x, this.y, ex, ey);
        g.addColorStop(0, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},${a})`);
        g.addColorStop(0.5, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${a * 0.4})`);
        g.addColorStop(1, `rgba(${GOLD.WHITE.r},${GOLD.WHITE.g},${GOLD.WHITE.b},0)`);
        c.beginPath();
        c.moveTo(this.x, this.y);
        c.lineTo(ex, ey);
        c.strokeStyle = g;
        c.lineWidth = this.width;
        c.shadowBlur = 4; // Tier 2: raised from 3 (structural haze tier)
        c.shadowColor = `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.15)`;
        c.stroke();
        c.shadowBlur = 0;
      }

      draw(c: CanvasRenderingContext2D) {
        const ex = this.x + Math.cos(this.angle) * this.len;
        const ey = this.y + Math.sin(this.angle) * this.len;
        const g = c.createLinearGradient(this.x, this.y, ex, ey);
        g.addColorStop(0, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},${this.opacity})`);
        g.addColorStop(0.5, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${this.opacity * 0.5})`);
        g.addColorStop(1, `rgba(${GOLD.WHITE.r},${GOLD.WHITE.g},${GOLD.WHITE.b},0)`);
        c.beginPath();
        c.moveTo(this.x, this.y);
        c.lineTo(ex, ey);
        c.strokeStyle = g;
        c.lineWidth = this.width;
        c.shadowBlur = 10; // Tier 2: raised from 4 (active heat tier)
        c.shadowColor = `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.2)`;
        c.stroke();
        c.shadowBlur = 0;
      }

      drawDissolve(c: CanvasRenderingContext2D, progress: number) {
        const extendedLen = this.maxLen * (1 + progress * 2);
        const ex = this.x + Math.cos(this.angle) * extendedLen;
        const ey = this.y + Math.sin(this.angle) * extendedLen;
        const a = this.opacity * (1 - progress) * 0.8;
        if (a <= 0) return;
        const g = c.createLinearGradient(this.x, this.y, ex, ey);
        g.addColorStop(0, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},${a})`);
        g.addColorStop(0.5, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${a * 0.3})`);
        g.addColorStop(1, `rgba(${GOLD.WHITE.r},${GOLD.WHITE.g},${GOLD.WHITE.b},0)`);
        c.beginPath();
        c.moveTo(this.x, this.y);
        c.lineTo(ex, ey);
        c.strokeStyle = g;
        c.lineWidth = this.width;
        c.stroke();
      }
    }

    // ── Animation state ───────────────────────────────────────
    let rays: Ray[] = [];
    let raysSpawned = false;
    let idleFrame = 0;
    let holdFrame = 0;

    const edges = octoEdges();
    const totalEdges = edges.length;

    const animate = () => {
      // Skip-animation support
      if (frameControl.current.skip && frameControl.current.frame < DRAW_FRAMES) {
        frameControl.current.frame = DRAW_FRAMES;
      } else {
        frameControl.current.frame++;
      }

      // Lerp mouse for smooth parallax
      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.1;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.1;

      const frame = frameControl.current.frame;
      const baseCx = W() / 2;
      const baseCy = H() * OCTAGRAM_Y_OFFSET;
      const r = Math.min(W(), H()) * OCTAGRAM_SCALE;

      // Parallax offset
      const cx = baseCx + mouse.current.x * PARALLAX_PX;
      const cy = baseCy + mouse.current.y * PARALLAX_PX;

      // Phase-aware modulation
      const inInput = phaseRef.current === 'input';

      // ── Normal gentle fade (with cool countertemperature) ──────────────────
      // Granted phase: GSAP timeline handles canvas opacity/scale + root fade.
      ctx.fillStyle = `rgba(${DARK_VIGNETTE_BASE.r},${DARK_VIGNETTE_BASE.g},${DARK_VIGNETTE_BASE.b},0.08)`;
      ctx.fillRect(0, 0, W(), H());

      // ── Drawing phase ───────────────────────────────────────
      if (frame <= DRAW_FRAMES) {
        // Tier 2, item 8: Crisper draw-phase trail (increased alpha)
        ctx.fillStyle = `rgba(${DARK_VIGNETTE_BASE.r},${DARK_VIGNETTE_BASE.g},${DARK_VIGNETTE_BASE.b},0.11)`;
        ctx.fillRect(0, 0, W(), H());

        const pts = octoPts(cx, cy, r);
        const rawProgress = frame / DRAW_FRAMES;
        const progress = easeInOutSine(rawProgress);
        const eDone = Math.floor(progress * totalEdges);
        const frac = (progress * totalEdges) - eDone;

        ctx.save();

        for (let i = 0; i < eDone; i++) {
          const [a, b] = edges[i];
          const inner = i < 8;
          ctx.lineWidth = inner ? 1.0 : 0.7;
          ctx.strokeStyle = inner
            ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.8)`
            : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.5)`;
          ctx.shadowBlur = inner ? 10 : 5; // Tier 2: structural blur (4→5 for ring)
          ctx.shadowColor = inner
            ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.3)`
            : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.15)`;
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }

        if (eDone < totalEdges) {
          const [a, b] = edges[eDone];
          const ex = pts[a].x + (pts[b].x - pts[a].x) * frac;
          const ey = pts[a].y + (pts[b].y - pts[a].y) * frac;
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.95)`;
          ctx.shadowBlur = 8;
          ctx.shadowColor = `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.35)`;
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // Glint dot
          ctx.beginPath();
          ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${GOLD.WHITE.r},${GOLD.WHITE.g},${GOLD.WHITE.b},0.95)`;
          ctx.shadowBlur = 16;
          ctx.shadowColor = `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.6)`;
          ctx.fill();

          // Bloom halo behind glint
          ctx.beginPath();
          ctx.arc(ex, ey, 18, 0, Math.PI * 2);
          const halo = ctx.createRadialGradient(ex, ey, 0, ex, ey, 18);
          halo.addColorStop(0, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.2)`);
          halo.addColorStop(1, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0)`);
          ctx.fillStyle = halo;
          ctx.shadowBlur = 0;
          ctx.fill();
        }

        ctx.shadowBlur = 0;
        ctx.restore();

      } else {
        // ── Hold + rays + idle phase ──────────────────────────────
        holdFrame++;

        // Tier 1, item 4: Update error flash state
        if (errorFlashRef.current.active) {
          errorFlashRef.current.frame++;
          if (errorFlashRef.current.frame > 12) { // ~200ms at 60fps
            errorFlashRef.current.active = false;
          }
        }

        // Tier 2, item 5: Interpolate dimming over 600ms when input is visible
        const targetPulseMod = inInput ? 0.65 : 1.0;
        const targetScaleMod = inInput ? 0.95 : 1.0;
        dimRef.current.pulse += (targetPulseMod - dimRef.current.pulse) * 0.06; // lerp over ~36 frames
        dimRef.current.scale += (targetScaleMod - dimRef.current.scale) * 0.06;

        let pulseMod = dimRef.current.pulse;
        let scaleMod = dimRef.current.scale;
        const rayDim = inInput ? 0.5 : 1.0;

        // Tier 1, item 4: Contract octagram on error flash
        if (errorFlashRef.current.active) {
          const flashProgress = errorFlashRef.current.frame / 12;
          scaleMod *= (0.97 + (1 - flashProgress) * 0.03); // contracts from 1.0 to 0.97
        }

        const pulse = (0.85 + 0.15 * Math.sin(holdFrame * 0.08)) * pulseMod;
        const rotOffset = idleFrame > 0 ? idleFrame * 0.0003 : 0;
        const pts = octoPts(cx, cy, r * scaleMod, rotOffset);

        ctx.save();
        edges.forEach(([a, b], i) => {
          const inner = i < 8;
          ctx.lineWidth = inner ? 1.0 : 0.7;
          ctx.strokeStyle = inner
            ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},${0.75 * pulse})`
            : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${0.45 * pulse})`;
          // Tier 2, item 6: Widen shadowBlur hierarchy (ring: 4→10, star remains 10)
          ctx.shadowBlur = inner ? 10 * pulse : 10 * pulse;
          ctx.shadowColor = inner
            ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.25)`
            : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.1)`;
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });
        ctx.shadowBlur = 0;
        ctx.restore();

        // Ambient glow from octagram center
        const glowR = r * 1.8;
        const glowAlpha = 0.03 * pulse;

        // Tier 1, item 4: Flash glow from gold to error terracotta on error
        let glowColor = { r: GOLD.MID.r, g: GOLD.MID.g, b: GOLD.MID.b };
        if (errorFlashRef.current.active) {
          const flashProgress = errorFlashRef.current.frame / 12;
          const t = 1 - flashProgress; // 1 at start, 0 at end (recovers to gold)
          glowColor = {
            r: Math.round(GOLD.MID.r * t + 190 * (1 - t)),
            g: Math.round(GOLD.MID.g * t + 90 * (1 - t)),
            b: Math.round(GOLD.MID.b * t + 70 * (1 - t)),
          };
        }

        const ambientGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
        ambientGlow.addColorStop(0, `rgba(${glowColor.r},${glowColor.g},${glowColor.b},${glowAlpha})`);
        ambientGlow.addColorStop(1, `rgba(${glowColor.r},${glowColor.g},${glowColor.b},0)`);
        ctx.beginPath();
        ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
        ctx.fillStyle = ambientGlow;
        ctx.fill();

        // Spawn rays after hold
        if (holdFrame >= HOLD_FRAMES && !raysSpawned) {
          raysSpawned = true;
          pts.forEach(p => {
            for (let k = 0; k < RAYS_PER_VERTEX; k++) {
              const base = Math.atan2(p.y - cy, p.x - cx);
              rays.push(new Ray(p.x, p.y, base + (Math.random() - 0.5) * RAY_SPREAD));
            }
          });
          for (let k = 0; k < RAYS_FROM_CENTER; k++) {
            const a = Math.random() * Math.PI * 2;
            const d = Math.random() * r * 0.3;
            rays.push(new Ray(cx + Math.cos(a) * d, cy + Math.sin(a) * d, a));
          }
        }

        if (raysSpawned) {
          let allDone = true;
          for (const ray of rays) {
            ray.update();
            ray.draw(ctx);
            if (!ray.done) allDone = false;
          }

          if (allDone) {
            if (!transitionedRef.current && phaseRef.current === 'animating') {
              transitionedRef.current = true;
              setTimeout(() => setPhase('input'), 300);
            }

            // ── Dissolution (granted phase) — "The Threshold Opens" ──────
            if (dissolveRef.current.active) {
              dissolveRef.current.frame++;
              const dp = Math.min(dissolveRef.current.frame / DISSOLVE_FRAMES, 1);
              const eased = dp < 0.5
                ? 2 * dp * dp
                : 1 - Math.pow(-2 * dp + 2, 2) / 2; // easeInOutQuad

              // Update shared signal for GateSeedOfLife3D + GateDust
              dissolveSignalRef.current.progress = eased;

              // Sub-phase progress (0→1 within each range)
              const p1 = Math.min(eased / 0.20, 1);                           // Phase 1: 0–20%
              const p2 = Math.max(0, Math.min((eased - 0.10) / 0.45, 1));     // Phase 2: 10–55%
              const p3 = Math.max(0, Math.min((eased - 0.40) / 0.40, 1));     // Phase 3: 40–80%
              const p4 = Math.max(0, Math.min((eased - 0.75) / 0.25, 1));     // Phase 4: 75–100%

              ctx.save();

              // ── Phase 1 (0–20%): base octagram fattens + corona ignites ──
              {
                const octAlpha = Math.max(0, 1 - eased / 0.55);
                if (octAlpha > 0) {
                  const lineBoost = p1 * 2;
                  const blurMult = 1 + p1 * 2;
                  edges.forEach(([a, b], i) => {
                    const inner = i < 8;
                    ctx.lineWidth = (inner ? 1.0 : 0.7) + lineBoost;
                    ctx.strokeStyle = inner
                      ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},${0.75 * octAlpha})`
                      : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${0.45 * octAlpha})`;
                    ctx.shadowBlur = (inner ? 10 : 5) * blurMult;
                    ctx.shadowColor = inner
                      ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.4)`
                      : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.2)`;
                    ctx.beginPath();
                    ctx.moveTo(pts[a].x, pts[a].y);
                    ctx.lineTo(pts[b].x, pts[b].y);
                    ctx.stroke();
                  });
                  ctx.shadowBlur = 0;
                }
                // Corona bloom expands from center
                if (p1 > 0) {
                  const fadeOut = eased < 0.4 ? 1 : Math.max(0, 1 - (eased - 0.4) / 0.35);
                  const coronaAlpha = p1 * fadeOut;
                  const coronaR = r * 0.8 + r * 1.5 * p1;
                  const corona = ctx.createRadialGradient(cx, cy, 0, cx, cy, coronaR);
                  corona.addColorStop(0, `rgba(255,252,230,${0.35 * coronaAlpha})`);
                  corona.addColorStop(0.3, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${0.12 * coronaAlpha})`);
                  corona.addColorStop(1, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0)`);
                  ctx.beginPath();
                  ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
                  ctx.fillStyle = corona;
                  ctx.fill();
                }
              }

              // ── Phase 2 (10–55%): Petal Unfurl — bezier arc petals with parallax ──
              if (p2 > 0) {
                const arcAlpha = p2 * Math.max(0, 1 - p2 * 0.9);
                if (arcAlpha > 0.005) {
                  edges.forEach(([a, b], i) => {
                    const inner = i < 8;
                    const driftScale = inner ? 1.0 : 0.7; // parallax between layers
                    const drift = p2 * r * 0.9 * driftScale;
                    const angleOffset = p2 * 0.15; // fractional rotation as petals open
                    const dirA = Math.atan2(pts[a].y - cy, pts[a].x - cx);
                    const dirB = Math.atan2(pts[b].y - cy, pts[b].x - cx);
                    const ax = pts[a].x + Math.cos(dirA + angleOffset) * drift;
                    const ay = pts[a].y + Math.sin(dirA + angleOffset) * drift;
                    const bx = pts[b].x + Math.cos(dirB + angleOffset) * drift;
                    const by = pts[b].y + Math.sin(dirB + angleOffset) * drift;
                    // Bezier control point: perpendicular displacement at midpoint
                    const midX = (ax + bx) / 2;
                    const midY = (ay + by) / 2;
                    const edgeDx = bx - ax;
                    const edgeDy = by - ay;
                    const edgeLen = Math.sqrt(edgeDx * edgeDx + edgeDy * edgeDy);
                    if (edgeLen < 0.5) return;
                    const perpX = -edgeDy / edgeLen;
                    const perpY = edgeDx / edgeLen;
                    const cpX = midX + perpX * p2 * r * 0.6;
                    const cpY = midY + perpY * p2 * r * 0.6;
                    const baseAlpha = (inner ? 0.75 : 0.45) * arcAlpha;
                    // Pass 1: dark inward shadow
                    ctx.lineWidth = inner ? 1.2 : 0.9;
                    ctx.strokeStyle = `rgba(${GOLD.DARK.r},${GOLD.DARK.g},${GOLD.DARK.b},${baseAlpha * 0.35})`;
                    ctx.shadowBlur = 1;
                    ctx.shadowColor = 'rgba(0,0,20,0.5)';
                    ctx.beginPath();
                    ctx.moveTo(ax - perpX, ay - perpY);
                    ctx.quadraticCurveTo(cpX - perpX * 0.5, cpY - perpY * 0.5, bx - perpX, by - perpY);
                    ctx.stroke();
                    // Pass 2: main gold stroke
                    ctx.lineWidth = inner ? 1.0 : 0.7;
                    ctx.strokeStyle = inner
                      ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},${baseAlpha})`
                      : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${baseAlpha})`;
                    ctx.shadowBlur = inner ? 14 : 8;
                    ctx.shadowColor = inner
                      ? `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0.35)`
                      : `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0.2)`;
                    ctx.beginPath();
                    ctx.moveTo(ax, ay);
                    ctx.quadraticCurveTo(cpX, cpY, bx, by);
                    ctx.stroke();
                    // Pass 3: bright highlight shifted outward
                    ctx.lineWidth = 0.5;
                    ctx.strokeStyle = `rgba(${GOLD.WHITE.r},${GOLD.WHITE.g},${GOLD.WHITE.b},${baseAlpha * 0.45})`;
                    ctx.shadowBlur = 6;
                    ctx.shadowColor = `rgba(255,248,220,0.4)`;
                    ctx.beginPath();
                    ctx.moveTo(ax + perpX * 0.8, ay + perpY * 0.8);
                    ctx.quadraticCurveTo(cpX + perpX * 1.5, cpY + perpY * 1.5, bx + perpX * 0.8, by + perpY * 0.8);
                    ctx.stroke();
                  });
                  ctx.shadowBlur = 0;
                }
              }

              // ── Phase 3 (40–80%): Void Opens — tunnel rays + shrinking rings ──
              if (p3 > 0) {
                // Inward-converging radial lines from perimeter (portal/tunnel effect)
                const numTunnelRays = 24;
                ctx.lineWidth = 0.5;
                for (let i = 0; i < numTunnelRays; i++) {
                  const angle = (i / numTunnelRays) * Math.PI * 2;
                  const startD = Math.max(W(), H()) * 0.85;
                  const endD = r * Math.max(0, 0.5 - p3 * 0.4);
                  const sx = cx + Math.cos(angle) * startD;
                  const sy = cy + Math.sin(angle) * startD;
                  const ex = cx + Math.cos(angle) * endD;
                  const ey = cy + Math.sin(angle) * endD;
                  const shimmer = Math.abs(Math.sin(i * 0.7 + eased * 5));
                  const tg = ctx.createLinearGradient(sx, sy, ex, ey);
                  tg.addColorStop(0, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0)`);
                  tg.addColorStop(0.6, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${p3 * 0.04 * shimmer})`);
                  tg.addColorStop(1, `rgba(210,230,255,${p3 * 0.07})`);
                  ctx.beginPath();
                  ctx.moveTo(sx, sy);
                  ctx.lineTo(ex, ey);
                  ctx.strokeStyle = tg;
                  ctx.stroke();
                }
                // Concentric rings shrink toward center (falling-through sensation)
                const numRings = 5;
                for (let i = 0; i < numRings; i++) {
                  const ringT = (p3 + i / numRings) % 1;
                  const ringR = r * 2.5 * (1 - ringT);
                  const ringAlpha = ringT * (1 - ringT) * 4 * 0.18;
                  if (ringAlpha < 0.005 || ringR < 1) continue;
                  const blueShift = p3;
                  const rC = Math.round(GOLD.LIGHT.r + (200 - GOLD.LIGHT.r) * blueShift * 0.4);
                  const gC = Math.round(GOLD.LIGHT.g + (230 - GOLD.LIGHT.g) * blueShift * 0.2);
                  const bC = Math.round(GOLD.LIGHT.b + (255 - GOLD.LIGHT.b) * blueShift);
                  ctx.beginPath();
                  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
                  ctx.strokeStyle = `rgba(${rC},${gC},${bC},${ringAlpha})`;
                  ctx.lineWidth = 0.8;
                  ctx.shadowBlur = 6;
                  ctx.shadowColor = `rgba(200,220,255,${ringAlpha * 0.8})`;
                  ctx.stroke();
                }
                ctx.shadowBlur = 0;
                // Chromatic shift: blue-white near center, amber at perimeter
                const chromR = r * 1.4;
                const chrom = ctx.createRadialGradient(cx, cy, 0, cx, cy, chromR);
                chrom.addColorStop(0, `rgba(180,200,255,${p3 * 0.08})`);
                chrom.addColorStop(0.5, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},0)`);
                chrom.addColorStop(1, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0)`);
                ctx.beginPath();
                ctx.arc(cx, cy, chromR, 0, Math.PI * 2);
                ctx.fillStyle = chrom;
                ctx.fill();
              }

              // ── Phase 4 (75–100%): Surrender — geometry converges, void extinguishes ──
              if (p4 > 0) {
                const voidR = Math.max(4, r * (1.5 - p4 * 1.4));
                const voidA = p4 * 0.75;
                const void_ = ctx.createRadialGradient(cx, cy, 0, cx, cy, voidR);
                void_.addColorStop(0, `rgba(255,255,255,${voidA})`);
                void_.addColorStop(0.3, `rgba(215,232,255,${voidA * 0.5})`);
                void_.addColorStop(0.7, `rgba(${GOLD.LIGHT.r},${GOLD.LIGHT.g},${GOLD.LIGHT.b},${voidA * 0.1})`);
                void_.addColorStop(1, `rgba(${GOLD.MID.r},${GOLD.MID.g},${GOLD.MID.b},0)`);
                ctx.beginPath();
                ctx.arc(cx, cy, voidR, 0, Math.PI * 2);
                ctx.fillStyle = void_;
                ctx.fill();
                // Single luminous point extinguishes at 85%
                const ptProgress = Math.min(p4 / 0.85, 1);
                const ptSize = Math.max(0, 3 * (1 - ptProgress));
                if (ptSize > 0.1) {
                  ctx.beginPath();
                  ctx.arc(cx, cy, ptSize, 0, Math.PI * 2);
                  ctx.fillStyle = `rgba(255,255,255,${(1 - ptProgress) * 0.95})`;
                  ctx.shadowBlur = 20;
                  ctx.shadowColor = 'rgba(215,232,255,0.9)';
                  ctx.fill();
                  ctx.shadowBlur = 0;
                }
              }

              // ── Dissolving rays shoot outward ──
              for (const ray of rays) {
                ray.drawDissolve(ctx, eased);
              }

              ctx.restore();
            } else {
            idleFrame++;

            // Tier 3, item 11: Continuous rendering with time-smoothed shimmer (no frame-skip)
            const idleT = idleFrame * 0.012;
            for (const ray of rays) {
              let shimmer = (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(idleT + ray.angle * 3.7))) * rayDim;

              // Tier 1, item 4: Flicker rays arrhythmically during error flash (~400ms)
              if (errorFlashRef.current.active) {
                const flickerSeed = (ray.angle * 1000 + errorFlashRef.current.frame * 137) % 1;
                shimmer *= flickerSeed < 0.5 ? 0.3 : 0.8; // arrhythmic flicker pattern
              }

              ray.drawIdle(ctx, shimmer);
            }
          }
        }
      }
      }

      rafId = requestAnimationFrame(animate);
    };

    // ── Pause RAF when tab is hidden (saves CPU/battery) ──────
    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // ── Form submission ────────────────────────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === 'granted') return;

    if (inputVal.trim().toLowerCase() === CORRECT_CODE) {
      setPhase('granted');
      // onAccessGranted is called by GSAP timeline at t=1.0s — no setTimeout needed
    } else {
      setInputVal('');
      playDenyTone();
      const skipStrobe = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (skipStrobe) {
        setError(true);
        errorFlashRef.current = { active: true, frame: 0 };
      } else {
        setError(false);
        setPhase('strobing');
        timerRef.current = setTimeout(() => {
          setPhase('input');
          setError(true);
        }, 2200);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value);
    if (error) setError(false);
  };

  const handleSkip = () => {
    if (phase === 'animating') frameControl.current.skip = true;
    // no-op for 'input' and 'granted' phases
  };

  // ── Focus trap: keep focus within dialog ───────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab' && phase === 'input') {
      const focusables = [inputRef.current, submitRef.current].filter(
        Boolean
      ) as HTMLElement[];
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const show = phase === 'input' || phase === 'granted';

  return (
    <div
      ref={rootRef}
      className={`gate-root${phase === 'granted' ? ' gate-root--granted' : ''}`}
      onClick={handleSkip}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label="Access gate"
    >
      <Suspense fallback={null}>
        <GateSeedOfLife3D dissolveSignal={dissolveSignalRef} />
      </Suspense>
      <Suspense fallback={null}>
        <GateDust dissolveSignal={dissolveSignalRef} />
      </Suspense>
      <div className="gate-vignette" />
      <div className="gate-noise" />
      <canvas ref={canvasRef} aria-hidden="true" className="gate-canvas" />

      {phase === 'strobing' && (
        <div className="gate-strobe" aria-hidden="true">
          <div className="gate-strobe-light" />
        </div>
      )}

      <AnimatePresence>
        {show && (
          <motion.div
            className="gate-ui"
            style={{ pointerEvents: phase === 'input' ? 'auto' : 'none' }}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 1.02 }}
            transition={{
              type: 'spring',
              stiffness: 220,
              damping: 26,
              mass: 0.9,
            }}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="gate-backdrop" />
            <motion.p
              className="gate-label"
              initial={{ opacity: 0, letterSpacing: '2px' }}
              animate={{ opacity: [0.75, 1, 0.75], letterSpacing: '5px' }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            >
              Enter Code
            </motion.p>
            <form onSubmit={handleSubmit} className="gate-form">
              <motion.input
                ref={inputRef}
                type="password"
                value={inputVal}
                onChange={handleChange}
                className={`gate-input${error ? ' gate-input--error' : ''}`}
                autoComplete="off"
                spellCheck={false}
                placeholder="..."
                aria-label="Access code"
                aria-invalid={error}
                /* Tier 1, item 4: Replace horizontal shake with scale pulse (subtler rejection) */
                animate={
                  error
                    ? { scale: [1, 0.98, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              />
              <button
                ref={submitRef}
                type="submit"
                className="gate-submit"
                aria-label="Submit code"
              >
                <AethonGatewayIcon size={28} color="rgba(210,185,115,0.85)" />
              </button>
            </form>
            <AnimatePresence>
              {error && (
                <motion.p
                  className="gate-denied"
                  role="alert"
                  aria-live="assertive"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  denied
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .gate-root {
          position: fixed;
          inset: 0;
          background: #020203;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          overflow: hidden;
        }
        .gate-root--granted {
          pointer-events: none;
        }

        .gate-canvas {
          position: absolute;
          inset: 0;
          z-index: 1;
          will-change: transform;
        }

        .gate-vignette {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
          /* Tier 1: cool countertemperature + Tier 2, item 9: vignette mid-stop for smoother falloff */
          background: radial-gradient(
            ellipse at center,
            transparent 25%,
            rgba(4, 5, 12, 0.2) 45%,
            rgba(4, 5, 12, 0.5) 65%,
            rgba(4, 5, 12, 0.85) 100%
          );
        }

        .gate-noise {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          opacity: 0.03;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        /* ── UI Container ─────────────────────────────────────── */
        .gate-ui {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
          /* Tier 3, item 14: Bind octagram-to-input vertical relationship */
          margin-top: calc(44vh + 80px);
        }

        /* Tier 1, item 3: Sacred geometry backdrop — elliptical veil, no visible boundary */
        .gate-backdrop {
          position: absolute;
          inset: -28px -48px;
          z-index: -1;
          pointer-events: none;
          /* Radial veil with cool temperature — UI floats in a pool of shadow */
          background: radial-gradient(
            ellipse 400px 200px at center,
            rgba(4, 5, 12, 0.15) 0%,
            rgba(4, 5, 12, 0.35) 40%,
            rgba(4, 5, 12, 0.6) 100%
          );
          backdrop-filter: blur(3px);
          -webkit-backdrop-filter: blur(3px);
        }

        .gate-label {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 16px;
          font-weight: 400;
          /* Tier 2, item 7: Reduce letter-spacing for readability (still ceremonial) */
          letter-spacing: 5px;
          text-transform: uppercase;
          color: rgba(240, 230, 200, 0.95);
          margin: 0;
          user-select: none;
          text-shadow: 0 0 20px rgba(220, 195, 130, 0.3);
          pointer-events: none;
        }

        .gate-form {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* ── Input ────────────────────────────────────────────── */
        .gate-input {
          background: rgba(10, 10, 12, 0.7);
          border: 1px solid rgba(200, 175, 110, 0.4);
          border-radius: 4px;
          color: rgba(245, 235, 200, 0.95);
          padding: 12px 24px;
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 16px;
          letter-spacing: 6px;
          outline: none;
          text-align: center;
          width: 220px;
          caret-color: rgba(230, 210, 150, 0.8);
          transition: border-color 0.3s, box-shadow 0.3s;
          -webkit-font-smoothing: antialiased;
        }
        .gate-input::placeholder {
          color: rgba(200, 185, 140, 0.35);
          /* Tier 2, item 7: Reduce placeholder letter-spacing (still spacious) */
          letter-spacing: 8px;
        }
        .gate-input:focus {
          border-color: rgba(220, 195, 130, 0.65);
          box-shadow: 0 0 20px rgba(220, 195, 130, 0.1);
        }
        /* Tier 3, item 13: Remove !important — increase specificity naturally */
        .gate-form .gate-input.gate-input--error {
          border-color: rgba(190, 90, 70, 0.65);
          box-shadow: 0 0 16px rgba(190, 90, 70, 0.15);
        }

        /* ── Submit Button ────────────────────────────────────── */
        .gate-submit {
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.75;
          transition: opacity 0.3s, filter 0.3s, transform 0.15s;
          filter: drop-shadow(0 0 6px rgba(210, 185, 115, 0.2));
          border-radius: 4px;
        }
        .gate-submit:hover {
          opacity: 1;
          filter: drop-shadow(0 0 12px rgba(220, 195, 130, 0.5));
        }
        .gate-submit:active {
          transform: scale(0.93);
        }
        .gate-submit:focus-visible {
          outline: 1px solid rgba(220, 195, 130, 0.6);
          outline-offset: 2px;
          opacity: 1;
        }

        /* ── Denied Message ───────────────────────────────────── */
        .gate-denied {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 11px;
          font-weight: 300;
          letter-spacing: 5px;
          color: rgba(200, 100, 80, 0.8);
          margin: 0;
          text-transform: lowercase;
        }

        /* ── Responsive ───────────────────────────────────────── */
        @media (max-width: 640px) {
          .gate-ui {
            margin-top: 5vh;
          }
          .gate-input {
            width: 160px;
            padding: 12px 20px;
            font-size: 16px;
          }
          .gate-label {
            letter-spacing: 6px;
            font-size: 14px;
          }
        }

        /* ── Wrong-password strobe overlay ───────────────────── */
        .gate-strobe {
          position: fixed;
          inset: 0;
          z-index: 50;
          pointer-events: none;
          overflow: hidden;
        }

        .gate-strobe-light {
          position: absolute;
          inset: 0;
          animation: gate-strobe-flash 2.2s ease-out forwards;
        }

        /* White-gold radial burst — centered on the octagram */
        .gate-strobe-light::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(
            ellipse 90% 72% at 50% 44%,
            rgba(255, 254, 250, 1)    0%,
            rgba(255, 244, 195, 0.92) 16%,
            rgba(255, 222, 118, 0.66) 42%,
            rgba(232, 184, 62,  0.26) 68%,
            transparent               88%
          );
        }

        /* Octagon tessellation — thin amber lines, barely perceptible through the light */
        .gate-strobe-light::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Cpolygon points='5.86,0 14.14,0 20,5.86 20,14.14 14.14,20 5.86,20 0,14.14 0,5.86' fill='none' stroke='%23c8991e' stroke-width='0.4'%2F%3E%3C%2Fsvg%3E");
          background-size: 20px 20px;
          opacity: 0.18;
        }

        /* 5 flashes (~2.3 Hz — below photosensitivity threshold), diminishing */
        @keyframes gate-strobe-flash {
          0%   { opacity: 0    }
          3%   { opacity: 1    }
          9%   { opacity: 0.03 }
          18%  { opacity: 0.97 }
          24%  { opacity: 0.04 }
          34%  { opacity: 0.91 }
          41%  { opacity: 0.08 }
          52%  { opacity: 0.78 }
          60%  { opacity: 0.18 }
          72%  { opacity: 0.56 }
          82%  { opacity: 0.24 }
          92%  { opacity: 0.32 }
          100% { opacity: 0    }
        }

        /* ── Reduced motion ───────────────────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .gate-root {
            transition: opacity 400ms ease;
          }
          .gate-strobe {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
