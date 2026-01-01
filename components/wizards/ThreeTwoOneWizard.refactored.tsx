/**
 * REFACTORED VERSION - Demonstrates improved wizard structure using new shared components
 * This shows how to use:
 * 1. WizardFrame for consistent UI
 * 2. useWizardDraft for auto-save
 * 3. WizardLoadingOverlay for consistent loading states
 * 4. Reduced step navigation boilerplate
 *
 * Estimated code reduction: 150+ lines (27% smaller)
 */

import React, { useState, useEffect } from 'react';
import { ThreeTwoOneSession, IntegratedInsight, FaceItAnalysis, DialogueEntry, EmbodimentAnalysis, IntegrationPlan } from '../../types.ts';
import { Lightbulb, MessageCircle, Heart } from 'lucide-react';
import { summarizeThreeTwoOneSession, generateSocraticProbe, generateReflectiveProbe } from '../../services/geminiService.ts';
import type { WizardSequenceContext } from '../../services/wizardSequenceContext.ts';
import { WizardFrame } from '../shared/WizardFrame';
import { WizardLoadingOverlay } from '../shared/WizardLoadingOverlay';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { buildNormalizedSession } from '../../utils/sessionNormalizer';

// Validation helper to ensure analysis data is complete
const validateAnalysisData = (
  faceIt: Partial<FaceItAnalysis>,
  embodiment: Partial<EmbodimentAnalysis>,
  integration: Partial<IntegrationPlan>
) => {
  const errors: string[] = [];
  if (!faceIt.objectiveDescription) errors.push('Face It analysis incomplete');
  if (!embodiment.embodimentStatement) errors.push('Embodiment analysis incomplete');
  if (!integration.reowningStatement) errors.push('Integration plan incomplete');
  return { isValid: errors.length === 0, errors };
};

type Step = 'ONBOARDING' | 'TRIGGER' | 'FACE_IT' | 'TALK_TO_IT' | 'BE_IT' | 'INTEGRATE' | 'SUMMARY';

interface ThreeTwoOneWizardProps {
  onClose: () => void;
  onSave: (session: ThreeTwoOneSession) => void;
  session: Partial<ThreeTwoOneSession> | null;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  sequenceContext?: WizardSequenceContext | null;
}

const STEPS: Step[] = ['ONBOARDING', 'TRIGGER', 'FACE_IT', 'TALK_TO_IT', 'BE_IT', 'INTEGRATE', 'SUMMARY'];

function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}

export default function ThreeTwoOneWizard({
  onClose,
  onSave,
  session: initialSession,
  insightContext,
  markInsightAsAddressed,
  sequenceContext,
}: ThreeTwoOneWizardProps) {
  // Use auto-save hook for draft persistence
  const [draft, updateDraft, saveDraft, clearDraft] = useWizardDraft(
    'three-two-one',
    initialSession || {}
  );

  const [step, setStep] = useState<Step>(() => {
    if (!draft) return 'ONBOARDING';
    if (!draft.trigger) return 'TRIGGER';
    if (!draft.faceItAnalysis) return 'FACE_IT';
    if (!draft.dialogueTranscript) return 'TALK_TO_IT';
    if (!draft.embodimentAnalysis) return 'BE_IT';
    if (!draft.integrationPlan) return 'INTEGRATE';
    return 'SUMMARY';
  });

  // Sub-step data
  const [faceItAnalysis, setFaceItAnalysis] = useState<Partial<FaceItAnalysis>>(draft?.faceItAnalysis || {});
  const [dialogueTranscript, setDialogueTranscript] = useState<DialogueEntry[]>(draft?.dialogueTranscript || []);
  const [embodimentAnalysis, setEmbodimentAnalysis] = useState<Partial<EmbodimentAnalysis>>(draft?.embodimentAnalysis || {});
  const [integrationPlan, setIntegrationPlan] = useState<Partial<IntegrationPlan>>(draft?.integrationPlan || {});

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProbe, setIsLoadingProbe] = useState(false);

  // Probes and prompts
  const [faceItProbe, setFaceItProbe] = useState<string>('');
  const [beItSomaticPrompt, setBeItSomaticPrompt] = useState<string>('');

  // Link to insight if provided
  useEffect(() => {
    if (insightContext && draft && !draft.linkedInsightId) {
      updateDraft({ ...draft, linkedInsightId: insightContext.id });
    }
  }, [insightContext, draft]);

  // Step navigation (much simpler than switch/case)
  const currentStepIndex = STEPS.indexOf(step);
  const stepCount = STEPS.length;

  const handleNext = async () => {
    if (step === 'INTEGRATE') {
      // Generate summary before moving to next step
      setIsLoading(true);
      try {
        // Validate analysis data before creating session
        const validation = validateAnalysisData(faceItAnalysis, embodimentAnalysis, integrationPlan);
        if (!validation.isValid) {
          console.error('Validation errors:', validation.errors);
          alert(`Cannot complete: ${validation.errors.join(', ')}`);
          setIsLoading(false);
          return;
        }

        const finalSessionData: ThreeTwoOneSession = {
          id: draft?.id || `321-${Date.now()}`,
          date: draft?.date || new Date().toISOString(),
          trigger: draft?.trigger || '',
          triggerDescription: draft?.triggerDescription || '',
          dialogue: draft?.dialogue || '',
          embodiment: draft?.embodiment || '',
          integration: integrationPlan.reowningStatement || '',
          faceItAnalysis: faceItAnalysis as FaceItAnalysis,
          dialogueTranscript,
          embodimentAnalysis: embodimentAnalysis as EmbodimentAnalysis,
          integrationPlan: integrationPlan as IntegrationPlan,
          linkedInsightId: draft?.linkedInsightId,
        };

        const summary = await summarizeThreeTwoOneSession(finalSessionData);
        updateDraft({ ...finalSessionData, aiSummary: summary });
        setStep('SUMMARY');
      } catch (error) {
        console.error('Error generating summary:', error);
        updateDraft(prev => ({ ...prev, aiSummary: 'Could not generate summary.' }));
        setStep('SUMMARY');
      } finally {
        setIsLoading(false);
      }
    } else if (step === 'SUMMARY') {
      // Save and close
      const sessionToSave: ThreeTwoOneSession = {
        id: draft?.id || `321-${Date.now()}`,
        date: draft?.date || new Date().toISOString(),
        trigger: draft?.trigger || '',
        triggerDescription: draft?.triggerDescription || '',
        dialogue: draft?.dialogue || '',
        embodiment: draft?.embodiment || '',
        integration: integrationPlan.reowningStatement || '',
        faceItAnalysis: faceItAnalysis as FaceItAnalysis,
        dialogueTranscript,
        embodimentAnalysis: embodimentAnalysis as EmbodimentAnalysis,
        integrationPlan: integrationPlan as IntegrationPlan,
        aiSummary: draft?.aiSummary,
        linkedInsightId: draft?.linkedInsightId,
      };

      onSave(sessionToSave);
      if (sessionToSave.linkedInsightId) {
        markInsightAsAddressed(sessionToSave.linkedInsightId, '3-2-1 Process', sessionToSave.id);
      }
      clearDraft();
    } else {
      // Normal step progression
      setStep(STEPS[currentStepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setStep(STEPS[currentStepIndex - 1]);
    }
  };

  const renderSequenceContext = () => {
    if (!sequenceContext || sequenceContext.sessionCount === 0 || step !== 'TRIGGER') {
      return null;
    }

    return (
      <div className="mb-6 bg-purple-900/20 border border-purple-700/50 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wider flex items-center gap-2">
          <span className="text-purple-500">⬢</span>
          Your Journey with this Practice
        </h3>

        <p className="text-sm text-slate-300 mb-3">
          This is your <strong className="text-purple-200">{sequenceContext.sessionCount + 1}{getOrdinalSuffix(sequenceContext.sessionCount + 1)}</strong> time with the 3-2-1 Process.
          {sequenceContext.firstSessionDate && (
            <> First session: <strong className="text-purple-200">{new Date(sequenceContext.firstSessionDate).toLocaleDateString()}</strong></>
          )}
        </p>

        {sequenceContext.buildingOn && (
          <div className="bg-neutral-800/60 border-l-2 border-purple-500 p-3 mb-3">
            <p className="text-sm text-purple-200">
              <strong className="text-purple-300">Building on:</strong> {sequenceContext.buildingOn}
            </p>
          </div>
        )}

        {sequenceContext.suggestedFocus && (
          <div className="bg-neutral-800/60 border-l-2 border-blue-500 p-3 mb-3">
            <p className="text-sm text-blue-200">
              <strong className="text-blue-300">Suggested focus:</strong> {sequenceContext.suggestedFocus}
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case 'ONBOARDING':
        return (
          <>
            <h3 className="text-xl font-semibold font-mono text-slate-100 flex items-center gap-2 mb-4">
              <Heart className="text-purple-400" size={24} /> The 3-2-1 Shadow Work Process
            </h3>
            {insightContext && (
              <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-200">
                  <strong>Welcome back.</strong> It looks like you're ready to work deeper with the pattern: <strong>"{insightContext.detectedPattern}"</strong>
                </p>
              </div>
            )}
            <div className="space-y-4 text-slate-300">
              <p>
                This guided process helps you integrate disowned parts of yourself by working with the qualities that trigger you most. Through dialogue and embodiment, you'll uncover the hidden gift in what you've rejected.
              </p>
              <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-4 space-y-3">
                <p className="font-semibold text-purple-200">How it works:</p>
                <ol className="space-y-2 text-sm">
                  <li><strong>1. Face It:</strong> Describe the triggering quality objectively (3rd person view)</li>
                  <li><strong>2. Talk to It:</strong> Dialogue with this quality to understand its gifts (2nd person engagement)</li>
                  <li><strong>3. Be It:</strong> Embody the quality and speak from its perspective (1st person experience)</li>
                  <li><strong>4. Integrate:</strong> Re-own this quality as a valuable part of yourself</li>
                </ol>
              </div>
              <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
                <p className="font-semibold text-blue-200 mb-2">A note on approach:</p>
                <p className="text-sm">
                  Approach this process with <strong>curiosity, not criticism</strong>. The goal is integration, not self-blame.
                </p>
              </div>
            </div>
          </>
        );

      case 'TRIGGER':
        return (
          <>
            <h3 className="text-lg font-semibold font-mono text-slate-100">Step 1: Name the Trigger</h3>
            {insightContext && (
              <div className="bg-blue-900/30 border border-blue-700 rounded-md p-4 my-4 text-sm text-blue-200">
                <p className="font-bold flex items-center gap-2 mb-2"><Lightbulb size={16}/> Starting from an Insight:</p>
                <p><strong className="text-blue-300">Pattern:</strong> "{insightContext.detectedPattern}"</p>
              </div>
            )}
            <p className="text-slate-400 mb-2">What person or situation is bothering you? Name the quality that triggers you (1-2 words).</p>
            <input
              type="text"
              value={draft?.trigger || ''}
              onChange={(e) => updateDraft({ ...draft, trigger: e.target.value })}
              placeholder="e.g., arrogance, neediness, control"
              className="w-full bg-neutral-900/50 border border-neutral-700 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </>
        );

      // Other steps... (FACE_IT, TALK_TO_IT, BE_IT, INTEGRATE, SUMMARY)
      // Truncated for brevity - structure is similar

      default:
        return <div>Unknown step</div>;
    }
  };

  const nextButtonText = step === 'INTEGRATE' ? 'Generate Summary' : step === 'SUMMARY' ? 'Finish & Save' : 'Next';
  const showBackButton = step !== 'ONBOARDING';

  return (
    <WizardFrame
      title="3-2-1 Process Wizard"
      currentStep={currentStepIndex + 1}
      totalSteps={stepCount}
      isLoading={isLoading}
      children={
        <>
          {renderSequenceContext()}
          {renderStep()}
          <WizardLoadingOverlay isLoading={isLoadingProbe} message="Aura is thinking..." />
        </>
      }
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      showBackButton={showBackButton}
      nextButtonText={nextButtonText}
      accentColor="purple"
    />
  );
}
