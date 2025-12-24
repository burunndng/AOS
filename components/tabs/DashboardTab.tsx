import React, { useState } from 'react';
import { Sparkles, Search } from 'lucide-react';
import { ActiveTab } from '../../types.ts';
import { MerkabaIcon } from '../shared/MerkabaIcon.tsx';
import VideoMinigame from '../shared/VideoMinigame.tsx';
import { AQALQuadrantsVisualization } from '../visualizations/AQALQuadrantsVisualization.tsx';

interface DashboardTabProps {
  openGuidedPracticeGenerator: () => void;
  setActiveTab: (tab: ActiveTab) => void;
}

export default function DashboardTab({ openGuidedPracticeGenerator, setActiveTab }: DashboardTabProps) {
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Start playing on first interaction
  React.useEffect(() => {
    const handleFirstInteraction = () => {
      if (!hasStarted && audioRef.current) {
        audioRef.current.play().catch(() => {
          // Autoplay blocked, will try again on next interaction
        });
        setIsPlaying(true);
        setHasStarted(true);
        document.removeEventListener('click', handleFirstInteraction);
      }
    };

    document.addEventListener('click', handleFirstInteraction);
    return () => document.removeEventListener('click', handleFirstInteraction);
  }, [hasStarted]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-start min-h-full text-center overflow-y-auto pt-12 pb-20">
      {/* Subtle background effect - background icon */}
      <MerkabaIcon className="absolute inset-0 w-full h-full text-slate-700/30 opacity-5" style={{ transform: 'scale(2.5)' }}/>

      {/* Refined ambient glow - single, subtle layer */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-purple-500/8 via-transparent to-cyan-500/8 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }}></div>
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
          <h1 className="text-5xl md:text-6xl font-bold font-mono text-slate-100 tracking-tight mb-4 leading-tight">
            Welcome to <span className="bg-gradient-to-r from-purple-400 via-accent to-cyan-400 bg-clip-text text-transparent">Aura OS</span>
          </h1>

          {/* Subtitle with better spacing and hierarchy */}
          <p className="text-lg text-slate-400 mt-6 max-w-2xl mx-auto leading-relaxed font-light">
            Your operating system for conscious development. Choose from evidence-based practices, or generate a custom journey tailored to your goals.
          </p>
        </header>

        {/* Central icon with subtle glow */}
        <div className="animate-fade-in-up relative py-4 mb-4" style={{ animationDelay: '100ms' }}>
          {/* Subtle icon halo */}
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className="w-48 h-48 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '6s' }}></div>
          </div>

          {/* Icon */}
          <div className="relative">
            <MerkabaIcon size={160} className="text-accent mx-auto opacity-90" style={{
              filter: 'drop-shadow(0 0 20px rgba(34, 197, 233, 0.3))'
            }} />
          </div>
        </div>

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
            <Sparkles size={18} />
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
            <Search size={18} />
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
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-slate-100 mb-4">The AQAL Quadrants</h2>
            <p className="text-lg text-slate-400 mb-8">Interactive 3D Visualization of Integral Theory</p>
          </div>

          <div className="bg-slate-900 border-2 border-slate-700 rounded-lg overflow-hidden h-[50vh] sm:h-[60vh] lg:h-[80vh]">
            <AQALQuadrantsVisualization />
          </div>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Explore the four quadrants of AQAL: Interior-Individual (I), Exterior-Individual (IT), Interior-Collective (WE), and Exterior-Collective (ITS)
            </p>
          </div>
        </div>

        {/* Spacer between visualization and PDF */}
        <div className="h-16"></div>

        {/* The Integral Map PDF Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-slate-100 mb-4">The Integral Map</h2>
            <p className="text-lg text-slate-400 mb-8">A Guide to Wholeness</p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 space-y-6">
            {/* Mobile: Show download prompt */}
            <div className="sm:hidden mb-4 p-4 bg-accent/10 rounded-lg border border-accent/20 text-center space-y-4">
              <p className="text-sm text-slate-300">PDFs work best when downloaded on mobile</p>
              <a
                href="https://files.catbox.moe/6cmv57.pdf"
                download="The_Integral_Map.pdf"
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-slate-900 rounded-lg font-semibold hover:bg-accent/90 transition-colors"
              >
                <span>Download PDF</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </a>
            </div>

            {/* Desktop: Show iframe */}
            <div className="hidden sm:block aspect-[8.5/11] relative rounded-lg overflow-hidden border-2 border-slate-700/50 bg-slate-900">
              <iframe
                src="https://files.catbox.moe/6cmv57.pdf"
                className="w-full h-full"
                title="The Integral Map: A Guide to Wholeness"
              />
            </div>

            <div className="space-y-4">
              <p className="text-slate-300 text-center">
                Explore the comprehensive framework for integral life practice
              </p>
              <div className="flex justify-center">
                <a
                  href="https://files.catbox.moe/6cmv57.pdf"
                  download
                  className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-slate-900 rounded-lg font-semibold hover:bg-accent/90 transition-colors"
                >
                  <span>Download PDF</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* More spacer after PDF */}
        <div className="h-16"></div>
      </div>

      {/* Background Audio - starts on first interaction */}
      <audio ref={audioRef} loop>
        <source src="https://files.catbox.moe/kbn0ap.mp3" type="audio/mpeg" />
      </audio>

      {/* Pause Control Line - thin horizontal line at bottom */}
      <button
        onClick={togglePlayPause}
        className="fixed bottom-0 left-0 right-0 h-1 bg-black hover:bg-gray-800 transition-colors cursor-pointer z-40"
        title={isPlaying ? "Click to pause" : "Click to play"}
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
      />
    </div>
  );
}
