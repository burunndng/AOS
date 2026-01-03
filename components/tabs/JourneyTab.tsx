import React, { useState, useEffect, useMemo, useRef } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import { TabShell } from '../shared/TabShell';
import {
  ChevronLeft, ChevronRight, Compass, Brain, Sparkles, Moon,
  Map, Heart, Network, ArrowRight, Award, CheckCircle2
} from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

const getRegionIcon = (regionId: string, size = 24) => {
  const iconProps = { size, strokeWidth: 1.8 };
  switch (regionId) {
    case 'core':
      return <Map {...iconProps} className="text-purple-400" />;
    case 'body':
      return <Heart {...iconProps} className="text-orange-500" />;
    case 'mind':
      return <Brain {...iconProps} className="text-cyan-400" />;
    case 'spirit':
      return <Sparkles {...iconProps} className="text-yellow-400" />;
    case 'shadow':
      return <Moon {...iconProps} className="text-purple-400" />;
    case 'integral':
      return <Network {...iconProps} className="text-emerald-400" />;
    default:
      return <Compass {...iconProps} className="text-slate-300" />;
  }
};

export default function JourneyTab({ journeyProgress, updateJourneyProgress }: JourneyTabProps) {
  // Fix for Stale Closure Bug: Keep a ref to the latest progress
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

  // Restore card index when region changes (resume where you left off if possible)
  useEffect(() => {
    if (!currentRegion) return;

    const savedCardId = progressRef.current.currentCard;
    if (!savedCardId) {
      setSelectedCardIndex(0);
      return;
    }

    // Only restore index if the saved card belongs to the CURRENT region
    const idx = currentRegion.cards.findIndex((c) => c.id === savedCardId);
    if (idx >= 0) {
      setSelectedCardIndex(idx);
    } else {
      setSelectedCardIndex(0); // Default to start if switching to a new region
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRegion?.id]);

  // Safe autosave: only patch currentRegion/currentCard onto the latest progress snapshot
  useEffect(() => {
    const latest = progressRef.current;
    const next = {
      ...latest,
      currentRegion: selectedRegion,
      currentCard: currentCard?.id,
    };

    // Avoid unnecessary writes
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

    // 1. Mark complete in local state ref immediately (optimistic)
    const newCompletedCards = [...progressRef.current.completedCards];
    if (!newCompletedCards.includes(card.id)) {
      newCompletedCards.push(card.id);
    }

    // 2. Check for region completion
    const regionCardsIds = region.cards.map(c => c.id);
    const isRegionComplete = regionCardsIds.every(id => newCompletedCards.includes(id));
    
    let newEarnedBadges = [...progressRef.current.earnedBadges];
    let newVisitedRegions = [...progressRef.current.visitedRegions];

    if (isRegionComplete) {
      const badgeId = `${selectedRegion}-complete`;
      if (!newEarnedBadges.includes(badgeId)) {
        newEarnedBadges.push(badgeId);
      }
      
      // Unlock next region logic (optional, but good for flow)
      // Here we just ensure current is marked visited
      if (!newVisitedRegions.includes(selectedRegion)) {
        newVisitedRegions.push(selectedRegion);
      }
    }

    // 3. Update Global State ONCE
    updateJourneyProgress({
      ...progressRef.current,
      completedCards: newCompletedCards,
      earnedBadges: newEarnedBadges,
      visitedRegions: newVisitedRegions
    });

    // 4. Auto-advance (UX)
    if (selectedCardIndex < region.cards.length - 1) {
      setTimeout(() => setSelectedCardIndex((i) => i + 1), 800); // Slight delay for satisfaction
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
      subtitle="Master the Integral Operating System (AQAL) through bite-sized microlearning."
    >
      <div className="space-y-8 animate-fade-in">

        {/* Overall Progress */}
        <div
          className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800/50 rounded-xl p-6 md:p-8"
          style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.05)' }}
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">Course Progress</h3>
              <p className="text-sm text-slate-400">
                Regions completed: {regionsCompleted}/6
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-purple-400 to-emerald-400 bg-clip-text text-transparent">
                {Math.round(totalProgress)}%
              </div>
            </div>
          </div>

          <div className="w-full h-3 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-700/70 mb-6">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-blue-500 to-emerald-500 transition-all duration-700 rounded-full"
              style={{ width: `${totalProgress}%`, boxShadow: '0 0 24px rgba(52, 211, 153, 0.2)' }}
            />
          </div>

          {regionsCompleted > 0 ? (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Certifications Earned</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {journeyProgress.earnedBadges.map((badgeId, idx) => {
                  const badge = journeyBadges[badgeId as keyof typeof journeyBadges];
                  if (!badge) return null;
                  return (
                    <div
                      key={badgeId}
                      className="flex items-center gap-3 p-3 bg-neutral-800/40 border border-neutral-700/50 rounded-lg group hover:border-emerald-500/30 transition-colors"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-blue-500/10 flex items-center justify-center border border-emerald-500/30 group-hover:border-emerald-500/50">
                        <CheckCircle2 size={18} className="text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-200 text-sm truncate">{badge.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">{badge.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-6 bg-neutral-800/30 border border-neutral-700/50 rounded-lg text-center">
              <Compass size={32} className="mx-auto mb-3 text-slate-400" />
              <h4 className="text-slate-200 font-semibold mb-1">Begin with "The Core Map"</h4>
              <p className="text-slate-400 text-sm">
                Understand the vocabulary before diving into practices.
              </p>
            </div>
          )}
        </div>

        {/* Region Navigation */}
        <div className="space-y-3 mb-8">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide px-1">Learning Modules</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {journeyRegions.map((region) => {
              const isActive = region.id === selectedRegion;
              const regionCompleted = journeyProgress.earnedBadges.includes(`${region.id}-complete`);
              const regionCardsDone = region.cards.filter((c) => journeyProgress.completedCards.includes(c.id));
              const pct = (regionCardsDone.length / region.cards.length) * 100;

              return (
                <button
                  key={region.id}
                  onClick={() => {
                    setSelectedRegion(region.id);
                    setSelectedCardIndex(0);
                  }}
                  className={`relative p-4 sm:p-5 rounded-lg border transition-all duration-200 overflow-hidden group text-left ${
                    isActive
                      ? 'border-purple-500/60 bg-gradient-to-br from-neutral-800/90 to-neutral-900/50 shadow-lg shadow-purple-500/10'
                      : 'border-neutral-700/50 bg-neutral-800/30 hover:border-neutral-600/70 hover:bg-neutral-800/50'
                  }`}
                >
                  <div className="relative z-10 flex flex-col items-center sm:items-start text-center sm:text-left space-y-3">
                    <div className="flex w-full justify-between items-start">
                      <div className={`transition-all duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                        {getRegionIcon(region.id, 24)}
                      </div>
                      {regionCompleted && <CheckCircle2 size={16} className="text-emerald-400" />}
                    </div>

                    <div className="min-w-0 flex-1 w-full">
                      <h4 className={`text-xs sm:text-sm font-semibold line-clamp-2 ${isActive ? 'text-white' : 'text-slate-300'}`}>
                        {region.name}
                      </h4>
                    </div>

                    <div className="w-full space-y-1">
                      <div className="h-1 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-700/30">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Region Display */}
        {currentRegion && (
          <div className="space-y-6">
            <div
              className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800/50 rounded-xl p-6 md:p-8"
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.05)' }}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-neutral-800/60 rounded-lg border border-neutral-700/70 flex-shrink-0">
                      {getRegionIcon(currentRegion.id, 28)}
                    </div>
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-100">
                      {currentRegion.name}
                    </h2>
                  </div>
                  <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                    {currentRegion.description}
                  </p>
                </div>

                <div className="md:text-right flex-shrink-0">
                  <div className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {Math.round(regionProgress)}%
                  </div>
                  <p className="text-sm text-slate-400 mt-1 font-medium">
                    {currentRegion.cards.filter((c) => journeyProgress.completedCards.includes(c.id)).length}/{currentRegion.cards.length} cards
                  </p>
                </div>
              </div>
            </div>

            {/* Card dots */}
            {currentRegion.cards.length > 1 && (
              <div className="flex items-center justify-center gap-2 mb-6">
                {currentRegion.cards.map((card, idx) => (
                  <button
                    key={card.id}
                    onClick={() => setSelectedCardIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === selectedCardIndex
                        ? 'w-8 bg-purple-500'
                        : journeyProgress.completedCards.includes(card.id)
                        ? 'w-2 bg-emerald-500/60'
                        : 'w-2 bg-slate-700'
                    }`}
                    aria-label={`Go to card ${idx + 1}: ${card.title}`}
                    title={`${card.title}${journeyProgress.completedCards.includes(card.id) ? ' (completed)' : ''}`}
                  />
                ))}
              </div>
            )}

            {/* Learning Card */}
            {currentCard && (
              <div key={currentCard.id} className="animate-fadeIn">
                <LearningCard
                  card={currentCard}
                  isCompleted={journeyProgress.completedCards.includes(currentCard.id)}
                  onComplete={handleCardComplete}
                />
              </div>
            )}

            {/* Navigation */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-3xl mx-auto">
              <button
                onClick={handlePrevRegion}
                disabled={journeyRegions.findIndex((r) => r.id === selectedRegion) === 0}
                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-neutral-800/50 border border-neutral-700/50 rounded-lg hover:bg-neutral-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-slate-400 hover:text-white text-sm sm:text-base order-2 sm:order-1"
              >
                <ChevronLeft size={16} className="flex-shrink-0" /> <span className="hidden sm:inline">Previous</span> Module
              </button>

              <div className="flex items-center gap-2 sm:gap-3 order-1 sm:order-2">
                <button
                  onClick={() => setSelectedCardIndex((i) => Math.max(0, i - 1))}
                  disabled={selectedCardIndex === 0}
                  className="p-2 hover:bg-white/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-white"
                  title="Previous card"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="text-center px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg min-w-[80px]">
                  <span className="text-white font-semibold">{selectedCardIndex + 1}</span>
                  <span className="text-slate-500 mx-1">/</span>
                  <span className="text-slate-400">{currentRegion.cards.length}</span>
                </div>

                <button
                  onClick={() => setSelectedCardIndex((i) => Math.min(currentRegion.cards.length - 1, i + 1))}
                  disabled={selectedCardIndex === currentRegion.cards.length - 1}
                  className="p-2 hover:bg-white/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-white"
                  title="Next card"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {selectedCardIndex < currentRegion.cards.length - 1 ? (
                <button
                  onClick={() => setSelectedCardIndex((i) => i + 1)}
                  className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-purple-500/20 border border-purple-500/40 rounded-lg hover:bg-purple-500/30 transition-all text-purple-200 text-sm sm:text-base order-3"
                >
                  Next <span className="hidden sm:inline">Card</span> <ChevronRight size={16} className="flex-shrink-0" />
                </button>
              ) : (
                <button
                  onClick={handleNextRegion}
                  disabled={journeyRegions.findIndex((r) => r.id === selectedRegion) === journeyRegions.length - 1}
                  className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 rounded-lg hover:bg-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-emerald-200 text-sm sm:text-base order-3"
                >
                  Next Module <ChevronRight size={16} className="flex-shrink-0" />
                </button>
              )}
            </div>

            {/* Completion Message */}
            {regionProgress === 100 && (
              <div
                className="relative overflow-hidden rounded-xl p-8 md:p-12 text-center max-w-3xl mx-auto"
                style={{
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                }}
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex justify-center mb-2">
                    <div className="p-4 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                      <Award size={40} className="text-emerald-400" />
                    </div>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-display font-bold text-emerald-100">
                    Module Complete
                  </h3>
                  <p className="text-slate-300 text-lg">
                    Certification Earned: <strong className="text-emerald-400">{journeyBadges[`${selectedRegion}-complete` as keyof typeof journeyBadges]?.name}</strong>
                  </p>
                  
                  {journeyRegions.findIndex((r) => r.id === selectedRegion) < journeyRegions.length - 1 && (
                    <div className="pt-6 flex justify-center">
                      <button
                        onClick={handleNextRegion}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                      >
                        Start Next Module <ArrowRight size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </TabShell>
  );
}