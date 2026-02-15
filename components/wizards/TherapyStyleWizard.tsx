import React, { useState, useCallback } from 'react';
import {
  therapyAssessmentQuestions,
  THERAPY_ASSESSMENT_STAGES,
} from '../../data/therapyAssessmentQuestions';
import { therapyModalities } from '../../data/therapyModalities';
import { calculateTherapyScores } from '../../services/therapyAssessmentScoring';
import { generateTherapyNarrative } from '../../services/therapyAssessmentAI';
import type {
  TherapyAssessmentQuestion,
  TherapyAssessmentResults,
  TherapyModalityId,
  TherapyClinicalFlag,
} from '../../types';

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div className="mb-8 sm:mb-10">
      <div className="flex justify-between text-xs sm:text-sm text-slate-400 mb-3">
        <span className="font-serif font-medium">Question {current} of {total}</span>
        <span className="font-bold text-purple-400 tabular-nums">{pct}%</span>
      </div>
      <div className="h-2.5 bg-stone-950/80 rounded-full overflow-hidden shadow-inner border border-stone-900">
        <div
          className="h-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 rounded-full transition-all duration-700 ease-out shadow-lg shadow-purple-500/40"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-4 gap-1.5">
        {THERAPY_ASSESSMENT_STAGES.map((stage) => {
          const stageQuestions = therapyAssessmentQuestions.filter(
            (q) => q.stage === stage.id
          );

          // Guard against empty stage (robustness improvement)
          if (stageQuestions.length === 0) {
            return (
              <div key={stage.id} className="text-[10px] sm:text-xs text-stone-700 font-serif">
                {stage.title}
              </div>
            );
          }

          const firstQ = therapyAssessmentQuestions.indexOf(stageQuestions[0]) + 1;
          const isActive = current >= firstQ && current <= firstQ + stageQuestions.length - 1;
          const isComplete = current > firstQ + stageQuestions.length - 1;

          return (
            <div
              key={stage.id}
              className={`text-[10px] sm:text-xs transition-all duration-500 font-serif ${
                isActive
                  ? 'text-purple-300 font-bold drop-shadow-[0_0_10px_rgba(168,85,247,0.8)] scale-105'
                  : isComplete
                  ? 'text-purple-500/50 font-medium'
                  : 'text-stone-700'
              }`}
            >
              {stage.title}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function QuestionStep({
  question,
  selected,
  onSelect,
}: {
  question: TherapyAssessmentQuestion;
  selected: string[];
  onSelect: (values: string[]) => void;
}) {
  const handleOptionClick = (value: string) => {
    if (question.type === 'single') {
      onSelect([value]);
    } else {
      const max = question.maxSelections || Infinity;
      if (selected.includes(value)) {
        onSelect(selected.filter((v) => v !== value));
      } else if (selected.length < max) {
        onSelect([...selected, value]);
      }
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <h2 className="font-serif text-2xl sm:text-3xl text-slate-100 mb-3 leading-tight">
        {question.text}
      </h2>
      {question.subtext && (
        <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">{question.subtext}</p>
      )}

      <div className="space-y-2.5 sm:space-y-3">
        {question.options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option.value)}
              className={`group w-full text-left p-4 sm:p-5 rounded-xl border transition-all duration-300
                min-h-[44px] cursor-pointer transform hover:scale-[1.01] active:scale-[0.99]
                ${
                  isSelected
                    ? 'bg-gradient-to-br from-purple-950/80 to-purple-900/60 border-purple-500/50 text-slate-100 shadow-lg shadow-purple-900/40'
                    : 'bg-stone-900/60 border-stone-700/50 text-slate-300 hover:bg-stone-800/80 hover:border-purple-700/40 hover:shadow-md hover:shadow-purple-950/20'
                }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                    isSelected
                      ? 'border-purple-400 bg-purple-500 shadow-sm shadow-purple-500/50'
                      : 'border-stone-600 group-hover:border-purple-600/50'
                  }`}
                >
                  {isSelected && (
                    <svg
                      className="w-3 h-3 text-white animate-in zoom-in duration-200"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
                <span className="text-xs sm:text-sm leading-relaxed">
                  {option.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CrisisBanner({ flags }: { flags: TherapyClinicalFlag[] }) {
  const crisisFlag = flags.find((f) => f.type === 'crisis');
  if (!crisisFlag) return null;

  return (
    <div className="mb-6 p-4 rounded-xl bg-rose-950/60 border border-rose-700/50">
      <div className="flex items-start gap-3">
        <span className="text-rose-400 text-lg flex-shrink-0">⚠️</span>
        <div>
          <p className="text-rose-200 text-sm font-medium mb-1">Important</p>
          <p className="text-rose-300/90 text-sm leading-relaxed">
            {crisisFlag.message}
          </p>
        </div>
      </div>
    </div>
  );
}

function ModalityCard({
  modality,
  normalizedScore,
  fitLabel,
  rank,
}: {
  modality: TherapyModalityId;
  normalizedScore: number;
  fitLabel: string;
  rank: number;
}) {
  const info = therapyModalities[modality];
  if (!info) return null;

  const [expanded, setExpanded] = useState(false);

  const accentColors: Record<number, string> = {
    0: 'from-purple-500 via-purple-400 to-purple-500',
    1: 'from-amber-500 via-amber-400 to-amber-500',
    2: 'from-indigo-500 via-indigo-400 to-indigo-500',
  };

  const borderColors: Record<number, string> = {
    0: 'border-purple-700/40',
    1: 'border-amber-700/40',
    2: 'border-indigo-700/40',
  };

  return (
    <div className={`bg-gradient-to-br from-stone-900/80 to-stone-950/60 border ${borderColors[rank] || 'border-stone-700/40'} rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-2`}
         style={{ animationDelay: `${rank * 100}ms` }}>
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                #{rank + 1} Match
              </span>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-semibold shadow-sm ${
                  fitLabel === 'Excellent fit'
                    ? 'bg-purple-900/80 text-purple-200 border border-purple-700/50'
                    : fitLabel === 'Strong fit'
                    ? 'bg-amber-900/80 text-amber-200 border border-amber-700/50'
                    : 'bg-stone-800/80 text-stone-300 border border-stone-700/50'
                }`}
              >
                {fitLabel}
              </span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl text-slate-100 leading-tight">
              {info.name}
            </h3>
            <p className="text-sm text-purple-400 italic mt-1.5 leading-relaxed">
              {info.tagline}
            </p>
          </div>
          <div className="text-right ml-4">
            <div
              className={`text-3xl sm:text-4xl font-bold bg-gradient-to-r ${
                accentColors[rank] || accentColors[2]
              } bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(168,85,247,0.4)]`}
            >
              {normalizedScore}%
            </div>
          </div>
        </div>

        <div className="h-2 bg-stone-950/80 rounded-full overflow-hidden mt-4 mb-5 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-purple-500/30"
            style={{ width: `${normalizedScore}%` }}
          />
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {info.description}
        </p>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 sm:px-6 py-3.5 text-left text-xs sm:text-sm text-purple-400 hover:text-purple-300
          border-t border-stone-800/60 transition-all duration-200 flex items-center justify-between group hover:bg-purple-950/20"
      >
        <span className="font-medium">{expanded ? 'Show less' : 'Learn more about this approach'}</span>
        <svg
          className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 sm:px-6 pb-6 space-y-5 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-stone-900/50">
          <div className="pt-5">
            <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="text-purple-500">◆</span>
              Approach
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{info.approach}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="text-purple-500">◆</span>
              What a session feels like
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{info.sessionFeel}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="text-purple-500">◆</span>
              Typical duration
            </h4>
            <p className="text-xs sm:text-sm text-slate-300">{info.typicalDuration}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="text-purple-500">◆</span>
              Best for
            </h4>
            <div className="flex flex-wrap gap-2">
              {info.bestFor.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1.5 bg-stone-800/80 text-slate-300 rounded-lg border border-stone-700/50"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {info.requiresReadiness.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <span className="text-purple-500">◆</span>
                Works best when you're ready to
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                {info.requiresReadiness.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5">✓</span>
                    <span className="leading-relaxed">{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResultsView({
  results,
  onRestart,
}: {
  results: TherapyAssessmentResults;
  onRestart: () => void;
}) {
  return (
    <div className="animate-in fade-in duration-700">
      <div className="text-center mb-8">
        <div className="mb-4 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full animate-pulse" />
            <div className="relative text-4xl sm:text-5xl">✨</div>
          </div>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl text-slate-100 mb-3 drop-shadow-[0_0_12px_rgba(168,85,247,0.3)]">
          Your Therapy Style Profile
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
          Based on your responses, here's what we recommend
        </p>
      </div>

      <CrisisBanner flags={results.flags} />

      {results.flags
        .filter((f) => f.type === 'modifier' || f.type === 'contraindication')
        .map((flag, i) => (
          <div
            key={i}
            className={`mb-4 p-3.5 rounded-xl border text-sm leading-relaxed ${
              flag.type === 'contraindication'
                ? 'bg-amber-950/40 border-amber-800/40 text-amber-200/90'
                : 'bg-stone-900/60 border-stone-700/40 text-stone-300'
            }`}
          >
            <span className="mr-1.5">
              {flag.type === 'contraindication' ? '⚡' : 'ℹ️'}
            </span>
            {flag.message}
          </div>
        ))}

      <div className="space-y-4 mb-8">
        {results.recommendations.map((rec, i) => (
          <ModalityCard
            key={rec.modality}
            modality={rec.modality}
            normalizedScore={rec.normalizedScore}
            fitLabel={rec.fitLabel}
            rank={i}
          />
        ))}
      </div>

      <div className="bg-gradient-to-br from-stone-900/80 to-stone-950/60 border border-purple-900/30 rounded-2xl p-6 sm:p-7 mb-8 shadow-xl">
        <h3 className="font-serif text-xl sm:text-2xl text-slate-100 mb-4 flex items-center gap-2">
          <span className="text-purple-400">✦</span>
          Personalized Analysis
        </h3>
        <div className="prose prose-invert prose-sm prose-stone max-w-none">
          {results.narrative.split('\n\n').map((paragraph, i) => (
            <p
              key={i}
              className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 last:mb-0"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-stone-900/80 to-stone-950/60 border border-stone-700/40 rounded-2xl p-6 sm:p-7 mb-8 shadow-xl">
        <h3 className="font-serif text-xl sm:text-2xl text-slate-100 mb-5 flex items-center gap-2">
          <span className="text-purple-400">✦</span>
          All Modality Scores
        </h3>
        <div className="space-y-3.5">
          {Object.entries(results.allScores)
            .sort(([, a], [, b]) => b - a)
            .map(([modality, score], idx) => {
              const maxScore = Math.max(...Object.values(results.allScores), 1);
              const pct = Math.round((score / maxScore) * 100);
              const info = therapyModalities[modality];
              return (
                <div key={modality} className="animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${idx * 50}ms` }}>
                  <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                    <span className="text-slate-300 font-medium">
                      {info?.name || modality.toUpperCase()}
                    </span>
                    <span className="text-purple-400 font-semibold">{pct}%</span>
                  </div>
                  <div className="h-2 bg-stone-950/80 rounded-full overflow-hidden shadow-inner">
                    <div
                      className="h-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 rounded-full transition-all duration-1000 shadow-sm shadow-purple-500/30"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onRestart}
          className="px-6 py-3 bg-stone-800 text-stone-300 rounded-xl
            hover:bg-stone-700 transition-colors text-sm"
        >
          Retake Assessment
        </button>
      </div>

      <div className="mt-8 p-4 rounded-xl bg-stone-950/60 border border-stone-800/50">
        <p className="text-xs text-stone-500 leading-relaxed">
          <strong className="text-stone-400">Disclaimer:</strong> This assessment
          is educational and informational only. It is not a clinical diagnosis,
          not therapy, and not a substitute for consultation with a licensed mental
          health professional. Therapy fit depends on many factors including your
          unique history, the therapist's specific training, and the therapeutic
          relationship — which no assessment can measure. If you are in crisis,
          please contact the{' '}
          <span className="text-stone-400">
            988 Suicide & Crisis Lifeline (call or text 988)
          </span>
          .
        </p>
      </div>
    </div>
  );
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="text-center animate-in fade-in duration-700 slide-in-from-bottom-4">
      <div className="mb-6 flex justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full animate-pulse" />
          <div className="relative text-5xl sm:text-6xl">🧭</div>
        </div>
      </div>

      <h1 className="font-serif text-3xl sm:text-4xl text-slate-100 mb-3 drop-shadow-[0_0_12px_rgba(168,85,247,0.3)]">
        Find Your Therapy Style
      </h1>
      <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto mb-8 leading-relaxed">
        This brief assessment will help you understand which psychotherapy
        approaches might be the best fit for your situation, goals, and
        preferences. It takes about 4-5 minutes.
      </p>

      <div className="bg-gradient-to-br from-stone-900/80 to-stone-950/60 border border-purple-900/30 rounded-2xl p-5 sm:p-6 max-w-md mx-auto mb-8 text-left shadow-xl shadow-purple-950/20">
        <h3 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider flex items-center gap-2">
          <span className="text-purple-500">⬢</span>
          Before You Begin
        </h3>
        <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5">
          <li className="flex items-start gap-3">
            <span className="text-purple-400 mt-0.5 text-base">✓</span>
            <span>There are no right or wrong answers</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-purple-400 mt-0.5 text-base">✓</span>
            <span>Your responses are not stored or shared</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-purple-400 mt-0.5 text-base">✓</span>
            <span>This is educational — not a clinical recommendation</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-purple-400 mt-0.5 text-base">✓</span>
            <span>You'll get personalized insights about 10 therapy modalities</span>
          </li>
        </ul>
      </div>

      <button
        onClick={onStart}
        className="px-8 py-3.5 bg-gradient-to-r from-purple-700 via-purple-600 to-purple-700
          text-slate-100 rounded-xl font-semibold hover:from-purple-600 hover:via-purple-500 hover:to-purple-600
          transition-all duration-300 shadow-lg shadow-purple-900/40 hover:shadow-xl hover:shadow-purple-800/50
          min-h-[44px] text-sm sm:text-base transform hover:scale-[1.02] active:scale-[0.98]"
      >
        Begin Assessment
      </button>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="text-center py-16 animate-in fade-in duration-500">
      <div className="relative mb-6 flex justify-center">
        <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full" />
        <div className="relative inline-block w-16 h-16 border-4 border-purple-900/30 border-t-purple-400 rounded-full animate-spin shadow-lg shadow-purple-500/30" />
      </div>
      <h2 className="font-serif text-2xl sm:text-3xl text-slate-100 mb-3 drop-shadow-[0_0_12px_rgba(168,85,247,0.3)]">
        Analyzing Your Profile
      </h2>
      <p className="text-sm sm:text-base text-slate-400 animate-pulse">
        Generating your personalized recommendations...
      </p>
      <div className="mt-8 flex justify-center gap-1">
        <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
        <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]" />
        <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0.4s]" />
      </div>
    </div>
  );
}

export default function TherapyStyleWizard({ onClose }: { onClose?: () => void }) {
  const [phase, setPhase] = useState<'welcome' | 'questions' | 'loading' | 'results'>('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [results, setResults] = useState<TherapyAssessmentResults | null>(null);

  const totalQuestions = therapyAssessmentQuestions.length;
  const currentQuestion = therapyAssessmentQuestions[currentIndex];
  const currentAnswer = answers[currentQuestion?.id] || [];

  const canProceed = currentAnswer.length > 0;

  const handleSelect = useCallback(
    (values: string[]) => {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: values,
      }));
    },
    [currentQuestion?.id]
  );

  const handleNext = useCallback(async () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setPhase('loading');

      const scoringResult = calculateTherapyScores(answers);
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || '';

      let narrative = '';
      try {
        narrative = await generateTherapyNarrative(
          answers,
          scoringResult.topRecommendations,
          scoringResult.flags,
          apiKey
        );
      } catch (e) {
        console.error('Narrative generation failed:', e);
        narrative =
          'We were unable to generate a personalized narrative at this time. Please review your modality matches above.';
      }

      setResults({
        narrative,
        recommendations: scoringResult.topRecommendations,
        flags: scoringResult.flags,
        allScores: scoringResult.rawScores,
      });
      setPhase('results');
    }
  }, [currentIndex, totalQuestions, answers]);

  const handleBack = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  const handleRestart = useCallback(() => {
    setPhase('welcome');
    setCurrentIndex(0);
    setAnswers({});
    setResults(null);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-stone-950 text-stone-100 overflow-y-auto" style={{ height: '100dvh' }}>
      {/* Close button */}
      <button
        onClick={() => onClose?.()}
        className="fixed top-4 right-4 z-[60] w-10 h-10 flex items-center justify-center rounded-full bg-purple-900/60 hover:bg-purple-800 text-purple-400 hover:text-purple-300 transition-colors min-h-[44px] min-w-[44px]"
        aria-label="Close assessment"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {phase === 'welcome' && (
          <WelcomeScreen onStart={() => setPhase('questions')} />
        )}

        {phase === 'questions' && currentQuestion && (
          <>
            <ProgressBar current={currentIndex + 1} total={totalQuestions} />
            <QuestionStep
              key={currentQuestion.id}
              question={currentQuestion}
              selected={currentAnswer}
              onSelect={handleSelect}
            />

            <div className="flex justify-between mt-10 sm:mt-12">
              <button
                onClick={handleBack}
                disabled={currentIndex === 0}
                className="px-6 py-3 text-slate-400 hover:text-slate-200
                  disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-200
                  min-h-[44px] text-sm font-medium hover:bg-stone-800/40 rounded-lg
                  transform hover:scale-105 active:scale-95"
              >
                ← Back
              </button>
              <button
                onClick={handleNext}
                disabled={!canProceed}
                className="px-8 py-3 bg-gradient-to-r from-purple-700 via-purple-600 to-purple-700
                  text-slate-100 rounded-xl font-semibold
                  hover:from-purple-600 hover:via-purple-500 hover:to-purple-600
                  disabled:opacity-30 disabled:cursor-not-allowed
                  transition-all duration-300 min-h-[44px] text-sm
                  shadow-lg shadow-purple-900/40 hover:shadow-xl hover:shadow-purple-800/50
                  transform hover:scale-[1.02] active:scale-[0.98]
                  disabled:transform-none disabled:shadow-none"
              >
                {currentIndex === totalQuestions - 1
                  ? 'Get Recommendations →'
                  : 'Continue →'}
              </button>
            </div>
          </>
        )}

        {phase === 'loading' && <LoadingScreen />}

        {phase === 'results' && results && (
          <ResultsView results={results} onRestart={handleRestart} />
        )}
      </div>
    </div>
  );
}
