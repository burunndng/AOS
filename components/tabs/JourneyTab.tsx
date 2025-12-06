import React, { useState, useEffect } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import { ChevronLeft, ChevronRight, MapPin, Trophy, Compass, Activity, Eye, Sun, Moon, Hexagon } from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

// Map region IDs to alchemical/mystical icons
const getRegionIcon = (regionId: string, size = 24) => {
  const iconProps = { size, strokeWidth: 1.5 };
  switch (regionId) {
    case 'core':
      return <Compass {...iconProps} className="text-slate-300" />;
    case 'body':
      return <Activity {...iconProps} className="text-teal-400" />;
    case 'mind':
      return <Eye {...iconProps} className="text-blue-400" />;
    case 'spirit':
      return <Sun {...iconProps} className="text-amber-400" />;
    case 'shadow':
      return <Moon {...iconProps} className="text-purple-400" />;
    case 'integration':
      return <Hexagon {...iconProps} className="text-accent" />;
    default:
      return <Compass {...iconProps} className="text-slate-300" />;
  }
};

export default function JourneyTab({ journeyProgress, updateJourneyProgress }: JourneyTabProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>(
    journeyProgress.currentRegion || 'core'
  );
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(0);

  const currentRegion = journeyRegions.find((r) => r.id === selectedRegion);
  const currentCard = currentRegion?.cards[selectedCardIndex];

  useEffect(() => {
    // Auto-save current position
    updateJourneyProgress({
      ...journeyProgress,
      currentRegion: selectedRegion,
      currentCard: currentCard?.id,
    });
  }, [selectedRegion, selectedCardIndex]);

  useEffect(() => {
    // Keyboard navigation
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && selectedCardIndex > 0) {
        setSelectedCardIndex(selectedCardIndex - 1);
      } else if (e.key === 'ArrowRight' && currentRegion && selectedCardIndex < currentRegion.cards.length - 1) {
        setSelectedCardIndex(selectedCardIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedCardIndex, currentRegion]);

  const handleCardComplete = () => {
    if (currentCard && !journeyProgress.completedCards.includes(currentCard.id)) {
      const newCompleted = [...journeyProgress.completedCards, currentCard.id];
      updateJourneyProgress({
        ...journeyProgress,
        completedCards: newCompleted,
      });
    }

    // Move to next card
    if (currentRegion && selectedCardIndex < currentRegion.cards.length - 1) {
      setSelectedCardIndex(selectedCardIndex + 1);
    } else {
      // Region complete!
      const badgeId = `${selectedRegion}-complete`;
      if (!journeyProgress.earnedBadges.includes(badgeId)) {
        updateJourneyProgress({
          ...journeyProgress,
          earnedBadges: [...journeyProgress.earnedBadges, badgeId],
          visitedRegions: journeyProgress.visitedRegions.includes(selectedRegion)
            ? journeyProgress.visitedRegions
            : [...journeyProgress.visitedRegions, selectedRegion],
        });
      }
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

  const regionProgress = currentRegion
    ? (currentRegion.cards.filter((c) => journeyProgress.completedCards.includes(c.id)).length /
        currentRegion.cards.length) *
      100
    : 0;

  const totalProgress =
    (journeyProgress.completedCards.length / journeyRegions.reduce((sum, r) => sum + r.cards.length, 0)) * 100;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="relative">
        <div className="absolute -inset-4 opacity-20" style={{
          background: 'radial-gradient(circle at 50% 0%, rgba(217, 170, 239, 0.3) 0%, transparent 70%)',
        }} />
        <div className="relative">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black bg-gradient-to-r from-accent via-purple-400 to-accent bg-clip-text text-transparent mb-2 drop-shadow-lg break-words">
            The Integral Journey
          </h1>
          <p className="text-slate-400 text-base md:text-lg break-words">
            Explore the six regions of integral practice and develop your full potential
          </p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bg-gradient-to-br from-neutral-800/80 via-neutral-850 to-neutral-900/80 rounded-2xl border border-accent/25 p-4 sm:p-6 md:p-8 backdrop-blur-sm" style={{
        boxShadow: '0 8px 32px rgba(217, 170, 239, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.05)',
      }}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-slate-200 font-semibold text-base md:text-lg">Overall Journey Progress</span>
          <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent">{Math.round(totalProgress)}%</span>
        </div>
        <div className="w-full h-3 bg-neutral-700/50 rounded-full overflow-hidden border border-accent/20">
          <div
            className="h-full bg-gradient-to-r from-accent via-purple-500 to-accent transition-all duration-500 rounded-full"
            style={{ width: `${totalProgress}%`, boxShadow: '0 0 20px rgba(217, 170, 239, 0.5)' }}
          />
        </div>
        {journeyProgress.earnedBadges.length > 0 ? (
          <div className="flex gap-3 mt-6 flex-wrap">
            {journeyProgress.earnedBadges.map((badgeId) => {
              const badge = journeyBadges[badgeId as keyof typeof journeyBadges];
              return (
                <div
                  key={badgeId}
                  title={badge?.description}
                  className="flex items-center gap-3 px-3 sm:px-4 py-2 sm:py-3 bg-gradient-to-r from-accent/15 to-accent/5 border border-accent/40 rounded-xl hover:border-accent/60 transition-all group cursor-help max-w-full sm:max-w-xs"
                >
                  <span className="text-xl sm:text-2xl group-hover:scale-125 transition-transform flex-shrink-0">{badge?.emoji}</span>
                  <div className="text-sm min-w-0 flex-1">
                    <div className="font-bold text-accent truncate">{badge?.name}</div>
                    <div className="text-xs text-slate-400 line-clamp-2">{badge?.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 p-6 bg-accent/5 border border-accent/20 rounded-xl text-center">
            <div className="text-4xl mb-3">🧭</div>
            <p className="text-slate-300 font-medium mb-1">Welcome to Your Integral Journey!</p>
            <p className="text-slate-400 text-sm">Complete cards to earn badges and unlock new regions ↓</p>
          </div>
        )}
      </div>

      {/* Region Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {journeyRegions.map((region) => {
          const isActive = region.id === selectedRegion;
          const regionCompleted = journeyProgress.earnedBadges.includes(`${region.id}-complete`);
          const regionCards = region.cards.filter((c) => journeyProgress.completedCards.includes(c.id));
          const regionProgress = (regionCards.length / region.cards.length) * 100;

          return (
            <button
              key={region.id}
              onClick={() => {
                setSelectedRegion(region.id);
                setSelectedCardIndex(0);
              }}
              className={`relative p-3 sm:p-4 rounded-2xl border-2 transition-all group overflow-hidden ${
                isActive
                  ? 'border-accent bg-gradient-to-br from-accent/20 to-accent/5 shadow-lg shadow-accent/20'
                  : 'border-neutral-700 bg-neutral-800/30 hover:border-accent/50 hover:bg-accent/5'
              }`}
              style={isActive ? {
                boxShadow: '0 0 20px rgba(217, 170, 239, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.1)',
              } : {}}
            >
              {/* Background glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity" style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(217, 170, 239, 0.2) 0%, transparent 70%)',
              }} />

              <div className="relative z-10">
                <div className={`mb-2 sm:mb-3 group-hover:scale-110 transition-transform flex items-center justify-center ${isActive ? 'animate-pulse' : ''}`}>
                  {getRegionIcon(region.id, 32)}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-200 mb-2 line-clamp-2 break-words hyphens-auto">{region.name}</div>
                <div className="w-full h-1.5 bg-neutral-700/50 rounded-full overflow-hidden border border-accent/20">
                  <div
                    className="h-full bg-gradient-to-r from-accent to-purple-500 transition-all duration-300"
                    style={{ width: `${regionProgress}%` }}
                  />
                </div>
                <div className="text-xs text-slate-400 mt-2 font-semibold">
                  {regionCards.length}/{region.cards.length}
                </div>
                {regionCompleted && (
                  <div className="absolute top-2 right-2 animate-pulse">
                    <Trophy size={16} className="text-accent" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Current Region Display */}
      {currentRegion && (
        <div className="space-y-6">
          {/* Region Header */}
          <div className="bg-gradient-to-br from-neutral-800/80 via-neutral-850 to-neutral-900/80 rounded-2xl border border-accent/25 p-4 sm:p-6 md:p-8 backdrop-blur-sm" style={{
            boxShadow: '0 8px 32px rgba(217, 170, 239, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.05)',
          }}>
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 mb-6">
              <div className="flex items-center justify-center p-3 sm:p-4 bg-slate-800/50 rounded-2xl border border-accent/20 flex-shrink-0">
                {getRegionIcon(currentRegion.id, 40)}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-accent via-purple-400 to-accent bg-clip-text text-transparent mb-2 break-words">{currentRegion.name}</h2>
                <p className="text-slate-300 text-base md:text-lg leading-relaxed break-words">{currentRegion.description}</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-6">
              <div className="flex-1 w-full sm:w-auto min-w-0">
                <div className="text-sm font-semibold text-slate-400 mb-3">Region Progress</div>
                <div className="w-full h-3 bg-neutral-700/50 rounded-full overflow-hidden border border-accent/20">
                  <div
                    className="h-full bg-gradient-to-r from-accent via-purple-500 to-accent transition-all duration-300"
                    style={{ width: `${regionProgress}%`, boxShadow: '0 0 15px rgba(217, 170, 239, 0.4)' }}
                  />
                </div>
              </div>
              <div className="text-left sm:text-right flex-shrink-0">
                <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent">{Math.round(regionProgress)}%</div>
                <div className="text-sm text-slate-400 font-semibold mt-1">
                  {currentRegion.cards.filter((c) => journeyProgress.completedCards.includes(c.id)).length}/{currentRegion.cards.length} cards
                </div>
              </div>
            </div>
          </div>

          {/* Card Progress Dots */}
          {currentRegion && currentRegion.cards.length > 1 && (
            <div className="flex items-center justify-center gap-2 mb-6">
              {currentRegion.cards.map((card, idx) => (
                <button
                  key={card.id}
                  onClick={() => setSelectedCardIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === selectedCardIndex
                      ? 'w-8 bg-accent'
                      : journeyProgress.completedCards.includes(card.id)
                      ? 'w-2 bg-green-500/60'
                      : 'w-2 bg-slate-600'
                  }`}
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={handlePrevRegion}
              disabled={journeyRegions.findIndex((r) => r.id === selectedRegion) === 0}
              className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-accent/20 border border-accent/40 rounded-lg hover:bg-accent/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-accent text-sm sm:text-base order-2 sm:order-1"
            >
              <ChevronLeft size={16} className="flex-shrink-0" /> <span className="hidden sm:inline">Previous</span> Region
            </button>

            <div className="flex items-center gap-2 sm:gap-3 order-1 sm:order-2">
              <button
                onClick={() => setSelectedCardIndex(Math.max(0, selectedCardIndex - 1))}
                disabled={selectedCardIndex === 0}
                className="p-2 hover:bg-accent/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-accent"
                title="Previous card"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="text-center px-3 sm:px-4 py-2 bg-accent/10 border border-accent/30 rounded-lg">
                <span className="text-accent font-semibold">{selectedCardIndex + 1}</span>
                <span className="text-slate-500 mx-1">/</span>
                <span className="text-slate-400">{currentRegion.cards.length}</span>
              </div>
              <button
                onClick={() => setSelectedCardIndex(Math.min(currentRegion.cards.length - 1, selectedCardIndex + 1))}
                disabled={selectedCardIndex === currentRegion.cards.length - 1}
                className="p-2 hover:bg-accent/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-accent"
                title="Next card"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {selectedCardIndex < currentRegion.cards.length - 1 ? (
              <button
                onClick={() => setSelectedCardIndex(selectedCardIndex + 1)}
                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-accent/20 border border-accent/40 rounded-lg hover:bg-accent/30 transition-all text-accent text-sm sm:text-base order-3"
              >
                Skip <span className="hidden sm:inline">Card</span> <ChevronRight size={16} className="flex-shrink-0" />
              </button>
            ) : (
              <button
                onClick={handleNextRegion}
                disabled={journeyRegions.findIndex((r) => r.id === selectedRegion) === journeyRegions.length - 1}
                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-accent/20 border border-accent/40 rounded-lg hover:bg-accent/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-accent text-sm sm:text-base order-3"
              >
                <span className="hidden sm:inline">Next</span> Region <ChevronRight size={16} className="flex-shrink-0" />
              </button>
            )}
          </div>

          {/* Completion Message */}
          {regionProgress === 100 && (
            <div className="bg-gradient-to-r from-green-500/15 to-emerald-500/10 border border-green-500/50 rounded-2xl p-4 sm:p-6 md:p-8 text-center relative overflow-hidden" style={{
              boxShadow: '0 0 30px rgba(34, 197, 94, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.1)',
            }}>
              <div className="absolute inset-0 opacity-20" style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.2) 0%, transparent 70%)',
              }} />
              <div className="relative z-10">
                <div className="text-4xl sm:text-5xl mb-4 animate-bounce">🎉</div>
                <h3 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-3">Region Complete!</h3>
                <p className="text-slate-200 text-base sm:text-lg mb-4 break-words">
                  You've unlocked the <strong className="text-green-400 break-words">"{journeyBadges[`${selectedRegion}-complete` as keyof typeof journeyBadges]?.name}"</strong> badge!
                </p>
                <p className="text-slate-400 text-sm sm:text-base break-words">
                  You've gained deep insight into this dimension of integral practice. Your growth is accelerating.
                </p>
                {journeyRegions.findIndex((r) => r.id === selectedRegion) < journeyRegions.length - 1 && (
                  <p className="text-accent font-bold mt-4 text-sm sm:text-base">→ Ready for the next region? The journey continues...</p>
                )}
                {journeyRegions.findIndex((r) => r.id === selectedRegion) === journeyRegions.length - 1 && (
                  <p className="text-accent font-bold mt-4 text-sm sm:text-base">🌟 You have completed The Integral Journey! Integration awaits...</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
