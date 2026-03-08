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
  const [inputLabel, setInputLabel] = useState('');
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // Typewriter for label
  useEffect(() => {
    if (phase !== 'input') return;
    const text = 'ENTER CODE';
    let i = 0;
    const id = setInterval(() => {
      setInputLabel(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(id);
    }, 60);
    return () => clearInterval(id);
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

    // --- Octogram geometry ---
    function octogramPoints(cx: number, cy: number, r: number) {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i - Math.PI / 2;
        pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
      }
      return pts;
    }

    // Octogram has two overlapping squares — we draw all 16 edges (8-star)
    function octogramEdges(pts: { x: number; y: number }[]) {
      // Connect each point to its skip-one neighbor (star pattern)
      const edges: [number, number][] = [];
      for (let i = 0; i < 8; i++) edges.push([i, (i + 2) % 8]);
      // Also connect adjacent for outer ring
      for (let i = 0; i < 8; i++) edges.push([i, (i + 1) % 8]);
      return edges;
    }

    // --- Crack lines ---
    class Crack {
      x: number; y: number; angle: number;
      speed: number; length: number; maxLength: number; done: boolean;
      constructor(x: number, y: number, angle: number) {
        this.x = x; this.y = y; this.angle = angle;
        this.speed = Math.random() * 12 + 6;
        this.length = 0;
        this.maxLength = Math.random() * Math.max(canvas.width, canvas.height) * 0.6 + 80;
        this.done = false;
      }
      update() {
        if (this.length < this.maxLength) this.length += this.speed;
        else this.done = true;
      }
      draw(ctx: CanvasRenderingContext2D) {
        const ex = this.x + Math.cos(this.angle) * this.length;
        const ey = this.y + Math.sin(this.angle) * this.length;
        const grad = ctx.createLinearGradient(this.x, this.y, ex, ey);
        grad.addColorStop(0, 'rgba(251,191,36,0.9)');   // amber
        grad.addColorStop(0.5, 'rgba(20,184,166,0.6)'); // teal
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.random() < 0.15 ? 2 : 1;
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(251,191,36,0.5)';
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    let cracks: Crack[] = [];
    let cracksSpawned = false;
    let transitioned = false;
    const OCTOGRAM_DURATION = 220; // frames to draw octogram
    const HOLD_FRAMES = 40;        // frames to hold before crack
    let holdFrame = 0;

    const animate = () => {
      frame++;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = Math.min(canvas.width, canvas.height) * 0.18;

      // Fade trail
      ctx.fillStyle = 'rgba(5,5,5,0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const pts = octogramPoints(cx, cy, r);
      const edges = octogramEdges(pts);
      const totalEdges = edges.length;

      if (frame <= OCTOGRAM_DURATION) {
        // Draw octogram progressively
        const progress = frame / OCTOGRAM_DURATION;
        const edgesToDraw = Math.floor(progress * totalEdges);
        const partialFrac = (progress * totalEdges) - edgesToDraw;

        ctx.save();
        ctx.shadowBlur = 24;
        ctx.shadowColor = 'rgba(251,191,36,0.7)';
        ctx.lineWidth = 1.5;

        for (let i = 0; i < edgesToDraw; i++) {
          const [a, b] = edges[i];
          ctx.beginPath();
          ctx.strokeStyle = i < 8 ? 'rgba(251,191,36,0.85)' : 'rgba(20,184,166,0.6)';
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }

        // Partial next edge
        if (edgesToDraw < totalEdges) {
          const [a, b] = edges[edgesToDraw];
          const ex = pts[a].x + (pts[b].x - pts[a].x) * partialFrac;
          const ey = pts[a].y + (pts[b].y - pts[a].y) * partialFrac;
          ctx.beginPath();
          ctx.strokeStyle = edgesToDraw < 8 ? 'rgba(251,191,36,0.85)' : 'rgba(20,184,166,0.6)';
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // Leading spark
          ctx.beginPath();
          ctx.arc(ex, ey, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.95)';
          ctx.shadowBlur = 20;
          ctx.shadowColor = 'white';
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();

      } else {
        // Hold: draw full octogram, pulse
        holdFrame++;
        const pulse = 0.75 + 0.25 * Math.sin(holdFrame * 0.12);

        ctx.save();
        ctx.shadowBlur = 30 * pulse;
        ctx.shadowColor = 'rgba(251,191,36,0.8)';
        ctx.lineWidth = 1.5;

        edges.forEach(([a, b], i) => {
          ctx.beginPath();
          ctx.strokeStyle = i < 8
            ? `rgba(251,191,36,${0.7 * pulse})`
            : `rgba(20,184,166,${0.5 * pulse})`;
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });
        ctx.restore();

        // Spawn cracks after hold
        if (holdFrame >= HOLD_FRAMES && !cracksSpawned) {
          cracksSpawned = true;
          // From vertices
          pts.forEach(p => {
            const count = Math.floor(Math.random() * 3) + 2;
            for (let k = 0; k < count; k++) {
              const angle = Math.atan2(p.y - cy, p.x - cx) + (Math.random() - 0.5) * 1.2;
              cracks.push(new Crack(p.x, p.y, angle));
            }
          });
          // From center area
          for (let k = 0; k < 12; k++) {
            const angle = Math.random() * Math.PI * 2;
            const d = Math.random() * r * 0.4;
            cracks.push(new Crack(cx + Math.cos(angle) * d, cy + Math.sin(angle) * d, angle));
          }
        }

        // Update & draw cracks
        if (cracksSpawned) {
          let allDone = true;
          cracks.forEach(c => {
            c.update();
            c.draw(ctx);
            if (!c.done) allDone = false;
          });

          if (allDone && !transitioned && phaseRef.current === 'animating') {
            transitioned = true;
            setTimeout(() => setPhase('input'), 400);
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
      setTimeout(onAccessGranted, 800);
    } else {
      setError(true);
      setInputVal('');
      setTimeout(() => setError(false), 600);
    }
  };

  return (
    <div className="gate-root">
      {/* Noise texture */}
      <div className="gate-noise" />

      {/* Canvas */}
      <canvas ref={canvasRef} className="gate-canvas" />

      {/* Input overlay */}
      <div
        className="gate-input-wrap"
        style={{
          opacity: phase === 'input' || phase === 'granted' ? 1 : 0,
          transform: phase === 'input' || phase === 'granted' ? 'scale(1) translateY(0)' : 'scale(0.9) translateY(12px)',
          pointerEvents: phase === 'input' ? 'auto' : 'none',
        }}
      >
        <p className="gate-label">{inputLabel}<span className="gate-cursor">|</span></p>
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
        {error && <p className="gate-error">ACCESS DENIED</p>}
      </div>

      <style>{`
        .gate-root {
          position: fixed;
          inset: 0;
          background: #050505;
          display: flex;
          justify-content: center;
          align-items: center;
          font-family: 'Courier New', monospace;
          z-index: 9999;
        }
        .gate-canvas {
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        .gate-noise {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          opacity: 0.04;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        .gate-input-wrap {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.175,0.885,0.32,1.275);
        }
        .gate-label {
          color: rgba(251,191,36,0.7);
          font-size: 11px;
          letter-spacing: 5px;
          margin: 0;
          height: 16px;
        }
        .gate-cursor {
          animation: blink 1s step-end infinite;
          margin-left: 1px;
        }
        .gate-input {
          background: rgba(0,0,0,0.6);
          border: 1px solid rgba(251,191,36,0.25);
          color: rgba(20,184,166,0.95);
          padding: 14px 36px;
          font-size: 18px;
          font-family: 'Courier New', monospace;
          letter-spacing: 6px;
          outline: none;
          text-align: center;
          width: 240px;
          box-shadow: 0 0 24px rgba(251,191,36,0.08), inset 0 0 12px rgba(0,0,0,0.5);
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        .gate-input:focus {
          border-color: rgba(251,191,36,0.5);
          box-shadow: 0 0 32px rgba(251,191,36,0.15), inset 0 0 12px rgba(0,0,0,0.5);
        }
        .gate-input--error {
          border-color: rgba(239,68,68,0.6) !important;
          box-shadow: 0 0 24px rgba(239,68,68,0.2) !important;
          animation: gate-shake 0.5s ease;
        }
        .gate-error {
          color: rgba(239,68,68,0.8);
          font-size: 10px;
          letter-spacing: 4px;
          margin: 0;
          animation: gate-fadein 0.2s ease;
        }
        @keyframes blink {
          0%,100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes gate-shake {
          0%   { transform: translateX(0); }
          20%  { transform: translateX(-8px); }
          40%  { transform: translateX(8px); }
          60%  { transform: translateX(-5px); }
          80%  { transform: translateX(5px); }
          100% { transform: translateX(0); }
        }
        @keyframes gate-fadein {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
