import React, { useState, useEffect } from 'react';

import { QuizResult, ILPGraphCategory } from '../../../types';

import { Trophy, Zap, Target, TrendingUp, RotateCcw, ChevronRight, Star, Award } from 'lucide-react';

 

interface MissionDebriefProps {

  result: QuizResult;

  moduleColor: string;

  onRetry: () => void;

  onReviewAnswers: () => void;

}

 

const getTierBadge = (score: number) => {

  if (score >= 90) {

    return {

      tier: 'Platinum',

      icon: Trophy,

      color: '#E5E4E2',

      glow: 'rgba(229, 228, 226, 0.5)',

      message: 'Absolute Mastery!',

      encouragement: 'You\'ve achieved platinum tier performance. You\'re operating at the highest level.',

    };

  } else if (score >= 80) {

    return {

      tier: 'Gold',

      icon: Award,

      color: '#FFD700',

      glow: 'rgba(255, 215, 0, 0.5)',

      message: 'Excellent Performance!',

      encouragement: 'Gold tier achieved! You have a strong grasp of these concepts.',

    };

  } else if (score >= 70) {

    return {

      tier: 'Silver',

      icon: Star,

      color: '#C0C0C0',

      glow: 'rgba(192, 192, 192, 0.4)',

      message: 'Solid Understanding!',

      encouragement: 'Silver tier! You\'re building strong foundations. Keep refining.',

    };

  } else if (score >= 60) {

    return {

      tier: 'Bronze',

      icon: Target,

      color: '#CD7F32',

      glow: 'rgba(205, 127, 50, 0.4)',

      message: 'Good Progress!',

      encouragement: 'Bronze tier achieved. You\'re on the right track.',

    };

  } else {

    return {

      tier: 'Explorer',

      icon: Zap,

      color: '#94A3B8',

      glow: 'rgba(148, 163, 184, 0.3)',

      message: 'Keep Exploring!',

      encouragement: 'Every journey begins somewhere. Review and try again to build mastery.',

    };

  }

};

 

const calculateXPGained = (result: QuizResult): number => {

  // Base XP: 10 per correct answer

  const baseXP = result.correctAnswers * 10;

 

  // Difficulty multiplier

  const difficultyMultipliers = {

    beginner: 1,

    intermediate: 1.5,

    advanced: 2,

    ultra: 3,

  };

  const multiplier = difficultyMultipliers[result.difficulty];

 

  // Accuracy bonus (up to +50%)

  const accuracyBonus = (result.score / 100) * 0.5;

 

  // Perfect score bonus

  const perfectBonus = result.score === 100 ? 50 : 0;

 

  return Math.round(baseXP * multiplier * (1 + accuracyBonus) + perfectBonus);

};

 

export const MissionDebrief: React.FC<MissionDebriefProps> = ({

  result,

  moduleColor,

  onRetry,

  onReviewAnswers,

}) => {

  const [showCelebration, setShowCelebration] = useState(false);

  const [xpCount, setXpCount] = useState(0);

  const badge = getTierBadge(result.score);

  const TierIcon = badge.icon;

  const xpGained = calculateXPGained(result);

 

  // Trigger celebration animation on mount

  useEffect(() => {

    if (result.score >= 80) {

      setShowCelebration(true);

      setTimeout(() => setShowCelebration(false), 3000);

    }

 

    // Animate XP counter

    const duration = 1500;

    const steps = 60;

    const increment = xpGained / steps;

    let currentStep = 0;

 

    const timer = setInterval(() => {

      currentStep++;

      if (currentStep >= steps) {

        setXpCount(xpGained);

        clearInterval(timer);

      } else {

        setXpCount(Math.round(increment * currentStep));

      }

    }, duration / steps);

 

    return () => clearInterval(timer);

  }, [result.score, xpGained]);

 

  return (

    <div className="space-y-8 max-w-4xl mx-auto">

      {/* Celebration Confetti */}

      {showCelebration && (

        <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">

          {[...Array(40)].map((_, i) => (

            <div

              key={i}

              className="absolute w-3 h-3 rounded-full"

              style={{

                left: `${Math.random() * 100}%`,

                top: '-20px',

                background: i % 4 === 0 ? badge.color : i % 4 === 1 ? moduleColor : i % 4 === 2 ? '#FFD700' : '#8B5CF6',

                animation: `fall ${2 + Math.random() * 2}s linear forwards`,

                animationDelay: `${Math.random() * 0.5}s`,

                boxShadow: `0 0 8px ${badge.glow}`,

              }}

            />

          ))}

        </div>

      )}

 

      {/* Main Badge */}

      <div className="text-center space-y-6">

        {/* Tier Badge */}

        <div className="relative inline-block">

          <div

            className="w-40 h-40 rounded-full flex items-center justify-center relative"

            style={{

              background: `linear-gradient(135deg, ${badge.color}, ${badge.color}dd)`,

              boxShadow: `0 20px 60px ${badge.glow}, 0 0 40px ${badge.glow}`,

              animation: result.score >= 80 ? 'badge-float 3s ease-in-out infinite' : 'none',

            }}

          >

            <TierIcon size={64} className="text-white drop-shadow-lg" strokeWidth={2.5} />

 

            {/* Rotating ring */}

            <div

              className="absolute inset-0 rounded-full"

              style={{

                border: `4px solid ${badge.color}`,

                opacity: 0.3,

                animation: 'rotate-slow 20s linear infinite',

              }}

            />

          </div>

 

          {/* Tier label */}

          <div

            className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap"

            style={{

              background: `linear-gradient(135deg, ${badge.color}, ${badge.color}cc)`,

              color: '#1F2937',

              boxShadow: `0 4px 16px ${badge.glow}`,

            }}

          >

            {badge.tier} Tier

          </div>

        </div>

 

        {/* Score */}

        <div>

          <div

            className="text-7xl font-bold mb-2"

            style={{

              background: `linear-gradient(135deg, ${moduleColor}, ${badge.color})`,

              WebkitBackgroundClip: 'text',

              WebkitTextFillColor: 'transparent',

              backgroundClip: 'text',

            }}

          >

            {result.score}%

          </div>

          <div className="text-2xl font-semibold text-white mb-2">{badge.message}</div>

          <div className="text-lg text-slate-300">

            {result.correctAnswers} of {result.totalQuestions} correct

          </div>

        </div>

      </div>

 

      {/* XP Gained */}

      <div className="relative overflow-hidden rounded-3xl p-8 border-2" style={{

        background: 'rgba(15, 23, 42, 0.8)',

        borderColor: moduleColor,

        boxShadow: `0 0 40px ${moduleColor}40`,

      }}>

        <div className="relative text-center">

          <div className="text-sm uppercase tracking-wider text-slate-400 mb-2">XP Gained</div>

          <div

            className="text-5xl font-bold mb-4"

            style={{

              color: moduleColor,

              textShadow: `0 0 20px ${moduleColor}80`,

            }}

          >

            +{xpCount}

          </div>

          <div className="text-xs text-slate-500">

            Base: {result.correctAnswers * 10} × {result.difficulty} difficulty × accuracy bonus

            {result.score === 100 && ' + 50 perfect bonus'}

          </div>

        </div>

 

        {/* XP particles */}

        <div className="absolute inset-0 pointer-events-none overflow-hidden">

          {[...Array(12)].map((_, i) => (

            <div

              key={i}

              className="absolute w-2 h-2 rounded-full"

              style={{

                left: `${20 + Math.random() * 60}%`,

                bottom: '-10px',

                background: moduleColor,

                opacity: 0.6,

                animation: `xp-float ${3 + Math.random() * 2}s ease-out infinite`,

                animationDelay: `${Math.random() * 2}s`,

                boxShadow: `0 0 8px ${moduleColor}`,

              }}

            />

          ))}

        </div>

      </div>

 

      {/* Encouragement Message */}

      <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">

        <p className="text-center text-slate-200 leading-relaxed">

          {badge.encouragement}

        </p>

      </div>

 

      {/* Performance Breakdown */}

      <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 space-y-4">

        <h3 className="text-lg font-semibold text-white flex items-center gap-2">

          <TrendingUp size={20} style={{ color: moduleColor }} />

          Performance Breakdown

        </h3>

 

        {Object.entries(result.categoryBreakdown).map(([category, stats]) => {

          const typedStats = stats as { correct: number; total: number };

          if (!category || typeof category !== 'string' || !typedStats || typedStats.total === 0) return null;



          const percentage = Math.round((typedStats.correct / typedStats.total) * 100);

          const barColor = percentage >= 80 ? '#10B981' : percentage >= 60 ? moduleColor : '#EF4444';



          return (

            <div key={category || 'unknown'} className="space-y-2">

              <div className="flex justify-between items-center">

                <span className="font-medium text-slate-200 capitalize">{typeof category === 'string' ? category.replace('-', ' ') : 'Unknown'}</span>

                <span className="text-sm text-slate-400">

                  {typedStats.correct}/{typedStats.total} ({percentage}%)

                </span>

              </div>

              <div className="relative h-3 bg-slate-700/50 rounded-full overflow-hidden">

                <div

                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"

                  style={{

                    width: `${percentage}%`,

                    background: `linear-gradient(to right, ${barColor}, ${barColor}dd)`,

                    boxShadow: `0 0 12px ${barColor}60`,

                  }}

                />

              </div>

            </div>

          );

        })}

      </div>

 

      {/* Time Stats */}

      <div className="grid grid-cols-2 gap-4">

        <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 text-center">

          <div className="text-3xl mb-2">⏱️</div>

          <div className="text-sm text-slate-400 mb-1">Time Spent</div>

          <div className="text-2xl font-bold text-white">

            {Math.floor(result.timeSpent / 60)}:{(result.timeSpent % 60).toString().padStart(2, '0')}

          </div>

        </div>

 

        <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 text-center">

          <div className="text-3xl mb-2">⚡</div>

          <div className="text-sm text-slate-400 mb-1">Avg per Question</div>

          <div className="text-2xl font-bold text-white">

            {Math.round(result.timeSpent / result.totalQuestions)}s

          </div>

        </div>

      </div>

 

      {/* Action Buttons */}

      <div className="flex gap-4">

        <button

          onClick={onReviewAnswers}

          className="flex-1 px-6 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 border-2 hover:scale-[1.02]"

          style={{

            background: 'rgba(30, 41, 59, 0.8)',

            borderColor: moduleColor,

            color: 'white',

          }}

        >

          <div className="flex items-center justify-center gap-2">

            <Target size={20} />

            Review Answers

          </div>

        </button>

 

        <button

          onClick={onRetry}

          className="flex-1 px-6 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 hover:scale-[1.02]"

          style={{

            background: `linear-gradient(135deg, ${moduleColor}, ${badge.color})`,

            boxShadow: `0 8px 32px ${moduleColor}40`,

            color: 'white',

          }}

        >

          <div className="flex items-center justify-center gap-2">

            <RotateCcw size={20} />

            Try Again

            <ChevronRight size={20} />

          </div>

        </button>

      </div>

 

      {/* Global animations */}

      <style>

        {`

          @keyframes fall {

            to {

              transform: translateY(100vh) rotate(720deg);

              opacity: 0;

            }

          }

 

          @keyframes badge-float {

            0%, 100% {

              transform: translateY(0) rotate(0deg);

            }

            50% {

              transform: translateY(-10px) rotate(5deg);

            }

          }

 

          @keyframes rotate-slow {

            from { transform: rotate(0deg); }

            to { transform: rotate(360deg); }

          }

 

          @keyframes xp-float {

            0% {

              transform: translateY(0);

              opacity: 0;

            }

            20% {

              opacity: 1;

            }

            100% {

              transform: translateY(-200px);

              opacity: 0;

            }

          }

        `}

      </style>

    </div>

  );

};
