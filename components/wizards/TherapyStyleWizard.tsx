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
    <div className="mb-6 sm:mb-8">
      <div className="flex justify-between text-xs text-stone-400 mb-2">
        <span className="font-serif">Question {current} of {total}</span>
        <span className="font-medium text-purple-400">{pct}%</span>
      </div>
      <div className="h-2 bg-stone-900 rounded-full overflow-hidden shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 rounded-full transition-all duration-700 ease-out shadow-lg shadow-purple-500/30"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-3 gap-1">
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
              className={`text-[10px] sm:text-xs transition-all duration-300 font-serif ${
                isActive
                  ? 'text-purple-300 font-semibold drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]'
                  : isComplete
                  ? 'text-purple-600/60'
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
    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
      <h2 className="font-serif text-xl sm:text-2xl text-stone-100 mb-2">
        {question.text}
      </h2>
      {question.subtext && (
        <p className="text-sm text-stone-400 mb-6">{question.subtext}</p>
      )}

      <div className="space-y-2.5 sm:space-y-3">
        {question.options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option.value)}
              className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-200
                min-h-[44px] cursor-pointer
                ${
                  isSelected
                    ? 'bg-purple-950/60 border-purple-600/60 text-stone-100 shadow-sm shadow-purple-900/30'
                    : 'bg-stone-900/40 border-stone-700/40 text-stone-300 hover:bg-stone-800/60 hover:border-stone-600/50'
                }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    isSelected
                      ? 'border-purple-500 bg-purple-500'
                      : 'border-stone-600'
                  }`}
                >
                  {isSelected && (
                    <svg
                      className="w-3 h-3 text-stone-950"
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
                <span className="text-sm sm:text-base leading-relaxed">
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
    0: 'from-purple-500 to-purple-400',
    1: 'from-amber-500 to-amber-400',
    2: 'from-indigo-500 to-indigo-400',
  };

  return (
    <div className="bg-stone-900/60 border border-stone-700/40 rounded-2xl overflow-hidden">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                #{rank + 1} Match
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  fitLabel === 'Excellent fit'
                    ? 'bg-purple-900/60 text-purple-300'
                    : fitLabel === 'Strong fit'
                    ? 'bg-amber-900/60 text-amber-300'
                    : 'bg-stone-800 text-stone-400'
                }`}
              >
                {fitLabel}
              </span>
            </div>
            <h3 className="font-serif text-lg sm:text-xl text-stone-100">
              {info.name}
            </h3>
            <p className="text-sm text-purple-400/80 italic mt-0.5">
              {info.tagline}
            </p>
          </div>
          <div className="text-right ml-4">
            <div
              className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${
                accentColors[rank] || accentColors[2]
              } bg-clip-text text-transparent`}
            >
              {normalizedScore}%
            </div>
          </div>
        </div>

        <div className="h-1.5 bg-stone-800 rounded-full overflow-hidden mt-3 mb-4">
          <div
            className="h-full bg-gradient-to-r from-purple-700 to-purple-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${normalizedScore}%` }}
          />
        </div>

        <p className="text-sm text-stone-300 leading-relaxed">
          {info.description}
        </p>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 sm:px-5 py-3 text-left text-sm text-purple-400 hover:text-purple-300
          border-t border-stone-800/60 transition-colors flex items-center justify-between"
      >
        <span>{expanded ? 'Show less' : 'Learn more about this approach'}</span>
        <svg
          className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div>
            <h4 className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5">
              Approach
            </h4>
            <p className="text-sm text-stone-300 leading-relaxed">{info.approach}</p>
          </div>

          <div>
            <h4 className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5">
              What a session feels like
            </h4>
            <p className="text-sm text-stone-300 leading-relaxed">{info.sessionFeel}</p>
          </div>

          <div className="flex gap-6">
            <div>
              <h4 className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5">
                Typical duration
              </h4>
              <p className="text-sm text-stone-300">{info.typicalDuration}</p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5">
              Best for
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {info.bestFor.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-stone-800/80 text-stone-400 rounded-lg"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {info.requiresReadiness.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1.5">
                Works best when you're ready to
              </h4>
              <ul className="text-sm text-stone-400 space-y-1">
                {info.requiresReadiness.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span className="text-purple-600 mt-0.5">·</span>
                    {r}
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
    <div className="animate-in fade-in duration-500">
      <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-2">
        Your Therapy Style Profile
      </h1>
      <p className="text-sm text-stone-400 mb-6">
        Based on your responses, here's what we recommend
      </p>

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

      <div className="bg-stone-900/40 border border-stone-700/30 rounded-2xl p-5 sm:p-6 mb-8">
        <h3 className="font-serif text-lg text-stone-200 mb-3">
          Personalized Analysis
        </h3>
        <div className="prose prose-invert prose-sm prose-stone max-w-none">
          {results.narrative.split('\n\n').map((paragraph, i) => (
            <p
              key={i}
              className="text-sm text-stone-300 leading-relaxed mb-3 last:mb-0"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <div className="bg-stone-900/40 border border-stone-700/30 rounded-2xl p-5 sm:p-6 mb-8">
        <h3 className="font-serif text-lg text-stone-200 mb-4">
          All Modality Scores
        </h3>
        <div className="space-y-2.5">
          {Object.entries(results.allScores)
            .sort(([, a], [, b]) => b - a)
            .map(([modality, score]) => {
              const maxScore = Math.max(...Object.values(results.allScores), 1);
              const pct = Math.round((score / maxScore) * 100);
              const info = therapyModalities[modality];
              return (
                <div key={modality}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-stone-400">
                      {info?.name || modality.toUpperCase()}
                    </span>
                    <span className="text-stone-500">{pct}%</span>
                  </div>
                  <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-700 to-purple-500 rounded-full transition-all duration-700"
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
    <div className="text-center animate-in fade-in duration-500">
      <div className="text-4xl mb-4">🧭</div>
      <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-3">
        Find Your Therapy Style
      </h1>
      <p className="text-stone-400 text-sm sm:text-base max-w-lg mx-auto mb-6 leading-relaxed">
        This brief assessment will help you understand which psychotherapy
        approaches might be the best fit for your situation, goals, and
        preferences. It takes about 4-5 minutes.
      </p>

      <div className="bg-stone-900/40 border border-stone-700/30 rounded-xl p-4 max-w-md mx-auto mb-8 text-left">
        <h3 className="text-sm font-medium text-stone-300 mb-2">
          Before you begin:
        </h3>
        <ul className="text-sm text-stone-400 space-y-1.5">
          <li className="flex items-start gap-2">
            <span className="text-purple-600 mt-0.5">·</span>
            There are no right or wrong answers
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 mt-0.5">·</span>
            Your responses are not stored or shared
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 mt-0.5">·</span>
            This is educational — not a clinical recommendation
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 mt-0.5">·</span>
            You'll get personalized insights about 10 therapy modalities
          </li>
        </ul>
      </div>

      <button
        onClick={onStart}
        className="px-8 py-3.5 bg-gradient-to-r from-purple-700 to-purple-600
          text-stone-100 rounded-xl font-medium hover:from-purple-600 hover:to-purple-500
          transition-all duration-200 shadow-lg shadow-purple-900/30
          min-h-[44px] text-sm sm:text-base"
      >
        Begin Assessment
      </button>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="text-center py-16 animate-in fade-in duration-300">
      <div className="inline-block w-10 h-10 border-2 border-purple-600/30 border-t-purple-400 rounded-full animate-spin mb-4" />
      <h2 className="font-serif text-xl text-stone-200 mb-2">
        Analyzing your profile
      </h2>
      <p className="text-sm text-stone-500">
        Generating your personalized recommendations...
      </p>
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

            <div className="flex justify-between mt-8 sm:mt-10">
              <button
                onClick={handleBack}
                disabled={currentIndex === 0}
                className="px-5 py-2.5 text-stone-500 hover:text-stone-300
                  disabled:opacity-30 disabled:cursor-not-allowed transition-colors
                  min-h-[44px] text-sm"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={!canProceed}
                className="px-7 py-2.5 bg-gradient-to-r from-purple-700 to-purple-600
                  text-stone-100 rounded-xl font-medium
                  hover:from-purple-600 hover:to-purple-500
                  disabled:opacity-40 disabled:cursor-not-allowed
                  transition-all duration-200 min-h-[44px] text-sm"
              >
                {currentIndex === totalQuestions - 1
                  ? 'Get Recommendations'
                  : 'Continue'}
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
