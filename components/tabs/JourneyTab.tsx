import React, { useState, useEffect, useMemo, useRef } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import { TabShell } from '../shared/TabShell';
import {
  ChevronLeft, ChevronRight, Compass, ArrowRight, Award, CheckCircle2, Lock, Unlock,
  Triangle, Square, Hexagon, Star, Moon, Octagon
} from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

const getRegionIcon = (regionId: string, size = 24) => {
  const iconProps = { size, strokeWidth: 1.5 };
  switch (regionId) {
    case 'core':
      return <Triangle {...iconProps} className="text-purple-400 rotate-180" />; // Inverted triangle = water/descent or just stable base
    case 'body':
      return <Square {...iconProps} className="text-orange-400 rotate-45" />; // Diamond/Earth
    case 'mind':
      return <Hexagon {...iconProps} className="text-cyan-400" />;
    case 'spirit':
      return <Star {...iconProps} className="text-yellow-400" />;
    case 'shadow':
      return <Moon {...iconProps} className="text-indigo-400" />; // Eclipse not in standard set, Moon is best proxy for shadow
    case 'integral':
      return <Octagon {...iconProps} className="text-emerald-400" />;
    default:
      return <Compass {...iconProps} className="text-slate-400" />;
  }
};

export default function JourneyTab({ journeyProgress, updateJourneyProgress }: JourneyTabProps) {
  const progressRef = useRef(journeyProgress);
  useEffect(() => {
    progressRef.current = journeyProgress;
  }, [journeyProgress]);

  const [selectedRegion, setSelectedRegion] = useState<string>(
    journeyProgress.currentRegion || 'core'
  );
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(0);

  const currentRegion = useMemo(
    () => journeyRegions.find((r) => r.id === selectedRegion),
    [selectedRegion]
  );

  const currentCard = currentRegion?.cards[selectedCardIndex];

  // Restore card index when region changes
  useEffect(() => {
    if (!currentRegion) return;
    const savedCardId = progressRef.current.currentCard;
    if (!savedCardId) {
      setSelectedCardIndex(0);
      return;
    }
    const idx = currentRegion.cards.findIndex((c) => c.id === savedCardId);
    if (idx >= 0) {
      setSelectedCardIndex(idx);
    } else {
      setSelectedCardIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRegion?.id]);

  // Safe autosave
  useEffect(() => {
    const latest = progressRef.current;
    const next = {
      ...latest,
      currentRegion: selectedRegion,
      currentCard: currentCard?.id,
    };
    if (next.currentRegion === latest.currentRegion && next.currentCard === latest.currentCard) return;
    updateJourneyProgress(next);
  }, [selectedRegion, currentCard?.id, updateJourneyProgress]);

  // Keyboard nav
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!currentRegion) return;
      if (e.key === 'ArrowLeft' && selectedCardIndex > 0) {
        setSelectedCardIndex((i) => i - 1);
      } else if (e.key === 'ArrowRight' && selectedCardIndex < currentRegion.cards.length - 1) {
        setSelectedCardIndex((i) => i + 1);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedCardIndex, currentRegion]);

  const regionProgress = useMemo(() => {
    if (!currentRegion) return 0;
    const done = currentRegion.cards.filter((c) => journeyProgress.completedCards.includes(c.id)).length;
    return (done / currentRegion.cards.length) * 100;
  }, [currentRegion, journeyProgress.completedCards]);

  const totalCards = useMemo(
    () => journeyRegions.reduce((sum, r) => sum + r.cards.length, 0),
    []
  );

  const totalProgress = useMemo(() => {
    const completed = journeyProgress.completedCards.length;
    return totalCards > 0 ? (completed / totalCards) * 100 : 0;
  }, [journeyProgress.completedCards.length, totalCards]);

  const handleCardComplete = () => {
    const card = currentCard;
    const region = currentRegion;
    if (!card || !region) return;

    const newCompletedCards = [...progressRef.current.completedCards];
    if (!newCompletedCards.includes(card.id)) {
      newCompletedCards.push(card.id);
    }

    const regionCardsIds = region.cards.map(c => c.id);
    const isRegionComplete = regionCardsIds.every(id => newCompletedCards.includes(id));
    
    let newEarnedBadges = [...progressRef.current.earnedBadges];
    let newVisitedRegions = [...progressRef.current.visitedRegions];

    if (isRegionComplete) {
      const badgeId = `${selectedRegion}-complete`;
      if (!newEarnedBadges.includes(badgeId)) {
        newEarnedBadges.push(badgeId);
      }
      if (!newVisitedRegions.includes(selectedRegion)) {
        newVisitedRegions.push(selectedRegion);
      }
    }

    updateJourneyProgress({
      ...progressRef.current,
      completedCards: newCompletedCards,
      earnedBadges: newEarnedBadges,
      visitedRegions: newVisitedRegions
    });

    if (selectedCardIndex < region.cards.length - 1) {
      setTimeout(() => setSelectedCardIndex((i) => i + 1), 800);
    }
  };

  const handleNextRegion = () => {
    const currentIndex = journeyRegions.findIndex((r) => r.id === selectedRegion);
    if (currentIndex < journeyRegions.length - 1) {
      setSelectedRegion(journeyRegions[currentIndex + 1].id);
      setSelectedCardIndex(0);
    }
  };

  const handlePrevRegion = () => {
    const currentIndex = journeyRegions.findIndex((r) => r.id === selectedRegion);
    if (currentIndex > 0) {
      setSelectedRegion(journeyRegions[currentIndex - 1].id);
      setSelectedCardIndex(0);
    }
  };

  const regionsCompleted = journeyProgress.earnedBadges.length;

  return (
    <TabShell
      tab="journey"
      subtitle="Master the Integral Operating System (AQAL) through structured microlearning modules."
    >
      <div className="space-y-12 animate-fade-in pb-20">

        {/* TOP DASHBOARD: Progress & Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Progress Card */}
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-900/80 to-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-8 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-blue-500/5 opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
            
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-xl font-display font-bold text-white mb-1">Curriculum Progress</h3>
                  <p className="text-slate-400 text-sm">Integral Theory Fundamentals</p>
                </div>
                <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
                  {regionsCompleted}/6 Modules
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-end justify-between">
                  <span className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                    {Math.round(totalProgress)}%
                  </span>
                  <span className="text-sm text-slate-500 mb-1">Mastery</span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500 transition-all duration-1000 ease-out rounded-full"
                    style={{ width: `${totalProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Current Status Card */}
          <div className="bg-slate-900/60 backdrop-blur-md border border-white/5 rounded-2xl p-8 flex flex-col justify-center items-center text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500" />
            {currentRegion ? (
              <>
                <div className="mb-4 p-4 rounded-full bg-slate-800/50 border border-white/5 shadow-inner">
                  {getRegionIcon(currentRegion.id, 32)}
                </div>
                <h4 className="text-lg font-bold text-slate-200 mb-1">Current Focus</h4>
                <p className="text-purple-300 font-medium">{currentRegion.name}</p>
              </>
            ) : (
              <div className="text-slate-500">Select a module to begin</div>
            )}
          </div>
        </div>

        {/* MODULE NAVIGATION GRID */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Learning Modules</h3>
            <span className="text-xs text-slate-600">AQAL Framework</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {journeyRegions.map((region, idx) => {
              const isActive = region.id === selectedRegion;
              const isCompleted = journeyProgress.earnedBadges.includes(`${region.id}-complete`);
              const isLocked = idx > 0 && !journeyProgress.earnedBadges.includes(`${journeyRegions[idx-1].id}-complete`) && !journeyProgress.visitedRegions.includes(region.id);
              
              // Uncomment this line to enforce sequential unlocking if desired, currently allowing exploration
              // const isDisabled = isLocked; 
              const isDisabled = false; 

              return (
                <button
                  key={region.id}
                  onClick={() => {
                    if (!isDisabled) {
                      setSelectedRegion(region.id);
                      setSelectedCardIndex(0);
                    }
                  }}
                  disabled={isDisabled}
                  className={`relative p-5 rounded-xl border text-left transition-all duration-300 group ${
                    isActive
                      ? 'bg-slate-800 border-purple-500/50 ring-1 ring-purple-500/20 shadow-lg shadow-purple-900/20'
                      : isDisabled
                        ? 'bg-slate-900/20 border-slate-800/50 opacity-60 cursor-not-allowed'
                        : 'bg-slate-900/40 border-slate-800/60 hover:bg-slate-800/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col h-full justify-between gap-4">
                    <div className="flex justify-between items-start">
                      <div className={`p-2 rounded-lg transition-colors ${isActive ? 'bg-slate-700/50' : 'bg-slate-800/50 group-hover:bg-slate-700/50'}`}>
                        {getRegionIcon(region.id, 20)}
                      </div>
                      {isCompleted ? (
                        <CheckCircle2 size={18} className="text-emerald-500" />
                      ) : isDisabled ? (
                        <Lock size={16} className="text-slate-600" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-700 group-hover:border-slate-500 transition-colors" />
                      )}
                    </div>
                    
                    <div>
                      <h4 className={`text-sm font-semibold mb-1 ${isActive ? 'text-white' : 'text-slate-300 group-hover:text-slate-200'}`}>
                        {region.name}
                      </h4>
                      <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-slate-600'}`}
                          style={{ width: isCompleted ? '100%' : '0%' }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ACTIVE LEARNING AREA */}
        {currentRegion && (
          <div className="relative min-h-[600px] flex flex-col gap-8">
            
            {/* Context Header */}
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight">
                {currentRegion.name}
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed">
                {currentRegion.description}
              </p>
            </div>

            {/* Pagination Dots */}
            <div className="flex justify-center gap-2">
              {currentRegion.cards.map((card, idx) => {
                const isDone = journeyProgress.completedCards.includes(card.id);
                const isCurrent = idx === selectedCardIndex;
                return (
                  <button
                    key={card.id}
                    onClick={() => setSelectedCardIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isCurrent 
                        ? 'w-8 bg-purple-500' 
                        : isDone 
                          ? 'w-2 bg-emerald-500/50 hover:bg-emerald-500' 
                          : 'w-2 bg-slate-700 hover:bg-slate-600'
                    }`}
                    aria-label={`Go to card ${idx + 1}`}
                  />
                );
              })}
            </div>

            {/* Main Card Content */}
            <div className="relative">
              {/* Navigation Controls (Desktop: Side / Mobile: Bottom) */}
              <div className="absolute top-1/2 -translate-y-1/2 left-0 -ml-4 xl:-ml-12 hidden lg:block z-20">
                <button
                  onClick={() => setSelectedCardIndex(Math.max(0, selectedCardIndex - 1))}
                  disabled={selectedCardIndex === 0}
                  className="p-3 rounded-full bg-slate-800/80 border border-white/10 text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xl backdrop-blur-sm"
                >
                  <ChevronLeft size={24} />
                </button>
              </div>
              
              <div className="absolute top-1/2 -translate-y-1/2 right-0 -mr-4 xl:-mr-12 hidden lg:block z-20">
                <button
                  onClick={() => setSelectedCardIndex(Math.min(currentRegion.cards.length - 1, selectedCardIndex + 1))}
                  disabled={selectedCardIndex === currentRegion.cards.length - 1}
                  className="p-3 rounded-full bg-slate-800/80 border border-white/10 text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xl backdrop-blur-sm"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              {currentCard && (
                <LearningCard
                  card={currentCard}
                  isCompleted={journeyProgress.completedCards.includes(currentCard.id)}
                  onComplete={handleCardComplete}
                />
              )}
            </div>

            {/* Mobile Navigation */}
            <div className="flex justify-between items-center lg:hidden px-4">
              <button
                onClick={() => setSelectedCardIndex(Math.max(0, selectedCardIndex - 1))}
                disabled={selectedCardIndex === 0}
                className="flex items-center gap-2 text-slate-400 hover:text-white disabled:opacity-30"
              >
                <ChevronLeft size={20} /> Previous
              </button>
              <span className="text-slate-500 font-mono text-xs">
                {selectedCardIndex + 1} / {currentRegion.cards.length}
              </span>
              <button
                onClick={() => setSelectedCardIndex(Math.min(currentRegion.cards.length - 1, selectedCardIndex + 1))}
                disabled={selectedCardIndex === currentRegion.cards.length - 1}
                className="flex items-center gap-2 text-slate-400 hover:text-white disabled:opacity-30"
              >
                Next <ChevronRight size={20} />
              </button>
            </div>

            {/* Module Completion State */}
            {regionProgress === 100 && (
              <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="max-w-2xl mx-auto bg-gradient-to-br from-emerald-900/40 to-slate-900/40 border border-emerald-500/30 rounded-2xl p-8 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
                  <div className="relative z-10 space-y-6">
                    <div className="w-16 h-16 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/40 shadow-[0_0_30px_-5px_rgba(16,185,129,0.4)]">
                      <Award size={32} className="text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-display font-bold text-white mb-2">Module Certified</h3>
                      <p className="text-slate-300">
                        You have mastered <span className="text-emerald-400 font-semibold">{currentRegion.name}</span>
                      </p>
                    </div>
                    
                    {journeyRegions.findIndex((r) => r.id === selectedRegion) < journeyRegions.length - 1 ? (
                      <button
                        onClick={handleNextRegion}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-full shadow-lg shadow-emerald-900/20 transition-all hover:scale-105"
                      >
                        Advance to Next Module <ArrowRight size={18} />
                      </button>
                    ) : (
                      <div className="text-emerald-400 font-medium bg-emerald-500/10 inline-block px-6 py-2 rounded-full border border-emerald-500/20">
                        Curriculum Complete
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </TabShell>
  );
}
