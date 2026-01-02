import React, { useState, useEffect } from 'react';
import { ModulePod, ModuleMastery } from './ModulePod';
import {
  BookOpen,
  Brain,
  Heart,
  Eye,
  Layers,
  Compass,
  ChevronRight,
} from 'lucide-react';
import { ILPGraphCategory, DifficultyLevel, QuizResult } from '../../../types';
import { QUIZ_RESULTS_STORAGE_KEY, getQuizQuestions } from '../../../data/ilpGraphQuizzes';
import { getUserGamificationProfile, UserGamificationState } from '../../../lib/quizGamification';
import { Flame, Trophy } from 'lucide-react';
import { DailyChallengeCard } from './DailyChallengeCard';
import { getDailyChallenge } from '../../../lib/dailyChallenge';
import { QuizQuestion } from '../../../types';

interface MissionControlHubProps {
  onStartQuiz: (category: ILPGraphCategory, difficulty: DifficultyLevel, numQuestions: number) => void;
  onStartDailyChallenge?: (questions: QuizQuestion[]) => void;
  stats: {
    totalTaken: number;
    averageScore: number;
    bestScore: number;
    streak: number;
    categoryScores: Record<ILPGraphCategory, { attempts: number; bestScore: number }>;
  } | null;
  isLoading?: boolean;
}

const moduleConfigs = {
  core: {
    name: 'Core Concepts',
    description: 'Foundations of Integral Life Practice',
    icon: Compass,
    color: {
      primary: '#8B7355',
      light: '#A69076',
      dark: '#6B5344',
      glow: 'rgba(139, 115, 85, 0.2)',
    },
  },
  body: {
    name: 'Body Module',
    description: 'Gross, subtle, and causal embodiment',
    icon: Heart,
    color: {
      primary: '#8B4513',
      light: '#A0522D',
      dark: '#6B3410',
      glow: 'rgba(139, 69, 19, 0.2)',
    },
  },
  mind: {
    name: 'Mind Module',
    description: 'Cognitive development and perspective-taking',
    icon: Brain,
    color: {
      primary: '#2C5F5C',
      light: '#3D7A76',
      dark: '#1E4340',
      glow: 'rgba(44, 95, 92, 0.2)',
    },
  },
  spirit: {
    name: 'Spirit Module',
    description: 'States, stages, and contemplative practice',
    icon: Eye,
    color: {
      primary: '#5D4E6D',
      light: '#7A6B8A',
      dark: '#453A52',
      glow: 'rgba(93, 78, 109, 0.2)',
    },
  },
  shadow: {
    name: 'Shadow Module',
    description: 'Integration of disowned aspects',
    icon: Layers,
    color: {
      primary: '#4A4A4A',
      light: '#666666',
      dark: '#333333',
      glow: 'rgba(74, 74, 74, 0.2)',
    },
  },
  'integral-theory': {
    name: 'Integral Theory',
    description: 'AQAL framework and metatheory',
    icon: BookOpen,
    color: {
      primary: '#2C5F5C',
      light: '#3D7A76',
      dark: '#1E4340',
      glow: 'rgba(44, 95, 92, 0.2)',
    },
  },
};

const calculateModuleMastery = (
  category: ILPGraphCategory,
  results: QuizResult[]
): ModuleMastery => {
  const categoryResults = results.filter((r) => r.category === category);

  if (categoryResults.length === 0) {
    return {
      level: 0,
      tier: 'novice',
      questionsAttempted: 0,
      questionsCorrect: 0,
    };
  }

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

  const attemptsBoost = Math.min(categoryResults.length * 5, 30);
  const level = Math.min(Math.round(averageScore * 0.7 + attemptsBoost), 100);

  let tier: 'novice' | 'practitioner' | 'adept' | 'contemplative';
  if (level >= 90) tier = 'contemplative';
  else if (level >= 67) tier = 'adept';
  else if (level >= 34) tier = 'practitioner';
  else tier = 'novice';

  return {
    level,
    tier,
    questionsAttempted,
    questionsCorrect,
  };
};

const depthLabels = {
  beginner: {
    label: 'Foundation',
    description: 'Essential concepts and terminology',
  },
  intermediate: {
    label: 'Practitioner',
    description: 'Applied understanding and connections',
  },
  advanced: {
    label: 'Integration',
    description: 'Nuanced comprehension and synthesis',
  },
  ultra: {
    label: 'Contemplative',
    description: 'Deep inquiry and subtle distinctions',
  },
};

export const MissionControlHub: React.FC<MissionControlHubProps> = ({
  onStartQuiz,
  onStartDailyChallenge,
  stats,
  isLoading,
}) => {
  const [dailyChallenge] = useState(getDailyChallenge());
  const [selectedCategory, setSelectedCategory] = useState<ILPGraphCategory>('core');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('beginner');
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [availableQuestionCount, setAvailableQuestionCount] = useState<number>(5);
  const [moduleMasteries, setModuleMasteries] = useState<Record<ILPGraphCategory, ModuleMastery>>({
    core: { level: 0, tier: 'novice', questionsAttempted: 0, questionsCorrect: 0 },
    body: { level: 0, tier: 'novice', questionsAttempted: 0, questionsCorrect: 0 },
    mind: { level: 0, tier: 'novice', questionsAttempted: 0, questionsCorrect: 0 },
    spirit: { level: 0, tier: 'novice', questionsAttempted: 0, questionsCorrect: 0 },
    shadow: { level: 0, tier: 'novice', questionsAttempted: 0, questionsCorrect: 0 },
    'integral-theory': { level: 0, tier: 'novice', questionsAttempted: 0, questionsCorrect: 0 },
  });
  const [gamificationState, setGamificationState] = useState<UserGamificationState | null>(null);

  useEffect(() => {
    const availableQuestions = getQuizQuestions(selectedCategory, selectedDifficulty, 100);
    const count = availableQuestions.length;
    setAvailableQuestionCount(count);
    if (numQuestions > count) {
      setNumQuestions(Math.max(count, 1));
    }
  }, [selectedCategory, selectedDifficulty, numQuestions]);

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

      const masteries: Record<ILPGraphCategory, ModuleMastery> = {} as Record<ILPGraphCategory, ModuleMastery>;
      categories.forEach((cat) => {
        masteries[cat] = calculateModuleMastery(cat, results);
      });

      setModuleMasteries(masteries);
    }

    // Load gamification state
    setGamificationState(getUserGamificationProfile());
  }, []);

  const handleStartQuiz = () => {
    onStartQuiz(selectedCategory, selectedDifficulty, numQuestions);
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl md:text-4xl font-serif font-medium text-stone-100">
          Mastery Path
        </h1>
        <p className="text-base text-stone-400 max-w-xl mx-auto leading-relaxed">
          Deepen your understanding of Integral Life Practice through contemplative inquiry
        </p>
      </div>

      {/* Daily Challenge */}
      {dailyChallenge && onStartDailyChallenge && (
        <div className="max-w-2xl mx-auto">
          <DailyChallengeCard
            challenge={dailyChallenge}
            onStart={() => onStartDailyChallenge(dailyChallenge.questions)}
          />
        </div>
      )}

      {/* Learning Progress Summary */}
      <div className="bg-stone-900/40 backdrop-blur-sm rounded-xl p-6 border border-stone-800/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-stone-400 uppercase tracking-wider">
            Your Learning Journey
          </h3>
          {gamificationState && (
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-amber-500" title="Current Level">
                <Trophy size={14} />
                <span>LVL {gamificationState.level}</span>
              </div>
              <div className={`flex items-center gap-1.5 ${gamificationState.streakDays > 0 ? 'text-orange-500' : 'text-stone-600'}`} title="Daily Streak">
                <Flame size={14} fill={gamificationState.streakDays > 0 ? "currentColor" : "none"} />
                <span>{gamificationState.streakDays} DAY STREAK</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-serif text-stone-200">{stats?.totalTaken || 0}</div>
            <div className="text-xs text-stone-500 mt-1">Sessions</div>
          </div>
          <div className="text-center border-l border-stone-800">
            <div className="text-2xl font-serif text-stone-200">{stats?.averageScore || 0}%</div>
            <div className="text-xs text-stone-500 mt-1">Avg Score</div>
          </div>
          <div className="text-center border-l border-stone-800">
            <div className="text-2xl font-serif text-stone-200">{gamificationState?.totalXP || 0}</div>
            <div className="text-xs text-stone-500 mt-1">Total XP</div>
          </div>
          <div className="text-center border-l border-stone-800">
            <div className="text-xs text-stone-500 mb-1">Next Level</div>
            <div className="h-2 w-full bg-stone-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full"
                style={{
                  width: gamificationState
                    ? `${(gamificationState.totalXP / gamificationState.nextLevelXP) * 100}%`
                    : '0%'
                }}
              />
            </div>
            <div className="text-[10px] text-stone-500 mt-1 text-right">
              {gamificationState ? `${Math.round((gamificationState.totalXP / gamificationState.nextLevelXP) * 100)}%` : '0%'}
            </div>
          </div>
        </div>
      </div>

      {/* Module Selection */}
      <div>
        <h2 className="text-lg font-serif text-stone-200 mb-4 flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-stone-800 flex items-center justify-center text-xs text-stone-400">
            1
          </span>
          Choose a Domain of Study
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {(Object.keys(moduleConfigs) as ILPGraphCategory[]).map((category) => {
            const config = moduleConfigs[category];
            return (
              <ModulePod
                key={category}
                id={category}
                name={config.name}
                description={config.description}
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

      {/* Depth Selection */}
      <div>
        <h2 className="text-lg font-serif text-stone-200 mb-4 flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-stone-800 flex items-center justify-center text-xs text-stone-400">
            2
          </span>
          Select Depth of Inquiry
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(['beginner', 'intermediate', 'advanced', 'ultra'] as DifficultyLevel[]).map((difficulty) => {
            const config = depthLabels[difficulty];
            const isSelected = selectedDifficulty === difficulty;
            return (
              <button
                key={difficulty}
                onClick={() => setSelectedDifficulty(difficulty)}
                className={`
                  relative p-4 rounded-lg text-left
                  transition-all duration-200
                  border
                  ${isSelected
                    ? 'bg-stone-800/60 border-stone-600'
                    : 'bg-stone-900/30 border-stone-800/50 hover:bg-stone-800/40 hover:border-stone-700'
                  }
                `}
              >
                <div className="text-sm font-medium text-stone-200 mb-1">{config.label}</div>
                <div className="text-xs text-stone-500 leading-relaxed">{config.description}</div>
                {isSelected && (
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-stone-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Count */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-serif text-stone-200 flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-stone-800 flex items-center justify-center text-xs text-stone-400">
              3
            </span>
            Session Length
          </h2>
          {availableQuestionCount > 0 && (
            <span className="text-xs text-stone-500">
              {availableQuestionCount} questions available
            </span>
          )}
        </div>

        {availableQuestionCount === 0 ? (
          <div className="p-5 bg-stone-900/40 border border-stone-800/50 rounded-lg">
            <p className="text-stone-400 text-sm">
              No questions available for this combination. Please select a different domain or depth.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {[5, 10, 15, 20].map((num) => {
              const isDisabled = num > availableQuestionCount;
              const isSelected = numQuestions === num && !isDisabled;
              return (
                <button
                  key={num}
                  onClick={() => !isDisabled && setNumQuestions(num)}
                  disabled={isDisabled}
                  className={`
                    p-3 rounded-lg font-medium text-base transition-all duration-200 border
                    ${isSelected
                      ? 'bg-stone-800/60 border-stone-600 text-stone-200'
                      : isDisabled
                        ? 'bg-stone-900/20 border-stone-900 text-stone-600 cursor-not-allowed'
                        : 'bg-stone-900/30 border-stone-800/50 text-stone-400 hover:bg-stone-800/40 hover:border-stone-700'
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

      {/* Begin Button */}
      <button
        onClick={handleStartQuiz}
        disabled={availableQuestionCount === 0 || isLoading}
        className={`
          w-full px-8 py-4 rounded-lg font-medium text-base
          transition-all duration-200 flex items-center justify-center gap-3
          ${availableQuestionCount === 0 || isLoading
            ? 'bg-stone-900/30 border border-stone-800/50 text-stone-600 cursor-not-allowed'
            : 'bg-stone-800 border border-stone-700 text-stone-200 hover:bg-stone-700 hover:border-stone-600'
          }
        `}
      >
        {isLoading ? 'Loading quiz data...' : 'Begin Practice Session'}
        {!isLoading && <ChevronRight size={18} />}
      </button>

      {/* Contemplative Note */}
      <p className="text-center text-xs text-stone-600 italic max-w-md mx-auto">
        "The aim is not to answer questions correctly, but to illuminate understanding."
      </p>
    </div>
  );
};
