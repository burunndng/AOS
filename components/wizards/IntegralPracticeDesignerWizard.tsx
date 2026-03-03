/**
 * IntegralPracticeDesignerWizard.tsx
 *
 * Capstone meta-wizard for designing personalized integral practice plans.
 * Synthesizes insights from all other wizards to create a balanced 7-day plan.
 *
 * Mode Detection (based on InsightsContext count):
 * - <5 insights → 'prescription' (cold start, sliders + time select)
 * - 5-20 insights → 'collaborative' (AI analyzes insights, proposes + user toggles)
 * - >20 insights → 'self-directed' (user designs, AI challenges)
 *
 * Module: Meta (neutral stone-300/slate-300 accent)
 * mindToolType: 'Practice Designer'
 * localStorage keys:
 *   - Draft: 'aura-draft-practice-designer'
 *   - History: 'aura-practiceDesignerHistory'
 *   - Active plan: 'aura-currentPracticeDesign' (SEPARATE, not capped, overwrites each session)
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { z } from 'zod';
import { WizardFrame } from '../shared/WizardFrame';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { useInsightsContext } from '../../contexts/InsightsContext';
import { callGPTOssNitroJson } from '../../services/aiService';
import { generateInsightFromSession } from '../../services/insightGenerator';
import { StorageManager } from '../../.claude/lib/storageManager';
import { STORAGE_KEYS } from '../../.claude/lib/storageSchemas';
import { ModuleBalance, PracticeDesign, WizardInsight } from '../../services/ai/wizardSchemas';
import { moduleBalanceSchema, practiceDesignSchema, wizardInsightSchema } from '../../services/ai/wizardSchemas';
import type { IntegratedInsight } from '../../types';
import { Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { practices } from '../../constants';
import { WorldEngineIcon } from '../visualizations/SacredGeometryIcons';

// ============================================================================
// localStorage keys
// ============================================================================
const DRAFT_KEY = 'aura-draft-practice-designer';
const HISTORY_KEY = STORAGE_KEYS.PRACTICE_DESIGNER_HISTORY;
const ACTIVE_PLAN_KEY = STORAGE_KEYS.PRACTICE_DESIGNER_ACTIVE_PLAN;
const HISTORY_CAP = 75;

// ============================================================================
// Type definitions
// ============================================================================
export type DesignMode = 'prescription' | 'collaborative' | 'self-directed';
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface PracticeDesignerSession {
  id: string;
  date: string;

  // Step 1: Assessment
  mode: DesignMode;
  bodyScore?: number; // 1-5 for prescription
  mindScore?: number; // 1-5 for prescription
  shadowScore?: number; // 1-5 for prescription
  spiritScore?: number; // 1-5 for prescription
  weeklyMinutes: number; // 15, 30, 60, 120, or 180+
  moduleBalance?: ModuleBalance; // AI-computed for collaborative/self-directed

  // Step 2: Plan Generation
  generatedPlan?: PracticeDesign;
  customizedPlan?: PracticeDesign; // User modified version

  // Step 3: Commitment
  commitmentNotes: string;
  practicesToggled: Record<string, boolean>; // day-practice-index -> toggle state

  // Step 4: Completion
  insight?: IntegratedInsight;
  linkedInsightId?: string;
}

// ============================================================================
// Zod schemas
// ============================================================================
const dailyPracticeToggleSchema = z.record(z.string(), z.boolean());

interface AdherenceReview {
  lastPlanDate?: string;
  daysOld?: number;
  adherenceRate: number;
  checkedPractices: Record<string, boolean>;
}

// ============================================================================
// Helper: Detect design mode based on insights
// ============================================================================
function detectDesignMode(insightCount: number): DesignMode {
  if (insightCount < 5) return 'prescription';
  if (insightCount <= 20) return 'collaborative';
  return 'self-directed';
}

// ============================================================================
// Helper: Load adherence review if plan <7 days old
// ============================================================================
function loadAdherenceReview(): AdherenceReview | null {
  const activePlan = StorageManager.get(ACTIVE_PLAN_KEY);
  if (!activePlan || !activePlan.date) return null;

  const planDate = new Date(activePlan.date).getTime();
  const now = Date.now();
  const daysOld = (now - planDate) / (1000 * 60 * 60 * 24);

  if (daysOld > 7) return null; // Only show if <7 days old

  // Compute adherence from practicesToggled: ratio of completed (true) to total tracked practices
  const toggled: Record<string, boolean> = activePlan.practicesToggled ?? {};
  const toggledValues = Object.values(toggled);
  const adherenceRate =
    toggledValues.length > 0
      ? toggledValues.filter(Boolean).length / toggledValues.length
      : 0.5;

  return {
    lastPlanDate: activePlan.date,
    daysOld,
    adherenceRate,
    checkedPractices: {},
  };
}

// ============================================================================
// AI Functions
// ============================================================================

async function assessModuleBalance(
  insightsSummary: string,
  userScore?: { body: number; mind: number; shadow: number; spirit: number }
): Promise<ModuleBalance> {
  const prompt = `You are an integral practice designer. Analyze the user's insight history and assess module balance.

${insightsSummary || 'User has minimal insight history.'}

${userScore ? `Initial self-assessment: Body=${userScore.body}/5, Mind=${userScore.mind}/5, Shadow=${userScore.shadow}/5, Spirit=${userScore.spirit}/5` : ''}

Return normalized scores (0.0–1.0) for each module. Identify weakest and strongest, and any avoidance patterns.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "bodyScore": 0.65,
  "mindScore": 0.80,
  "shadowScore": 0.30,
  "spiritScore": 0.55,
  "weakestModule": "shadow",
  "strongestModule": "mind",
  "avoidancePattern": "Shadow work avoided for 3 consecutive weeks"
}
Note: omit avoidancePattern if no clear pattern is present.`;

  return callGPTOssNitroJson<ModuleBalance>(
    'ModuleBalance',
    prompt,
    moduleBalanceSchema,
  );
}

async function generatePracticeDesign(
  balance: ModuleBalance,
  weeklyMinutes: number,
  mode: DesignMode,
  insightsSummary?: string,
  adherenceHistory?: AdherenceReview
): Promise<PracticeDesign> {
  // Build wizard list from practices (single source of truth for module membership)
  const wizardList = [
    ...(practices.mind ?? []).map(p => `${p.id} (mind)`),
    ...(practices.body ?? []).map(p => `${p.id} (body)`),
    ...(practices.shadow ?? []).map(p => `${p.id} (shadow)`),
    ...(practices.spirit ?? []).map(p => `${p.id} (spirit)`),
  ].join(', ');

  const prompt = `You are an integral practice designer. Create a 7-day practice plan that balances Body, Mind, Shadow, and Spirit.

Module Balance:
- Body: ${(balance.bodyScore * 100).toFixed(0)}%
- Mind: ${(balance.mindScore * 100).toFixed(0)}%
- Shadow: ${(balance.shadowScore * 100).toFixed(0)}%
- Spirit: ${(balance.spiritScore * 100).toFixed(0)}%

Weakest: ${balance.weakestModule}, Strongest: ${balance.strongestModule}
${balance.avoidancePattern ? `Avoidance Pattern: ${balance.avoidancePattern}` : ''}

Weekly Time Available: ${weeklyMinutes} minutes
Design Mode: ${mode}
${insightsSummary ? `Recent Insights Context: ${insightsSummary}` : ''}
${adherenceHistory ? `Previous Plan Adherence: ${(adherenceHistory.adherenceRate * 100).toFixed(0)}%` : ''}

Available Wizard IDs (use exact IDs from this list for wizardType):
${wizardList}

Design a 7-day plan where each day has practices from different modules. Distribute ${weeklyMinutes} minutes across the week.

For each practice, wizardType MUST be an exact ID from the list above (e.g. shadow-journaling, not "Shadow Journaling").
Include a challenge to the user if they seem to be avoiding shadow or difficult work.

For specificFocus: use the user's OWN language and phrases from their insight history — never translate to clinical or spiritual vocabulary. Each specificFocus must be 1-2 sentences that reference something concrete from their history. If there is no insight history, write a general but evocative focus prompt appropriate to the practice type.

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "weeklyPlan": [
    { "day": "monday", "practices": [{ "wizardType": "shadow-journaling", "duration": 30, "module": "shadow", "specificFocus": "Explore the anger you described as 'the cold wall' — what part of you is maintaining it?" }] },
    { "day": "tuesday", "practices": [{ "wizardType": "somatic-awareness", "duration": 20, "module": "body", "specificFocus": "Notice where you hold the 'tightness' you mentioned — chest or jaw. Stay with it for 5 minutes without trying to change it." }] },
    { "day": "wednesday", "practices": [] },
    { "day": "thursday", "practices": [{ "wizardType": "meditation", "duration": 25, "module": "spirit", "specificFocus": "Sit with the 'groundlessness' you described. Let it be the practice rather than something to fix." }] },
    { "day": "friday", "practices": [{ "wizardType": "polarity-mapper", "duration": 20, "module": "mind", "specificFocus": "Map the polarity between your 'need for control' and 'fear of stagnation' you named last week." }] },
    { "day": "saturday", "practices": [] },
    { "day": "sunday", "practices": [{ "wizardType": "shadow-journaling", "duration": 20, "module": "shadow", "specificFocus": "Revisit Monday's journal. What did you notice in your body as you wrote?" }] }
  ],
  "totalWeeklyMinutes": 115,
  "challengeToUser": "You have avoided shadow work for 3 weeks. What are you protecting yourself from seeing?",
  "adherenceStrategy": "Stack your Monday shadow-journaling directly after your morning coffee before checking email — anchor it to an existing habit."
}
Note: omit challengeToUser if the user is not avoiding difficult work.`;

  return callGPTOssNitroJson<PracticeDesign>(
    'PracticeDesign',
    prompt,
    practiceDesignSchema,
  );
}

async function generateInsightFromDesign(
  session: PracticeDesignerSession,
  userId: string
): Promise<IntegratedInsight> {
  const sessionReport = `
Practice Plan Generated:
- Mode: ${session.mode}
- Weekly Minutes: ${session.weeklyMinutes}
- Module Balance: Body=${session.moduleBalance?.bodyScore || 'N/A'}, Mind=${session.moduleBalance?.mindScore || 'N/A'}, Shadow=${session.moduleBalance?.shadowScore || 'N/A'}, Spirit=${session.moduleBalance?.spiritScore || 'N/A'}
- Plan Days: ${session.generatedPlan?.weeklyPlan.length || 0}
- Total Weekly Minutes: ${session.generatedPlan?.totalWeeklyMinutes || 0}
${session.generatedPlan?.challengeToUser ? `- Challenge: ${session.generatedPlan.challengeToUser}` : ''}
`;

  const sessionSummary = `User designed a ${session.mode} integral practice plan for ${session.weeklyMinutes} minutes per week, targeting module balance.`;

  return generateInsightFromSession({
    wizardType: 'Practice Designer',
    sessionId: session.id,
    sessionName: 'Integral Practice Design',
    sessionReport,
    sessionSummary,
    userId: userId,
    availablePractices: [
      ...(practices.body ?? []).map(p => ({ id: p.id, name: p.name, category: 'body' })),
      ...(practices.mind ?? []).map(p => ({ id: p.id, name: p.name, category: 'mind' })),
      ...(practices.shadow ?? []).map(p => ({ id: p.id, name: p.name, category: 'shadow' })),
      ...(practices.spirit ?? []).map(p => ({ id: p.id, name: p.name, category: 'spirit' })),
    ],
  });
}

// ============================================================================
// Balance Radar (inline SVG, no D3)
// ============================================================================
interface BalanceRadarProps {
  bodyScore: number;
  mindScore: number;
  shadowScore: number;
  spiritScore: number;
  size?: number;
}

function BalanceRadar({ bodyScore, mindScore, shadowScore, spiritScore, size = 180 }: BalanceRadarProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size / 2) * 0.8;

  const axes = [
    { label: 'Spirit', score: spiritScore, angle: -90, color: '#2dd4bf' },
    { label: 'Mind',   score: mindScore,   angle: 0,   color: '#f59e0b' },
    { label: 'Body',   score: bodyScore,   angle: 90,  color: '#10b981' },
    { label: 'Shadow', score: shadowScore, angle: 180, color: '#a855f7' },
  ];

  function toXY(angle: number, dist: number) {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + dist * Math.cos(rad), y: cy + dist * Math.sin(rad) };
  }

  const rings = [0.25, 0.5, 0.75, 1.0];

  function ringPoints(ratio: number) {
    return axes.map(a => { const pt = toXY(a.angle, r * ratio); return `${pt.x},${pt.y}`; }).join(' ');
  }

  const scorePoints = axes.map(a => { const pt = toXY(a.angle, r * Math.max(0.05, a.score)); return `${pt.x},${pt.y}`; }).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {rings.map(ratio => (
        <polygon key={ratio} points={ringPoints(ratio)} fill="none" stroke="rgb(71 85 105 / 0.5)" strokeWidth={0.5} />
      ))}
      {axes.map(a => {
        const end = toXY(a.angle, r);
        return <line key={a.label} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="rgb(71 85 105 / 0.7)" strokeWidth={0.5} />;
      })}
      <polygon points={scorePoints} fill="rgb(45 212 191 / 0.15)" stroke="rgb(45 212 191 / 0.6)" strokeWidth={1.5} />
      {axes.map(a => {
        const dot = toXY(a.angle, r * Math.max(0.05, a.score));
        const labelPt = toXY(a.angle, r * 1.22);
        return (
          <g key={a.label}>
            <circle cx={dot.x} cy={dot.y} r={3} fill={a.color} />
            <text x={labelPt.x} y={labelPt.y} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill={a.color} fontFamily="sans-serif">{a.label}</text>
            <text x={labelPt.x} y={labelPt.y + 11} textAnchor="middle" dominantBaseline="middle" fontSize={8} fill="rgb(148 163 184)" fontFamily="sans-serif">{Math.round(a.score * 100)}%</text>
          </g>
        );
      })}
    </svg>
  );
}

// ============================================================================
// Component
// ============================================================================

interface IntegralPracticeDesignerWizardProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

const IntegralPracticeDesignerWizard: React.FC<IntegralPracticeDesignerWizardProps> = ({
  isOpen,
  onClose,
  userId,
}) => {
  const { integratedInsights, setIntegratedInsights } = useInsightsContext();
  const [draft, updateDraft, , clearDraft] = useWizardDraft<PracticeDesignerSession>(
    DRAFT_KEY,
    {
      id: `practice-designer-${Date.now()}`,
      date: new Date().toISOString(),
      mode: detectDesignMode(integratedInsights.length),
      weeklyMinutes: 60,
      // Default slider scores so prescription validation doesn't always fail
      bodyScore: 3,
      mindScore: 3,
      shadowScore: 3,
      spiritScore: 3,
      commitmentNotes: '',
      practicesToggled: {},
    }
  );

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [adherenceReview, setAdherenceReview] = useState<AdherenceReview | null>(null);

  // Load adherence review on mount
  useEffect(() => {
    const review = loadAdherenceReview();
    setAdherenceReview(review);
  }, []);

  // Build insights summary for AI
  const insightsSummary = useMemo(() => {
    if (integratedInsights.length === 0) return '';
    return integratedInsights
      .slice(0, 5)
      .map(i => `${i.mindToolType}: ${i.detectedPattern}`)
      .join('\n');
  }, [integratedInsights]);

  // Step 1: Assessment
  const handleAssessment = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (draft.mode === 'prescription') {
        // Prescription: use slider values directly
        if (!draft.bodyScore || !draft.mindScore || !draft.shadowScore || !draft.spiritScore) {
          setError('Please set all module scores');
          setIsLoading(false);
          return;
        }
        const balance: ModuleBalance = {
          bodyScore: draft.bodyScore / 5,
          mindScore: draft.mindScore / 5,
          shadowScore: draft.shadowScore / 5,
          spiritScore: draft.spiritScore / 5,
          weakestModule: 'shadow', // Placeholder
          strongestModule: 'body', // Placeholder
        };
        updateDraft({ moduleBalance: balance });
      } else {
        // Collaborative/Self-directed: AI analyzes insights
        const balance = await assessModuleBalance(insightsSummary, draft.bodyScore ? {
          body: draft.bodyScore,
          mind: draft.mindScore || 3,
          shadow: draft.shadowScore || 3,
          spirit: draft.spiritScore || 3,
        } : undefined);
        updateDraft({ moduleBalance: balance });
      }
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assessment failed');
    } finally {
      setIsLoading(false);
    }
  }, [draft, updateDraft, insightsSummary]);

  // Step 2: Plan Generation
  const handlePlanGeneration = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!draft.moduleBalance) {
        setError('Module balance not assessed');
        setIsLoading(false);
        return;
      }
      const plan = await generatePracticeDesign(
        draft.moduleBalance,
        draft.weeklyMinutes,
        draft.mode,
        insightsSummary,
        adherenceReview
      );
      updateDraft({ generatedPlan: plan });
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Plan generation failed');
    } finally {
      setIsLoading(false);
    }
  }, [draft, updateDraft, insightsSummary, adherenceReview]);

  // Step 3: Commitment
  const handleCommitment = useCallback(() => {
    if (!draft.commitmentNotes.trim()) {
      setError('Please write a commitment note');
      return;
    }
    setStep(4);
  }, [draft.commitmentNotes]);

  // Step 4: Completion
  const handleCompletion = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Generate insight
      const insight = await generateInsightFromDesign(draft, userId);
      updateDraft({ insight, linkedInsightId: insight.id });

      // Save to integrated insights
      setIntegratedInsights(prev => [insight, ...prev]);

      // Save active plan (separate, not capped)
      const activePlan = {
        ...draft,
        ...draft.generatedPlan,
        date: new Date().toISOString(),
        id: draft.id,
      };
      StorageManager.setUntyped(ACTIVE_PLAN_KEY, activePlan);

      // Save to history (capped)
      const history = StorageManager.get(HISTORY_KEY) || [];
      const updated = [draft, ...history].slice(0, HISTORY_CAP);
      StorageManager.set(HISTORY_KEY, updated);

      // Clear draft and show success screen (don't close immediately)
      clearDraft();
      setIsComplete(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Completion failed');
    } finally {
      setIsLoading(false);
    }
  }, [draft, updateDraft, setIntegratedInsights, clearDraft, onClose]);

  // Render Step 1: Assessment
  const renderAssessment = () => {
    const liveBody = draft.mode === 'prescription' ? (draft.bodyScore || 3) / 5 : draft.moduleBalance?.bodyScore ?? 0.5;
    const liveMind = draft.mode === 'prescription' ? (draft.mindScore || 3) / 5 : draft.moduleBalance?.mindScore ?? 0.5;
    const liveShadow = draft.mode === 'prescription' ? (draft.shadowScore || 3) / 5 : draft.moduleBalance?.shadowScore ?? 0.5;
    const liveSpirit = draft.mode === 'prescription' ? (draft.spiritScore || 3) / 5 : draft.moduleBalance?.spiritScore ?? 0.5;

    return (
      <div className="space-y-6">
        <div className="flex justify-center mb-2">
          <BalanceRadar
            bodyScore={liveBody}
            mindScore={liveMind}
            shadowScore={liveShadow}
            spiritScore={liveSpirit}
            size={160}
          />
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
          <h3 className="font-bold text-slate-200 mb-1 text-sm">Design Mode: <span className="capitalize text-teal-400">{draft.mode}</span></h3>
          <p className="text-xs text-slate-400">
            {draft.mode === 'prescription' && 'Adjust sliders to reflect where you want to focus. The radar updates live.'}
            {draft.mode === 'collaborative' && 'AI will analyze your insight history to map your current balance.'}
            {draft.mode === 'self-directed' && 'You have rich insight history. Design your own balance; AI will challenge it.'}
          </p>
        </div>

        {draft.mode === 'prescription' && (
          <div className="space-y-3">
            {(
              [
                { key: 'bodyScore' as const, label: 'Body', color: 'text-emerald-400' },
                { key: 'mindScore' as const, label: 'Mind', color: 'text-amber-400' },
                { key: 'shadowScore' as const, label: 'Shadow', color: 'text-purple-400' },
                { key: 'spiritScore' as const, label: 'Spirit', color: 'text-teal-400' },
              ]
            ).map(({ key, label, color }) => (
              <div key={key}>
                <label className={`block text-xs font-medium mb-1 ${color}`}>
                  {label}: {draft[key] || 3}/5
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={draft[key] || 3}
                  onChange={e => updateDraft({ [key]: parseInt(e.target.value) } as Partial<PracticeDesignerSession>)}
                  className="w-full accent-teal-400"
                />
              </div>
            ))}
          </div>
        )}

        <div>
          <label className="block text-xs text-slate-300 mb-1 font-medium">Weekly Time Commitment</label>
          <select
            value={draft.weeklyMinutes}
            onChange={e => updateDraft({ weeklyMinutes: parseInt(e.target.value) })}
            className="w-full px-3 py-2 bg-slate-700 text-slate-100 rounded-lg border border-slate-600 text-sm"
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">60 minutes (1 hour)</option>
            <option value="120">120 minutes (2 hours)</option>
            <option value="180">180+ minutes (3+ hours)</option>
          </select>
        </div>
      </div>
    );
  };

  // Helper: Get practice name from ID
  function getPracticeName(wizardType: string): string {
    const all = [
      ...(practices.body ?? []),
      ...(practices.mind ?? []),
      ...(practices.shadow ?? []),
      ...(practices.spirit ?? []),
    ];
    return all.find(p => p.id === wizardType)?.name ?? wizardType;
  }

  // Render Step 2: Plan Generation
  const renderPlanGeneration = () => {
    const moduleColors: Record<string, { bg: string; border: string; badge: string; text: string }> = {
      body:   { bg: 'bg-emerald-900/20', border: 'border-emerald-800/50', badge: 'bg-emerald-700 text-emerald-100', text: 'text-emerald-300' },
      mind:   { bg: 'bg-amber-900/20',   border: 'border-amber-800/50',   badge: 'bg-amber-700 text-amber-100',   text: 'text-amber-300'   },
      shadow: { bg: 'bg-purple-900/20',  border: 'border-purple-800/50',  badge: 'bg-purple-700 text-purple-100', text: 'text-purple-300'  },
      spirit: { bg: 'bg-teal-900/20',    border: 'border-teal-800/50',    badge: 'bg-teal-700 text-teal-100',     text: 'text-teal-300'    },
    };

    if (!draft.generatedPlan) {
      return <p className="text-slate-400 text-sm text-center py-8">Generating your plan...</p>;
    }

    const { weeklyPlan, challengeToUser, adherenceStrategy } = draft.generatedPlan;
    const balance = draft.moduleBalance;

    return (
      <div className="space-y-4">
        {balance && (
          <div className="flex flex-col items-center gap-1">
            <BalanceRadar
              bodyScore={balance.bodyScore}
              mindScore={balance.mindScore}
              shadowScore={balance.shadowScore}
              spiritScore={balance.spiritScore}
              size={140}
            />
            {balance.avoidancePattern && (
              <p className="text-xs text-slate-500 italic text-center max-w-xs">{balance.avoidancePattern}</p>
            )}
          </div>
        )}

        {challengeToUser && (
          <div className="bg-rose-900/20 border border-rose-700/50 rounded-lg p-3">
            <p className="text-xs font-semibold text-rose-400 uppercase tracking-wide mb-1">Challenge</p>
            <p className="text-sm text-rose-200 leading-relaxed">{challengeToUser}</p>
          </div>
        )}

        <div className="space-y-2">
          {weeklyPlan.map((day, idx) => (
            <div key={idx} className="border border-slate-700/50 rounded-lg overflow-hidden">
              <div className="bg-slate-800/60 px-3 py-2">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-widest capitalize">{day.day}</h4>
              </div>
              {day.practices.length === 0 ? (
                <p className="px-3 py-2 text-xs text-slate-600 italic">Rest day</p>
              ) : (
                <div className="divide-y divide-slate-800/50">
                  {day.practices.map((p, pidx) => {
                    const colors = moduleColors[p.module] ?? moduleColors.spirit;
                    return (
                      <div key={pidx} className={`px-3 py-2 ${colors.bg}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-0.5 rounded font-semibold ${colors.badge}`}>{p.module}</span>
                          <span className="text-sm font-medium text-slate-200">{getPracticeName(p.wizardType)}</span>
                          <span className="ml-auto text-xs text-slate-500">{p.duration}m</span>
                        </div>
                        {p.specificFocus && (
                          <p className={`text-xs italic leading-relaxed ${colors.text}`}>{p.specificFocus}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {adherenceStrategy && (
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Adherence Strategy</p>
            <p className="text-xs text-slate-400 leading-relaxed">{adherenceStrategy}</p>
          </div>
        )}
      </div>
    );
  };

  // Render Step 3: Commitment
  const renderCommitment = () => (
    <div className="space-y-4">
      {adherenceReview && (
        <div className="bg-teal-900/30 border border-teal-700 rounded-lg p-3">
          <p className="text-sm text-teal-200 mb-2">
            Your previous plan is {adherenceReview.daysOld?.toFixed(0)} days old with {(adherenceReview.adherenceRate * 100).toFixed(0)}% adherence.
          </p>
          <p className="text-xs text-teal-300">Consider what worked and what didn't in your commitment.</p>
        </div>
      )}
      <div>
        <label className="block text-sm text-slate-300 mb-2">Your Commitment</label>
        <textarea
          value={draft.commitmentNotes}
          onChange={e => updateDraft({ commitmentNotes: e.target.value })}
          placeholder="Why are you committing to this plan? What will make it work?"
          className="w-full px-3 py-2 bg-slate-700 text-slate-100 rounded-lg border border-slate-600 text-sm"
          rows={4}
        />
      </div>
    </div>
  );

  // Render Step 4: Activation (commitment review before generating insight)
  const renderCompletion = () => {
    const plan = draft.generatedPlan;
    const balance = draft.moduleBalance;
    const activeDays = plan?.weeklyPlan.filter(d => d.practices.length > 0).length ?? 0;

    return (
      <div className="space-y-5 text-center">
        <WorldEngineIcon className="w-14 h-14 mx-auto text-teal-400" />
        <h3 className="text-lg font-serif font-bold text-slate-200">Activate Your Plan</h3>

        {plan && (
          <div className="grid grid-cols-2 gap-2 text-left">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Active Days</p>
              <p className="text-xl font-bold text-slate-200">{activeDays}<span className="text-sm font-normal text-slate-400"> / 7</span></p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Weekly Minutes</p>
              <p className="text-xl font-bold text-slate-200">{plan.totalWeeklyMinutes}</p>
            </div>
            {balance && (
              <>
                <div className="bg-purple-900/20 border border-purple-800/40 rounded-lg p-3">
                  <p className="text-xs text-purple-400 uppercase tracking-wide mb-1">Shadow</p>
                  <p className="text-lg font-bold text-slate-200">{Math.round(balance.shadowScore * 100)}%</p>
                </div>
                <div className="bg-emerald-900/20 border border-emerald-800/40 rounded-lg p-3">
                  <p className="text-xs text-emerald-400 uppercase tracking-wide mb-1">Body</p>
                  <p className="text-lg font-bold text-slate-200">{Math.round(balance.bodyScore * 100)}%</p>
                </div>
              </>
            )}
          </div>
        )}

        <p className="text-xs text-slate-500 leading-relaxed">
          Activating saves this plan to your Intelligence Hub and starts your 7-day cycle.
        </p>
      </div>
    );
  };

  // Completion success screen shown after insight generation
  if (isComplete) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-8 flex flex-col items-center gap-6 text-center">
          <CheckCircle className="w-16 h-16 text-emerald-500" />
          <div>
            <h3 className="text-xl font-bold text-slate-200 mb-2">Plan Activated</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your {draft.weeklyMinutes}-minute weekly practice plan has been saved. An integrated insight has been added to your Intelligence Hub.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-medium rounded-lg transition-colors min-h-[44px]"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const nextButtonLabels: Record<number, string> = {
    1: 'Assess Balance',
    2: 'Generate Plan',
    3: 'Review Plan',
    4: 'Activate Plan',
  };

  return (
    <WizardFrame
      title="Integral Practice Designer"
      currentStep={step}
      totalSteps={4}
      isLoading={isLoading}
      showBackButton={step > 1}
      nextButtonText={nextButtonLabels[step] ?? 'Next'}
      onClose={() => {
        clearDraft();
        onClose();
      }}
      onBack={() => setStep(Math.max(1, step - 1))}
      onNext={() => {
        if (step === 1) handleAssessment();
        else if (step === 2) handlePlanGeneration();
        else if (step === 3) handleCommitment();
        else if (step === 4) handleCompletion();
      }}
      accentColor="teal"
    >
      {error && (
        <div className="bg-rose-900/30 border border-rose-700 rounded-lg p-3 mb-4 flex gap-2">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <p className="text-sm text-rose-200">{error}</p>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      )}

      {!isLoading && step === 1 && renderAssessment()}
      {!isLoading && step === 2 && renderPlanGeneration()}
      {!isLoading && step === 3 && renderCommitment()}
      {!isLoading && step === 4 && renderCompletion()}
    </WizardFrame>
  );
};

export default IntegralPracticeDesignerWizard;
