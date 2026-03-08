import React, { useEffect, useRef, useState } from 'react';

const CORRECT_CODE = 'enter';

interface GateScreenProps {
  onAccessGranted: () => void;
}

export default function GateScreen({ onAccessGranted }: GateScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'animating' | 'input' | 'granted'>('animating');
  const [inputVal, setInputVal] = useState('');
  const [error, setError] = useState(false);
  const [labelVisible, setLabelVisible] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    if (phase === 'input') {
      const t = setTimeout(() => setLabelVisible(true), 200);
      return () => clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    let rafId: number;
    let frame = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // ── Geometry ──────────────────────────────────────────────────
    function octoPts(cx: number, cy: number, r: number) {
      return Array.from({ length: 8 }, (_, i) => {
        const a = (Math.PI / 4) * i - Math.PI / 2;
        return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
      });
    }

    // star edges (skip-2) + outer ring
    function octoEdges(pts: { x: number; y: number }[]) {
      const e: [number, number][] = [];
      for (let i = 0; i < 8; i++) e.push([i, (i + 2) % 8]); // inner star
      for (let i = 0; i < 8; i++) e.push([i, (i + 1) % 8]); // outer ring
      return e;
    }

    // ── Fracture lines ────────────────────────────────────────────
    class Ray {
      x: number; y: number; angle: number;
      speed: number; len: number; maxLen: number; done: boolean;
      opacity: number;
      constructor(x: number, y: number, angle: number, fast = false) {
        this.x = x; this.y = y; this.angle = angle;
        this.speed = fast ? Math.random() * 3 + 1.5 : Math.random() * 1.8 + 0.6;
        this.len = 0;
        this.maxLen = Math.random() * Math.max(canvas.width, canvas.height) * 0.55 + 60;
        this.done = false;
        this.opacity = Math.random() * 0.35 + 0.15;
      }
      update() {
        if (this.len < this.maxLen) this.len += this.speed;
        else this.done = true;
      }
      draw(ctx: CanvasRenderingContext2D) {
        const ex = this.x + Math.cos(this.angle) * this.len;
        const ey = this.y + Math.sin(this.angle) * this.len;
        const grad = ctx.createLinearGradient(this.x, this.y, ex, ey);
        // warm gold → ghostly ivory fade
        grad.addColorStop(0, `rgba(210, 180, 120, ${this.opacity})`);
        grad.addColorStop(0.4, `rgba(240, 220, 170, ${this.opacity * 0.6})`);
        grad.addColorStop(1, `rgba(255, 245, 220, 0)`);
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.random() < 0.12 ? 1.2 : 0.6;
        // very subtle, tight glow — divine light, not neon
        ctx.shadowBlur = 6;
        ctx.shadowColor = 'rgba(220, 195, 130, 0.3)';
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    let rays: Ray[] = [];
    let raysSpawned = false;
    let transitioned = false;

    // Slow, ceremonial: ~480 frames = ~8s at 60fps
    const DRAW_FRAMES = 480;
    const HOLD_FRAMES = 60; // ~1s hold before fracture
    let holdFrame = 0;

    const animate = () => {
      frame++;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = Math.min(canvas.width, canvas.height) * 0.17;

      // Very slow fade — trails linger long, creating an ethereal buildup
      ctx.fillStyle = 'rgba(3, 3, 4, 0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const pts = octoPts(cx, cy, r);
      const edges = octoEdges(pts);
      const total = edges.length;

      if (frame <= DRAW_FRAMES) {
        const progress = frame / DRAW_FRAMES;
        const eDone = Math.floor(progress * total);
        const frac = (progress * total) - eDone;

        ctx.save();
        ctx.lineWidth = 0.8;

        // Draw completed edges
        for (let i = 0; i < eDone; i++) {
          const [a, b] = edges[i];
          const isInner = i < 8;
          // Inner star: warm gold. Outer ring: cooler ivory.
          ctx.strokeStyle = isInner
            ? `rgba(210, 175, 100, 0.75)`
            : `rgba(220, 210, 185, 0.45)`;
          ctx.shadowBlur = isInner ? 8 : 4;
          ctx.shadowColor = isInner
            ? 'rgba(220, 185, 110, 0.25)'
            : 'rgba(230, 220, 195, 0.15)';
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }

        // Partial leading edge
        if (eDone < total) {
          const [a, b] = edges[eDone];
          const ex = pts[a].x + (pts[b].x - pts[a].x) * frac;
          const ey = pts[a].y + (pts[b].y - pts[a].y) * frac;
          const isInner = eDone < 8;
          ctx.strokeStyle = isInner ? `rgba(240, 210, 130, 0.9)` : `rgba(230, 220, 195, 0.6)`;
          ctx.shadowBlur = 6;
          ctx.shadowColor = 'rgba(240, 210, 130, 0.3)';
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // Leading point — a tiny, clean glint
          ctx.beginPath();
          ctx.arc(ex, ey, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 248, 220, 0.9)';
          ctx.shadowBlur = 14;
          ctx.shadowColor = 'rgba(255, 240, 180, 0.5)';
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();

      } else {
        // Hold + pulse
        holdFrame++;
        const pulse = 0.82 + 0.18 * Math.sin(holdFrame * 0.06);

        ctx.save();
        ctx.lineWidth = 0.8;
        edges.forEach(([a, b], i) => {
          const isInner = i < 8;
          ctx.strokeStyle = isInner
            ? `rgba(210, 175, 100, ${0.7 * pulse})`
            : `rgba(220, 210, 185, ${0.4 * pulse})`;
          ctx.shadowBlur = isInner ? 8 * pulse : 3 * pulse;
          ctx.shadowColor = isInner
            ? 'rgba(210, 175, 100, 0.2)'
            : 'rgba(220, 210, 185, 0.1)';
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });
        ctx.restore();

        // Spawn fracture rays after hold
        if (holdFrame >= HOLD_FRAMES && !raysSpawned) {
          raysSpawned = true;
          pts.forEach(p => {
            const count = Math.floor(Math.random() * 4) + 3;
            for (let k = 0; k < count; k++) {
              const base = Math.atan2(p.y - cy, p.x - cx);
              const angle = base + (Math.random() - 0.5) * 1.4;
              rays.push(new Ray(p.x, p.y, angle));
            }
          });
          // A few rays from near-center
          for (let k = 0; k < 8; k++) {
            const angle = Math.random() * Math.PI * 2;
            const d = Math.random() * r * 0.35;
            rays.push(new Ray(
              cx + Math.cos(angle) * d,
              cy + Math.sin(angle) * d,
              angle
            ));
          }
        }

        if (raysSpawned) {
          let allDone = true;
          rays.forEach(ray => {
            ray.update();
            ray.draw(ctx);
            if (!ray.done) allDone = false;
          });
          if (allDone && !transitioned && phaseRef.current === 'animating') {
            transitioned = true;
            setTimeout(() => setPhase('input'), 600);
          }
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    animate();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim().toLowerCase() === CORRECT_CODE) {
      setPhase('granted');
      setTimeout(onAccessGranted, 900);
    } else {
      setError(true);
      setInputVal('');
      setTimeout(() => setError(false), 700);
    }
  };

  const inputVisible = phase === 'input' || phase === 'granted';

  return (
    <div className="gate-root">
      <div className="gate-vignette" />
      <div className="gate-noise" />
      <canvas ref={canvasRef} className="gate-canvas" />

      <div
        className="gate-ui"
        style={{
          opacity: inputVisible ? 1 : 0,
          transform: inputVisible ? 'translateY(0)' : 'translateY(10px)',
          pointerEvents: phase === 'input' ? 'auto' : 'none',
        }}
      >
        <p className={`gate-label${labelVisible ? ' gate-label--visible' : ''}`}>
          Enter Code
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            className={`gate-input${error ? ' gate-input--error' : ''}`}
            autoFocus
            autoComplete="off"
            spellCheck={false}
          />
        </form>
        {error && <p className="gate-denied">denied</p>}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&display=swap');

        .gate-root {
          position: fixed;
          inset: 0;
          background: #020202;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          overflow: hidden;
        }
        .gate-canvas {
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        /* Vignette — deepens the void */
        .gate-vignette {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
          background: radial-gradient(
            ellipse at center,
            transparent 30%,
            rgba(0,0,0,0.55) 70%,
            rgba(0,0,0,0.88) 100%
          );
        }
        /* Very faint grain */
        .gate-noise {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          opacity: 0.028;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        .gate-ui {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          transition: opacity 0.9s ease, transform 0.9s ease;
        }
        /* Label — Cormorant Garamond, warm ivory, elegant */
        .gate-label {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 13px;
          font-weight: 300;
          letter-spacing: 7px;
          text-transform: uppercase;
          color: rgba(230, 215, 170, 0);
          margin: 0;
          transition: color 1.4s ease;
          user-select: none;
        }
        .gate-label--visible {
          color: rgba(230, 215, 170, 0.82);
        }
        /* Input — just an underline, monospace, minimal */
        .gate-input {
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(210, 180, 110, 0.28);
          color: rgba(235, 220, 175, 0.9);
          padding: 8px 4px;
          font-family: 'Courier New', monospace;
          font-size: 15px;
          letter-spacing: 8px;
          outline: none;
          text-align: center;
          width: 200px;
          caret-color: rgba(230, 210, 150, 0.7);
          transition: border-color 0.4s ease;
        }
        .gate-input:focus {
          border-bottom-color: rgba(220, 190, 120, 0.6);
        }
        .gate-input--error {
          border-bottom-color: rgba(180, 100, 80, 0.7) !important;
          animation: gate-shake 0.55s ease;
        }
        /* "denied" — tiny, lowercase, muted red */
        .gate-denied {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 10px;
          font-weight: 300;
          letter-spacing: 5px;
          color: rgba(180, 90, 70, 0.7);
          margin: 0;
          animation: gate-fade 0.3s ease;
        }
        @keyframes gate-shake {
          0%,100% { transform: translateX(0); }
          20%     { transform: translateX(-7px); }
          40%     { transform: translateX(7px); }
          60%     { transform: translateX(-4px); }
          80%     { transform: translateX(4px); }
        }
        @keyframes gate-fade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
