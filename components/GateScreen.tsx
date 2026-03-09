import React, { useEffect, useRef, useState } from 'react';
import AethonGatewayIcon from './visualizations/SacredGeometryIcons/AethonGatewayIcon';

const CORRECT_CODE = 'enter';
const AMBIENT_TRACK = 'https://files.catbox.moe/kbn0ap.mp3';
const FADE_INITIAL_VOLUME = 0.35;
const FADE_DURATION_MS = 800;
const FADE_INTERVAL_MS = 40;
const FADE_STEP = FADE_INITIAL_VOLUME / (FADE_DURATION_MS / FADE_INTERVAL_MS);

interface GateScreenProps {
  onAccessGranted: () => void;
}

const AUDIO_SRC = 'https://files.catbox.moe/kbn0ap.mp3';

export default function GateScreen({ onAccessGranted }: GateScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [phase, setPhase] = useState<'animating' | 'input' | 'granted'>('animating');
  const [inputVal, setInputVal] = useState('');
  const [error, setError] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // Create audio on mount; autoplay attempted immediately, falls back to first gesture
  useEffect(() => {
    const audio = new Audio(AMBIENT_TRACK);
    audio.loop = true;
    audio.volume = FADE_INITIAL_VOLUME;
    audioRef.current = audio;

    audio.play().catch(() => {});

    const onGesture = () => {
      if (audio.paused) audio.play().catch(() => {});
      removeGesture();
    };
    const removeGesture = () => {
      document.removeEventListener('touchstart', onGesture);
      document.removeEventListener('click', onGesture);
      document.removeEventListener('keydown', onGesture);
    };
    // touchstart + click cover mobile (Brave/Safari/Chrome); keydown covers desktop
    document.addEventListener('touchstart', onGesture);
    document.addEventListener('click', onGesture);
    document.addEventListener('keydown', onGesture);

    return () => {
      removeGesture();
      audio.pause();
      audio.src = '';
      audio.load(); // releases cached resource
    };
  }, []);

  // Fade out to silence when access is granted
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    let rafId: number;
    let frame = 0;

    // HiDPI support
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', resize);
    resize();

    // ── Geometry ──────────────────────────────────────────────
    function octoPts(cx: number, cy: number, r: number, rotOffset = 0) {
      return Array.from({ length: 8 }, (_, i) => {
        const a = (Math.PI / 4) * i - Math.PI / 2 + rotOffset;
        return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
      });
    }

    function octoEdges() {
      const e: [number, number][] = [];
      for (let i = 0; i < 8; i++) e.push([i, (i + 2) % 8]); // star
      for (let i = 0; i < 8; i++) e.push([i, (i + 1) % 8]); // ring
      return e;
    }

    // ── Fracture rays ─────────────────────────────────────────
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    class Ray {
      x: number; y: number; angle: number;
      speed: number; len = 0; maxLen: number; done = false;
      opacity: number; width: number;
      constructor(x: number, y: number, angle: number) {
        this.x = x; this.y = y; this.angle = angle;
        this.speed = Math.random() * 4 + 2;
        this.maxLen = Math.random() * Math.max(W(), H()) * 0.5 + 80;
        this.opacity = Math.random() * 0.4 + 0.15;
        this.width = Math.random() < 0.15 ? 1.0 : 0.5;
      }
      update() {
        if (this.len < this.maxLen) this.len += this.speed;
        else this.done = true;
      }
      draw(c: CanvasRenderingContext2D) {
        const ex = this.x + Math.cos(this.angle) * this.len;
        const ey = this.y + Math.sin(this.angle) * this.len;
        const g = c.createLinearGradient(this.x, this.y, ex, ey);
        g.addColorStop(0, `rgba(225, 200, 140, ${this.opacity})`);
        g.addColorStop(0.5, `rgba(245, 230, 185, ${this.opacity * 0.5})`);
        g.addColorStop(1, 'rgba(255,250,230,0)');
        c.beginPath();
        c.moveTo(this.x, this.y);
        c.lineTo(ex, ey);
        c.strokeStyle = g;
        c.lineWidth = this.width;
        c.shadowBlur = 4;
        c.shadowColor = 'rgba(225,200,140,0.2)';
        c.stroke();
        c.shadowBlur = 0;
      }
    }

    let rays: Ray[] = [];
    let raysSpawned = false;
    let transitioned = false;
    let idleFrame = 0; // counts after all rays are done

    // ~4s octogram draw at 60fps, 0.5s hold, then rays
    const DRAW_FRAMES = 240;
    const HOLD_FRAMES = 30;
    let holdFrame = 0;

    const edges = octoEdges();
    const totalEdges = edges.length;

    const animate = () => {
      frame++;
      const cx = W() / 2;
      const cy = H() / 2;
      const r = Math.min(W(), H()) * 0.16;

      // Gentle fade
      ctx.fillStyle = 'rgba(2,2,3,0.08)';
      ctx.fillRect(0, 0, W(), H());

      if (frame <= DRAW_FRAMES) {
        const pts = octoPts(cx, cy, r);
        const progress = frame / DRAW_FRAMES;
        const eDone = Math.floor(progress * totalEdges);
        const frac = (progress * totalEdges) - eDone;

        ctx.save();

        for (let i = 0; i < eDone; i++) {
          const [a, b] = edges[i];
          const inner = i < 8;
          ctx.lineWidth = inner ? 1.0 : 0.7;
          ctx.strokeStyle = inner
            ? 'rgba(220,190,115,0.8)'
            : 'rgba(200,195,170,0.5)';
          ctx.shadowBlur = inner ? 10 : 5;
          ctx.shadowColor = inner
            ? 'rgba(220,190,115,0.3)'
            : 'rgba(200,195,170,0.15)';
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
          ctx.strokeStyle = 'rgba(245,225,150,0.95)';
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(245,225,150,0.35)';
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // glint
          ctx.beginPath();
          ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,250,225,0.95)';
          ctx.shadowBlur = 16;
          ctx.shadowColor = 'rgba(255,240,180,0.6)';
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.restore();

      } else {
        holdFrame++;
        const pulse = 0.85 + 0.15 * Math.sin(holdFrame * 0.08);
        // slow idle rotation after rays complete (idleFrame > 0)
        const rotOffset = idleFrame > 0 ? idleFrame * 0.0003 : 0;
        const pts = octoPts(cx, cy, r, rotOffset);

        ctx.save();
        edges.forEach(([a, b], i) => {
          const inner = i < 8;
          ctx.lineWidth = inner ? 1.0 : 0.7;
          ctx.strokeStyle = inner
            ? `rgba(220,190,115,${0.75 * pulse})`
            : `rgba(200,195,170,${0.45 * pulse})`;
          ctx.shadowBlur = inner ? 10 * pulse : 4 * pulse;
          ctx.shadowColor = inner
            ? 'rgba(220,190,115,0.25)'
            : 'rgba(200,195,170,0.1)';
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });
        ctx.shadowBlur = 0;
        ctx.restore();

        if (holdFrame >= HOLD_FRAMES && !raysSpawned) {
          raysSpawned = true;
          pts.forEach(p => {
            for (let k = 0; k < 4; k++) {
              const base = Math.atan2(p.y - cy, p.x - cx);
              rays.push(new Ray(p.x, p.y, base + (Math.random() - 0.5) * 1.3));
            }
          });
          for (let k = 0; k < 10; k++) {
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
            if (!transitioned && phaseRef.current === 'animating') {
              transitioned = true;
              setTimeout(() => setPhase('input'), 300);
            }
            // Idle breath: redraw rays at full length with slow opacity shimmer
            idleFrame++;
            const idleT = idleFrame * 0.012;
            for (const ray of rays) {
              const shimmer = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(idleT + ray.angle * 3.7));
              const ex = ray.x + Math.cos(ray.angle) * ray.maxLen;
              const ey = ray.y + Math.sin(ray.angle) * ray.maxLen;
              const g = ctx.createLinearGradient(ray.x, ray.y, ex, ey);
              const a = ray.opacity * shimmer * 0.6;
              g.addColorStop(0, `rgba(225,200,140,${a})`);
              g.addColorStop(0.5, `rgba(245,230,185,${a * 0.4})`);
              g.addColorStop(1, 'rgba(255,250,230,0)');
              ctx.beginPath();
              ctx.moveTo(ray.x, ray.y);
              ctx.lineTo(ex, ey);
              ctx.strokeStyle = g;
              ctx.lineWidth = ray.width;
              ctx.shadowBlur = 3;
              ctx.shadowColor = 'rgba(225,200,140,0.15)';
              ctx.stroke();
              ctx.shadowBlur = 0;
            }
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
      setPhase('granted'); // triggers fade-out via useEffect
      setTimeout(onAccessGranted, 800);
    } else {
      setError(true);
      setInputVal('');
      setTimeout(() => setError(false), 700);
    }
  };

  const show = phase === 'input' || phase === 'granted';

  return (
    <div className="gate-root">
      <audio ref={audioRef} src={AUDIO_SRC} loop preload="auto" />
      <div className="gate-vignette" />
      <div className="gate-noise" />
      <canvas ref={canvasRef} className="gate-canvas" />

      <div className={`gate-ui${show ? ' gate-ui--show' : ''}`}
           style={{ pointerEvents: phase === 'input' ? 'auto' : 'none' }}>
        {/* Dark backing so text is always legible */}
        <div className="gate-backdrop" />
        <p className="gate-label">Enter Code</p>
        <form onSubmit={handleSubmit} className="gate-form">
          <input
            type="password"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            className={`gate-input${error ? ' gate-input--error' : ''}`}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            placeholder="..."
          />
          <button type="submit" className="gate-submit" aria-label="Submit">
            <AethonGatewayIcon size={28} color="rgba(210,185,115,0.85)" />
          </button>
        </form>
        {error && <p className="gate-denied">denied</p>}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&display=swap');

        .gate-root {
          position: fixed; inset: 0;
          background: #020203;
          display: flex; justify-content: center; align-items: center;
          z-index: 9999; overflow: hidden;
        }
        .gate-canvas {
          position: absolute; inset: 0; z-index: 1;
        }
        .gate-vignette {
          position: absolute; inset: 0; z-index: 3; pointer-events: none;
          background: radial-gradient(ellipse at center, transparent 25%, rgba(0,0,0,0.5) 65%, rgba(0,0,0,0.85) 100%);
        }
        .gate-noise {
          position: absolute; inset: 0; z-index: 2; pointer-events: none;
          opacity: 0.03;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        /* UI container */
        .gate-ui {
          position: relative; z-index: 10;
          display: flex; flex-direction: column; align-items: center;
          gap: 18px;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .gate-ui--show {
          opacity: 1;
          transform: translateY(0);
        }

        /* Dark semi-transparent backdrop behind label+input */
        .gate-backdrop {
          position: absolute;
          inset: -28px -48px;
          background: radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.4) 70%, transparent 100%);
          border-radius: 8px;
          z-index: -1;
        }

        /* Label — bright warm white, clearly visible */
        .gate-label {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 16px;
          font-weight: 400;
          letter-spacing: 8px;
          text-transform: uppercase;
          color: rgba(240, 230, 200, 0.95);
          margin: 0;
          user-select: none;
          text-shadow: 0 0 20px rgba(220,195,130,0.3);
        }

        .gate-form { display: flex; align-items: center; gap: 10px; }

        .gate-submit {
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          display: flex; align-items: center; justify-content: center;
          opacity: 0.75;
          transition: opacity 0.3s, filter 0.3s;
          filter: drop-shadow(0 0 6px rgba(210,185,115,0.2));
        }
        .gate-submit:hover {
          opacity: 1;
          filter: drop-shadow(0 0 12px rgba(220,195,130,0.5));
        }
        .gate-submit:active { transform: scale(0.93); }

        /* Input — visible border, warm tones */
        .gate-input {
          background: rgba(10,10,12,0.7);
          border: 1px solid rgba(200,175,110,0.4);
          border-radius: 4px;
          color: rgba(245,235,200,0.95);
          padding: 12px 24px;
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 16px;
          letter-spacing: 6px;
          outline: none;
          text-align: center;
          width: 220px;
          caret-color: rgba(230,210,150,0.8);
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        .gate-input::placeholder {
          color: rgba(200,185,140,0.35);
          letter-spacing: 12px;
        }
        .gate-input:focus {
          border-color: rgba(220,195,130,0.65);
          box-shadow: 0 0 20px rgba(220,195,130,0.1);
        }
        .gate-input--error {
          border-color: rgba(190,90,70,0.65) !important;
          box-shadow: 0 0 16px rgba(190,90,70,0.15) !important;
          animation: gate-shake 0.5s ease;
        }

        .gate-denied {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 11px; font-weight: 300; letter-spacing: 5px;
          color: rgba(200,100,80,0.8);
          margin: 0;
          text-transform: lowercase;
          animation: gate-fade 0.3s ease;
        }

        @keyframes gate-shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-7px); }
          40% { transform: translateX(7px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes gate-fade {
          from { opacity: 0; } to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
