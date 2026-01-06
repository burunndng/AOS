import React, { useState, useEffect, useMemo, useRef } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import { TabShell } from '../shared/TabShell';
import {
  Triangle, Square, Hexagon, Star, Moon, Octagon,
  CheckCircle2, Circle, ChevronRight, Lock, Menu, X
} from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

// Alchemical/Geometric Icons with Earthy Tones
const getRegionIcon = (regionId: string, size = 18) => {
  const props = { size, strokeWidth: 1.5 };
  switch (regionId) {
    case 'core': return <Triangle {...props} className="text-amber-500 rotate-180" />; // Gold/Foundation
    case 'body': return <Square {...props} className="text-rose-500 rotate-45" />; // Red/Earth
    case 'mind': return <Hexagon {...props} className="text-sky-400" />; // Air/Clarity
    case 'spirit': return <Star {...props} className="text-yellow-300" />; // Light
    case 'shadow': return <Moon {...props} className="text-violet-400" />; // Mystery
    case 'integral': return <Octagon {...props} className="text-emerald-500" />; // Wholeness
    default: return <Circle {...props} className="text-stone-500" />;
  }
};

export default function JourneyTab({ journeyProgress, updateJourneyProgress }: JourneyTabProps) {
  const progressRef = useRef(journeyProgress);
  useEffect(() => { progressRef.current = journeyProgress; }, [journeyProgress]);

  const [selectedRegion, setSelectedRegion] = useState<string>(
    journeyProgress.currentRegion || 'core'
  );
  // Default to 0, will be corrected by effect if needed
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const currentRegion = useMemo(() => journeyRegions.find((r) => r.id === selectedRegion), [selectedRegion]);
  const currentCard = currentRegion?.cards[selectedCardIndex];

  // Restore position
  useEffect(() => {
    if (!currentRegion) return;
    const savedCardId = progressRef.current.currentCard;
    if (savedCardId) {
      const idx = currentRegion.cards.findIndex((c) => c.id === savedCardId);
      if (idx >= 0) setSelectedCardIndex(idx);
    }
  }, [currentRegion?.id]);

  // Autosave
  useEffect(() => {
    const next = {
      ...progressRef.current,
      currentRegion: selectedRegion,
      currentCard: currentCard?.id,
    };
    if (next.currentRegion === progressRef.current.currentRegion && next.currentCard === progressRef.current.currentCard) return;
    updateJourneyProgress(next);
  }, [selectedRegion, currentCard?.id, updateJourneyProgress]);

  const handleCardComplete = () => {
    if (!currentCard || !currentRegion) return;
    
    const newCompleted = [...progressRef.current.completedCards];
    if (!newCompleted.includes(currentCard.id)) newCompleted.push(currentCard.id);

    const regionIds = currentRegion.cards.map(c => c.id);
    const isRegionComplete = regionIds.every(id => newCompleted.includes(id));
    
    let newBadges = [...progressRef.current.earnedBadges];
    let newVisited = [...progressRef.current.visitedRegions];

    if (isRegionComplete) {
      const badgeId = `${selectedRegion}-complete`;
      if (!newBadges.includes(badgeId)) newBadges.push(badgeId);
      if (!newVisited.includes(selectedRegion)) newVisited.push(selectedRegion);
    }

    updateJourneyProgress({
      ...progressRef.current,
      completedCards: newCompleted,
      earnedBadges: newBadges,
      visitedRegions: newVisited
    });

    // Auto-advance
    if (selectedCardIndex < currentRegion.cards.length - 1) {
      setTimeout(() => setSelectedCardIndex(i => i + 1), 600);
    }
  };

  return (
    <TabShell tab="journey" hideHeader={true}>
      <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] min-h-[600px] overflow-hidden rounded-2xl border border-stone-800 bg-stone-950 shadow-2xl relative">

        {/* Mobile Backdrop when Sidebar is Open */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden rounded-2xl"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* SIDEBAR: The Syllabus - Collapsible */}
        <div className={`flex-shrink-0 bg-slate-950 overflow-y-auto overflow-x-hidden custom-scrollbar fixed lg:relative inset-y-0 left-0 z-30 border-slate-800 lg:inset-auto border-0 lg:border-r lg:shadow-2xl transition-all duration-400 ease-out ${
          sidebarOpen
            ? 'w-64 lg:w-80 opacity-100 translate-x-0 shadow-2xl border-r'
            : 'w-0 lg:w-80 opacity-0 lg:opacity-100 -translate-x-full lg:translate-x-0 lg:border-r lg:shadow-none pointer-events-none lg:pointer-events-auto'
        }`}>
          <div className={`p-6 pb-4 border-b border-slate-800 transition-opacity duration-500 ${
            sidebarOpen ? 'opacity-100' : 'opacity-0 lg:opacity-100'
          }`}>
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 shadow-lg shadow-amber-500/50"></span>
              The Path
            </h2>
          </div>

          <div className={`p-6 pt-4 transition-opacity duration-500 ${
            sidebarOpen ? 'opacity-100' : 'opacity-0 lg:opacity-100'
          }`}>
            
            <div className="space-y-4">
              {journeyRegions.map((region, rIdx) => {
                const isRegionActive = region.id === selectedRegion;
                const isRegionComplete = journeyProgress.earnedBadges.includes(`${region.id}-complete`);

                return (
                  <div key={region.id} className="relative">
                    {/* Region Header - ALWAYS UNLOCKED */}
                    <button
                      onClick={() => { setSelectedRegion(region.id); setSelectedCardIndex(0); window.innerWidth < 1024 && setSidebarOpen(false); }}
                      className={`flex items-center gap-3 w-full text-left mb-3 group rounded-lg px-3 py-2.5 transition-all duration-300 min-h-[44px] ${
                        isRegionActive
                          ? 'bg-slate-800 shadow-md'
                          : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <div className={`flex-shrink-0 transition-transform duration-300 ${isRegionActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                        {getRegionIcon(region.id, 18)}
                      </div>
                      <span className={`truncate flex-1 text-sm font-semibold tracking-tight transition-colors duration-200 ${
                        isRegionActive ? 'text-amber-50' : 'text-slate-300 group-hover:text-slate-100'
                      }`}>
                        {region.name}
                      </span>
                      {isRegionComplete && <CheckCircle2 size={14} className="flex-shrink-0 text-emerald-400" />}
                    </button>

                    {/* Chapter List (Cards) - Always show for active region */}
                    {isRegionActive && (
                      <div className="ml-[1.1rem] border-l border-slate-800 pl-4 space-y-2 animate-in fade-in duration-300">
                        {region.cards.map((card, cIdx) => {
                          const isCardActive = isRegionActive && cIdx === selectedCardIndex;
                          const isCardComplete = journeyProgress.completedCards.includes(card.id);

                          return (
                            <button
                              key={card.id}
                              onClick={() => { setSelectedCardIndex(cIdx); window.innerWidth < 1024 && setSidebarOpen(false); }}
                              className={`flex items-center justify-between w-full text-left py-2.5 px-3 rounded-md text-sm min-h-[44px] transition-all duration-200 group ${
                                isCardActive
                                  ? 'bg-amber-900/40 text-amber-50 font-medium shadow-sm border-l-2 border-amber-500 pl-2.5'
                                  : isCardComplete
                                    ? 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-300'
                                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                              }`}
                            >
                              <span className="truncate pr-2 flex-1">{card.title}</span>
                              {isCardComplete && <CheckCircle2 size={12} className="flex-shrink-0 text-emerald-400" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* MAIN CONTENT: The Reader */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-stone-950 relative custom-scrollbar">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-900/5 via-stone-950/0 to-stone-950/0 pointer-events-none" />

          {/* Single Unified Sidebar Toggle Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`fixed lg:hidden top-6 left-6 z-40 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-slate-100 active:bg-slate-600 transition-all duration-300 shadow-lg hover:shadow-xl ${
              sidebarOpen
                ? 'opacity-100 scale-100'
                : 'opacity-100 scale-100'
            }`}
            title={sidebarOpen ? 'Close navigation' : 'Open navigation'}
            aria-label={sidebarOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>

          {currentCard ? (
            <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-10 lg:py-12 relative z-10">
              
              {/* Breadcrumb */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs font-mono text-stone-500 mb-8 uppercase tracking-wider">
                <span className="text-amber-500/80 font-semibold">{currentRegion?.name}</span>
                <ChevronRight size={8} className="hidden sm:block" />
                <span>Part {selectedCardIndex + 1} of {currentRegion?.cards.length}</span>
              </div>

              {/* The Card Content */}
              <LearningCard
                card={currentCard}
                isCompleted={journeyProgress.completedCards.includes(currentCard.id)}
                onComplete={handleCardComplete}
              />

              {/* Footer Navigation */}
              <div className="mt-16 pt-8 border-t border-stone-800 flex justify-between items-center gap-4 text-sm">
                <button 
                  onClick={() => setSelectedCardIndex(i => Math.max(0, i - 1))}
                  disabled={selectedCardIndex === 0}
                  className="text-stone-500 hover:text-stone-300 disabled:opacity-0 transition-colors flex items-center gap-2"
                >
                  <ChevronRight size={14} className="rotate-180" /> Previous
                </button>

                {selectedCardIndex < (currentRegion?.cards.length || 0) - 1 ? (
                  <button 
                    onClick={() => setSelectedCardIndex(i => i + 1)}
                    className="text-stone-400 hover:text-stone-100 transition-colors flex items-center gap-2 font-medium"
                  >
                    Next Lesson <ChevronRight size={14} />
                  </button>
                ) : (
                  <span className="text-emerald-600/80 font-mono text-xs border border-emerald-900/30 px-3 py-1 rounded-full">Module Complete</span>
                )}
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-stone-700">
              <Octagon size={48} strokeWidth={1} className="mb-4 opacity-30" />
              <p>Select a module to begin.</p>
            </div>
          )}
        </div>

      </div>
    </TabShell>
  );
}