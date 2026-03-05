import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import type { PolyvagalDraft, PolyvagalSession } from '../../types';
import type { NervousSystemState } from '../../data/polyvagalInterventions';
import {
  INTERVENTIONS_BY_STATE, STATE_MARKERS,
  DORSAL_INTERVENTIONS, SYMPATHETIC_INTERVENTIONS, VENTRAL_ANCHORS,
} from '../../data/polyvagalInterventions';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { wizardSessionService } from '../../services/wizardSessionService';
import { detectCrisisLevel } from '../../utils/crisisDetection';
import { WizardFrame } from '../shared/WizardFrame';
import SafetyBanner from '../shared/SafetyBanner.tsx';
import { AutonomicLadder } from '../visualizations/AutonomicLadder';
import { useWizardDraft } from '../../hooks/useWizardDraft';

// ── Step machine ──────────────────────────────────────────────────────────────
type Step =
  | 'ONBOARDING'
  | 'ASSESSMENT'
  | 'AI_CO_REGULATION'
  | 'INTERVENTION_SELECT'
  | 'INTERVENTION_GUIDE'
  | 'REGULATION_CHECK'
  | 'VENTRAL_ANCHOR'
  | 'COMPLETE';

const STEP_ORDER: Step[] = [
  'ONBOARDING', 'ASSESSMENT', 'AI_CO_REGULATION',
  'INTERVENTION_SELECT', 'INTERVENTION_GUIDE',
  'REGULATION_CHECK', 'VENTRAL_ANCHOR', 'COMPLETE',
];

// ── AI schema (inline — body wizards don't use wizardSchemas.ts) ───────────────
const CoRegulationSchema = z.object({
  coRegulatingScript: z.string(),
  suggestedIntervention: z.string(),
  toneNote: z.string(),
});

// ── Draft initial state ───────────────────────────────────────────────────────
const INITIAL_DRAFT: PolyvagalDraft = {
  state: 'unknown',
  bodyScore: 0.5,
  mobilizationScore: 0.5,
  selfReport: '',
  interventionId: null,
  interventionCompleted: false,
  ventralAnchor: '',
  sessionNotes: '',
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  handoffWizard?: string; // slug of wizard to show on regulation success
}

export default function PolyvagalWizard({ isOpen, onClose, userId, handoffWizard }: Props) {
  const [step, setStep] = useState<Step>('ONBOARDING');
  const [draft, updateDraft, , clearDraft] = useWizardDraft<PolyvagalDraft>('aura-draft-polyvagal', INITIAL_DRAFT);
  const [aiScript, setAiScript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [crisisLevel, setCrisisLevel] = useState<'none' | 'concern' | 'high'>('none');
  const [traversalLevel, setTraversalLevel] = useState<'dorsal' | 'sympathetic' | 'ventral'>('ventral');

  // Derive state from scores
  const derivedState: NervousSystemState = (() => {
    if (draft.bodyScore < 0.35 && draft.mobilizationScore < 0.35) return 'dorsal';
    if (draft.mobilizationScore > 0.55) return 'sympathetic';
    return 'ventral';
  })();

  // Interventions respecting traversal order
  const availableInterventions = (() => {
    if (traversalLevel === 'dorsal') return DORSAL_INTERVENTIONS;
    if (traversalLevel === 'sympathetic') return SYMPATHETIC_INTERVENTIONS;
    return VENTRAL_ANCHORS;
  })();

  const goNext = useCallback(() => {
    setStep(prev => {
      const idx = STEP_ORDER.indexOf(prev);
      return STEP_ORDER[idx + 1] ?? prev;
    });
  }, []);

  // On assessment complete: set traversal level + request AI co-regulation script
  const onAssessmentComplete = useCallback(async () => {
    // Crisis check on self-report
    if (draft.selfReport) {
      const level = detectCrisisLevel(draft.selfReport);
      setCrisisLevel(level);
      if (level === 'high') return; // block — show SafetyBanner
    }

    setTraversalLevel(derivedState === 'dorsal' ? 'dorsal' : derivedState === 'sympathetic' ? 'sympathetic' : 'ventral');
    setIsLoading(true);
    try {
      const prompt = `You are a somatic experiencing practitioner. The user is in a ${derivedState} nervous system state.
Their words: "${draft.selfReport || 'no words provided'}"

Generate a brief co-regulating response using ONLY bottom-up, sensory language.
Do NOT ask "Why are you feeling this way?" — no analysis.
Use the user's own words and register. Do not translate to clinical vocabulary.
Suggest one specific intervention from: ${availableInterventions.map(i => i.id).join(', ')}

CRITICAL: Respond with ONLY valid JSON (no markdown, no explanation):
{
  "coRegulatingScript": "I'm right here with you. I notice you mentioned...",
  "suggestedIntervention": "physiological-sigh",
  "toneNote": "Keep voice slow, low, and steady"
}`;
      const result = await callGrokThenAIJson('polyvagal-co-regulation', prompt, undefined, CoRegulationSchema);
      setAiScript(result.coRegulatingScript);
      if (result.suggestedIntervention) updateDraft({ interventionId: result.suggestedIntervention });
    } catch {
      // Static fallback — never crashes
      setAiScript("I'm right here with you. Let's take one breath together, slowly, at whatever pace feels right for your body.");
    } finally {
      setIsLoading(false);
    }
    goNext();
  }, [draft, derivedState, availableInterventions, goNext, updateDraft]);

  const onInterventionComplete = useCallback(() => {
    updateDraft({ interventionCompleted: true });
    goNext();
  }, [updateDraft, goNext]);

  // Check if regulated after intervention
  const onRegulationCheck = useCallback((nowVentral: boolean) => {
    if (nowVentral) {
      // If came from dorsal, move up to sympathetic level next if needed
      if (traversalLevel === 'dorsal') {
        setTraversalLevel('sympathetic');
        setStep('INTERVENTION_SELECT'); // another round
      } else {
        setStep('VENTRAL_ANCHOR');
      }
    }
    // If not regulated: stay on REGULATION_CHECK — "save & pause" shown
  }, [traversalLevel]);

  const onSaveAndPause = useCallback(async () => {
    const session: PolyvagalSession = {
      id: uuidv4(),
      userId,
      createdAt: new Date().toISOString(),
      assessment: {
        bodyScore: draft.bodyScore,
        mobilizationScore: draft.mobilizationScore,
        derivedState: derivedState,
        selfReport: draft.selfReport,
        timestamp: new Date().toISOString(),
      },
      interventionId: draft.interventionId,
      interventionCompleted: draft.interventionCompleted,
      ventralAnchor: draft.ventralAnchor,
      sessionNotes: draft.sessionNotes,
      regulatedAt: null,
      handoffWizard: handoffWizard ?? null,
    };
    if (userId) {
      await wizardSessionService.saveSession({
        sessionId: session.id,
        userId,
        type: 'Polyvagal Trainer',
        content: session,
      });
    }
    clearDraft();
    onClose();
  }, [draft, derivedState, userId, handoffWizard, clearDraft, onClose]);

  if (!isOpen) return null;

  return (
    <WizardFrame
      title="Nervous System Check-In"
      currentStep={STEP_ORDER.indexOf(step) + 1}
      totalSteps={STEP_ORDER.length}
      onClose={onClose}
      accentColor="emerald"
    >
      <SafetyBanner crisisLevel={crisisLevel} />

      {step === 'ONBOARDING' && (
        <div className="space-y-4">
          <p className="font-serif text-lg text-stone-200">Before inner work — a body check.</p>
          <p className="text-sm text-stone-400">
            The quality of cognitive and shadow work depends on your nervous system state. This tool helps you locate where you are,
            and guides you back to a state of safety and connection if needed.
          </p>
          <button onClick={goNext} className="btn-primary w-full">Begin Check-In</button>
        </div>
      )}

      {step === 'ASSESSMENT' && (
        <div className="space-y-6">
          <p className="font-serif text-base text-stone-200">Where are you right now?</p>
          <p className="text-xs text-stone-400 italic">Select the zone that best matches your body — not your thoughts.</p>
          <AutonomicLadder
            value={draft.state !== 'unknown' ? draft.state : 'unknown'}
            onChange={s => updateDraft({ state: s as PolyvagalDraft['state'] })}
          />
          <label className="block">
            <span className="text-xs text-stone-400">In your own words (optional):</span>
            <textarea
              className="mt-1 w-full bg-stone-900 border border-stone-700 rounded p-2 text-sm text-stone-200 min-h-[60px]"
              value={draft.selfReport}
              onChange={e => updateDraft({ selfReport: e.target.value })}
              placeholder="What do you notice in your body right now?"
            />
          </label>
          <button
            onClick={onAssessmentComplete}
            disabled={draft.state === 'unknown' || isLoading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {isLoading ? 'Checking in...' : 'Continue'}
          </button>
        </div>
      )}

      {step === 'AI_CO_REGULATION' && (
        <div className="space-y-4">
          <p className="font-serif text-base text-stone-200 italic">"{aiScript}"</p>
          <p className="text-xs text-stone-500 mt-2">— Somatic Guide</p>
          <button onClick={goNext} className="btn-primary w-full mt-4">I'm ready for an exercise</button>
        </div>
      )}

      {step === 'INTERVENTION_SELECT' && (
        <div className="space-y-3">
          <p className="font-serif text-sm text-stone-300">Choose a regulation practice:</p>
          {availableInterventions.map(iv => (
            <button
              key={iv.id}
              onClick={() => { updateDraft({ interventionId: iv.id }); goNext(); }}
              className={`w-full text-left border rounded-lg p-3 transition-all ${
                draft.interventionId === iv.id
                  ? 'border-emerald-500 bg-emerald-900/30'
                  : 'border-stone-700 bg-stone-900/50 hover:border-stone-500'
              }`}
            >
              <p className="text-sm font-medium text-stone-200">{iv.name}</p>
              <p className="text-xs text-stone-400 mt-0.5">{iv.duration} · {iv.description}</p>
              <p className="text-xs text-emerald-400/70 mt-1 italic">"{iv.somatic_cue}"</p>
            </button>
          ))}
        </div>
      )}

      {step === 'INTERVENTION_GUIDE' && (() => {
        const iv = availableInterventions.find(i => i.id === draft.interventionId) ?? availableInterventions[0];
        return (
          <div className="space-y-4">
            <p className="font-serif text-base text-stone-200">{iv.name}</p>
            <ol className="space-y-3">
              {iv.steps.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-stone-300">
                  <span className="text-emerald-500 font-bold shrink-0">{i + 1}.</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <button onClick={onInterventionComplete} className="btn-primary w-full mt-4">
              I completed this
            </button>
          </div>
        );
      })()}

      {step === 'REGULATION_CHECK' && (
        <div className="space-y-4">
          <p className="font-serif text-base text-stone-200">How do you feel now?</p>
          <button onClick={() => onRegulationCheck(true)} className="btn-primary w-full">
            Noticeably more settled — continue
          </button>
          <button onClick={() => onRegulationCheck(false)} className="w-full text-sm text-stone-400 underline">
            Still activated — try another exercise
          </button>
          <div className="flex gap-2 mt-2">
            <button onClick={onSaveAndPause} className="flex-1 text-xs text-stone-500 border border-stone-700 rounded p-2">
              Save &amp; pause for today
            </button>
            <button onClick={goNext} className="flex-1 text-xs text-stone-500 border border-stone-700 rounded p-2">
              Proceed anyway (go gently)
            </button>
          </div>
        </div>
      )}

      {step === 'VENTRAL_ANCHOR' && (
        <div className="space-y-4">
          <p className="font-serif text-base text-stone-200">Establish a Ventral Anchor</p>
          <p className="text-sm text-stone-400">
            Before you go — locate and name the felt sense of safety in your body.
            This becomes your somatic reference point.
          </p>
          <textarea
            className="w-full bg-stone-900 border border-stone-700 rounded p-2 text-sm text-stone-200 min-h-[80px]"
            value={draft.ventralAnchor}
            onChange={e => updateDraft({ ventralAnchor: e.target.value })}
            placeholder='e.g. "warmth in my chest", "ease behind my eyes", "weight in my feet"'
          />
          <button onClick={goNext} disabled={!draft.ventralAnchor} className="btn-primary w-full disabled:opacity-50">
            I have my anchor
          </button>
        </div>
      )}

      {step === 'COMPLETE' && (
        <div className="space-y-4 text-center">
          <p className="font-serif text-lg text-emerald-300">Ventral Vagal — Safe &amp; Connected</p>
          <p className="text-sm text-stone-400">
            Your nervous system is now more available for inner work.
            {handoffWizard && ' Returning you to your practice.'}
          </p>
          <button onClick={onSaveAndPause} className="btn-primary w-full">
            {handoffWizard ? 'Continue to Practice' : 'Complete Session'}
          </button>
        </div>
      )}
    </WizardFrame>
  );
}
