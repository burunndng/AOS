/**
 * REFACTORED - AttachmentAssessmentWizard using WizardFrame
 * Original: 334 lines → Refactored: ~240 lines (28% reduction)
 */

import React, { useState } from 'react';
import { AttachmentAssessmentSession, IntegratedInsight } from '../../types.ts';
import { attachmentQuestions, calculateAttachmentScores, determineAttachmentStyle, getScoreLabel } from '../../data/attachmentAssessment.ts';
import { Heart } from 'lucide-react';
import * as ragService from '../../services/ragService.ts';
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
  const [ragSyncing, setRagSyncing] = useState(false);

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
    handleCompleteWithRAG(session);

    if (session.linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(session.linkedInsightId, 'Attachment Assessment', session.id);
    }

    setStep('results');
  };

  const handleCompleteWithRAG = async (session: AttachmentAssessmentSession) => {
    setRagSyncing(true);
    try {
      await ragService.generateSessionInsights(userId, {
        attachmentStyle: session.style,
        scores: session.scores,
        answerCount: Object.keys(session.answers).length,
      }, 'attachment_assessment');

      await ragService.syncUserSession(userId, {
        sessionId: session.id,
        userId,
        type: 'attachment_assessment',
        content: {
          attachmentStyle: session.style,
          scores: session.scores,
          description: session.description,
        },
        insights: [],
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('RAG sync error:', err);
    } finally {
      setRagSyncing(false);
    }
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
        <div className="space-y-4">
          <p className="text-slate-300">
            This 30-question assessment helps you understand your attachment patterns in relationships.
          </p>
          <div className="space-y-3 text-sm text-slate-400">
            <p><strong className="text-slate-200">Attachment styles</strong> describe how we relate to others emotionally.</p>
            <p><strong className="text-slate-200">You'll learn:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Your primary attachment style</li>
              <li>How anxiety and avoidance show up in your relationships</li>
              <li>Personalized practices to support secure attachment</li>
            </ul>
          </div>
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 text-sm text-slate-300">
            This takes about 5-10 minutes. Answer honestly—there are no "right" answers.
          </div>
        </div>
      );
    }

    if (step === 'questions') {
      const isAnswered = answers[question.id] !== undefined;

      return (
        <div className="space-y-6">
          <div>
            <p className="text-sm text-slate-500 mb-2">Question {currentQuestion + 1} of {totalQuestions}</p>
            <h3 className="text-lg font-semibold text-slate-100">{question.question}</h3>
          </div>

          {/* Progress Bar */}
          <div className="bg-neutral-700 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-red-400 to-purple-400 h-full transition-all"
              style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
            />
          </div>

          {/* Score Buttons (1-7 scale) */}
          <div className="grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map(score => (
              <button
                key={score}
                onClick={() => handleAnswer(score)}
                className={`py-2 px-1 rounded-lg font-semibold text-xs transition-all ${
                  answers[question.id] === score
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-neutral-800 border border-neutral-700 text-slate-300 hover:border-purple-500/50'
                }`}
              >
                {score}
              </button>
            ))}
          </div>

          {/* Labels */}
          <div className="flex justify-between text-xs text-slate-500">
            <span>Disagree</span>
            <span>Agree</span>
          </div>

          {/* Current answer indicator */}
          {isAnswered && (
            <div className="p-2 bg-green-900/20 border border-green-700/50 rounded-lg text-xs text-green-300 text-center">
              ✓ Answer saved. Move to next question.
            </div>
          )}
        </div>
      );
    }

    if (step === 'results') {
      const scores = calculateAttachmentScores(answers);
      const result = determineAttachmentStyle(scores);

      const styleColors = {
        secure: 'from-green-900 to-emerald-900',
        anxious: 'from-orange-900 to-yellow-900',
        avoidant: 'from-blue-900 to-purple-900',
        fearful: 'from-red-900 to-pink-900',
      };

      const styleEmojis = {
        secure: '🌱',
        anxious: '🌊',
        avoidant: '🏔️',
        fearful: '⛈️',
      };

      const styleTitles = {
        secure: 'Secure Attachment',
        anxious: 'Anxious-Preoccupied',
        avoidant: 'Dismissive-Avoidant',
        fearful: 'Fearful-Avoidant',
      };

      return (
        <div className="space-y-4">
          {/* Results Header */}
          <div className={`bg-gradient-to-br ${styleColors[result.style]} rounded-lg p-6 text-center space-y-3`}>
            <div className="text-5xl">{styleEmojis[result.style]}</div>
            <h2 className="text-2xl font-bold text-slate-100">{styleTitles[result.style]}</h2>
            <div className="space-y-1 text-sm">
              <p className="text-slate-200 font-semibold">
                Anxiety: {result.anxiety.toFixed(1)} ({getScoreLabel(result.anxiety)})
              </p>
              <p className="text-slate-200 font-semibold">
                Avoidance: {result.avoidance.toFixed(1)} ({getScoreLabel(result.avoidance)})
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4">
            <p className="text-slate-300 text-sm leading-relaxed">{result.description}</p>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 space-y-1">
              <p className="text-xs font-semibold text-orange-300 uppercase">Anxiety</p>
              <p className="text-xl font-bold text-slate-100">{result.anxiety.toFixed(2)}</p>
              <p className="text-xs text-slate-400">
                {result.anxiety < 3.5 ? 'Relatively secure' : 'Worry about closeness'}
              </p>
            </div>
            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3 space-y-1">
              <p className="text-xs font-semibold text-purple-300 uppercase">Avoidance</p>
              <p className="text-xl font-bold text-slate-100">{result.avoidance.toFixed(2)}</p>
              <p className="text-xs text-slate-400">
                {result.avoidance < 3.5 ? 'Comfortable close' : 'Prefer distance'}
              </p>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-3">
            <p className="text-xs text-slate-300">
              Explore practices designed for your attachment style in the section below.
            </p>
          </div>

          {ragSyncing && (
            <div className="p-2 bg-purple-900/20 border border-purple-700/50 rounded-lg text-xs text-purple-300 text-center">
              Syncing to your knowledge base...
            </div>
          )}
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
      isLoading={ragSyncing && step === 'results'}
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
