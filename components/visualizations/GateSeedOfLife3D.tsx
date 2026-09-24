import React, { useRef, useEffect } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import { getGateRenderDpr } from './renderQuality';

interface DissolveSignal {
  progress: number;
}

interface GateSeedOfLife3DProps {
  dissolveSignal?: React.MutableRefObject<DissolveSignal>;
}

const VERT_SRC = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG_SRC = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uProgress;
uniform vec2 uResolution;
#define TAU 6.283185307
#define R 0.38
#define LINE_T 0.004
#define GLOW_T 0.04

float sdRing(vec2 p, vec2 c, float r) {
  return abs(length(p - c) - r);
}

void main() {
  vec2 uv = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  uv.x *= uResolution.x / uResolution.y;

  float speed = (1.0 + uProgress * 3.0) * (TAU / 200.0);
  float a = uTime * speed;
  uv = mat2(cos(a), -sin(a), sin(a), cos(a)) * uv;

  float d = 1e9;
  d = min(d, sdRing(uv, vec2(0.0), R));
  for (int i = 0; i < 6; i++) {
    float ang = float(i) * TAU / 6.0;
    d = min(d, sdRing(uv, vec2(cos(ang), sin(ang)) * R, R));
  }

  float baseAlpha = 0.04 + uProgress * 0.12;
  float aa = max(fwidth(d), 0.0001);
  float ring = (1.0 - smoothstep(LINE_T - aa, LINE_T + aa, d)) * baseAlpha;
  float glow = (1.0 - smoothstep(0.0, GLOW_T + aa, d)) * baseAlpha * 0.3;
  float alpha = max(ring, glow);

  vec3 goldMid   = vec3(0.863, 0.765, 0.502);
  vec3 goldLight = vec3(0.941, 0.882, 0.647);
  vec3 color = mix(goldMid, goldLight, uProgress);

  gl_FragColor = vec4(color, alpha);
}
`;

export default function GateSeedOfLife3D({ dissolveSignal }: GateSeedOfLife3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current!;
    let disposed = false;
    let renderer: Renderer | null = null;
    let program: Program | null = null;
    let rafId = 0;
    let lastT = 0;
    let slowCount = 0;

    const syncResolution = () => {
      if (!renderer || !program) return;
      program.uniforms.uResolution.value = [
        renderer.gl.drawingBufferWidth,
        renderer.gl.drawingBufferHeight,
      ];
    };

    const onResize = () => {
      if (!renderer) return;
      renderer.dpr = getGateRenderDpr();
      renderer.setSize(window.innerWidth, window.innerHeight);
      syncResolution();
    };
    window.addEventListener('resize', onResize);

    try {
      renderer = new Renderer({
        canvas,
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
        dpr: getGateRenderDpr(),
      });
    } catch (err) {
      console.error('[GateSeedOfLife3D] WebGL context could not be created:', err);
      window.removeEventListener('resize', onResize);
      return;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);

    const geometry = new Triangle(renderer.gl);
    program = new Program(renderer.gl, {
      vertex: VERT_SRC,
      fragment: FRAG_SRC,
      uniforms: {
        uTime:       { value: 0 },
        uProgress:   { value: 0 },
        uResolution: { value: [1, 1] },
      },
      transparent: true,
      depthTest: false,
    });

    syncResolution();

    const mesh = new Mesh(renderer.gl, { geometry, program });

    function frame(t: number) {
      if (disposed || !renderer || !program) return;
      const delta = t - lastT;
      lastT = t;
      if (delta > 50) {
        if (++slowCount > 10 && renderer.dpr > 1) {
          renderer.dpr = 1;
          renderer.setSize(window.innerWidth, window.innerHeight);
          syncResolution();
          slowCount = 0;
        }
      } else {
        slowCount = Math.max(0, slowCount - 1);
      }

      if (renderer.gl.isContextLost()) {
        cancelAnimationFrame(rafId);
        return;
      }

      program.uniforms.uTime.value = (t / 1000) % 2000;
      program.uniforms.uProgress.value = dissolveSignal?.current?.progress ?? 0;
      renderer.render({ scene: mesh });
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []); // dissolveSignal is a stable ref — no dep needed

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
    />
  );
}
