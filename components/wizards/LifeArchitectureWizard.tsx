import React, { useState, useEffect, memo } from 'react';
import { WizardFrame } from '../shared/WizardFrame';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { architectureAuditSchema, type ArchitectureAudit } from '../../services/ai/wizardSchemas';
import { practices } from '../../constants';
import { LifeArchSession } from '../../types';
import { useInsightsContext } from '../../contexts/InsightsContext';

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

interface EnvironmentAudit {
  focus: number; // 1-5 stars
  creativity: number;
  rest: number;
  distractions: string[];
}

interface HabitLoop {
  template: string;
  supportsGrowth: boolean;
}

interface Role {
  name: string;
  alignment: number; // 1-10
  energyCost: number; // 1-10
}

interface EnergyMapping {
  drains: string[];
  sources: string[];
  overallBalance: number; // 1-10 slider
}

const newSession = (): LifeArchSession => ({
  id: crypto.randomUUID(),
  date: new Date().toISOString(),
  environmentNotes: '',
  habitNotes: '',
  roleNotes: '',
  energyNotes: '',
  currentStep: 0,
});

const StarRating = ({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) => (
  <div className="mb-4">
    <p className="text-sm text-stone-300 mb-2">{label}</p>
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          onClick={() => onChange(star)}
          className={`text-2xl transition-all ${value >= star ? 'text-amber-400' : 'text-stone-700'}`}
        >
          ★
        </button>
      ))}
    </div>
  </div>
);

const ToggleChip = ({ label, selected, onChange }: { label: string; selected: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    className={`px-3 py-2 rounded-full text-xs font-medium transition-all ${
      selected
        ? 'bg-amber-600 text-white'
        : 'bg-stone-800 text-stone-300 border border-stone-700 hover:border-amber-500/50'
    }`}
  >
    {label}
  </button>
);

const Slider = ({ value, onChange, min = 1, max = 10, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label: string }) => (
  <div className="mb-4">
    <div className="flex justify-between items-center mb-2">
      <p className="text-sm text-stone-300">{label}</p>
      <span className="text-amber-400 font-semibold">{value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-amber-500"
    />
  </div>
);

const LifeArchitectureWizard = memo(({
  isOpen,
  onClose,
  onSaveSession,
  draft,
  insightContext,
  markInsightAsAddressed,
  userId
}: Props) => {
  const { setIntegratedInsights } = useInsightsContext();
  const [session, setSession] = useState<LifeArchSession>(() => draft ?? newSession());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // MCQ state
  const [environment, setEnvironment] = useState<EnvironmentAudit>({ focus: 3, creativity: 3, rest: 3, distractions: [] });
  const [habits, setHabits] = useState<HabitLoop[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [energy, setEnergy] = useState<EnergyMapping>({ drains: [], sources: [], overallBalance: 5 });

  useEffect(() => {
    if (draft) setSession(draft);
  }, [draft]);

  if (!isOpen) return null;

  const HABIT_TEMPLATES = [
    'Morning Routine',
    'Work Focus Block',
    'Evening Wind-Down',
    'Social Connection',
    'Health & Movement'
  ];

  const DISTRACTIONS = ['Notifications', 'Social Apps', 'News', 'Clutter', 'Noise'];
  const ROLE_OPTIONS = ['Parent', 'Worker', 'Partner', 'Friend', 'Creator', 'Caregiver', 'Student'];
  const ENERGY_DRAINS = ['Meetings', 'Small Talk', 'Admin', 'Notifications', 'Commute', 'Clutter'];
  const ENERGY_SOURCES = ['Deep Work', 'Nature', 'Collaboration', 'Creativity', 'Movement', 'Solitude'];

  const buildPrompt = (): string => {
    return `You are a behavioral design expert analyzing life architecture using AQAL Its-quadrant analysis.

Environment Audit:
- Focus Rating: ${environment.focus}/5
- Creativity Rating: ${environment.creativity}/5
- Rest Rating: ${environment.rest}/5
- Distractions: ${environment.distractions.join(', ') || 'none identified'}

Habit Systems:
- Active templates: ${habits.map(h => `${h.template} (supports growth: ${h.supportsGrowth})`).join('; ') || 'none selected'}

Role Alignment:
${roles.map(r => `- ${r.name}: Alignment ${r.alignment}/10, Energy Cost ${r.energyCost}/10`).join('\n') || 'none rated'}

Energy Mapping:
- Energy Drains: ${energy.drains.join(', ') || 'none'}
- Energy Sources: ${energy.sources.join(', ') || 'none'}
- Overall Balance: ${energy.overallBalance}/10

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
    if (!environment.focus && !habits.length && !roles.length && !energy.drains.length) {
      setError('Please fill in at least one section');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await callGrokThenAIJson('LifeArchitectureWizard', buildPrompt(), undefined, architectureAuditSchema);
      setSession(s => ({
        ...s,
        audit: result,
        currentStep: 6
      }));
      setIsLoading(false);
    } catch (e: any) {
      setError(e.message || 'Audit failed. Please try again.');
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    setIsSaving(true);
    setError(null);
    try {
      onSaveSession(session);
      if (insightContext) {
        markInsightAsAddressed(insightContext.id, 'Life Architecture Wizard', session.id);
      }
      const insight = await generateInsightFromSession({
        wizardType: 'Life Architecture Wizard',
        sessionId: session.id,
        sessionName: 'Life Architecture Wizard',
        sessionReport: JSON.stringify({
          audit: session.audit,
          environment,
          habits,
          roles,
          energy
        }),
        sessionSummary: session.audit?.redesignTargets?.join('; ') ?? 'Life architecture analyzed',
        userId,
        availablePractices: Object.values(practices).flatMap(category =>
          Array.isArray(category) ? category.map(p => ({ id: p.id, name: p.name })) : []
        ),
      });
      setIntegratedInsights(prev => [insight, ...prev]);
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <WizardFrame
      title="Life Architecture Wizard"
      totalSteps={STEPS.length}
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
        <div className="mb-4 p-3 bg-amber-950/40 border border-amber-700/50 rounded text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Step 0: Intro */}
      {session.currentStep === 0 && (
        <div className="space-y-4">
          <div className="bg-stone-900/50 border border-amber-700/30 rounded-lg p-6">
            <h3 className="text-lg font-serif font-bold text-amber-300 mb-3">Its Quadrant: Structural Design</h3>
            <p className="text-stone-300 mb-3">Your outer structures shape your inner development. Environment, habits, roles, and energy management are the hidden curriculum of your life.</p>
            <p className="text-amber-200 mb-3"><strong>What you'll audit:</strong></p>
            <ul className="text-stone-300 space-y-1 ml-4 list-disc mb-3">
              <li>Physical/digital environment (supports or undermines focus, creativity, rest)</li>
              <li>Habit systems (triggers, behaviors, rewards)</li>
              <li>Life roles (alignment with values, energy cost)</li>
              <li>Energy sources and drains</li>
              <li>Structural misalignments that silently sabotage practice</li>
            </ul>
            <p className="text-stone-400 text-sm italic">Small structural changes often yield the largest development gains.</p>
          </div>
        </div>
      )}

      {/* Step 1: Environment */}
      {session.currentStep === 1 && (
        <div className="space-y-6">
          <div>
            <h4 className="font-serif text-lg text-amber-300 mb-4">Environment Audit</h4>
            <div className="space-y-6 bg-stone-900/30 border border-stone-800 rounded-lg p-4">
              <StarRating value={environment.focus} onChange={(v) => setEnvironment(e => ({ ...e, focus: v }))} label="How well does your space support FOCUS?" />
              <StarRating value={environment.creativity} onChange={(v) => setEnvironment(e => ({ ...e, creativity: v }))} label="How well does it support CREATIVITY?" />
              <StarRating value={environment.rest} onChange={(v) => setEnvironment(e => ({ ...e, rest: v }))} label="How well does it support REST?" />

              <div>
                <p className="text-sm text-stone-300 mb-3">Main distractions in your space:</p>
                <div className="flex flex-wrap gap-2">
                  {DISTRACTIONS.map(d => (
                    <ToggleChip
                      key={d}
                      label={d}
                      selected={environment.distractions.includes(d)}
                      onChange={() => setEnvironment(e => ({
                        ...e,
                        distractions: e.distractions.includes(d) ? e.distractions.filter(x => x !== d) : [...e.distractions, d]
                      }))}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Habits */}
      {session.currentStep === 2 && (
        <div className="space-y-6">
          <div>
            <h4 className="font-serif text-lg text-amber-300 mb-4">Habit Systems</h4>
            <div className="space-y-4 bg-stone-900/30 border border-stone-800 rounded-lg p-4">
              <p className="text-sm text-stone-300 mb-3">Which habit templates are active in your life?</p>
              <div className="space-y-3">
                {HABIT_TEMPLATES.map(template => (
                  <div key={template} className="flex items-center justify-between p-3 bg-stone-800/50 rounded border border-stone-700">
                    <span className="text-stone-300">{template}</span>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={habits.some(h => h.template === template)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setHabits([...habits, { template, supportsGrowth: true }]);
                          } else {
                            setHabits(habits.filter(h => h.template !== template));
                          }
                        }}
                        className="accent-amber-500"
                      />
                      <span className="text-xs text-stone-400">Active</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Roles */}
      {session.currentStep === 3 && (
        <div className="space-y-6">
          <div>
            <h4 className="font-serif text-lg text-amber-300 mb-4">Role Alignment</h4>
            <div className="space-y-4 bg-stone-900/30 border border-stone-800 rounded-lg p-4">
              <p className="text-sm text-stone-300 mb-3">Rate your main life roles (alignment: 1=misaligned, 10=perfect fit):</p>
              <div className="space-y-6">
                {ROLE_OPTIONS.map(role => {
                  const existing = roles.find(r => r.name === role);
                  return (
                    <div key={role}>
                      <label className="flex items-center gap-2 mb-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!existing}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setRoles([...roles, { name: role, alignment: 5, energyCost: 5 }]);
                            } else {
                              setRoles(roles.filter(r => r.name !== role));
                            }
                          }}
                          className="accent-amber-500"
                        />
                        <span className="text-stone-300">{role}</span>
                      </label>
                      {existing && (
                        <div className="ml-5 space-y-3">
                          <Slider
                            value={existing.alignment}
                            onChange={(v) => setRoles(roles.map(r => r.name === role ? { ...r, alignment: v } : r))}
                            label={`Alignment: ${existing.alignment}/10`}
                          />
                          <Slider
                            value={existing.energyCost}
                            onChange={(v) => setRoles(roles.map(r => r.name === role ? { ...r, energyCost: v } : r))}
                            label={`Energy Cost: ${existing.energyCost}/10`}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Energy */}
      {session.currentStep === 4 && (
        <div className="space-y-6">
          <div>
            <h4 className="font-serif text-lg text-amber-300 mb-4">Energy Mapping</h4>
            <div className="space-y-6 bg-stone-900/30 border border-stone-800 rounded-lg p-4">
              <div>
                <p className="text-sm text-stone-300 mb-3">What DRAINS your energy?</p>
                <div className="flex flex-wrap gap-2">
                  {ENERGY_DRAINS.map(d => (
                    <ToggleChip
                      key={d}
                      label={d}
                      selected={energy.drains.includes(d)}
                      onChange={() => setEnergy(e => ({
                        ...e,
                        drains: e.drains.includes(d) ? e.drains.filter(x => x !== d) : [...e.drains, d]
                      }))}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-stone-300 mb-3">What ENERGIZES you?</p>
                <div className="flex flex-wrap gap-2">
                  {ENERGY_SOURCES.map(s => (
                    <ToggleChip
                      key={s}
                      label={s}
                      selected={energy.sources.includes(s)}
                      onChange={() => setEnergy(e => ({
                        ...e,
                        sources: e.sources.includes(s) ? e.sources.filter(x => x !== s) : [...e.sources, s]
                      }))}
                    />
                  ))}
                </div>
              </div>

              <Slider
                value={energy.overallBalance}
                onChange={(v) => setEnergy(e => ({ ...e, overallBalance: v }))}
                label="Overall Energy Balance"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 5: Audit Loading */}
      {session.currentStep === 5 && (
        <div className="text-center py-8">
          <p className="text-stone-400 mb-4">Analyzing your life architecture...</p>
          <div className="animate-spin h-8 w-8 border-4 border-amber-600/40 border-t-amber-500 rounded-full mx-auto"></div>
        </div>
      )}

      {/* Step 6: Audit Results */}
      {session.currentStep === 6 && session.audit && (
        <div className="space-y-4">
          <div className="bg-stone-900/50 border border-amber-700/30 rounded-lg p-4">
            <h4 className="font-semibold text-amber-300 mb-2">Value Gaps</h4>
            <ul className="text-stone-300 space-y-1 ml-3 list-disc">
              {session.audit.primaryValueGaps.map((gap, idx) => (
                <li key={idx}>{gap}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-950/40 border border-red-800/40 rounded-lg p-4">
              <h5 className="font-semibold text-red-300 mb-2">Energy Drains</h5>
              <ul className="text-red-200 space-y-1 text-xs ml-3 list-disc">
                {session.audit.energyDrains.map((drain, idx) => (
                  <li key={idx}>{drain}</li>
                ))}
              </ul>
            </div>
            <div className="bg-green-950/40 border border-green-800/40 rounded-lg p-4">
              <h5 className="font-semibold text-green-300 mb-2">Energy Sources</h5>
              <ul className="text-green-200 space-y-1 text-xs ml-3 list-disc">
                {session.audit.energySources.map((source, idx) => (
                  <li key={idx}>{source}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-stone-900/50 border border-stone-800/50 rounded-lg p-4">
            <h4 className="font-semibold text-stone-200 mb-2">Redesign Targets</h4>
            <ul className="text-stone-300 space-y-1 ml-3 list-disc">
              {session.audit.redesignTargets.map((target, idx) => (
                <li key={idx}>{target}</li>
              ))}
            </ul>
          </div>

          <div className="bg-stone-900/50 border border-amber-700/30 rounded-lg p-4">
            <p className="text-sm text-stone-300"><strong className="text-amber-300">Next step:</strong> Pick 1-3 redesign targets and implement over the next 2-4 weeks. Start with highest leverage, lowest friction changes.</p>
          </div>
        </div>
      )}

      {/* Step 7: Complete */}
      {session.currentStep === 7 && (
        <div className="text-center py-8 space-y-4">
          <div className="text-4xl">🏗️</div>
          <p className="text-lg font-serif font-bold text-amber-300">Architecture audited</p>
          <p className="text-stone-300">You now see the structural conditions that support or sabotage your growth. Small, strategic changes to environment, habits, and energy allocation will unlock your practice.</p>
          <button
            onClick={handleComplete}
            disabled={isSaving}
            className={`mt-6 px-6 py-3 min-h-[44px] bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isSaving ? 'Saving...' : 'Save & Complete'}
          </button>
        </div>
      )}
    </WizardFrame>
  );
});

LifeArchitectureWizard.displayName = 'LifeArchitectureWizard';
export default LifeArchitectureWizard;
