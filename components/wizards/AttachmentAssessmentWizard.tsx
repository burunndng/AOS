/**
 * REFACTORED - AttachmentAssessmentWizard using WizardFrame
 * Original: 334 lines → Refactored: ~240 lines (28% reduction)
 */

import React, { useState } from 'react';
import { AttachmentAssessmentSession, IntegratedInsight } from '../../types.ts';
import { attachmentQuestions, calculateAttachmentScores, determineAttachmentStyle, getScoreLabel } from '../../data/attachmentAssessment.ts';
import { Heart } from 'lucide-react';
import { WizardFrame } from '../shared/WizardFrame';
import { useWizardDraft } from '../../hooks/useWizardDraft';

interface AttachmentAssessmentWizardProps {
  onClose: () => void;
  onComplete: (session: AttachmentAssessmentSession) => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

type WizardStep = 'intro' | 'questions' | 'results';

const STEPS: WizardStep[] = ['intro', 'questions', 'results'];

export default function AttachmentAssessmentWizard({
  onClose,
  onComplete,
  userId,
  insightContext,
  markInsightAsAddressed,
}: AttachmentAssessmentWizardProps) {
  const [step, setStep] = useState<WizardStep>('intro');
  const [currentQuestion, setCurrentQuestion] = useState(0);

  // Auto-save draft with answers
  const [draft, updateDraft] = useWizardDraft<{ answers: Record<string, number> }>(
    'attachment-assessment',
    { answers: {} }
  );
  const [answers, setAnswers] = useState<Record<string, number>>(draft?.answers || {});

  const totalQuestions = attachmentQuestions.length;
  const question = attachmentQuestions[currentQuestion];

  // Update answers and auto-save
  const handleAnswer = (score: number) => {
    const newAnswers = { ...answers, [question.id]: score };
    setAnswers(newAnswers);
    updateDraft({ answers: newAnswers });

    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      completeAssessment();
    }
  };

  const completeAssessment = () => {
    const scores = calculateAttachmentScores(answers);
    const result = determineAttachmentStyle(scores);

    const session: AttachmentAssessmentSession = {
      id: `attachment-${Date.now()}`,
      date: new Date().toISOString(),
      answers,
      scores,
      style: result.style,
      assessedStyle: result.style,
      description: result.description,
      linkedInsightId: insightContext?.id,
    };

    onComplete(session);

    if (session.linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(session.linkedInsightId, 'Attachment Assessment', session.id);
    }

    setStep('results');
  };


  const handleBack = () => {
    if (step === 'intro') return;
    if (step === 'questions' && currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    } else if (step === 'questions') {
      setStep('intro');
    } else if (step === 'results') {
      setStep('questions');
    }
  };

  const handleNext = () => {
    if (step === 'intro') {
      setStep('questions');
    }
    // questions auto-complete, results auto-close
  };

  // Render content based on step
  const renderContent = () => {
    if (step === 'intro') {
      return (
        <div className="relative overflow-hidden space-y-4">
          {/* Ambient glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-rose-500/4 blur-[140px] rounded-full" />
            <div className="absolute bottom-0 right-1/4 w-[300px] h-[250px] bg-amber-900/5 blur-[120px] rounded-full" />
          </div>

          <div className="relative bg-stone-900/40 border border-stone-700/25 rounded-2xl p-5 space-y-3">
            <p className="text-sm text-stone-400 leading-relaxed">
              This 30-question assessment helps you understand your attachment patterns in relationships.
            </p>
            <div className="space-y-2 text-sm text-stone-400 leading-relaxed">
              <p><strong className="text-stone-200">Attachment styles</strong> describe how we relate to others emotionally.</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mt-3">You will learn</p>
              <ul className="space-y-1.5 ml-1">
                <li className="flex items-start gap-2 text-stone-400">
                  <span className="text-rose-400 mt-0.5">·</span>
                  <span>Your primary attachment style</span>
                </li>
                <li className="flex items-start gap-2 text-stone-400">
                  <span className="text-rose-400 mt-0.5">·</span>
                  <span>How anxiety and avoidance show up in your relationships</span>
                </li>
                <li className="flex items-start gap-2 text-stone-400">
                  <span className="text-rose-400 mt-0.5">·</span>
                  <span>Personalized practices to support secure attachment</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="relative bg-rose-950/20 border border-rose-500/15 rounded-2xl p-4">
            <p className="text-sm text-stone-300 leading-relaxed">
              This takes about 5–10 minutes. Answer honestly — there are no "right" answers.
            </p>
          </div>
        </div>
      );
    }

    if (step === 'questions') {
      const isAnswered = answers[question.id] !== undefined;

      return (
        <div className="relative overflow-hidden space-y-6">
          {/* Ambient glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-rose-500/4 blur-[140px] rounded-full" />
            <div className="absolute bottom-0 right-1/4 w-[300px] h-[250px] bg-amber-900/5 blur-[120px] rounded-full" />
          </div>

          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-2">
              Question {currentQuestion + 1} of {totalQuestions}
            </p>
            <h3 className="text-lg font-serif font-light text-stone-100">{question.question}</h3>
          </div>

          {/* Progress Bar */}
          <div className="relative bg-stone-800/60 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-rose-900 via-rose-500 to-rose-300 h-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
            />
          </div>

          {/* Score Buttons (1-7 scale) */}
          <div className="relative grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map(score => (
              <button
                key={score}
                onClick={() => handleAnswer(score)}
                className={`py-2 px-1 rounded-xl font-semibold text-xs transition-all duration-150 ${
                  answers[question.id] === score
                    ? 'bg-rose-950/40 border border-rose-400/50 text-rose-200 shadow-md shadow-red-900/20'
                    : 'bg-stone-900/50 border border-stone-700/30 text-stone-500 hover:border-rose-500/30 hover:text-stone-300 hover:bg-rose-950/20'
                }`}
              >
                {score}
              </button>
            ))}
          </div>

          {/* Labels */}
          <div className="relative flex justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-stone-600">Disagree</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-stone-600">Agree</span>
          </div>

          {/* Current answer indicator */}
          {isAnswered && (
            <div className="relative bg-rose-950/20 border border-rose-500/20 text-rose-300 rounded-2xl text-xs text-center px-3 py-2">
              · Recorded
            </div>
          )}
        </div>
      );
    }

    if (step === 'results') {
      const scores = calculateAttachmentScores(answers);
      const result = determineAttachmentStyle(scores);

      const styleTitles = {
        secure: 'Secure Attachment',
        anxious: 'Anxious-Preoccupied',
        avoidant: 'Dismissive-Avoidant',
        fearful: 'Fearful-Avoidant',
      };

      return (
        <div className="relative overflow-hidden space-y-4">
          {/* Ambient glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-rose-500/4 blur-[140px] rounded-full" />
            <div className="absolute bottom-0 right-1/4 w-[300px] h-[250px] bg-amber-900/5 blur-[120px] rounded-full" />
          </div>

          {/* Results Header */}
          <div className="relative bg-stone-900/60 border border-rose-500/20 rounded-2xl p-6 overflow-hidden">
            <div className="absolute inset-0 bg-rose-500/4 blur-[60px] rounded-2xl pointer-events-none" />
            <div className="relative space-y-3 text-center">
              <div className="w-2 h-2 rounded-full bg-rose-400 mx-auto" />
              <h2 className="text-3xl font-serif font-light text-stone-100">{styleTitles[result.style]}</h2>
              <div className="space-y-1 text-sm">
                <p className="text-stone-400">
                  Anxiety: <span className="text-rose-300">{result.anxiety.toFixed(1)}</span>
                  <span className="text-stone-600 mx-1">·</span>
                  {getScoreLabel(result.anxiety)}
                </p>
                <p className="text-stone-400">
                  Avoidance: <span className="text-amber-300">{result.avoidance.toFixed(1)}</span>
                  <span className="text-stone-600 mx-1">·</span>
                  {getScoreLabel(result.avoidance)}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="relative bg-stone-900/40 border border-stone-700/25 rounded-2xl p-4">
            <p className="text-sm text-stone-400 leading-relaxed">{result.description}</p>
          </div>

          {/* Score Breakdown */}
          <div className="relative grid grid-cols-2 gap-3">
            <div className="bg-stone-900/40 border border-stone-700/25 rounded-2xl p-3 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-rose-400">Anxiety</p>
              <p className="text-2xl font-serif font-light text-stone-100">{result.anxiety.toFixed(2)}</p>
              <p className="text-xs text-stone-400">
                {result.anxiety < 3.5 ? 'Relatively secure' : 'Worry about closeness'}
              </p>
            </div>
            <div className="bg-stone-900/40 border border-stone-700/25 rounded-2xl p-3 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Avoidance</p>
              <p className="text-2xl font-serif font-light text-stone-100">{result.avoidance.toFixed(2)}</p>
              <p className="text-xs text-stone-400">
                {result.avoidance < 3.5 ? 'Comfortable close' : 'Prefer distance'}
              </p>
            </div>
          </div>

          {/* Next Steps */}
          <div className="relative bg-stone-900/40 border border-stone-700/25 rounded-2xl p-3">
            <p className="text-xs text-stone-400 leading-relaxed">
              Explore practices designed for your attachment style in the section below.
            </p>
          </div>
        </div>
      );
    }
  };

  const currentStepIndex = STEPS.indexOf(step);
  const nextButtonText = step === 'intro' ? 'Begin Assessment' : step === 'questions' ? 'Next' : 'Close';
  const showBackButton = !(step === 'intro' && currentQuestion === 0) && step !== 'results';
  const nextDisabled = step === 'questions' && answers[question?.id] === undefined;

  return (
    <WizardFrame
      title="Attachment Assessment"
      currentStep={currentStepIndex + 1}
      totalSteps={STEPS.length}
      isLoading={false}
      showBackButton={showBackButton}
      nextButtonText={nextButtonText}
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      accentColor="rose"
      children={renderContent()}
    />
  );
}
