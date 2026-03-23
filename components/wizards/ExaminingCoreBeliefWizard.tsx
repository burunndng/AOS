import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { IntegratedInsight, ExaminingCoreBeliefSession } from '../../types.ts';
import { wizardSessionService } from '../../services/wizardSessionService';
import { insightDatabaseService } from '../../services/insightDatabaseService';

// ============================================================
// TYPES
// ============================================================

interface ExaminingCoreBeliefWizardProps {
  onClose: () => void;
  onSave: (session: ExaminingCoreBeliefSession, insight?: IntegratedInsight) => void;
  session: ExaminingCoreBeliefSession | null;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, wizardType: string, sessionId: string) => void;
}

// ============================================================
// COMPONENT
// ============================================================

const ExaminingCoreBeliefWizard: React.FC<ExaminingCoreBeliefWizardProps> = ({
  onClose,
  onSave,
  session: savedSession,
  userId,
  insightContext,
  markInsightAsAddressed,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize from saved session or create new
  const [session, setSession] = useState<ExaminingCoreBeliefSession>(
    savedSession || {
      id: `ecb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
      linkedInsightId: insightContext?.id,
      triggerEmotion: '',
      emotionIntensity: 5,
      beliefStatement: '',
      evidenceFor: [],
      evidenceAgainst: [],
      originStory: '',
      isInheritedBelief: false,
      newBelief: '',
      newBeliefReasoning: '',
      testPlan: '',
      testDuration: '24 hours',
      status: 'input',
    }
  );

  const steps = [
    { title: 'Identify Emotion', icon: '⚡' },
    { title: 'Articulate Belief', icon: '💭' },
    { title: 'Examine Evidence', icon: '🔍' },
    { title: 'Trace Origin', icon: '📖' },
    { title: 'Update Belief', icon: '✨' },
    { title: 'Test Plan', icon: '🧪' },
    { title: 'Complete', icon: '✅' },
  ];

  const handleAddEvidence = (type: 'for' | 'against', text: string) => {
    if (!text.trim()) return;
    setSession(prev => ({
      ...prev,
      [type === 'for' ? 'evidenceFor' : 'evidenceAgainst']: [
        ...(type === 'for' ? prev.evidenceFor : prev.evidenceAgainst),
        text.trim()
      ]
    }));
  };

  const handleRemoveEvidence = (type: 'for' | 'against', index: number) => {
    setSession(prev => ({
      ...prev,
      [type === 'for' ? 'evidenceFor' : 'evidenceAgainst']: (
        type === 'for' ? prev.evidenceFor : prev.evidenceAgainst
      ).filter((_, i) => i !== index)
    }));
  };

  const handleNext = async () => {
    if (currentStep === steps.length - 1) {
      // Complete
      await handleComplete();
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      const completedSession = { ...session, status: 'complete' as const };

      // Minimal insight — no AI, built directly from session data
      const insight: IntegratedInsight = {
        id: `ecb-insight-${Date.now()}`,
        mindToolType: 'Examining Core Belief',
        mindToolSessionId: session.id,
        mindToolName: 'Examining Core Belief',
        mindToolReport: [
          `Trigger: "${session.triggerEmotion}" (intensity ${session.emotionIntensity}/10)`,
          `Old belief: "${session.beliefStatement}"`,
          session.originStory ? `Origin: "${session.originStory}"` : null,
          session.isInheritedBelief ? 'Belief identified as inherited.' : null,
          `New belief: "${session.newBelief}"`,
          `Test plan: "${session.testPlan}" over ${session.testDuration}`,
        ].filter(Boolean).join('\n'),
        mindToolShortSummary: `Belief examined: "${session.beliefStatement.slice(0, 60)}" → "${session.newBelief.slice(0, 60)}"`,
        dateCreated: new Date().toISOString(),
        status: 'pending',
        detectedPattern: session.isInheritedBelief ? 'Inherited belief pattern' : 'Core belief pattern',
        suggestedShadowWork: [{
          practiceId: 'ecb-belief-test',
          practiceName: 'Belief Test Practice',
          rationale: `Live test: "${session.newBelief}" over ${session.testDuration} and notice what shifts.`,
        }],
        suggestedNextSteps: [{
          practiceId: 'ecb-test-plan',
          practiceName: 'Test Plan',
          rationale: session.testPlan || `Act as if: "${session.newBelief}"`,
        }],
      };

      if (userId) {
        try {
          await wizardSessionService.saveSession({
            user_id: userId,
            session_id: session.id,
            type: 'Examining Core Belief',
            content: completedSession,
            created_at: new Date().toISOString(),
          });
        } catch (err) {
          console.warn('[ExaminingCoreBelief] Failed to save session:', err);
        }
        try {
          await insightDatabaseService.saveInsight(userId, insight);
        } catch (err) {
          console.warn('[ExaminingCoreBelief] Failed to save insight:', err);
        }
      }

      onSave(completedSession, insight);
    } catch (err) {
      setSession(prev => ({
        ...prev,
        status: 'error',
        error: err instanceof Error ? err.message : 'Save failed'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // Render step content
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                What strong negative emotion triggered this?
              </label>
              <input
                type="text"
                value={session.triggerEmotion}
                onChange={e => setSession(prev => ({ ...prev, triggerEmotion: e.target.value }))}
                placeholder="e.g., 'Shame when I made a mistake at work'"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
              <p className="text-xs text-slate-400 mt-2">Be specific about the situation and feeling.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Intensity: {session.emotionIntensity}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={session.emotionIntensity}
                onChange={e => setSession(prev => ({ ...prev, emotionIntensity: parseInt(e.target.value) }))}
                className="w-full"
              />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                What belief must you hold for this emotion to make sense?
              </label>
              <textarea
                value={session.beliefStatement}
                onChange={e => setSession(prev => ({ ...prev, beliefStatement: e.target.value }))}
                placeholder="e.g., 'I am not good enough. If I fail, I am worthless.'"
                className="w-full h-24 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
              />
              <p className="text-xs text-slate-400 mt-2">This is likely an unconscious belief. Write what you sense beneath the emotion.</p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-3">Evidence FOR this belief</h4>
              <div className="space-y-2 mb-3">
                {session.evidenceFor.map((evidence, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-purple-500/10 border border-purple-500/30 rounded p-2">
                    <span className="text-purple-400 mt-0.5">•</span>
                    <span className="text-sm text-slate-300 flex-1">{evidence}</span>
                    <button
                      onClick={() => handleRemoveEvidence('for', idx)}
                      className="text-purple-400 hover:text-purple-300 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <input
                type="text"
                placeholder="Why does this belief feel true?"
                onKeyDown={e => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleAddEvidence('for', e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-3">Evidence AGAINST this belief</h4>
              <div className="space-y-2 mb-3">
                {session.evidenceAgainst.map((evidence, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-green-500/10 border border-green-500/30 rounded p-2">
                    <span className="text-green-400 mt-0.5">•</span>
                    <span className="text-sm text-slate-300 flex-1">{evidence}</span>
                    <button
                      onClick={() => handleRemoveEvidence('against', idx)}
                      className="text-green-400 hover:text-green-300 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <input
                type="text"
                placeholder="What facts contradict this belief?"
                onKeyDown={e => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleAddEvidence('against', e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <textarea
              value={session.originStory}
              onChange={e => setSession(prev => ({ ...prev, originStory: e.target.value }))}
              placeholder="When did you first learn this? Who taught it to you (consciously or unconsciously)?"
              className="w-full h-24 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
            />
            <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
              <input
                type="checkbox"
                checked={session.isInheritedBelief}
                onChange={e => setSession(prev => ({ ...prev, isInheritedBelief: e.target.checked }))}
                id="inherited"
              />
              <label htmlFor="inherited" className="text-sm text-slate-300 cursor-pointer">
                This is a belief I inherited from family/society, not my own discovery
              </label>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <textarea
              value={session.newBelief}
              onChange={e => setSession(prev => ({ ...prev, newBelief: e.target.value }))}
              placeholder="Based on evidence, what's a more accurate belief?"
              className="w-full h-24 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
            <textarea
              value={session.newBeliefReasoning}
              onChange={e => setSession(prev => ({ ...prev, newBeliefReasoning: e.target.value }))}
              placeholder="Why does this new belief feel more true than the old one?"
              className="w-full h-20 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <textarea
              value={session.testPlan}
              onChange={e => setSession(prev => ({ ...prev, testPlan: e.target.value }))}
              placeholder="How will you act as if this new belief is true? (e.g., 'I'll volunteer for a challenging task to test if I can handle imperfection')"
              className="w-full h-20 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Test Duration:</label>
              <select
                value={session.testDuration}
                onChange={e => setSession(prev => ({ ...prev, testDuration: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100"
              >
                <option>24 hours</option>
                <option>3 days</option>
                <option>1 week</option>
                <option>2 weeks</option>
              </select>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={48} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold text-slate-100">Belief Examination Complete</h3>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 space-y-3 text-left">
              <p className="text-slate-300"><strong>Old Belief:</strong> "{session.beliefStatement}"</p>
              <p className="text-slate-300"><strong>New Belief:</strong> "{session.newBelief}"</p>
              <p className="text-slate-300"><strong>Test Period:</strong> {session.testDuration}</p>
            </div>
            <p className="text-slate-400 text-sm">
              Your work has been saved. Now practice living as if the new belief is true. Notice what shifts.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xl flex justify-center items-center z-50 p-4">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <header className="p-6 border-b border-stone-800 flex justify-between items-center bg-gradient-to-r from-stone-900 to-stone-800">
          <div>
            <h2 className="text-2xl font-bold text-stone-100 font-serif italic">Examining Core Beliefs</h2>
            <p className="text-xs text-stone-400 mt-1">
              Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-stone-500 hover:text-stone-100 transition-colors"
          >
            <X size={24} />
          </button>
        </header>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-stone-950">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{steps[currentStep].icon}</span>
              <h3 className="text-lg font-semibold text-slate-100">{steps[currentStep].title}</h3>
            </div>

            {session.status === 'error' && (
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 flex gap-3">
                <AlertCircle size={20} className="text-purple-400 flex-shrink-0 mt-0.5" />
                <p className="text-purple-300 text-sm">{session.error}</p>
              </div>
            )}

            {renderStep()}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-stone-800 bg-stone-900/50 flex justify-between gap-3">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 transition-colors"
          >
            <ChevronLeft size={18} /> Back
          </button>

          <button
            onClick={handleNext}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 disabled:opacity-50 text-white font-medium transition-all"
          >
            {isLoading ? 'Processing...' : currentStep === steps.length - 1 ? 'Save & Complete' : 'Next'}
            {!isLoading && <ChevronRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExaminingCoreBeliefWizard;
