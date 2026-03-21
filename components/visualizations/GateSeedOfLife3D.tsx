import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';

// 2π / (200s × 60fps) — matches VoidCSS `spin_200s_linear_infinite`
const ROT_SPEED = (2 * Math.PI) / (200 * 60);

// Seed of Life: 7 circles, radius R, outer centers at distance R from origin
const R = 4; // world-space units (camera z=8, fov=45 → visible height ≈ 6.6)
const CENTERS: [number, number][] = [
  [0, 0],
  [0, -R],
  [R * 0.866025, -R * 0.5],
  [R * 0.866025,  R * 0.5],
  [0,             R],
  [-R * 0.866025, R * 0.5],
  [-R * 0.866025, -R * 0.5],
];

interface DissolveSignal {
  progress: number;
}

interface GateSeedOfLife3DProps {
  dissolveSignal?: React.MutableRefObject<DissolveSignal>;
}

function buildCircleGeo(cx: number, cy: number, r: number, segs = 64): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push(new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

function SeedRings({ dissolveSignal }: { dissolveSignal?: React.MutableRefObject<DissolveSignal> }) {
  const groupRef = useRef<THREE.Group>(null);

  const geos = useMemo(
    () => CENTERS.map(([cx, cy]) => buildCircleGeo(cx, cy, R)),
    []
  );

  const mat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: 0xd4c380,
        transparent: true,
        opacity: 0.04,
        depthWrite: false,
      }),
    []
  );

  useFrame(() => {
    const dp = dissolveSignal?.current.progress ?? 0;
    // Ramp rotation: 1× idle → 4× at full dissolve
    const speedMult = 1 + dp * 3;
    if (groupRef.current) groupRef.current.rotation.z += ROT_SPEED * speedMult;
    // Brighten rings as the threshold opens (0.04 → 0.16)
    mat.opacity = 0.04 + dp * 0.12;
  });

  useEffect(
    () => () => {
      geos.forEach(g => g.dispose());
      mat.dispose();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <group ref={groupRef}>
      {geos.map((geo, i) => (
        <lineLoop key={i} geometry={geo} material={mat} />
      ))}
    </group>
  );
}

function BloomAnimator({
  dissolveSignal,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  bloomRef,
}: {
  dissolveSignal?: React.MutableRefObject<DissolveSignal>;
  bloomRef: React.RefObject<{ intensity: number } | null>;
}) {
  useFrame(() => {
    if (!bloomRef.current) return;
    const dp = dissolveSignal?.current.progress ?? 0;
    // Ramp Bloom intensity: 0.15 → 0.80 during dissolve
    bloomRef.current.intensity = 0.15 + dp * 0.65;
  });
  return null;
}

export default function GateSeedOfLife3D({ dissolveSignal }: GateSeedOfLife3DProps) {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isMobile =
    typeof window !== 'undefined' && window.innerWidth < 640;

  const [dpr, setDpr] = useState<[number, number]>(
    isMobile ? [1, 1] : [1, 1.5]
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bloomRef = useRef<any>(null);

  if (reducedMotion) return null;

  return (
    <Canvas
      frameloop="always"
      dpr={dpr}
      camera={{ position: [0, 0, 8], fov: 45 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
      gl={{ antialias: false, alpha: true }}
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} />
      <SeedRings dissolveSignal={dissolveSignal} />
      <BloomAnimator dissolveSignal={dissolveSignal} bloomRef={bloomRef} />
      <EffectComposer>
        <Bloom ref={bloomRef} luminanceThreshold={0.0} intensity={0.15} />
      </EffectComposer>
    </Canvas>
  );
}
