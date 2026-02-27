import React, { useState, lazy, Suspense } from 'react';
import { Box, FileText } from 'lucide-react';
import { ActiveTab } from '../../types.ts';
import { MerkabaIcon } from '../shared/MerkabaIcon.tsx';
import { FlowerOfLifeIcon, CompassRoseIcon, OctagramStarIcon } from '../shared/SacredNavIcons';
import LoadingFallback from '../shared/LoadingFallback.tsx';

// Lazy load heavy components
const AQALQuadrantsVisualization = lazy(() => import('../visualizations/AQALQuadrantsVisualization.tsx').then(module => ({ default: module.AQALQuadrantsVisualization })));
const IntegralMapPDF = lazy(() => import('../shared/IntegralMapPDF.tsx'));

interface DashboardTabProps {
  openGuidedPracticeGenerator: () => void;
  setActiveTab: (tab: ActiveTab) => void;
}

export default function DashboardTab({ openGuidedPracticeGenerator, setActiveTab }: DashboardTabProps) {
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSource, setAudioSource] = useState<string | null>(null);
  const [show3DVisualization, setShow3DVisualization] = useState(false);
  const [showPDF, setShowPDF] = useState(false);

  // Initialize audio on first interaction
  const initAudio = () => {
    if (!audioSource) {
      setAudioSource("https://files.catbox.moe/kbn0ap.mp3");
      // Use a timeout to ensure source is set before playing
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().catch(() => {
            // Autoplay might still be blocked, but at least we tried after interaction
          });
          setIsPlaying(true);
        }
      }, 50);
    } else {
      // Toggle play/pause if already initialized
      if (audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.play();
          setIsPlaying(true);
        }
      }
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-start min-h-full text-center overflow-y-auto pt-12 pb-32 lg:pb-8">
      {/* Subtle background effect - background icon */}
      <MerkabaIcon className="absolute inset-0 w-full h-full text-slate-700/30 opacity-5 pointer-events-none" style={{ transform: 'scale(2.5)' }} />

      {/* Refined ambient glow - single, subtle layer */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-amber-500/8 via-emerald-500/8 to-purple-500/8 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }}></div>
      </div>

      {/* Content container */}
      <div className="relative z-10 max-w-4xl px-6">
        {/* Header Section */}
        <header className="mb-8 animate-fade-in">
          {/* Subtle accent line above title */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-accent/50"></div>
            <span className="text-xs font-mono text-accent/70 tracking-wider uppercase">Integral Life Practice</span>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-accent/50"></div>
          </div>

          {/* Main heading - refined, readable, elegant */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-serif text-slate-100 tracking-wide mb-4 leading-tight">
            <span className="bg-gradient-to-r from-amber-400 via-accent to-emerald-400 bg-clip-text text-transparent">Aura Operating System</span>
          </h1>

          {/* Subtitle with better spacing and hierarchy */}
          <p className="text-lg text-slate-300 mt-6 max-w-2xl mx-auto leading-relaxed font-light">
            Your operating system for conscious development. Choose from evidence-based practices, or generate a custom journey tailored to your goals.
          </p>
        </header>

        {/* Central icon with subtle glow */}
        <button
          type="button"
          className="animate-fade-in-up relative py-4 mb-4 cursor-pointer bg-transparent border-0 p-0 hover:opacity-80 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950 rounded-lg"
          style={{ animationDelay: '100ms' }}
          onClick={initAudio}
          aria-label={isPlaying ? "Pause ambient audio" : "Play ambient audio"}
        >
          {/* Subtle icon halo */}
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className={`w-48 h-48 bg-gradient-to-r from-purple-500/10 to-teal-500/10 rounded-full blur-2xl transition-all duration-1000 ${isPlaying ? 'animate-pulse scale-110' : ''}`} style={{ animationDuration: '6s' }}></div>
          </div>

          {/* Icon */}
          <div className="relative">
            <OctagramStarIcon size={160} className={`text-accent mx-auto opacity-90 transition-all duration-700 ${isPlaying ? 'drop-shadow-[0_0_30px_rgba(20,184,166,0.5)]' : 'drop-shadow-[0_0_20px_rgba(20,184,166,0.3)]'}`} />
          </div>
        </button>

        {/* Action buttons - refined styling */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 animate-fade-in-up justify-center" style={{ animationDelay: '200ms' }}>
          {/* Primary action button */}
          <button
            onClick={openGuidedPracticeGenerator}
            className="group relative btn-luminous font-bold py-3 px-8 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 overflow-hidden"
            style={{
              boxShadow: '0 0 20px rgba(168, 85, 247, 0.2), 0 0 40px rgba(34, 197, 233, 0.1)'
            }}
          >
            {/* Subtle shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <FlowerOfLifeIcon size={18} />
            <span>Generate Custom Practice</span>
          </button>

          {/* Secondary action button */}
          <button
            onClick={() => setActiveTab('browse')}
            className="group relative font-semibold py-3 px-8 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105"
            style={{
              background: 'rgba(51, 65, 85, 0.4)',
              border: '1px solid rgba(34, 197, 233, 0.3)',
              boxShadow: '0 0 15px rgba(34, 197, 233, 0.1), inset 0 0 15px rgba(255, 255, 255, 0.03)'
            }}
          >
            {/* Subtle border glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg pointer-events-none" style={{
              background: `radial-gradient(circle at 50% 50%, rgba(34, 197, 233, 0.08), transparent)`,
              filter: 'blur(15px)'
            }}></div>
            <CompassRoseIcon size={18} />
            <span>Browse All Practices</span>
          </button>
        </div>

        {/* Bottom text - signature */}
        <div className="mt-4 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <p className="text-xs text-slate-500 tracking-widest uppercase opacity-50 hover:opacity-70 transition-opacity cursor-default">
            Body • Mind • Spirit • Shadow
          </p>
        </div>

        {/* AQAL Quadrants Visualization Section */}
        <div className="max-w-6xl mx-auto mt-16">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold font-serif text-slate-100 mb-4 tracking-wide">The AQAL Quadrants</h2>
            <p className="text-lg text-slate-300 mb-8">Interactive 3D Visualization of Integral Theory</p>
          </div>

          {!show3DVisualization ? (
            <div className="flex flex-col items-center justify-center py-20">
              <button
                onClick={() => setShow3DVisualization(true)}
                className="group relative btn-luminous font-bold py-4 px-8 rounded-lg flex items-center justify-center gap-3 transition-all duration-300 transform hover:scale-105"
                style={{
                  boxShadow: '0 0 20px rgba(96, 165, 250, 0.2), 0 0 40px rgba(139, 92, 246, 0.1)'
                }}
              >
                <Box size={24} className="group-hover:rotate-12 transition-transform duration-300" />
                <span>Load 3D Visualization</span>
              </button>
              <p className="text-slate-500 text-sm mt-4">Click to load interactive 3D scene</p>
            </div>
          ) : (
            <div className="rounded-xl overflow-hidden h-[50vh] sm:h-[60vh] lg:h-[80vh]" style={{
              border: '1px solid rgba(96, 165, 250, 0.2)',
              boxShadow: '0 0 60px rgba(96, 165, 250, 0.08), 0 0 120px rgba(139, 92, 246, 0.05), inset 0 0 40px rgba(0, 0, 0, 0.5)'
            }}>
              <Suspense fallback={<LoadingFallback text="Initializing 3D scene..." />}>
                <AQALQuadrantsVisualization />
              </Suspense>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-slate-300 text-sm">
              Explore the four quadrants of AQAL: Interior-Individual (I), Exterior-Individual (IT), Interior-Collective (WE), and Exterior-Collective (ITS)
            </p>
          </div>
        </div>

        {/* The Integral Map PDF Section */}
        {!showPDF ? (
          <div className="max-w-2xl mx-auto mt-16 text-center">
            <button
              onClick={() => setShowPDF(true)}
              className="group relative font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2 mx-auto transition-all duration-300 transform hover:scale-105"
              style={{
                background: 'rgba(51, 65, 85, 0.4)',
                border: '1px solid rgba(34, 197, 233, 0.3)',
                boxShadow: '0 0 15px rgba(34, 197, 233, 0.1)'
              }}
            >
              <FileText size={18} />
              <span>Load Integral Map Resources</span>
            </button>
            <p className="text-slate-500 text-sm mt-3">View comprehensive integral theory diagrams</p>
          </div>
        ) : (
          <Suspense fallback={<div className="h-96 flex items-center justify-center"><LoadingFallback text="Loading resources..." size="small" /></div>}>
            <IntegralMapPDF />
          </Suspense>
        )}

        {/* Empty State / Welcome Component */}
        <div className="max-w-4xl mx-auto mt-24 mb-16 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
          <div className="card-glass border border-accent/30 rounded-2xl p-8 relative overflow-hidden bg-stone-950/80">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"></div>

            <div className="flex flex-col items-center text-center relative z-10">
              <FlowerOfLifeIcon size={48} className="text-accent mb-6 opacity-80" />

              <h2 className="text-3xl font-serif text-slate-100 mb-4 tracking-wide">
                Begin your integral journey
              </h2>
              <p className="text-slate-300 mb-10 max-w-lg leading-relaxed font-light">
                You haven't completed any sessions yet. This dashboard will eventually become your central hub for self-discovery, mapping your evolution across Body, Mind, Spirit, and Shadow.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {/* Starter Option 1: Meditation */}
                <button
                  onClick={() => setActiveTab('browse')}
                  className="card-glass-interactive bg-stone-900/50 p-6 flex flex-col items-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-teal-900/30 border border-teal-500/30 flex items-center justify-center mb-4 text-teal-400 group-hover:scale-110 group-hover:bg-teal-900/50 transition-all duration-300">
                    <CompassRoseIcon size={24} />
                  </div>
                  <h3 className="font-serif text-xl text-slate-200 mb-2">Try a Meditation practice</h3>
                  <p className="text-sm text-slate-400">Centers your spirit and builds baseline concentration.</p>
                </button>

                {/* Starter Option 2: AI Coach */}
                <button
                  onClick={() => setActiveTab('spirit-tools')}
                  className="card-glass-interactive bg-stone-900/50 p-6 flex flex-col items-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-purple-900/30 border border-purple-500/30 flex items-center justify-center mb-4 text-purple-400 group-hover:scale-110 group-hover:bg-purple-900/50 transition-all duration-300">
                    <MerkabaIcon size={24} />
                  </div>
                  <h3 className="font-serif text-xl text-slate-200 mb-2">Explore the AI Coach</h3>
                  <p className="text-sm text-slate-400">Discuss your goals directly with your integral companion.</p>
                </button>

                {/* Starter Option 3: Assessment */}
                <button
                  onClick={() => setActiveTab('aqal')}
                  className="card-glass-interactive bg-stone-900/50 p-6 flex flex-col items-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-amber-900/30 border border-amber-500/30 flex items-center justify-center mb-4 text-amber-400 group-hover:scale-110 group-hover:bg-amber-900/50 transition-all duration-300">
                    <Box size={24} />
                  </div>
                  <h3 className="font-serif text-xl text-slate-200 mb-2">Take an Assessment</h3>
                  <p className="text-sm text-slate-400">Map your current developmental stage and active lines.</p>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* More spacer after Welcome */}
        <div className="h-16"></div>
      </div>

      {/* Background Audio - starts on interaction */}
      <audio ref={audioRef} loop>
        {audioSource && <source src={audioSource} type="audio/mpeg" />}
      </audio>

      {/* Pause Control Line - thin horizontal line at bottom */}
      {audioSource && (
        <button
          onClick={initAudio}
          className={`fixed bottom-0 left-0 right-0 h-1 transition-colors cursor-pointer z-40 ${isPlaying ? 'bg-accent/50' : 'bg-transparent hover:bg-white/10'}`}
          title={isPlaying ? "Click to pause" : "Click to play"}
          aria-label={isPlaying ? "Pause audio" : "Play audio"}
        />
      )}
    </div>
  );
}
