import React, { useState, useEffect } from 'react';
import {
  ILPGraphQuizSession,
  QuizResult,
  ILPGraphCategory,
  DifficultyLevel,
  QuizQuestion,
} from '../../types';
import {
  ilpGraphQuizzes,
  getQuizQuestions,
  QUIZ_SESSIONS_STORAGE_KEY,
  QUIZ_RESULTS_STORAGE_KEY,
  getCategoryStats,
} from '../../data/ilpGraphQuizzes';
import { generateId } from '../../utils/helpers';
import { Trophy, Target, TrendingUp, Award, RotateCcw, ChevronRight } from 'lucide-react';
import { TabShell } from '../shared/TabShell';
import { MissionControlHub } from '../../src/components/mastery/MissionControlHub';
import { ThemedQuizEnvironment } from '../../src/components/mastery/ThemedQuizEnvironment';
import { EnhancedQuestionCard } from '../../src/components/mastery/EnhancedQuestionCard';
import { MissionDebrief } from '../../src/components/mastery/MissionDebrief';

type QuizStep = 'menu' | 'quiz' | 'results' | 'review';

interface QuizStats {
  totalTaken: number;
  averageScore: number;
  bestScore: number;
  streak: number;
  categoryScores: Record<ILPGraphCategory, { attempts: number; bestScore: number }>;
}

export const ILPGraphQuiz: React.FC = () => {
  const [step, setStep] = useState<QuizStep>('menu');
  const [selectedCategory, setSelectedCategory] = useState<ILPGraphCategory>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('beginner');
  const [numQuestions, setNumQuestions] = useState<number>(10);
  const [currentSession, setCurrentSession] = useState<ILPGraphQuizSession | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [results, setResults] = useState<QuizResult | null>(null);
  const [stats, setStats] = useState<QuizStats | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load stats on mount
  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = () => {
    const resultsJson = localStorage.getItem(QUIZ_RESULTS_STORAGE_KEY);
    if (resultsJson) {
      const quizResults: QuizResult[] = JSON.parse(resultsJson);
      if (quizResults.length > 0) {
        const totalTaken = quizResults.length;
        const averageScore =
          quizResults.reduce((acc, r) => acc + r.score, 0) / totalTaken;
        const bestScore = Math.max(...quizResults.map((r) => r.score));

        // Calculate streak
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const lastResult = quizResults[quizResults.length - 1];
        const lastResultDate = lastResult.date.split('T')[0];
        const streak =
          lastResultDate === today || lastResultDate === yesterday
            ? Math.min(quizResults.length, 7) // Max 7-day streak shown
            : 0;

        // Calculate per-category stats
        const categoryStats: Record<
          ILPGraphCategory,
          { attempts: number; totalScore: number }
        > = {
          core: { attempts: 0, totalScore: 0 },
          body: { attempts: 0, totalScore: 0 },
          mind: { attempts: 0, totalScore: 0 },
          spirit: { attempts: 0, totalScore: 0 },
          shadow: { attempts: 0, totalScore: 0 },
          'integral-theory': { attempts: 0, totalScore: 0 },
        };

        quizResults.forEach((result) => {
          if (categoryStats[result.category]) {
            categoryStats[result.category].attempts += 1;
            categoryStats[result.category].totalScore += result.score;
          }
        });

        const categoryScores: Record<
          ILPGraphCategory,
          { attempts: number; bestScore: number }
        > = {
          core: { attempts: 0, bestScore: 0 },
          body: { attempts: 0, bestScore: 0 },
          mind: { attempts: 0, bestScore: 0 },
          spirit: { attempts: 0, bestScore: 0 },
          shadow: { attempts: 0, bestScore: 0 },
          'integral-theory': { attempts: 0, bestScore: 0 },
        };

        Object.keys(categoryStats).forEach((cat) => {
          const stat = categoryStats[cat as ILPGraphCategory];
          categoryScores[cat as ILPGraphCategory] = {
            attempts: stat.attempts,
            bestScore:
              stat.attempts > 0 ? Math.round(stat.totalScore / stat.attempts) : 0,
          };
        });

        setStats({
          totalTaken,
          averageScore: Math.round(averageScore),
          bestScore,
          streak,
          categoryScores,
        });
      }
    }
  };

  const startQuiz = () => {
    const availableQuestions = getQuizQuestions(selectedCategory, selectedDifficulty, numQuestions);

    // Validate questions data
    if (!availableQuestions || availableQuestions.length === 0) {
      alert('No questions available for this combination. Please try different options.');
      return;
    }

    // Validate that we have enough unique questions
    if (availableQuestions.length < numQuestions) {
      alert(`Only ${availableQuestions.length} questions available for this combination. Please select fewer questions or a different difficulty level.`);
      return;
    }

    // Validate question data integrity
    const invalidQuestions = availableQuestions.filter(q => !q || !q.id || !q.question || !q.answers || q.answers.length === 0);
    if (invalidQuestions.length > 0) {
      console.error('[ILPGraphQuiz] Invalid question data detected:', invalidQuestions);
      alert('Error: Some questions have missing data. Please try again.');
      return;
    }

    // Ensure no duplicate questions
    const questionIds = new Set(availableQuestions.map(q => q?.id).filter(id => id != null));
    if (questionIds.size !== availableQuestions.length) {
      console.warn('Warning: Duplicate questions detected, filtering...');
      return;
    }

    const newSession: ILPGraphQuizSession = {
      id: generateId(),
      date: new Date().toISOString(),
      category: selectedCategory,
      difficulty: selectedDifficulty,
      currentQuestionIndex: 0,
      answers: [],
      startTime: Date.now(),
    };

    // Store questions for this quiz session (prevents re-shuffling)
    setQuizQuestions(availableQuestions);
    setCurrentSession(newSession);
    setStep('quiz');
  };

  const selectAnswer = (answerId: string) => {
    if (!currentSession || quizQuestions.length === 0) return;

    // Show explanation first
    setSelectedAnswerId(answerId);
    setShowExplanation(true);
  };

  const continueToNextQuestion = (event?: React.MouseEvent) => {
    // Prevent event propagation
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    // Prevent multiple rapid clicks
    if (isProcessing) {
      console.warn('[ILPGraphQuiz] Already processing, ignoring double click');
      return;
    }

    setIsProcessing(true);
    console.log('[ILPGraphQuiz] continueToNextQuestion called');

    // Validate state before proceeding
    if (!currentSession) {
      console.error('[ILPGraphQuiz] continueToNextQuestion: currentSession is null');
      setIsProcessing(false);
      return;
    }
    if (quizQuestions.length === 0) {
      console.error('[ILPGraphQuiz] continueToNextQuestion: quizQuestions is empty');
      setIsProcessing(false);
      return;
    }
    if (!selectedAnswerId) {
      console.error('[ILPGraphQuiz] continueToNextQuestion: selectedAnswerId is not set');
      setIsProcessing(false);
      return;
    }

    const currentQuestionId = quizQuestions[currentSession.currentQuestionIndex]?.id;
    if (!currentQuestionId) {
      console.error('[ILPGraphQuiz] continueToNextQuestion: current question not found');
      setIsProcessing(false);
      return;
    }

    console.log('[ILPGraphQuiz] Processing answer for question:', currentQuestionId);
    console.log('[ILPGraphQuiz] Current index:', currentSession.currentQuestionIndex, 'Total questions:', quizQuestions.length);

    const updatedSession: ILPGraphQuizSession = {
      ...currentSession,
      answers: [
        ...currentSession.answers,
        {
          questionId: currentQuestionId,
          selectedAnswerId: selectedAnswerId,
        },
      ],
    };

    // Check if moving to next question or finishing
    const isLastQuestion = currentSession.currentQuestionIndex >= quizQuestions.length - 1;
    console.log('[ILPGraphQuiz] Is last question?', isLastQuestion);

    // Clear explanation and answer selection first
    console.log('[ILPGraphQuiz] Clearing explanation modal...');
    setShowExplanation(false);
    setSelectedAnswerId(null);

    // Move to next question or finish quiz
    if (!isLastQuestion) {
      const nextIndex = currentSession.currentQuestionIndex + 1;
      console.log('[ILPGraphQuiz] Moving to question', nextIndex + 1);
      setCurrentSession({
        ...updatedSession,
        currentQuestionIndex: nextIndex,
      });
      // Allow processing again after state update
      setTimeout(() => setIsProcessing(false), 100);
    } else {
      console.log('[ILPGraphQuiz] Quiz complete, finishing...');
      finishQuiz(updatedSession, quizQuestions);
      setIsProcessing(false);
    }
  };

  const finishQuiz = (session: ILPGraphQuizSession, questions: QuizQuestion[]) => {
    if (!session || !questions || questions.length === 0) {
      console.error('[ILPGraphQuiz] Invalid session or questions for quiz completion');
      alert('Error: Quiz data is incomplete. Please try again.');
      return;
    }

    let correctCount = 0;
    const categoryBreakdown: Record<ILPGraphCategory, { correct: number; total: number }> = {
      core: { correct: 0, total: 0 },
      body: { correct: 0, total: 0 },
      mind: { correct: 0, total: 0 },
      spirit: { correct: 0, total: 0 },
      shadow: { correct: 0, total: 0 },
      'integral-theory': { correct: 0, total: 0 },
    };

    const answersWithCorrectness = session.answers.map((answer, idx) => {
      const question = questions[idx];
      if (!question || !answer || !question.answers) {
        console.warn(`[ILPGraphQuiz] Missing question or answer data at index ${idx}`);
        return { ...answer, isCorrect: false };
      }
      const isCorrect = question.answers.find(
        (a) => a?.id === answer.selectedAnswerId
      )?.isCorrect;

      if (isCorrect) correctCount++;

      const category = question.category;
      if (categoryBreakdown[category]) {
        categoryBreakdown[category].total += 1;
        if (isCorrect) {
          categoryBreakdown[category].correct += 1;
        }
      }

      return { ...answer, isCorrect: !!isCorrect };
    });

    const timeSpent = Math.round((Date.now() - session.startTime) / 1000);
    const score = Math.round((correctCount / questions.length) * 100);

    const quizResult: QuizResult = {
      id: session.id,
      quizId: session.id,
      date: session.date,
      difficulty: session.difficulty,
      category: session.category,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      score,
      timeSpent,
      categoryBreakdown,
      answers: answersWithCorrectness,
    };

    // Save results
    const existingResults = localStorage.getItem(QUIZ_RESULTS_STORAGE_KEY);
    const allResults: QuizResult[] = existingResults ? JSON.parse(existingResults) : [];
    allResults.push(quizResult);
    localStorage.setItem(QUIZ_RESULTS_STORAGE_KEY, JSON.stringify(allResults));

    setResults(quizResult);
    setCurrentSession(null);

    // Show confetti for good scores
    if (score >= 80) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }

    setStep('results');
    loadStats();
  };

  const resetQuiz = () => {
    setCurrentSession(null);
    setQuizQuestions([]);
    setResults(null);
    setStep('menu');
    setShowConfetti(false);
  };

  // Get current question from stored questions
  const currentQuestion = currentSession && quizQuestions.length > 0
    ? quizQuestions[currentSession.currentQuestionIndex]
    : null;

  const categoryLabel: Record<ILPGraphCategory, string> = {
    core: 'Core Concepts',
    body: 'Body Module',
    mind: 'Mind Module',
    spirit: 'Spirit Module',
    shadow: 'Shadow Module',
    'integral-theory': 'Integral Theory',
  };

  const categoryColor: Record<ILPGraphCategory, string> = {
    core: 'from-amber-500 to-orange-500',
    body: 'from-red-500 to-pink-500',
    mind: 'from-neutral-800 to-neutral-700',
    spirit: 'from-neutral-800 to-neutral-700',
    shadow: 'from-neutral-800 to-neutral-700',
    'integral-theory': 'from-neutral-800 to-neutral-700',
  };

  const moduleColorHex: Record<ILPGraphCategory, string> = {
    core: '#F59E0B',
    body: '#EF4444',
    mind: '#3B82F6',
    spirit: '#8B5CF6',
    shadow: '#64748B',
    'integral-theory': '#14B8A6',
  };

  const difficultyLabel: Record<DifficultyLevel, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    ultra: 'Ultra',
  };

  const difficultyColor: Record<DifficultyLevel, string> = {
    beginner: 'text-green-400 bg-green-900/30 border-green-700/50',
    intermediate: 'text-yellow-400 bg-yellow-900/30 border-yellow-700/50',
    advanced: 'text-red-400 bg-red-900/30 border-red-700/50',
    ultra: 'text-purple-400 bg-purple-900/30 border-purple-700/50',
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return { label: 'Master', emoji: '🏆', color: 'gold' };
    if (score >= 80) return { label: 'Expert', emoji: '⭐', color: 'cyan' };
    if (score >= 70) return { label: 'Proficient', emoji: '✓', color: 'green' };
    if (score >= 60) return { label: 'Good', emoji: '👍', color: 'blue' };
    return { label: 'Keep Learning', emoji: '🎓', color: 'purple' };
  };

  const categoryStats = getCategoryStats();

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-neutral-900 to-slate-900 rounded-xl p-6 text-white">
      {/* Confetti effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                animation: `fall ${2 + Math.random()}s linear forwards`,
                animationDelay: `${Math.random() * 0.5}s`,
              }}
            />
          ))}
        </div>
      )}

      <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
        ILP Mastery Game
      </h1>
      <p className="text-slate-400 mb-8">Build mastery across all dimensions of Integral Life Practice</p>

      {step === 'menu' && (
        <MissionControlHub
          onStartQuiz={(category, difficulty, numQuestions) => {
            setSelectedCategory(category);
            setSelectedDifficulty(difficulty);
            setNumQuestions(numQuestions);
            startQuiz();
          }}
          stats={stats}
        />
      )}

      {step === 'quiz' && currentQuestion && currentSession && (
        <ThemedQuizEnvironment category={currentSession.category}>
          <div className="max-w-3xl mx-auto p-6">
            <EnhancedQuestionCard
              question={currentQuestion}
              difficulty={currentSession.difficulty}
              questionNumber={currentSession.currentQuestionIndex + 1}
              totalQuestions={quizQuestions.length}
              moduleColor={moduleColorHex[currentSession.category]}
              onAnswerSelect={selectAnswer}
            />

            {/* Explanation Modal */}
            {showExplanation && selectedAnswerId && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" style={{ pointerEvents: 'auto' }}>
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-neutral-700/50 max-w-2xl w-full p-8 shadow-2xl space-y-6" style={{ pointerEvents: 'auto' }}>
                  {/* Result Indicator */}
                  <div className="flex items-center gap-3">
                    {(() => {
                      const isCorrect = currentQuestion.answers.find(a => a.id === selectedAnswerId)?.isCorrect;
                      return isCorrect ? (
                        <>
                          <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                            <span className="text-2xl">✓</span>
                          </div>
                          <span className="text-xl font-bold text-green-400">Correct!</span>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                            <span className="text-2xl">✗</span>
                          </div>
                          <span className="text-xl font-bold text-red-400">Incorrect</span>
                        </>
                      );
                    })()}
                  </div>

                  {/* Explanation of Correct Answer */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3 text-neutral-300">Explanation</h3>
                    <p className="text-slate-200 leading-relaxed">{currentQuestion.correctExplanation}</p>
                  </div>

                  {/* Continue Button */}
                  <button
                    onClick={continueToNextQuestion}
                    type="button"
                    disabled={isProcessing}
                    className={`w-full mt-6 px-6 py-3 bg-gradient-to-r from-neutral-700 to-neutral-600 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                      isProcessing
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:from-neutral-600 hover:to-neutral-500 cursor-pointer active:scale-95 hover:shadow-lg hover:shadow-neutral-500/30'
                    }`}
                    style={{ pointerEvents: isProcessing ? 'none' : 'auto' }}
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {currentSession && currentSession.currentQuestionIndex < quizQuestions.length - 1
                          ? 'Next Question'
                          : 'See Results'
                        }
                        <ChevronRight size={20} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </ThemedQuizEnvironment>
      )}

      {step === 'results' && results && (
        <MissionDebrief
          result={results}
          moduleColor={moduleColorHex[results.category]}
          onRetry={resetQuiz}
          onReviewAnswers={() => {
            const q = getQuizQuestions(results.category, results.difficulty, results.totalQuestions);
            setStep('review');
          }}
        />
      )}
    </div>
    </TabShell>
  );
};
