import React, { useState, useEffect } from 'react';
import { journeyRegions, journeyBadges } from '../../data/journeyContent.ts';
import { JourneyProgress } from '../../types.ts';
import LearningCard from '../shared/LearningCard.tsx';
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  Compass,
  Activity,
  Eye,
  Sun,
  Moon,
  Hexagon,
  Sparkles,
  Target,
  Award,
  CheckCircle2,
  Map
} from 'lucide-react';

interface JourneyTabProps {
  journeyProgress: JourneyProgress;
  updateJourneyProgress: (progress: JourneyProgress) => void;
}

// Map region IDs to thematic mystical icons with enhanced styling
const getRegionIcon = (regionId: string, size = 24, className = '') => {
  const iconProps = { size, strokeWidth: 1.5, className };
  switch (regionId) {
    case 'core':
      return <Compass {...iconProps} />;
    case 'body':
      return <Activity {...iconProps} />;
    case 'mind':
      return <Eye {...iconProps} />;
    case 'spirit':
      return <Sun {...iconProps} />;
    case 'shadow':
      return <Moon {...iconProps} />;
    case 'integration':
      return <Hexagon {...iconProps} />;
    default:
      return <Compass {...iconProps} />;
  }
};

// Get module-specific color classes for regions
const getRegionColorClasses = (regionId: string) => {
  switch (regionId) {
    case 'mind':
      return {
        text: 'text-cyan-400',
        border: 'border-cyan-500/30',
        borderHover: 'hover:border-cyan-400/60',
        bg: 'bg-cyan-500/10',
        bgHover: 'hover:bg-cyan-500/20',
        glow: 'shadow-[0_0_24px_rgba(34,211,238,0.3)]',
        gradient: 'from-cyan-500 via-blue-500 to-cyan-600',
      };
    case 'shadow':
      return {
        text: 'text-purple-400',
        border: 'border-purple-500/30',
        borderHover: 'hover:border-purple-400/60',
        bg: 'bg-purple-500/10',
        bgHover: 'hover:bg-purple-500/20',
        glow: 'shadow-[0_0_24px_rgba(192,132,252,0.3)]',
        gradient: 'from-purple-500 via-violet-500 to-purple-600',
      };
    case 'body':
      return {
        text: 'text-orange-400',
        border: 'border-orange-500/30',
        borderHover: 'hover:border-orange-400/60',
        bg: 'bg-orange-500/10',
        bgHover: 'hover:bg-orange-500/20',
        glow: 'shadow-[0_0_24px_rgba(251,146,60,0.3)]',
        gradient: 'from-orange-500 via-amber-500 to-orange-600',
      };
    case 'spirit':
      return {
        text: 'text-yellow-400',
        border: 'border-yellow-500/30',
        borderHover: 'hover:border-yellow-400/60',
        bg: 'bg-yellow-500/10',
        bgHover: 'hover:bg-yellow-500/20',
        glow: 'shadow-[0_0_24px_rgba(250,204,21,0.3)]',
        gradient: 'from-yellow-500 via-teal-500 to-yellow-600',
      };
    default:
      return {
        text: 'text-slate-300',
        border: 'border-neutral-700',
        borderHover: 'hover:border-accent/50',
        bg: 'bg-neutral-800/30',
        bgHover: 'hover:bg-accent/5',
        glow: 'shadow-[0_0_24px_rgba(217,170,239,0.2)]',
        gradient: 'from-accent via-purple-500 to-accent',
      };
  }
};

export default function JourneyTab({ journeyProgress, updateJourneyProgress }: JourneyTabProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>(
    journeyProgress.currentRegion || 'core'
  );
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(0);

  const currentRegion = journeyRegions.find((r) => r.id === selectedRegion);
  const currentCard = currentRegion?.cards[selectedCardIndex];
  const regionColors = getRegionColorClasses(selectedRegion);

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
        <div className="absolute -inset-4 opacity-20" style={{
          background: 'radial-gradient(circle at 50% 0%, rgba(217, 170, 239, 0.3) 0%, transparent 70%)',
        }} />
        <div className="relative">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-black bg-gradient-to-r from-accent via-purple-400 to-accent bg-clip-text text-transparent mb-3 drop-shadow-lg break-words">
            The Integral Journey
          </h1>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed break-words">
            Explore six regions of integral practice and develop your full potential
          </p>
        </div>
      </div>

      {/* Overall Progress */}
      <div
        className="bg-gradient-to-br from-neutral-800/80 via-neutral-850 to-neutral-900/80 rounded-2xl border border-accent/25 p-6 md:p-8 backdrop-blur-md animate-fade-in-up"
        style={{
          boxShadow: '0 8px 32px rgba(217, 170, 239, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.05)',
          animationDelay: '100ms',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent/10 rounded-lg border border-accent/30">
              <Map size={20} className="text-accent" strokeWidth={2} />
            </div>
            <span className="text-slate-100 font-display font-semibold text-lg md:text-xl">Journey Progress</span>
          </div>
          <span className="text-2xl md:text-3xl font-display font-bold bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent">{Math.round(totalProgress)}%</span>
        </div>

        {/* Enhanced Progress Bar */}
        <div className="relative w-full h-4 bg-neutral-700/50 rounded-full overflow-hidden border border-accent/20 shadow-inner">
          <div
            className="absolute inset-0 bg-gradient-to-r from-accent via-purple-500 to-accent transition-all duration-700 ease-out"
            style={{
              width: `${totalProgress}%`,
              boxShadow: '0 0 24px rgba(217, 170, 239, 0.6)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent" />
          </div>
        </div>

        {/* Badges Section */}
        {journeyProgress.earnedBadges.length > 0 ? (
          <div className="flex gap-3 mt-6 flex-wrap">
            {journeyProgress.earnedBadges.map((badgeId, idx) => {
              const badge = journeyBadges[badgeId as keyof typeof journeyBadges];
              return (
                <div
                  key={badgeId}
                  title={badge?.description}
                  className="group flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-accent/15 to-purple-500/10 border border-accent/40 rounded-xl hover:border-accent/70 hover:shadow-[0_0_24px_rgba(217,170,239,0.3)] transition-all duration-300 cursor-help max-w-full sm:max-w-xs animate-pop-in"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center border border-accent/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    <Award size={20} className="text-accent" strokeWidth={2} />
                  </div>
                  <div className="text-sm min-w-0 flex-1">
                    <div className="font-display font-bold text-accent truncate">{badge?.name}</div>
                    <div className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{badge?.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 p-6 bg-gradient-to-br from-accent/5 to-purple-500/5 border border-accent/20 rounded-xl text-center backdrop-blur-sm">
            <div className="flex items-center justify-center mb-3">
              <div className="p-3 bg-accent/10 rounded-full border border-accent/30">
                <Sparkles size={24} className="text-accent" strokeWidth={2} />
              </div>
            </div>
            <p className="text-slate-200 font-display font-semibold text-lg mb-2">Welcome to Your Integral Journey</p>
            <p className="text-slate-400 text-sm leading-relaxed">Complete cards to earn badges and unlock deeper understanding</p>
          </div>
        )}
      </div>

      {/* Region Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {journeyRegions.map((region, idx) => {
          const isActive = region.id === selectedRegion;
          const regionCompleted = journeyProgress.earnedBadges.includes(`${region.id}-complete`);
          const regionCards = region.cards.filter((c) => journeyProgress.completedCards.includes(c.id));
          const regionProgress = (regionCards.length / region.cards.length) * 100;
          const colors = getRegionColorClasses(region.id);

          return (
            <button
              key={region.id}
              onClick={() => {
                setSelectedRegion(region.id);
                setSelectedCardIndex(0);
              }}
              className={`relative group p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 overflow-hidden backdrop-blur-sm animate-pop-in ${
                isActive
                  ? `${colors.border} ${colors.bg} shadow-lg`
                  : `border-neutral-700 bg-neutral-800/30 ${colors.borderHover} ${colors.bgHover}`
              }`}
              style={{
                animationDelay: `${idx * 50}ms`,
                boxShadow: isActive ? colors.glow : undefined,
              }}
            >
              {/* Background glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-40 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${colors.text.replace('text-', 'rgba(').replace('-400', ', 0.2)')} 0%, transparent 70%)`,
                }}
              />

              <div className="relative z-10">
                <div className={`mb-3 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300 ${isActive ? 'animate-glow-pulse' : ''}`}>
                  {getRegionIcon(region.id, 32, colors.text)}
                </div>
                <div className="text-sm sm:text-base font-display font-bold text-slate-100 mb-3 line-clamp-2 break-words hyphens-auto leading-tight">
                  {region.name}
                </div>

                {/* Enhanced Progress Bar */}
                <div className="relative w-full h-2 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-600/50 shadow-inner mb-2">
                  <div
                    className={`h-full bg-gradient-to-r ${colors.gradient} transition-all duration-500 ease-out`}
                    style={{ width: `${regionProgress}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent" />
                  </div>
                </div>

                <div className="text-xs text-slate-400 font-semibold">
                  {regionCards.length}/{region.cards.length} complete
                </div>

                {regionCompleted && (
                  <div className="absolute top-2 right-2 animate-glow-pulse">
                    <div className="p-1.5 bg-accent/20 rounded-full border border-accent/40">
                      <Trophy size={14} className="text-accent" strokeWidth={2.5} />
                    </div>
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
          <div
            className="bg-gradient-to-br from-neutral-800/80 via-neutral-850 to-neutral-900/80 rounded-2xl border p-6 md:p-8 backdrop-blur-md animate-fade-in-up shadow-2xl"
            style={{
              borderColor: regionColors.border.replace('border-', '').replace('/30', ' / 0.3'),
              boxShadow: `0 8px 32px ${regionColors.glow.match(/rgba\([^)]+\)/)?.[0] || 'rgba(0,0,0,0.2)'}, inset 0 1px 2px rgba(255, 255, 255, 0.05)`,
              animationDelay: '200ms',
            }}
          >
            <div className="flex flex-col sm:flex-row items-start gap-5 mb-6">
              <div
                className={`flex items-center justify-center p-4 ${regionColors.bg} rounded-2xl border ${regionColors.border} flex-shrink-0 shadow-lg`}
                style={{ boxShadow: regionColors.glow }}
              >
                {getRegionIcon(currentRegion.id, 48, regionColors.text)}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className={`text-3xl sm:text-4xl md:text-5xl font-display font-black mb-3 break-words bg-gradient-to-r ${regionColors.gradient} bg-clip-text text-transparent`}>
                  {currentRegion.name}
                </h2>
                <p className="text-slate-300 text-base md:text-lg leading-relaxed break-words">
                  {currentRegion.description}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5">
              <div className="flex-1 w-full sm:w-auto min-w-0">
                <div className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                  <Target size={14} />
                  <span>Region Progress</span>
                </div>
                <div className="relative w-full h-4 bg-neutral-700/50 rounded-full overflow-hidden border border-neutral-600/50 shadow-inner">
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${regionColors.gradient} transition-all duration-700 ease-out`}
                    style={{
                      width: `${regionProgress}%`,
                      boxShadow: regionColors.glow,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent" />
                  </div>
                </div>
              </div>
              <div className="text-left sm:text-right flex-shrink-0">
                <div className={`text-3xl sm:text-4xl font-display font-black bg-gradient-to-r ${regionColors.gradient} bg-clip-text text-transparent`}>
                  {Math.round(regionProgress)}%
                </div>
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
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    idx === selectedCardIndex
                      ? `w-10 ${regionColors.text.replace('text-', 'bg-')}`
                      : journeyProgress.completedCards.includes(card.id)
                      ? 'w-2.5 bg-green-500/70 hover:bg-green-500'
                      : 'w-2.5 bg-slate-600 hover:bg-slate-500'
                  }`}
                  title={`${card.title}${journeyProgress.completedCards.includes(card.id) ? ' (completed)' : ''}`}
                />
              ))}
            </div>
          )}

          {/* Learning Card */}
          {currentCard && (
            <div key={currentCard.id} className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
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
              className="flex items-center gap-2 px-4 py-2.5 bg-neutral-800/80 border border-neutral-700 rounded-xl hover:bg-neutral-700/90 hover:border-accent/40 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 hover:text-accent font-semibold text-sm sm:text-base order-2 sm:order-1 hover:scale-105 transform backdrop-blur-sm shadow-lg"
            >
              <ChevronLeft size={18} className="flex-shrink-0" />
              <span className="hidden sm:inline">Previous</span>
              <span className="sm:hidden">Prev</span>
              Region
            </button>

            <div className="flex items-center gap-3 order-1 sm:order-2">
              <button
                onClick={() => setSelectedCardIndex(Math.max(0, selectedCardIndex - 1))}
                disabled={selectedCardIndex === 0}
                className="p-2.5 hover:bg-accent/10 rounded-xl transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-accent hover:scale-110 transform touch-target"
                title="Previous card"
              >
                <ChevronLeft size={20} strokeWidth={2.5} />
              </button>
              <div className="text-center px-5 py-2.5 bg-gradient-to-r from-accent/15 to-purple-500/10 border border-accent/30 rounded-xl backdrop-blur-sm shadow-inner">
                <span className={`${regionColors.text} font-bold text-lg`}>{selectedCardIndex + 1}</span>
                <span className="text-slate-500 mx-1.5 font-semibold">/</span>
                <span className="text-slate-400 font-semibold">{currentRegion.cards.length}</span>
              </div>
              <button
                onClick={() => setSelectedCardIndex(Math.min(currentRegion.cards.length - 1, selectedCardIndex + 1))}
                disabled={selectedCardIndex === currentRegion.cards.length - 1}
                className="p-2.5 hover:bg-accent/10 rounded-xl transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-accent hover:scale-110 transform touch-target"
                title="Next card"
              >
                <ChevronRight size={20} strokeWidth={2.5} />
              </button>
            </div>

            {selectedCardIndex < currentRegion.cards.length - 1 ? (
              <button
                onClick={() => setSelectedCardIndex(selectedCardIndex + 1)}
                className="flex items-center gap-2 px-4 py-2.5 bg-neutral-800/80 border border-neutral-700 rounded-xl hover:bg-neutral-700/90 hover:border-accent/40 transition-all duration-300 text-slate-300 hover:text-accent font-semibold text-sm sm:text-base order-3 hover:scale-105 transform backdrop-blur-sm shadow-lg"
              >
                Skip <span className="hidden sm:inline">Card</span>
                <ChevronRight size={18} className="flex-shrink-0" />
              </button>
            ) : (
              <button
                onClick={handleNextRegion}
                disabled={journeyRegions.findIndex((r) => r.id === selectedRegion) === journeyRegions.length - 1}
                className="flex items-center gap-2 px-4 py-2.5 bg-neutral-800/80 border border-neutral-700 rounded-xl hover:bg-neutral-700/90 hover:border-accent/40 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 hover:text-accent font-semibold text-sm sm:text-base order-3 hover:scale-105 transform backdrop-blur-sm shadow-lg"
              >
                <span className="hidden sm:inline">Next</span>
                <span className="sm:hidden">Next</span>
                Region
                <ChevronRight size={18} className="flex-shrink-0" />
              </button>
            )}
          </div>

          {/* Completion Message */}
          {regionProgress === 100 && (
            <div
              className="bg-gradient-to-br from-green-950/60 to-emerald-950/40 border-2 border-green-500/60 rounded-2xl p-6 md:p-8 text-center relative overflow-hidden backdrop-blur-md animate-fade-in-up shadow-2xl"
              style={{
                boxShadow: '0 0 40px rgba(34, 197, 94, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="absolute inset-0 opacity-20" style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.3) 0%, transparent 70%)',
              }} />
              <div className="relative z-10">
                <div className="flex items-center justify-center mb-5">
                  <div className="p-4 bg-green-500/20 rounded-full border-2 border-green-400/50 animate-glow-pulse">
                    <CheckCircle2 size={48} className="text-green-400" strokeWidth={2} />
                  </div>
                </div>
                <h3 className="text-2xl sm:text-3xl font-display font-black bg-gradient-to-r from-green-400 via-emerald-400 to-green-400 bg-clip-text text-transparent mb-4">
                  Region Complete!
                </h3>
                <p className="text-slate-200 text-base sm:text-lg mb-4 leading-relaxed break-words">
                  You've unlocked the <strong className="text-green-300 font-display break-words">"{journeyBadges[`${selectedRegion}-complete` as keyof typeof journeyBadges]?.name}"</strong> badge!
                </p>
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed break-words">
                  You've gained deep insight into this dimension of integral practice. Your growth is accelerating.
                </p>
                {journeyRegions.findIndex((r) => r.id === selectedRegion) < journeyRegions.length - 1 && (
                  <p className="text-accent font-display font-bold mt-5 text-base sm:text-lg flex items-center justify-center gap-2">
                    <Sparkles size={20} strokeWidth={2} />
                    Ready for the next region? The journey continues...
                  </p>
                )}
                {journeyRegions.findIndex((r) => r.id === selectedRegion) === journeyRegions.length - 1 && (
                  <p className="text-accent font-display font-bold mt-5 text-base sm:text-lg flex items-center justify-center gap-2">
                    <Trophy size={20} strokeWidth={2} className="text-yellow-400" />
                    You have completed The Integral Journey! Integration awaits...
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
