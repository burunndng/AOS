import React, { useState, useEffect } from 'react';
import { ModulePod, ModuleMastery } from './ModulePod';
import {
  Target,
  Flame,
  Zap,
  Trophy,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { ILPGraphCategory, DifficultyLevel, QuizResult } from '../../../types';
import { QUIZ_RESULTS_STORAGE_KEY, getQuizQuestions } from '../../../data/ilpGraphQuizzes';

interface MissionControlHubProps {
  onStartQuiz: (category: ILPGraphCategory, difficulty: DifficultyLevel, numQuestions: number) => void;
  stats: {
    totalTaken: number;
    averageScore: number;
    bestScore: number;
    streak: number;
    categoryScores: Record<ILPGraphCategory, { attempts: number; bestScore: number }>;
  } | null;
}

// Module configurations
const moduleConfigs = {
  core: {
    name: 'Core Concepts',
    icon: Target,
    color: {
      primary: '#F59E0B',
      light: '#FCD34D',
      dark: '#D97706',
      glow: 'rgba(245, 158, 11, 0.3)',
    },
  },
  body: {
    name: 'Body Module',
    icon: Flame,
    color: {
      primary: '#EF4444',
      light: '#FCA5A5',
      dark: '#DC2626',
      glow: 'rgba(239, 68, 68, 0.3)',
    },
  },
  mind: {
    name: 'Mind Module',
    icon: Zap,
    color: {
      primary: '#3B82F6',
      light: '#93C5FD',
      dark: '#2563EB',
      glow: 'rgba(59, 130, 246, 0.3)',
    },
  },
  spirit: {
    name: 'Spirit Module',
    icon: Sparkles,
    color: {
      primary: '#8B5CF6',
      light: '#C4B5FD',
      dark: '#7C3AED',
      glow: 'rgba(139, 92, 246, 0.3)',
    },
  },
  shadow: {
    name: 'Shadow Module',
    icon: Target, // Will be replaced with Ghost or similar
    color: {
      primary: '#64748B',
      light: '#94A3B8',
      dark: '#475569',
      glow: 'rgba(100, 116, 139, 0.3)',
    },
  },
  'integral-theory': {
    name: 'Integral Theory',
    icon: Trophy,
    color: {
      primary: '#14B8A6',
      light: '#5EEAD4',
      dark: '#0F766E',
      glow: 'rgba(20, 184, 166, 0.3)',
    },
  },
};

const calculateModuleMastery = (
  category: ILPGraphCategory,
  results: QuizResult[]
): ModuleMastery => {
  // Filter results for this category
  const categoryResults = results.filter((r) => r.category === category);

  if (categoryResults.length === 0) {
    return {
      level: 0,
      tier: 'bronze',
      questionsAttempted: 0,
      questionsCorrect: 0,
    };
  }

  // Calculate stats
  const questionsAttempted = categoryResults.reduce(
    (sum, r) => sum + r.totalQuestions,
    0
  );
  const questionsCorrect = categoryResults.reduce(
    (sum, r) => sum + r.correctAnswers,
    0
  );
  const averageScore = Math.round(
    categoryResults.reduce((sum, r) => sum + r.score, 0) / categoryResults.length
  );

  // Calculate mastery level (0-100)
  // Formula: (average score * 0.7) + (attempts boost * 0.3)
  const attemptsBoost = Math.min(categoryResults.length * 5, 30); // Max 30 bonus for attempts
  const level = Math.min(Math.round(averageScore * 0.7 + attemptsBoost), 100);

  // Determine tier based on level
  let tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  if (level >= 90) tier = 'platinum';
  else if (level >= 67) tier = 'gold';
  else if (level >= 34) tier = 'silver';
  else tier = 'bronze';

  return {
    level,
    tier,
    questionsAttempted,
    questionsCorrect,
  };
};

const difficultyColors = {
  beginner: {
    gradient: 'from-green-500 to-emerald-600',
    hex: { from: '#10B981', to: '#059669' }
  },
  intermediate: {
    gradient: 'from-yellow-500 to-amber-600',
    hex: { from: '#F59E0B', to: '#D97706' }
  },
  advanced: {
    gradient: 'from-red-500 to-rose-600',
    hex: { from: '#EF4444', to: '#E11D48' }
  },
  ultra: {
    gradient: 'from-purple-500 to-fuchsia-600',
    hex: { from: '#8B5CF6', to: '#C026D3' }
  },
};

export const MissionControlHub: React.FC<MissionControlHubProps> = ({
  onStartQuiz,
  stats,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ILPGraphCategory>('core');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('beginner');
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [availableQuestionCount, setAvailableQuestionCount] = useState<number>(5);
  const [moduleMasteries, setModuleMasteries] = useState<Record<ILPGraphCategory, ModuleMastery>>({
    core: { level: 0, tier: 'bronze', questionsAttempted: 0, questionsCorrect: 0 },
    body: { level: 0, tier: 'bronze', questionsAttempted: 0, questionsCorrect: 0 },
    mind: { level: 0, tier: 'bronze', questionsAttempted: 0, questionsCorrect: 0 },
    spirit: { level: 0, tier: 'bronze', questionsAttempted: 0, questionsCorrect: 0 },
    shadow: { level: 0, tier: 'bronze', questionsAttempted: 0, questionsCorrect: 0 },
    'integral-theory': { level: 0, tier: 'bronze', questionsAttempted: 0, questionsCorrect: 0 },
  });

  // Calculate available questions when category/difficulty changes
  useEffect(() => {
    const availableQuestions = getQuizQuestions(selectedCategory, selectedDifficulty, 100);
    const count = availableQuestions.length;
    setAvailableQuestionCount(count);
    // Adjust numQuestions if it exceeds available
    if (numQuestions > count) {
      setNumQuestions(Math.max(count, 1));
    }
  }, [selectedCategory, selectedDifficulty]);

  // Calculate mastery levels from localStorage
  useEffect(() => {
    const resultsJson = localStorage.getItem(QUIZ_RESULTS_STORAGE_KEY);
    if (resultsJson) {
      const results: QuizResult[] = JSON.parse(resultsJson);
      const categories: ILPGraphCategory[] = [
        'core',
        'body',
        'mind',
        'spirit',
        'shadow',
        'integral-theory',
      ];

      const masteries: Record<ILPGraphCategory, ModuleMastery> = {} as any;
      categories.forEach((cat) => {
        masteries[cat] = calculateModuleMastery(cat, results);
      });

      setModuleMasteries(masteries);
    }
  }, []);

  const handleStartQuiz = () => {
    onStartQuiz(selectedCategory, selectedDifficulty, numQuestions);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Mission Control
        </h1>
        <p className="text-lg text-slate-300 max-w-2xl mx-auto">
          Choose your path. Build mastery across all dimensions of Integral Life Practice.
        </p>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Total Quizzes */}
          <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center">
                <Trophy size={20} className="text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{stats.totalTaken}</div>
                <div className="text-xs text-slate-400">Quizzes</div>
              </div>
            </div>
          </div>

          {/* Streak */}
          <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-700/50 relative overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center relative">
                <Flame
                  size={20}
                  className="text-white animate-pulse"
                  style={{ animationDuration: '2s' }}
                />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{stats.streak}</div>
                <div className="text-xs text-slate-400">Day Streak</div>
              </div>
            </div>
            {stats.streak > 0 && (
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl" />
            )}
          </div>

          {/* Average Score */}
          <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                <Target size={20} className="text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{stats.averageScore}%</div>
                <div className="text-xs text-slate-400">Average</div>
              </div>
            </div>
          </div>

          {/* Best Score */}
          <div className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-700/50 relative overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center">
                <Zap size={20} className="text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{stats.bestScore}%</div>
                <div className="text-xs text-slate-400">Best</div>
              </div>
            </div>
            {stats.bestScore >= 90 && (
              <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl" />
            )}
          </div>
        </div>
      )}

      {/* Module Pods Grid */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center text-sm font-bold">
            1
          </span>
          Choose Module
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {(Object.keys(moduleConfigs) as ILPGraphCategory[]).map((category) => {
            const config = moduleConfigs[category];
            return (
              <ModulePod
                key={category}
                id={category}
                name={config.name}
                icon={config.icon}
                mastery={moduleMasteries[category]}
                color={config.color}
                isSelected={selectedCategory === category}
                onSelect={() => setSelectedCategory(category)}
              />
            );
          })}
        </div>
      </div>

      {/* Difficulty Selection */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center text-sm font-bold">
            2
          </span>
          Select Difficulty
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(['beginner', 'intermediate', 'advanced', 'ultra'] as DifficultyLevel[]).map((difficulty) => (
            <button
              key={difficulty}
              onClick={() => setSelectedDifficulty(difficulty)}
              className={`
                relative p-4 rounded-2xl font-semibold
                transition-all duration-300
                border-2
                ${selectedDifficulty === difficulty
                  ? 'scale-105 shadow-2xl'
                  : 'hover:scale-[1.02] opacity-70 hover:opacity-100'
                }
              `}
              style={{
                background: selectedDifficulty === difficulty
                  ? `linear-gradient(135deg, ${difficultyColors[difficulty].hex.from}40, ${difficultyColors[difficulty].hex.to}40)`
                  : 'rgba(30, 41, 59, 0.6)',
                borderColor: selectedDifficulty === difficulty ? 'white' : 'rgba(71, 85, 105, 0.5)',
              }}
            >
              <div className="text-center">
                <div className="text-lg capitalize mb-1">{difficulty}</div>
                <div className="text-xs text-slate-400">
                  {difficulty === 'beginner' && 'Foundation'}
                  {difficulty === 'intermediate' && 'Practitioner'}
                  {difficulty === 'advanced' && 'Expert'}
                  {difficulty === 'ultra' && 'Master'}
                </div>
              </div>
              {selectedDifficulty === difficulty && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white flex items-center justify-center">
                  <span className="text-xs">✓</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Question Count */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center text-sm font-bold">
              3
            </span>
            Number of Questions
          </h2>
          {availableQuestionCount > 0 && (
            <span className="text-sm text-slate-400">
              {availableQuestionCount} available
            </span>
          )}
        </div>

        {availableQuestionCount === 0 ? (
          <div className="p-6 bg-red-900/20 border border-red-700/50 rounded-2xl">
            <p className="text-red-300 font-semibold mb-2">⚠️ No questions available</p>
            <p className="text-red-400 text-sm">
              This category/difficulty combination has no questions yet. Please select a different combination.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {[5, 10, 15, 20].map((num) => {
              const isDisabled = num > availableQuestionCount;
              return (
                <button
                  key={num}
                  onClick={() => !isDisabled && setNumQuestions(num)}
                  disabled={isDisabled}
                  className={`
                    p-4 rounded-2xl font-bold text-lg transition-all duration-300 border-2
                    ${numQuestions === num && !isDisabled
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 border-white scale-105 shadow-2xl'
                      : isDisabled
                      ? 'bg-slate-800/30 border-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                      : 'bg-slate-800/60 border-slate-700 hover:border-slate-600 hover:bg-slate-700/60'
                    }
                  `}
                >
                  {num}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Start Button */}
      <button
        onClick={handleStartQuiz}
        disabled={availableQuestionCount === 0}
        className={`group w-full relative px-10 py-6 rounded-2xl font-bold text-xl transition-all flex items-center justify-center gap-3 overflow-hidden ${
          availableQuestionCount === 0 ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {/* Gradient background */}
        <div className={`absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 transition-transform ${
          availableQuestionCount > 0 ? 'group-hover:scale-110' : ''
        }`} />

        {/* Glow effect */}
        <div className={`absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 blur-xl opacity-50 ${
          availableQuestionCount > 0 ? 'group-hover:opacity-70' : ''
        } transition-opacity`} />

        {/* Content */}
        <span className="relative text-white">Begin Quest</span>
        <ChevronRight className={`relative text-white ${
          availableQuestionCount > 0 ? 'group-hover:translate-x-1' : ''
        } transition-transform`} size={28} />
      </button>
    </div>
  );
};
