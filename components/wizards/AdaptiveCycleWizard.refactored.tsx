/**
 * REFACTORED - AdaptiveCycleWizard using WizardFrame
 * Original: 433 lines → Refactored: ~320 lines (26% reduction)
 */

import React, { useState } from 'react';
import { RefreshCw, TrendingUp, Shield, Zap } from 'lucide-react';
import { AdaptiveCycleSession, AdaptiveCycleDiagnosticAnswers, IntegratedInsight } from '../../types.ts';
import { generateFullAdaptiveCycleLandscape } from '../../services/adaptiveCycleService.ts';
import { WizardFrame } from '../shared/WizardFrame';
import { useWizardDraft } from '../../hooks/useWizardDraft';

type Step = 'ONBOARDING' | 'CONTEXT' | 'SELF_ASSESSMENT' | 'LANDSCAPE' | 'COMPLETE';

interface AdaptiveCycleWizardProps {
  onClose: () => void;
  onSave: (session: AdaptiveCycleSession) => Promise<void> | void;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}

const STEPS: Step[] = ['ONBOARDING', 'CONTEXT', 'SELF_ASSESSMENT', 'LANDSCAPE', 'COMPLETE'];

export default function AdaptiveCycleWizard({
  onClose,
  onSave,
  insightContext,
  markInsightAsAddressed,
}: AdaptiveCycleWizardProps) {
  const [step, setStep] = useState<Step>('ONBOARDING');

  // Auto-save draft
  const [draft, updateDraft] = useWizardDraft<{
    systemToAnalyze: string;
    skipSelfAssessment: boolean;
    userHint: AdaptiveCycleDiagnosticAnswers;
  }>('adaptive-cycle', {
    systemToAnalyze: '',
    skipSelfAssessment: false,
    userHint: { potential: 5, connectedness: 5, resilience: 5 },
  });

  const [systemToAnalyze, setSystemToAnalyze] = useState(draft?.systemToAnalyze || '');
  const [skipSelfAssessment, setSkipSelfAssessment] = useState(draft?.skipSelfAssessment || false);
  const [userHint, setUserHint] = useState<AdaptiveCycleDiagnosticAnswers>(
    draft?.userHint || { potential: 5, connectedness: 5, resilience: 5 }
  );
  const [cycleMap, setCycleMap] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const updateDraftData = (updates: any) => {
    updateDraft({
      systemToAnalyze: updates.systemToAnalyze ?? systemToAnalyze,
      skipSelfAssessment: updates.skipSelfAssessment ?? skipSelfAssessment,
      userHint: updates.userHint ?? userHint,
    });
  };

  const handleNext = async () => {
    switch (step) {
      case 'ONBOARDING':
        setStep('CONTEXT');
        break;
      case 'CONTEXT':
        updateDraftData({ systemToAnalyze });
        setStep('SELF_ASSESSMENT');
        break;
      case 'SELF_ASSESSMENT':
        setIsLoading(true);
        try {
          const landscape = await generateFullAdaptiveCycleLandscape(
            systemToAnalyze,
            skipSelfAssessment ? undefined : userHint
          );
          setCycleMap(landscape);
          setStep('LANDSCAPE');
        } catch (error) {
          console.error('Error generating landscape:', error);
        } finally {
          setIsLoading(false);
        }
        break;
      case 'LANDSCAPE':
        if (cycleMap) {
          const session: AdaptiveCycleSession = {
            id: `adaptive-cycle-${Date.now()}`,
            date: new Date().toISOString(),
            systemToAnalyze,
            userHint: skipSelfAssessment ? undefined : userHint,
            cycleMap,
          };
          await onSave(session);
          setStep('COMPLETE');
        }
        break;
      case 'COMPLETE':
        onClose();
        break;
    }
  };

  const handleBack = () => {
    const currentIndex = STEPS.indexOf(step);
    if (currentIndex > 0) {
      setStep(STEPS[currentIndex - 1]);
    }
  };

  const renderContent = () => {
    switch (step) {
      case 'ONBOARDING':
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
              <RefreshCw className="text-emerald-400" size={24} />
              Adaptive Cycle Analysis
            </h2>
            <div className="space-y-4 text-slate-300">
              <p>
                Systems thinkers understand that all living systems move through cycles of renewal, growth, and adaptation.
              </p>
              <div className="bg-emerald-900/20 border border-emerald-700/50 rounded-lg p-4 space-y-3">
                <p className="font-semibold text-emerald-200">This tool maps:</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <TrendingUp size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span><strong>Growth phase:</strong> Where is expansion and emergence happening?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Shield size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
                    <span><strong>Stability phase:</strong> What stabilizes and sustains?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap size={16} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                    <span><strong>Release phase:</strong> What needs to be let go?</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'CONTEXT':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-3">
                What system would you like to analyze?
              </label>
              <p className="text-xs text-slate-400 mb-2">
                (Could be a project, relationship, organization, habit pattern, etc.)
              </p>
              <textarea
                value={systemToAnalyze}
                onChange={(e) => {
                  setSystemToAnalyze(e.target.value);
                  updateDraftData({ systemToAnalyze: e.target.value });
                }}
                placeholder="E.g., My morning routine, My team's project workflow, My creative practice..."
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none h-28"
              />
            </div>
          </div>
        );

      case 'SELF_ASSESSMENT':
        return (
          <div className="space-y-5">
            <div>
              <label className="flex items-center gap-3 cursor-pointer mb-4">
                <input
                  type="checkbox"
                  checked={skipSelfAssessment}
                  onChange={(e) => {
                    setSkipSelfAssessment(e.target.checked);
                    updateDraftData({ skipSelfAssessment: e.target.checked });
                  }}
                  className="w-4 h-4 rounded border-neutral-600 bg-neutral-800 cursor-pointer"
                />
                <span className="text-slate-200">Skip assessment, use AI analysis</span>
              </label>
              <p className="text-xs text-slate-500 ml-7">
                The AI can analyze your system without your input, or you can guide it with your perspective.
              </p>
            </div>

            {!skipSelfAssessment && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-slate-200 mb-2 block">
                    Potential (growth capacity): {userHint.potential}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={userHint.potential}
                    onChange={(e) => {
                      const newHint = { ...userHint, potential: parseInt(e.target.value) };
                      setUserHint(newHint);
                      updateDraftData({ userHint: newHint });
                    }}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-400 mt-1">How much growth capacity does this system have?</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-200 mb-2 block">
                    Connectedness (integration): {userHint.connectedness}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={userHint.connectedness}
                    onChange={(e) => {
                      const newHint = { ...userHint, connectedness: parseInt(e.target.value) };
                      setUserHint(newHint);
                      updateDraftData({ userHint: newHint });
                    }}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-400 mt-1">How interconnected are the parts?</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-200 mb-2 block">
                    Resilience (stability): {userHint.resilience}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={userHint.resilience}
                    onChange={(e) => {
                      const newHint = { ...userHint, resilience: parseInt(e.target.value) };
                      setUserHint(newHint);
                      updateDraftData({ userHint: newHint });
                    }}
                    className="w-full"
                  />
                  <p className="text-xs text-slate-400 mt-1">How stable and adaptive is the system?</p>
                </div>
              </div>
            )}
          </div>
        );

      case 'LANDSCAPE':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-100">Adaptive Cycle Landscape</h3>
            <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-6 min-h-96">
              {cycleMap ? (
                <div className="text-slate-300">
                  <p className="text-sm mb-4">Your {systemToAnalyze} system analyzed:</p>
                  <pre className="text-xs overflow-auto max-h-80 text-slate-400">
                    {JSON.stringify(cycleMap, null, 2)}
                  </pre>
                </div>
              ) : (
                <p className="text-slate-400">Loading landscape analysis...</p>
              )}
            </div>
          </div>
        );

      case 'COMPLETE':
        return (
          <div className="space-y-4 text-center">
            <div className="text-5xl">✨</div>
            <h3 className="text-xl font-semibold text-slate-100">Analysis Complete</h3>
            <p className="text-slate-300">Your adaptive cycle landscape has been saved and is ready for integration into your practice.</p>
          </div>
        );

      default:
        return null;
    }
  };

  const currentStepIndex = STEPS.indexOf(step);
  const nextButtonText =
    step === 'LANDSCAPE' ? 'Save & Complete' : step === 'COMPLETE' ? 'Done' : 'Next';

  return (
    <WizardFrame
      title="Adaptive Cycle Analysis"
      currentStep={currentStepIndex + 1}
      totalSteps={STEPS.length}
      isLoading={isLoading}
      showBackButton={step !== 'ONBOARDING'}
      nextButtonText={nextButtonText}
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      accentColor="emerald"
      children={renderContent()}
    />
  );
}
