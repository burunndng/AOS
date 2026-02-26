import React, { useState, useEffect, memo } from 'react';
import { WizardFrame } from '../shared/WizardFrame';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { architectureAuditSchema, type ArchitectureAudit } from '../../services/ai/wizardSchemas';
import { practices } from '../../constants';
import { LifeArchSession } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaveSession: (session: LifeArchSession) => void;
  draft?: LifeArchSession | null;
  insightContext?: any;
  markInsightAsAddressed: (insightId: string, toolType: string, sessionId: string) => void;
  userId: string;
}

const STEPS = [
  'Introduction',
  'Environment',
  'Habits',
  'Roles',
  'Energy',
  'Audit',
  'Results',
  'Complete'
];

const newSession = (): LifeArchSession => ({
  id: crypto.randomUUID(),
  date: new Date().toISOString(),
  environmentNotes: '',
  habitNotes: '',
  roleNotes: '',
  energyNotes: '',
  currentStep: 0,
});

const LifeArchitectureWizard = memo(({
  isOpen,
  onClose,
  onSaveSession,
  draft,
  insightContext,
  markInsightAsAddressed,
  userId
}: Props) => {
  const [session, setSession] = useState<LifeArchSession>(() => draft ?? newSession());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (draft) setSession(draft);
  }, [draft]);

  if (!isOpen) return null;

  const buildPrompt = (): string => {
    return `You are a behavioral design expert analyzing life architecture using AQAL Its-quadrant analysis.

Environment Audit:
${session.environmentNotes}

Habit Systems:
${session.habitNotes}

Role Alignment:
${session.roleNotes}

Energy Mapping:
${session.energyNotes}

Analyze this life architecture and identify:
1. Primary value gaps (where structure contradicts intentions)
2. Energy drains (what depletes the user)
3. Energy sources (what energizes)
4. Main habit loops: trigger → behavior → reward
5. 1-3 structural redesign targets
6. How well each major practice aligns with current structures

Output ONLY valid JSON:
{
  "primaryValueGaps": ["gap 1", "gap 2"],
  "energyDrains": ["drain 1", "drain 2"],
  "energySources": ["source 1", "source 2"],
  "habitLoops": [{"trigger": "stress", "behavior": "phone scroll", "reward": "numbing"}],
  "redesignTargets": ["eliminate evening phone", "batch social events"],
  "practiceStackAlignment": [{"practiceId": "meditation", "supported": false, "note": "no morning block"}]
}`;
  };

  const handleAudit = async () => {
    if (!session.environmentNotes.trim() && !session.habitNotes.trim() && !session.roleNotes.trim() && !session.energyNotes.trim()) {
      setError('Please fill in at least one section (Environment, Habits, Roles, or Energy)');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await callGrokThenAIJson(buildPrompt(), architectureAuditSchema);
      setSession(s => ({
        ...s,
        audit: result,
        currentStep: 6
      }));
    } catch (e: any) {
      setError(e.message || 'Audit failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    onSaveSession(session);
    if (insightContext) {
      markInsightAsAddressed(insightContext.id, 'Life Architecture Wizard', session.id);
    }
    await generateInsightFromSession({
      wizardType: 'Life Architecture Wizard',
      sessionId: session.id,
      sessionName: 'Life Architecture Wizard',
      sessionReport: JSON.stringify({
        audit: session.audit,
        redesigns: session.redesigns,
      }),
      sessionSummary: session.audit?.redesignTargets?.join('; ') ?? 'Life architecture analyzed',
      userId,
      availablePractices: Object.values(practices).flatMap(category =>
        Array.isArray(category) ? category.map(p => ({ id: p.id, name: p.name })) : []
      ),
    });
    onClose();
  };

  return (
    <WizardFrame
      title="Life Architecture Wizard"
      steps={STEPS}
      currentStep={session.currentStep}
      onClose={onClose}
      onNext={() => {
        if (session.currentStep === 5) {
          handleAudit();
        } else {
          setSession(s => ({ ...s, currentStep: Math.min(s.currentStep + 1, STEPS.length - 1) }));
        }
      }}
      onBack={() => setSession(s => ({ ...s, currentStep: Math.max(s.currentStep - 1, 0) }))}
      isLoading={isLoading}
    >
      {error && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-sm">
          {error}
        </div>
      )}

      {/* Step 0: Intro */}
      {session.currentStep === 0 && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 rounded-lg p-6">
            <h3 className="text-lg font-serif font-bold text-amber-900 mb-3">Its Quadrant: Structural Design</h3>
            <p className="text-amber-800 mb-3">Your outer structures shape your inner development. Environment, habits, roles, and energy management are the hidden curriculum of your life.</p>
            <p className="text-amber-800 mb-3"><strong>What you'll audit:</strong></p>
            <ul className="text-amber-800 space-y-1 ml-4 list-disc mb-3">
              <li>Physical/digital environment (supports or undermines focus, creativity, rest)</li>
              <li>Habit loops (triggers, behaviors, rewards)</li>
              <li>Life roles (alignment with values, energy cost)</li>
              <li>Energy sources and drains</li>
              <li>Structural misalignments that silently sabotage practice</li>
            </ul>
            <p className="text-amber-700 text-sm italic">Small structural changes often yield the largest development gains.</p>
          </div>
        </div>
      )}

      {/* Step 1: Environment */}
      {session.currentStep === 1 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Environment Audit</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Physical Environment</label>
                <p className="text-xs text-slate-600 mb-1">Your home/workspace: Does it support focus? Creativity? Rest? What distracts you?</p>
                <textarea
                  value={session.environmentNotes}
                  onChange={(e) => setSession(s => ({ ...s, environmentNotes: e.target.value }))}
                  placeholder="E.g., 'Desk faces wall (good for focus). Bedroom has TV (sabotages sleep). Kitchen always messy (decision fatigue).'"
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                  rows={3}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Habits */}
      {session.currentStep === 2 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Habit Systems</h4>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">Main Habit Loops</label>
            <p className="text-xs text-slate-600 mb-3">Describe 2-3 habit loops: Trigger → Behavior → Reward</p>
            <textarea
              value={session.habitNotes}
              onChange={(e) => setSession(s => ({ ...s, habitNotes: e.target.value }))}
              placeholder="Stress → Phone scroll → Numbing
Morning lethargy → Coffee + dooming → Cortisol spike
Boredom → Snacking → Instant dopamine"
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {/* Step 3: Roles */}
      {session.currentStep === 3 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Role Alignment</h4>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">Your Roles & Their Alignment</label>
            <p className="text-xs text-slate-600 mb-3">Parent, Worker, Partner, Caregiver, Creator, etc. Which align with values? What's the energy cost?</p>
            <textarea
              value={session.roleNotes}
              onChange={(e) => setSession(s => ({ ...s, roleNotes: e.target.value }))}
              placeholder="Parent: aligned (70%) but energy-draining (20% of capacity)
Worker: partially aligned (60%) but consuming 60% of capacity
Creator: not aligned (30%) but where my growth happens"
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {/* Step 4: Energy */}
      {session.currentStep === 4 && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-3">Energy Mapping</h4>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">What Drains & Energizes You?</label>
            <p className="text-xs text-slate-600 mb-3">Be specific about people, activities, environments, times of day.</p>
            <textarea
              value={session.energyNotes}
              onChange={(e) => setSession(s => ({ ...s, energyNotes: e.target.value }))}
              placeholder="Drains: meetings > 1 hour, small talk, household admin, Sunday evenings
Energizes: deep work blocks, hiking, creative collaboration, morning sunlight"
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              rows={4}
            />
          </div>
        </div>
      )}

      {/* Step 5: Audit Loading */}
      {session.currentStep === 5 && (
        <div className="text-center py-8">
          <p className="text-slate-700 mb-4">Analyzing your life architecture...</p>
          <div className="animate-spin h-8 w-8 border-4 border-amber-300 border-t-amber-600 rounded-full mx-auto"></div>
        </div>
      )}

      {/* Step 6: Audit Results */}
      {session.currentStep === 6 && session.audit && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 rounded-lg p-4">
            <h4 className="font-semibold text-amber-900 mb-2">Value Gaps</h4>
            <ul className="text-amber-800 space-y-1 ml-3 list-disc">
              {session.audit.primaryValueGaps.map((gap, idx) => (
                <li key={idx}>{gap}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h5 className="font-semibold text-red-900 mb-2">Energy Drains</h5>
              <ul className="text-red-800 space-y-1 text-xs ml-3 list-disc">
                {session.audit.energyDrains.map((drain, idx) => (
                  <li key={idx}>{drain}</li>
                ))}
              </ul>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h5 className="font-semibold text-green-900 mb-2">Energy Sources</h5>
              <ul className="text-green-800 space-y-1 text-xs ml-3 list-disc">
                {session.audit.energySources.map((source, idx) => (
                  <li key={idx}>{source}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-2">Redesign Targets</h4>
            <ul className="text-slate-800 space-y-1 ml-3 list-disc">
              {session.audit.redesignTargets.map((target, idx) => (
                <li key={idx}>{target}</li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-800"><strong>Next step:</strong> Pick 1-3 redesign targets and implement over the next 2-4 weeks. Start with highest leverage, lowest friction changes.</p>
          </div>
        </div>
      )}

      {/* Step 7: Complete */}
      {session.currentStep === 7 && (
        <div className="text-center py-8 space-y-4">
          <div className="text-4xl">🏗️</div>
          <p className="text-lg font-serif font-bold text-amber-900">Architecture audited</p>
          <p className="text-slate-700">You now see the structural conditions that support or sabotage your growth. Small, strategic changes to environment, habits, and energy allocation will unlock your practice.</p>
          <button
            onClick={handleComplete}
            className="mt-6 px-6 py-2 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700"
          >
            Save & Complete
          </button>
        </div>
      )}
    </WizardFrame>
  );
});

LifeArchitectureWizard.displayName = 'LifeArchitectureWizard';
export default LifeArchitectureWizard;
