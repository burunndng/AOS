import React, { useState, useEffect, useMemo, useRef } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import { TabShell } from '../shared/TabShell';
import {
  Triangle, Square, Hexagon, Star, Moon, Octagon,
  CheckCircle2, Circle, ChevronRight, Lock
} from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

// Minimal geometric icons
const getRegionIcon = (regionId: string, size = 18) => {
  const props = { size, strokeWidth: 1.5 };
  switch (regionId) {
    case 'core': return <Triangle {...props} className="text-purple-400 rotate-180" />;
    case 'body': return <Square {...props} className="text-orange-400 rotate-45" />;
    case 'mind': return <Hexagon {...props} className="text-cyan-400" />;
    case 'spirit': return <Star {...props} className="text-yellow-400" />;
    case 'shadow': return <Moon {...props} className="text-indigo-400" />;
    case 'integral': return <Octagon {...props} className="text-emerald-400" />;
    default: return <Circle {...props} className="text-slate-500" />;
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
      <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] min-h-[600px] overflow-hidden rounded-2xl border border-white/5 bg-slate-950/50 backdrop-blur-sm">
        
        {/* SIDEBAR: The Syllabus */}
        <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-white/5 bg-slate-900/60 overflow-y-auto custom-scrollbar">
          <div className="p-6">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">The Path</h2>
            
            <div className="space-y-6">
              {journeyRegions.map((region, rIdx) => {
                const isRegionActive = region.id === selectedRegion;
                const isRegionComplete = journeyProgress.earnedBadges.includes(`${region.id}-complete`);
                const regionUnlocked = rIdx === 0 || journeyProgress.earnedBadges.includes(`${journeyRegions[rIdx-1].id}-complete`);

                return (
                  <div key={region.id} className="relative">
                    {/* Region Header */}
                    <button 
                      onClick={() => { if(regionUnlocked) { setSelectedRegion(region.id); setSelectedCardIndex(0); }}}
                      disabled={!regionUnlocked}
                      className={`flex items-center gap-3 w-full text-left mb-2 group ${!regionUnlocked ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      <div className={`transition-transform duration-300 ${isRegionActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                        {getRegionIcon(region.id, 18)}
                      </div>
                      <span className={`text-sm font-semibold tracking-tight transition-colors ${
                        isRegionActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'
                      }`}>
                        {region.name}
                      </span>
                      {isRegionComplete && <CheckCircle2 size={12} className="ml-auto text-emerald-500/80" />}
                      {!regionUnlocked && <Lock size={12} className="ml-auto text-slate-600" />}
                    </button>

                    {/* Chapter List (Cards) - Only show for active or completed regions */}
                    {(isRegionActive || isRegionComplete) && (
                      <div className="ml-[1.6rem] border-l border-white/10 pl-4 space-y-1">
                        {region.cards.map((card, cIdx) => {
                          const isCardActive = isRegionActive && cIdx === selectedCardIndex;
                          const isCardComplete = journeyProgress.completedCards.includes(card.id);
                          
                          return (
                            <button
                              key={card.id}
                              onClick={() => { if(regionUnlocked) { setSelectedRegion(region.id); setSelectedCardIndex(cIdx); }}}
                              className={`flex items-center justify-between w-full text-left py-1.5 px-2 rounded-md text-xs transition-all ${
                                isCardActive 
                                  ? 'bg-white/10 text-white font-medium' 
                                  : isCardComplete
                                    ? 'text-slate-400 hover:text-slate-300'
                                    : 'text-slate-600 hover:text-slate-500'
                              }`}
                            >
                              <span className="truncate pr-2">{card.title}</span>
                              {isCardComplete && <CheckCircle2 size={10} className="flex-shrink-0 text-emerald-500/50" />}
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
        <div className="flex-1 overflow-y-auto bg-slate-950 relative custom-scrollbar">
          {currentCard ? (
            <div className="max-w-3xl mx-auto p-6 lg:p-12 lg:py-16">
              
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-8 uppercase tracking-wider">
                <span className="text-purple-400">{currentRegion?.name}</span>
                <ChevronRight size={10} />
                <span>Part {selectedCardIndex + 1} of {currentRegion?.cards.length}</span>
              </div>

              {/* The Card Content */}
              <LearningCard
                card={currentCard}
                isCompleted={journeyProgress.completedCards.includes(currentCard.id)}
                onComplete={handleCardComplete}
              />

              {/* Footer Navigation */}
              <div className="mt-16 pt-8 border-t border-white/5 flex justify-between items-center text-sm">
                <button 
                  onClick={() => setSelectedCardIndex(i => Math.max(0, i - 1))}
                  disabled={selectedCardIndex === 0}
                  className="text-slate-500 hover:text-white disabled:opacity-0 transition-colors flex items-center gap-2"
                >
                  <ChevronRight size={14} className="rotate-180" /> Previous
                </button>

                {selectedCardIndex < (currentRegion?.cards.length || 0) - 1 ? (
                  <button 
                    onClick={() => setSelectedCardIndex(i => i + 1)}
                    className="text-slate-300 hover:text-white transition-colors flex items-center gap-2 font-medium"
                  >
                    Next Lesson <ChevronRight size={14} />
                  </button>
                ) : (
                  <span className="text-emerald-500 font-mono text-xs">Module Complete</span>
                )}
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-600">
              <Octagon size={48} strokeWidth={1} className="mb-4 opacity-50" />
              <p>Select a module to begin.</p>
            </div>
          )}
        </div>

      </div>
    </TabShell>
  );
}