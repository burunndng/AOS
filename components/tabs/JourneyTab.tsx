import React, { useState, useEffect } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import { 
  ChevronLeft, ChevronRight, MapPin, Trophy, Compass, Zap, Brain, Sparkles, Moon, Hexagon,
  Map, Heart, Eye, Sun, Network, ArrowRight, Award, CheckCircle2
} from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

// Map region IDs to professional icons with module-specific colors
const getRegionIcon = (regionId: string, size = 24) => {
  const iconProps = { size, strokeWidth: 1.8 };
  switch (regionId) {
    case 'core':
      return <Map {...iconProps} className="text-slate-300" />;
    case 'body':
      return <Heart {...iconProps} className="text-orange-500" />;
    case 'mind':
      return <Brain {...iconProps} className="text-cyan-400" />;
    case 'spirit':
      return <Sparkles {...iconProps} className="text-yellow-400" />;
    case 'shadow':
      return <Moon {...iconProps} className="text-purple-400" />;
    case 'integration':
      return <Network {...iconProps} className="text-slate-300" />;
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
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative">
        <div className="absolute -inset-8 opacity-15" style={{
          background: 'radial-gradient(circle at 50% 0%, rgba(217, 170, 239, 0.4) 0%, transparent 70%)',
        }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <Map size={32} className="text-slate-300" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-slate-100">
              The Integral Journey
            </h1>
          </div>
          <p className="text-slate-400 text-lg md:text-xl leading-relaxed max-w-2xl">
            Explore six dimensions of integral practice—body, mind, spirit, shadow, and their integration—to develop your complete human potential.
          </p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800/50 rounded-xl p-6 md:p-8" style={{
        boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.05)',
      }}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-300 mb-2">Overall Progress</h3>
            <p className="text-sm text-slate-400">Regions completed: {journeyProgress.earnedBadges.length}/6</p>
          </div>
          <div className="text-right">
            <div className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-purple-400 to-accent bg-clip-text text-transparent">
              {Math.round(totalProgress)}%
            </div>
          </div>
        </div>
        
        <div className="w-full h-3 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-700/70 mb-6">
          <div
            className="h-full bg-gradient-to-r from-purple-500 via-accent to-purple-500 transition-all duration-700 rounded-full"
            style={{ width: `${totalProgress}%`, boxShadow: '0 0 24px rgba(217, 170, 239, 0.6)' }}
          />
        </div>
        
        {journeyProgress.earnedBadges.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Earned Badges</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {journeyProgress.earnedBadges.map((badgeId, idx) => {
                const badge = journeyBadges[badgeId as keyof typeof journeyBadges];
                return (
                  <div
                    key={badgeId}
                    className="flex items-center gap-3 p-3 bg-neutral-800/40 border border-neutral-700/50 rounded-lg hover:bg-neutral-800/60 hover:border-neutral-600/50 transition-all group"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center border border-accent/30 group-hover:border-accent/50 transition-colors">
                      <Trophy size={20} className="text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-200 text-sm truncate">{badge?.name}</div>
                      <div className="text-xs text-slate-500 line-clamp-1">{badge?.description}</div>
                    </div>
                    <CheckCircle2 size={18} className="text-green-400 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-6 bg-neutral-800/30 border border-neutral-700/50 rounded-lg text-center">
            <Compass size={32} className="mx-auto mb-3 text-slate-400" />
            <h4 className="text-slate-200 font-semibold mb-1">Welcome to Your Integral Journey</h4>
            <p className="text-slate-400 text-sm">Complete cards to earn region badges and unlock new dimensions</p>
          </div>
        )}
      </div>

      {/* Region Navigation */}
      <div className="space-y-3 mb-8">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide px-1">Regions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {journeyRegions.map((region, idx) => {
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
                className={`relative p-4 sm:p-5 rounded-lg border transition-all duration-200 overflow-hidden group ${
                  isActive
                    ? 'border-accent/60 bg-gradient-to-br from-neutral-800/80 to-neutral-900/40 shadow-lg shadow-accent/20'
                    : 'border-neutral-700/50 bg-neutral-800/30 hover:border-neutral-600/70 hover:bg-neutral-800/50'
                }`}
                style={isActive ? {
                  boxShadow: '0 0 24px rgba(217, 170, 239, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.1)',
                } : {}}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-200" style={{
                  background: 'radial-gradient(circle at 50% 40%, rgba(217, 170, 239, 0.15) 0%, transparent 65%)',
                }} />

                <div className="relative z-10 flex flex-col items-center text-center space-y-3">
                  <div className={`transition-all duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                    {getRegionIcon(region.id, 28)}
                  </div>
                  
                  <div className="min-w-0 flex-1 w-full">
                    <h4 className="text-xs sm:text-sm font-semibold text-slate-200 line-clamp-2">{region.name}</h4>
                  </div>
                  
                  <div className="w-full space-y-2">
                    <div className="h-1 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-700/30">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-accent transition-all duration-300"
                        style={{ width: `${regionProgress}%` }}
                      />
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      {regionCards.length}/{region.cards.length}
                    </div>
                  </div>

                  {regionCompleted && (
                    <div className="absolute top-1 right-1">
                      <CheckCircle2 size={16} className="text-green-400" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Region Display */}
      {currentRegion && (
        <div className="space-y-6">
          {/* Region Header */}
          <div className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800/50 rounded-xl p-6 md:p-8" style={{
            boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.05)',
          }}>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-6">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-neutral-800/60 rounded-lg border border-neutral-700/70 flex-shrink-0">
                    {getRegionIcon(currentRegion.id, 28)}
                  </div>
                  <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-100">{currentRegion.name}</h2>
                </div>
                <p className="text-slate-400 text-base md:text-lg leading-relaxed">{currentRegion.description}</p>
              </div>
              
              <div className="md:text-right flex-shrink-0 md:flex-shrink">
                <div className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent">
                  {Math.round(regionProgress)}%
                </div>
                <p className="text-sm text-slate-400 mt-1 font-medium">
                  {currentRegion.cards.filter((c) => journeyProgress.completedCards.includes(c.id)).length}/{currentRegion.cards.length} cards
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 font-medium">Region Progress</span>
                <span className="text-accent font-semibold">{Math.round(regionProgress)}%</span>
              </div>
              <div className="w-full h-2.5 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-700/30">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 via-accent to-purple-500 transition-all duration-500"
                  style={{ width: `${regionProgress}%`, boxShadow: '0 0 16px rgba(217, 170, 239, 0.5)' }}
                />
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
            <div className="relative overflow-hidden rounded-xl p-8 md:p-12 text-center" style={{
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              boxShadow: '0 0 40px rgba(34, 197, 94, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.1)',
            }}>
              <div className="absolute inset-0 opacity-20" style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.25) 0%, transparent 70%)',
              }} />
              <div className="relative z-10 space-y-4">
                <div className="flex justify-center mb-2">
                  <Award size={48} className="text-green-400" />
                </div>
                <h3 className="text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  Region Complete!
                </h3>
                <p className="text-slate-200 text-lg">
                  You've unlocked the <strong className="text-green-400">"{journeyBadges[`${selectedRegion}-complete` as keyof typeof journeyBadges]?.name}"</strong> badge
                </p>
                <p className="text-slate-400 text-base leading-relaxed max-w-md mx-auto">
                  You've gained profound insight into this dimension of integral practice. Your capacity for wholeness expands.
                </p>
                {journeyRegions.findIndex((r) => r.id === selectedRegion) < journeyRegions.length - 1 && (
                  <div className="pt-4 flex items-center justify-center gap-2 text-accent font-semibold">
                    Ready for the next region? <ArrowRight size={18} />
                  </div>
                )}
                {journeyRegions.findIndex((r) => r.id === selectedRegion) === journeyRegions.length - 1 && (
                  <p className="text-accent font-bold pt-4 text-lg">
                    ✨ You have completed The Integral Journey
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
