import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { motion, AnimatePresence } from 'framer-motion';
import { INSIGHT_OUROBOROS_STAGES, getOuroborosStageByNumber } from '../../services/insightOuroborosService';
import { typography, effects, theme } from '../../theme.ts';
import { Zap, Info, ChevronRight, Compass, Timer, Target } from 'lucide-react';

interface InsightOuroborosVisualizerProps {
  selectedStage?: number | null;
  onSelectStage?: (stage: number) => void;
}

// "Alchemical Void" Color Palette for Insight Stages
const STAGE_COLORS: Record<number, string> = {
  // Pre-Vipassana: Stone & Deep Blue (1-4)
  1: '#78716c', 2: '#57534e', 3: '#44403c', 4: '#292524',
  // Vipassana Begins: Amber & Gold (5-6)
  5: '#d97706', 6: '#f59e0b',
  // Dark Night: Deep Rose & Crimson (7-10)
  7: '#be123c', 8: '#9f1239', 9: '#881337', 10: '#4c0519',
  // High Equanimity: Emerald & Teal (11-16)
  11: '#059669', 12: '#10b981', 13: '#34d399', 14: '#6ee7b7', 15: '#a7f3d0', 16: '#ecfdf5',
};

const PHASE_THEMES: Record<string, { color: string; icon: any }> = {
  'Pre-Vipassana': { color: '#78716c', icon: Compass },
  'Vipassana Begins': { color: '#fbbf24', icon: Zap },
  'Dark Night': { color: '#f43f5e', icon: Target },
  'High Equanimity': { color: '#10b981', icon: Timer },
};

// Sub-component for the Info Panel
const StageDetails = memo(({ stageNum }: { stageNum: number }) => {
  const stage = getOuroborosStageByNumber(stageNum);
  if (!stage) return null;

  const phase = PHASE_THEMES[stage.phase];
  const Icon = phase.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`h-full flex flex-col ${effects.glassDark} border border-stone-800/60 rounded-2xl overflow-hidden`}
    >
      <div className="p-5 border-b border-stone-800/40 bg-white/5">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: STAGE_COLORS[stageNum] }} />
          <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-bold">{stage.phase}</span>
        </div>
        <h4 className={`${typography.h3} text-stone-100 mb-1 font-serif italic`}>{stage.name}</h4>
        <p className="text-xs text-stone-500 font-mono italic">Stage {stage.stage} of 16</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin scrollbar-thumb-stone-800">
        <section>
          <p className={`${typography.bodySmall} text-stone-300 leading-relaxed italic`}>"{stage.description}"</p>
        </section>

        <section className="space-y-3">
          <h5 className="text-[10px] uppercase tracking-widest text-stone-500 font-bold flex items-center gap-2">
            <Icon size={12} style={{ color: phase.color }} />
            Key Phenomenological Markers
          </h5>
          <ul className="space-y-2">
            {stage.keyMarkers.map((marker, i) => (
              <li key={i} className="flex items-start gap-3 group">
                <div className="mt-1.5 w-1 h-1 rounded-full bg-stone-700 group-hover:bg-stone-400 transition-colors" />
                <span className="text-xs text-stone-400 leading-snug group-hover:text-stone-200 transition-colors">{marker}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-4 border-t border-stone-800/40">
          <div className="flex items-center justify-between text-[10px] text-stone-500 font-mono">
            <span>TRANSITION DURATION</span>
            <span className="text-stone-300">{stage.duration}</span>
          </div>
        </section>
      </div>
    </motion.div>
  );
});

export default function InsightOuroborosVisualizer({ 
  selectedStage: externalSelectedStage, 
  onSelectStage: externalOnSelectStage 
}: InsightOuroborosVisualizerProps) {
  const [selectedStage, setSelectedStage] = useState<number | null>(externalSelectedStage || null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const stagePointsRef = useRef<any[]>([]);
  const animationIdRef = useRef<number | null>(null);

  const handleSelectStage = useCallback((stage: number) => {
    setSelectedStage(stage);
    externalOnSelectStage?.(stage);
  }, [externalOnSelectStage]);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- Scene Setup ---
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const scene = new THREE.Scene();
    scene.background = null; // Transparent for CSS background
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 15, 25);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    controls.maxDistance = 50;
    controls.minDistance = 10;

    // --- Path Geometry: The Lemniscate (Infinity Loop) ---
    const curvePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * Math.PI * 2;
      const scale = 12;
      const x = (scale * Math.cos(t)) / (1 + Math.sin(t) ** 2);
      const z = (scale * Math.sin(t) * Math.cos(t)) / (1 + Math.sin(t) ** 2);
      const y = Math.sin(t * 2) * 2; // Subtle vertical variance
      curvePoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(curvePoints, true);

    // --- The Serpent Body (Wireframe Tube) ---
    const tubeGeo = new THREE.TubeGeometry(curve, 100, 0.15, 8, true);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x292524,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(tubeMesh);

    // --- Stage Nodes (Glowing Crystals) ---
    INSIGHT_OUROBOROS_STAGES.forEach((stage, idx) => {
      const t = idx / INSIGHT_OUROBOROS_STAGES.length;
      const pos = curve.getPointAt(t);
      const color = new THREE.Color(STAGE_COLORS[stage.stage]);

      const nodeGeo = new THREE.IcosahedronGeometry(0.4, 1);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2,
      });
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.copy(pos);
      node.userData = { stageNumber: stage.stage };
      scene.add(node);

      // Light glow
      const pointLight = new THREE.PointLight(color, 1, 5);
      pointLight.position.copy(pos);
      scene.add(pointLight);

      stagePointsRef.current.push(node);
    });

    // --- Particle Flow (River of Insight) ---
    const partCount = 1000;
    const partGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array(partCount * 3);
    const colArr = new Float32Array(partCount * 3);
    const partSeeds = new Float32Array(partCount); // Store individual 't' values

    for (let i = 0; i < partCount; i++) {
      const t = Math.random();
      partSeeds[i] = t;
      const p = curve.getPointAt(t);
      posArr[i * 3] = p.x;
      posArr[i * 3 + 1] = p.y;
      posArr[i * 3 + 2] = p.z;
      
      const c = new THREE.Color(STAGE_COLORS[Math.floor(t * 16) + 1] || '#ffffff');
      colArr[i * 3] = c.r;
      colArr[i * 3 + 1] = c.g;
      colArr[i * 3 + 2] = c.b;
    }

    partGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    partGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    const partMat = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
    const points = new THREE.Points(partGeo, partMat);
    scene.add(points);

    // --- Interaction ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(stagePointsRef.current);
      if (intersects.length > 0) {
        const stageNum = intersects[0].object.userData.stageNumber;
        handleSelectStage(stageNum);
      }
    };
    renderer.domElement.addEventListener('click', onClick);

    // --- Animation Loop ---
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      controls.update();

      // Animate particles along path
      const posAttr = partGeo.getAttribute('position');
      const colAttr = partGeo.getAttribute('color');
      for (let i = 0; i < partCount; i++) {
        partSeeds[i] = (partSeeds[i] + 0.001) % 1;
        const p = curve.getPointAt(partSeeds[i]);
        posAttr.setXYZ(i, p.x, p.y, p.z);
        
        const stageIdx = Math.floor(partSeeds[i] * 16) + 1;
        const c = new THREE.Color(STAGE_COLORS[stageIdx] || '#ffffff');
        colAttr.setXYZ(i, c.r, c.g, c.b);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Pulse selected node
      stagePointsRef.current.forEach(node => {
        if (node.userData.stageNumber === selectedStage) {
          const s = 1.5 + Math.sin(Date.now() * 0.005) * 0.2;
          node.scale.set(s, s, s);
          node.material.emissiveIntensity = 1 + Math.sin(Date.now() * 0.005);
        } else {
          node.scale.set(1, 1, 1);
          node.material.emissiveIntensity = 0.5;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, [handleSelectStage, selectedStage]);

  return (
    <div className="w-full h-full flex flex-col lg:flex-row gap-6">
      {/* Visualizer Side */}
      <div className="relative flex-1 min-h-[400px] lg:h-full rounded-3xl overflow-hidden border border-stone-800/40 bg-stone-950/20 shadow-2xl group">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 bg-radial-gradient from-stone-900/40 via-transparent to-transparent opacity-50" />
        
        {/* Three.js Container */}
        <div ref={containerRef} className="w-full h-full cursor-crosshair" />

        {/* HUD: Legend */}
        <div className="absolute bottom-6 left-6 flex flex-wrap gap-3 max-w-sm pointer-events-none">
          {Object.entries(PHASE_THEMES).map(([name, theme]) => (
            <div key={name} className={`${effects.glassDark} px-3 py-1.5 rounded-full border border-stone-800/40 flex items-center gap-2 shadow-sm`}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.color }} />
              <span className="text-[9px] uppercase tracking-widest text-stone-400 font-bold">{name}</span>
            </div>
          ))}
        </div>

        {/* Floating Title (Internal) */}
        <div className="absolute top-6 left-6 pointer-events-none">
          <h2 className={`${typography.h2} text-stone-100 font-serif italic mb-1`}>The Ouroboros of Insight</h2>
          <p className={`${typography.caption} text-stone-500 uppercase tracking-widest`}>Progress of Insight • 16 Stages</p>
        </div>
      </div>

      {/* Info Side */}
      <div className="w-full lg:w-[380px] h-[400px] lg:h-full flex-shrink-0">
        <AnimatePresence mode="wait">
          {selectedStage ? (
            <StageDetails key={selectedStage} stageNum={selectedStage} />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`h-full flex flex-col items-center justify-center text-center p-8 ${effects.glassDark} border border-dashed border-stone-800/60 rounded-2xl`}
            >
              <div className="w-16 h-16 rounded-full bg-stone-900/50 flex items-center justify-center border border-stone-800/40 mb-6">
                <Info size={32} className="text-stone-600" />
              </div>
              <h4 className={`${typography.h4} text-stone-200 mb-2 font-serif italic`}>The Map of Awakening</h4>
              <p className="text-xs text-stone-500 leading-relaxed max-w-[200px]">
                Select a stage node on the sacred loop to explore its phenomenological characteristics.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}