import React, { useState, useCallback, useEffect } from 'react';
import { z } from 'zod';
import { WizardFrame } from '../shared/WizardFrame';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import type { QuantifiedSelfSession, QuantifiedSelfDraft } from '../../types';
import { PulseMatrixIcon } from '../visualizations/SacredGeometryIcons';

// ─── Types ────────────────────────────────────────────────────────
type WizardStep =
  | 'BODY_CHECKING'
  | 'BODY_BEING'
  | 'CULTURAL_INTRO'
  | 'STANCE_VESSEL'
  | 'STANCE_MACHINE'
  | 'STANCE_CONSTRUCT'
  | 'STANCE_HOME'
  | 'PROFILE_REVEAL'
  | 'PROFILE_INTERPRETATION'
  | 'HIGHEST_COST'
  | 'LOWEST_CARRIES'
  | 'ABSENT_BODY'
  | 'METAMODERN_BODY'
  | 'YOUR_EXAMPLE'
  | 'AI_REFLECTION'
  | 'INTEGRAL_BODY'
  | 'BODY_LAYERS_ACCESS'
  | 'INTEGRATION'
  | 'PRACTICE'
  | 'CLOSE';

const STEP_ORDER: WizardStep[] = [
  'BODY_CHECKING',
  'BODY_BEING',
  'CULTURAL_INTRO',
  'STANCE_VESSEL',
  'STANCE_MACHINE',
  'STANCE_CONSTRUCT',
  'STANCE_HOME',
  'PROFILE_REVEAL',
  'PROFILE_INTERPRETATION',
  'HIGHEST_COST',
  'LOWEST_CARRIES',
  'ABSENT_BODY',
  'METAMODERN_BODY',
  'YOUR_EXAMPLE',
  'AI_REFLECTION',
  'INTEGRAL_BODY',
  'BODY_LAYERS_ACCESS',
  'INTEGRATION',
  'PRACTICE',
  'CLOSE',
];

// ─── Profile Interpretation ────────────────────────────────────────
type StanceKey = 'vessel' | 'machine' | 'construct' | 'home';

interface ProfileResult {
  pattern: string;
  headline: string;
  description: string;
  highestCost: string;
  practice: string;
}

function interpretProfile(scores: Record<StanceKey, number>): ProfileResult {
  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a);
  const [highest] = sorted[0] as [StanceKey, number];
  const [, lowestScore] = sorted[sorted.length - 1] as [StanceKey, number];
  const allLow = Object.values(scores).every(v => v < 35);
  const highestScore = sorted[0][1];

  const patterns: Record<string, ProfileResult> = {
    machine_construct: {
      pattern: 'machine_construct',
      headline: 'Optimization through Quantification',
      description: 'You measure and optimize the body as a system. The body is data to be understood and improved.',
      highestCost: 'Losing felt experience in pursuit of objective metrics. The lived body becomes secondary to its representation.',
      practice: 'Somatic check-ins: pause measurement and simply sense your aliveness for 5 minutes daily.',
    },
    construct_machine: {
      pattern: 'construct_machine',
      headline: 'Architecture before Mechanism',
      description: 'You understand your body as a designed system — intentional, constructed, serviceable.',
      highestCost: 'Over-engineering your body as a project. Missing the spontaneity and wisdom of not-planning.',
      practice: 'Improv movement: dance or move without a plan for 10 minutes, following sensation rather than design.',
    },
    machine_only: {
      pattern: 'machine_only',
      headline: 'Pure Optimization',
      description: 'You relate to the body almost entirely through performance metrics and functional improvement.',
      highestCost: 'The body becomes a problem to solve. You never arrive at satisfaction; there is always more to optimize.',
      practice: 'Meditation on acceptance: sit with one thing you cannot change about your body and notice what arises.',
    },
    construct_only: {
      pattern: 'construct_only',
      headline: 'Architecture as Identity',
      description: 'Your body is primarily a project: what you build, design, and present to the world.',
      highestCost: 'Disconnection from bodily wisdom. You may override hunger, fatigue, or pleasure in service of the design.',
      practice: 'Attunement practice: listen to your body\'s wants (not shoulds) for one week and honor at least one daily.',
    },
    vessel_high: {
      pattern: 'vessel_high',
      headline: 'The Body as Instrument',
      description: 'Your body is a vessel for larger forces — spirit, energy, presence, or wisdom. You trust it to know.',
      highestCost: 'Potential passivity. You may not claim agency when the body needs your conscious direction.',
      practice: 'Embodied decision-making: for one decision, sit in your body and listen before thinking it through.',
    },
    home_high: {
      pattern: 'home_high',
      headline: 'Dwelling in the Body',
      description: 'The body is home — a place to rest, return to, know yourself through. Comfort and belonging matter.',
      highestCost: 'Resistance to growth or change. Home can become too familiar; you may miss expansion.',
      practice: 'Somatic risk: try one movement or sensation that feels slightly foreign or uncomfortable (safely).',
    },
    low_all: {
      pattern: 'low_all',
      headline: 'Ambivalence toward the Body',
      description: 'You have low resonance with all stances. The body may feel abstract, distant, or not primary to your sense of self.',
      highestCost: 'Potential dissociation. Living mentally while the body goes unattended.',
      practice: 'Embodiment grounding: spend 5 minutes daily noticing one sensation (texture, temperature, weight, breath).',
    },
    unresolved: {
      pattern: 'unresolved',
      headline: 'Integrated Tension',
      description: 'Your stances are relatively balanced. You hold multiple relationships to your body simultaneously.',
      highestCost: 'Possible lack of clear direction. Which stance guides you when they conflict?',
      practice: 'Stance dialogue: when pulled in different directions, have an internal conversation between your stances.',
    },
  };

  let patternKey = 'unresolved';
  if (allLow) {
    patternKey = 'low_all';
  } else if (highest === 'vessel' && scores.vessel > scores.machine + 15) {
    patternKey = 'vessel_high';
  } else if (highest === 'home' && scores.home > scores.machine + 15) {
    patternKey = 'home_high';
  } else if (highest === 'machine' && highest === 'construct' && highestScore - lowestScore > 30) {
    patternKey = scores.machine > scores.construct ? 'machine_construct' : 'construct_machine';
  } else if (highest === 'machine' && scores.construct < 30) {
    patternKey = 'machine_only';
  } else if (highest === 'construct' && scores.machine < 30) {
    patternKey = 'construct_only';
  }

  return patterns[patternKey];
}

const ABSENT_BODY_PANELS = [
  {
    title: 'The Absent Body',
    text: 'When measurement dominates, the lived body can fade. You optimize for metrics while neglecting sensation, pleasure, or the quiet wisdom of simply being in your skin.',
  },
  {
    title: 'Why It Happens',
    text: 'The quantified self began with sincere intent — self-knowledge through data. But data cannot capture the felt sense of embodiment: the warmth of sun, the texture of breath, the aliveness of movement without agenda.',
  },
  {
    title: 'The Metamodern Path',
    text: 'Measure what you can measure. Collect data. AND simultaneously cultivate direct sensing. Hold the tension: the body is both knowable (through metrics) and ultimately mysterious (in direct experience).',
  },
];

const INTEGRAL_BODY_PANELS = [
  {
    title: 'Gross Body',
    text: 'Physical form, tissue, measurable structures. What you see in the mirror, what the scale reads, what movement can be tracked.',
  },
  {
    title: 'Subtle Body',
    text: 'Energy, sensation, aliveness. The felt-sense of your embodiment. This is where you feel emotion in your chest, intuition in your belly, presence in your whole skin.',
  },
  {
    title: 'Causal Body',
    text: 'The deepest sense of embodied presence — not as an object you have, but as the ground of your being. What Advaita calls the "witness body." Pure aliveness without a watcher.',
  },
];

const BODY_LAYERS_OPTIONS = [
  { id: 'gross', label: 'Gross / physical' },
  { id: 'subtle', label: 'Subtle / energetic' },
  { id: 'causal', label: 'Causal / witnessing' },
  { id: 'multiple', label: 'All three together' },
];

const LOWEST_COST_RESPONSES: Record<string, string> = {
  vessel: 'The cost of pure receptivity is passivity. You may not claim the agency needed to direct your body when it needs conscious will.',
  machine: 'The cost of pure optimization is fatigue and dissatisfaction. There is always more to improve; the goal line never arrives.',
  construct: 'The cost of pure design is rigidity and disconnection. You may override your body\'s actual needs in service of the project.',
  home: 'The cost of pure dwelling is stagnation. Comfort can calcify; the body needs challenge to grow and evolve.',
};

// ─── AI Schema ────────────────────────────────────────────────────
const bodyStanceSchema = z.object({
  reflection: z.string().min(50).max(400),
  tensionName: z.string().min(10).max(100),
});

// ─── Shared decorative elements ──────────────────────────────────

function EmeraldDivider() {
  return (
    <div className="flex items-center justify-center py-2">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-700/30 to-transparent" />
    </div>
  );
}

function DataDivider() {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-800/30" />
      <div className="w-1 h-1 bg-emerald-500/30" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-800/30" />
    </div>
  );
}

function StanceBar({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="animate-qs-fadeInUp">
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-slate-300 font-mono">{label}</span>
        <span className="text-slate-500 font-mono">{score}%</span>
      </div>
      <div className="h-2 bg-slate-800/60 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full animate-qs-barFill`}
          style={{ '--bar-width': `${score}%`, width: `${score}%` } as React.CSSProperties}
        />
      </div>
    </div>
  );
}

function ReactionButtons({ value, onChange }: {
  value: string;
  onChange: (v: 'resonates' | 'curious' | 'pushback') => void;
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {(['resonates', 'curious', 'pushback'] as const).map((r) => (
        <button
          key={r}
          onClick={() => onChange(r)}
          className={`px-4 py-2 rounded-xl border text-xs font-mono transition-all duration-300 ${
            value === r
              ? 'border-emerald-500/50 bg-gradient-to-r from-emerald-950/30 to-slate-900/40 text-emerald-200'
              : 'border-slate-700/40 bg-slate-900/20 text-slate-400 hover:border-slate-600/60'
          }`}
        >
          {r === 'resonates' ? 'Resonates' : r === 'curious' ? 'Curious' : 'Push back'}
        </button>
      ))}
    </div>
  );
}

// ─── Stance Slider ────────────────────────────────────────────────

function StanceSlider({ label, description, value, onChange, color }: {
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
  color: string;
}) {
  const readout = value < 30 ? 'Not me' : value < 70 ? 'Sometimes' : 'Very much me';
  return (
    <div className="space-y-5 animate-qs-fadeInUp">
      <div>
        <h3 className="text-lg font-display text-slate-100 mb-1">{label}</h3>
        <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
      </div>
      <div className="space-y-3">
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full ${color} h-1.5 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer`}
          style={{ background: `linear-gradient(to right, var(--slider-color, #10b981) 0%, var(--slider-color, #10b981) ${value}%, #1e293b ${value}%, #1e293b 100%)` }}
        />
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-500 font-mono">{value}%</span>
          <span className={`text-xs font-mono transition-all duration-300 ${
            value >= 70 ? 'text-emerald-400' : value >= 30 ? 'text-slate-400' : 'text-slate-500'
          }`}>{readout}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────
interface Props {
  onClose: () => void;
  onSave: (session: QuantifiedSelfSession) => void;
  draft?: QuantifiedSelfDraft | null;
  setDraft?: (d: QuantifiedSelfDraft | null) => void;
  userId?: string;
}

export default function QuantifiedSelfWizard({ onClose, onSave, draft, setDraft, userId }: Props) {
  const [bodyChecking, setBodyChecking] = useState(draft?.bodyChecking ?? '');
  const [bodyBeing, setBodyBeing] = useState(draft?.bodyBeing ?? '');
  const [stanceVessel, setStanceVessel] = useState(draft?.stanceVessel ?? 50);
  const [stanceMachine, setStanceMachine] = useState(draft?.stanceMachine ?? 50);
  const [stanceConstruct, setStanceConstruct] = useState(draft?.stanceConstruct ?? 50);
  const [stanceHome, setStanceHome] = useState(draft?.stanceHome ?? 50);
  const [profileReaction, setProfileReaction] = useState<'resonates' | 'curious' | 'pushback' | ''>(draft?.profileReaction ?? '');
  const [lowestStanceResponse, setLowestStanceResponse] = useState(draft?.lowestStanceResponse ?? '');
  const [absentBodyReaction, setAbsentBodyReaction] = useState<'resonates' | 'curious' | 'pushback' | ''>(draft?.absentBodyReaction ?? '');
  const [userExample, setUserExample] = useState(draft?.userExample ?? '');
  const [aiReflection, setAiReflection] = useState(draft?.aiReflection ?? '');
  const [aiTensionName, setAiTensionName] = useState('');
  const [aiReaction, setAiReaction] = useState<'resonates' | 'curious' | 'pushback' | ''>(draft?.aiReaction ?? '');
  const [bodyLayersAccess, setBodyLayersAccess] = useState<string[]>(draft?.bodyLayersAccess ?? []);
  const [shiftNote, setShiftNote] = useState(draft?.shiftNote ?? '');
  const [openQuestion, setOpenQuestion] = useState(draft?.openQuestion ?? '');

  const [isLoading, setIsLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [absentSubStep, setAbsentSubStep] = useState(0);
  const [integralSubStep, setIntegralSubStep] = useState(0);

  const currentStep = STEP_ORDER[stepIndex];
  const totalSteps = STEP_ORDER.length;

  const scores = { vessel: stanceVessel, machine: stanceMachine, construct: stanceConstruct, home: stanceHome };
  const profile = interpretProfile(scores);
  const sortedStances = Object.entries(scores).sort(([, a], [, b]) => b - a);
  const highest = sortedStances[0][0] as StanceKey;
  const lowest = sortedStances[sortedStances.length - 1][0] as StanceKey;

  const saveDraft = useCallback((updates: Partial<QuantifiedSelfDraft> = {}) => {
    if (!setDraft) return;
    setDraft({
      bodyChecking,
      bodyBeing,
      stanceVessel,
      stanceMachine,
      stanceConstruct,
      stanceHome,
      profileReaction,
      lowestStanceResponse,
      absentBodyReaction,
      userExample,
      aiReflection,
      aiReaction,
      bodyLayersAccess,
      shiftNote,
      openQuestion,
      ...updates,
    });
  }, [bodyChecking, bodyBeing, stanceVessel, stanceMachine, stanceConstruct, stanceHome, profileReaction, lowestStanceResponse, absentBodyReaction, userExample, aiReflection, aiReaction, bodyLayersAccess, shiftNote, openQuestion, setDraft]);

  const handleAIReflection = useCallback(async () => {
    if (aiReflection) return;
    setIsLoading(true);
    try {
      const prompt = `You are reflecting with someone exploring the tension between quantifying and sensing their body.

Context:
- How they check in with body: ${bodyChecking}
- What they prioritize: ${bodyBeing}
- Body stances (0-100): Vessel ${stanceVessel}, Machine ${stanceMachine}, Construct ${stanceConstruct}, Home ${stanceHome}
- Their specific example: "${userExample}"
- Lowest stance: ${lowest}

Generate a JSON response with TWO fields:
1. "reflection": A 3-4 sentence reflection (50-400 chars) that:
   - Names their specific tension (e.g., "the tracking-critique impasse")
   - Works with their example
   - Avoids judgment — this is their navigation, not a problem

2. "tensionName": A precise name for their tension (10-100 chars), e.g., "the analytics-aliveness gap"

Return ONLY valid JSON, no markdown, no explanation.`;

      const result = await callGrokThenAIJson(
        'QuantifiedSelf-AIReflection',
        prompt,
        undefined,
        bodyStanceSchema
      );

      setAiReflection(result.reflection);
      setAiTensionName(result.tensionName);
      saveDraft({ aiReflection: result.reflection });
    } catch (err) {
      console.error('AI reflection failed:', err);
      setAiReflection('Unable to generate reflection. Your stance profile is still captured in the session.');
      setAiTensionName('the measure-sense oscillation');
    } finally {
      setIsLoading(false);
    }
  }, [bodyChecking, bodyBeing, stanceVessel, stanceMachine, stanceConstruct, stanceHome, userExample, lowest, aiReflection, saveDraft]);

  // Auto-trigger AI
  useEffect(() => {
    if (currentStep === 'AI_REFLECTION' && !aiReflection && !isLoading) {
      handleAIReflection();
    }
  }, [currentStep, aiReflection, isLoading, handleAIReflection]);

  const handleNext = useCallback(() => {
    saveDraft();
    if (currentStep === 'CLOSE') {
      const session: QuantifiedSelfSession = {
        id: `quantified-self-${crypto.randomUUID()}`,
        createdAt: Date.now(),
        userId,
        draft: {
          bodyChecking,
          bodyBeing,
          stanceVessel,
          stanceMachine,
          stanceConstruct,
          stanceHome,
          profileReaction,
          lowestStanceResponse,
          absentBodyReaction,
          userExample,
          aiReflection,
          aiReaction,
          bodyLayersAccess,
          shiftNote,
          openQuestion,
        },
      };
      onSave(session);
      return;
    }
    if (stepIndex < totalSteps - 1) {
      setStepIndex(stepIndex + 1);
      setAbsentSubStep(0);
      setIntegralSubStep(0);
    }
  }, [currentStep, stepIndex, totalSteps, saveDraft, userId, bodyChecking, bodyBeing, stanceVessel, stanceMachine, stanceConstruct, stanceHome, profileReaction, lowestStanceResponse, absentBodyReaction, userExample, aiReflection, aiReaction, bodyLayersAccess, shiftNote, openQuestion, onSave]);

  const handleBack = useCallback(() => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
    else onClose();
  }, [stepIndex, onClose]);

  const nextButtonText = (() => {
    if (currentStep === 'CLOSE') return 'Complete';
    if (currentStep === 'YOUR_EXAMPLE') return 'Reflect with AI';
    return 'Next';
  })();

  // ─── Render ────────────────────────────────────────────────────
  return (
    <WizardFrame
      title="The Quantified Self and Its Limits"
      currentStep={stepIndex + 1}
      totalSteps={totalSteps}
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      nextButtonText={nextButtonText}
      isLoading={isLoading}
      accentColor="emerald"
    >
      <div className="space-y-6">
        {currentStep === 'BODY_CHECKING' && (
          <div className="space-y-6 animate-qs-fadeInUp">
            {/* Hero */}
            <div className="flex flex-col items-center text-center pt-2">
              <div className="mb-5">
                <PulseMatrixIcon size={44} className="text-emerald-400/70" />
              </div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-500/40 mb-2">Body</p>
              <h2 className="text-3xl font-display text-slate-100 tracking-wide">The Quantified Self</h2>
              <p className="text-sm text-slate-400 mt-2">and its limits</p>
              <p className="text-sm text-slate-400 mt-3 max-w-md leading-relaxed">
                Map your cultural stances toward your body — machine, construct, vessel, home.
              </p>
            </div>

            <DataDivider />

            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 block">How do you check in with your body?</label>
              <textarea
                value={bodyChecking}
                onChange={(e) => setBodyChecking(e.target.value)}
                placeholder="E.g., 'I start with my energy level and how I slept. Then breathing...'"
                rows={4}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600/50 resize-none leading-relaxed transition-colors"
              />
            </div>
          </div>
        )}

        {currentStep === 'BODY_BEING' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">What matters most</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              When it comes to your body — what do you prioritize? Health? Feeling? Appearance? Power?
            </p>
            <textarea
              value={bodyBeing}
              onChange={(e) => setBodyBeing(e.target.value)}
              placeholder="E.g., 'Strength and how I feel, not the scale...'"
              rows={4}
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600/50 resize-none leading-relaxed transition-colors"
            />
          </div>
        )}

        {currentStep === 'CULTURAL_INTRO' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Four cultural stances</h3>
            <p className="text-sm text-slate-300 leading-relaxed">We carry four stances toward our bodies, often in tension:</p>
            <div className="space-y-3">
              {[
                { name: 'Vessel', desc: 'Instrument for something larger — spirit, energy, presence.', color: 'border-l-teal-500/50' },
                { name: 'Machine', desc: 'System to optimize and improve through data and effort.', color: 'border-l-emerald-500/50' },
                { name: 'Construct', desc: 'A design — something you intentionally build and present.', color: 'border-l-amber-500/50' },
                { name: 'Home', desc: 'A place to dwell, return to, rest in. Belonging, not project.', color: 'border-l-rose-500/50' },
              ].map((s, i) => (
                <div key={s.name} className={`p-4 rounded-xl border-l-4 ${s.color} border border-slate-800/30 bg-slate-900/30 animate-qs-fadeInUp qs-stagger-${i + 1}`}>
                  <p className="text-sm text-slate-200"><strong>{s.name}:</strong> {s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 italic pt-1">On the next four screens, you'll rate how much each stance feels like you.</p>
          </div>
        )}

        {currentStep === 'STANCE_VESSEL' && (
          <StanceSlider
            label="Vessel"
            description="Your body is an instrument for larger forces — spirit, energy, presence, wisdom."
            value={stanceVessel}
            onChange={setStanceVessel}
            color="accent-teal-500"
          />
        )}

        {currentStep === 'STANCE_MACHINE' && (
          <StanceSlider
            label="Machine"
            description="Your body is a system to understand, measure, and optimize."
            value={stanceMachine}
            onChange={setStanceMachine}
            color="accent-emerald-500"
          />
        )}

        {currentStep === 'STANCE_CONSTRUCT' && (
          <StanceSlider
            label="Construct"
            description="Your body is a design — something you intentionally build and present."
            value={stanceConstruct}
            onChange={setStanceConstruct}
            color="accent-amber-500"
          />
        )}

        {currentStep === 'STANCE_HOME' && (
          <StanceSlider
            label="Home"
            description="Your body is a place to dwell, return to, belong. Not a project."
            value={stanceHome}
            onChange={setStanceHome}
            color="accent-rose-500"
          />
        )}

        {currentStep === 'PROFILE_REVEAL' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Your stance profile</h3>
            <div className="space-y-4 p-5 rounded-xl border border-slate-700/40 bg-slate-900/30">
              <StanceBar label="Vessel" score={stanceVessel} color="bg-teal-500" />
              <StanceBar label="Machine" score={stanceMachine} color="bg-emerald-500" />
              <StanceBar label="Construct" score={stanceConstruct} color="bg-amber-500" />
              <StanceBar label="Home" score={stanceHome} color="bg-rose-500" />
            </div>
          </div>
        )}

        {currentStep === 'PROFILE_INTERPRETATION' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <p className="text-xs font-mono text-emerald-500/50 uppercase tracking-[0.15em]">Your pattern</p>
            <h3 className="text-2xl font-display text-emerald-100">{profile.headline}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{profile.description}</p>
            <EmeraldDivider />
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Does this land?</p>
              <ReactionButtons value={profileReaction} onChange={(r) => setProfileReaction(r)} />
            </div>
          </div>
        )}

        {currentStep === 'HIGHEST_COST' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">The cost of your dominant stance</h3>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-2xl font-display text-emerald-300">{highest.charAt(0).toUpperCase() + highest.slice(1)}</span>
              <span className="text-sm text-slate-500">is dominant</span>
            </div>
            <div className="p-5 rounded-xl border-l-4 border-l-emerald-500/40 border border-emerald-800/20 bg-gradient-to-r from-emerald-950/15 to-slate-900/40">
              <p className="text-sm text-slate-300 leading-relaxed">{profile.highestCost}</p>
            </div>
          </div>
        )}

        {currentStep === 'LOWEST_CARRIES' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">What your lowest stance carries</h3>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-2xl font-display text-slate-400">{lowest.charAt(0).toUpperCase() + lowest.slice(1)}</span>
              <span className="text-sm text-slate-500">least resonant — yet it carries a gift</span>
            </div>
            <div className="p-5 rounded-xl border border-slate-700/40 bg-slate-900/40">
              <p className="text-sm text-slate-300 leading-relaxed">{LOWEST_COST_RESPONSES[lowest]}</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">How does this feel?</p>
              <ReactionButtons value={lowestStanceResponse} onChange={(r) => setLowestStanceResponse(r)} />
            </div>
          </div>
        )}

        {currentStep === 'ABSENT_BODY' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono text-emerald-500/50 uppercase tracking-[0.15em]">The absent body</p>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                    i <= absentSubStep ? 'bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.4)]' : 'bg-slate-700'
                  }`} />
                ))}
              </div>
            </div>
            <div
              key={absentSubStep}
              className="p-5 rounded-xl border-l-4 border-l-emerald-500/40 border border-emerald-800/20 bg-gradient-to-br from-emerald-950/10 to-slate-900/40 space-y-3 animate-qs-fadeInUp"
            >
              <h4 className="text-xl font-display text-emerald-100">{ABSENT_BODY_PANELS[absentSubStep].title}</h4>
              <p className="text-sm text-slate-300 leading-relaxed">{ABSENT_BODY_PANELS[absentSubStep].text}</p>
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setAbsentSubStep(Math.max(0, absentSubStep - 1))}
                disabled={absentSubStep === 0}
                className="text-xs text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
              >
                &larr; Previous
              </button>
              <button
                onClick={() => setAbsentSubStep(Math.min(2, absentSubStep + 1))}
                disabled={absentSubStep === 2}
                className="text-xs text-emerald-400/60 hover:text-emerald-300 disabled:opacity-30 transition-colors"
              >
                Next &rarr;
              </button>
            </div>
            {absentSubStep === 2 && (
              <>
                <EmeraldDivider />
                <div className="space-y-2">
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Reaction?</p>
                  <ReactionButtons value={absentBodyReaction} onChange={(r) => setAbsentBodyReaction(r)} />
                </div>
              </>
            )}
          </div>
        )}

        {currentStep === 'METAMODERN_BODY' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-500/40">The metamodern body</p>
            <div className="p-6 rounded-xl border-l-4 border-l-emerald-500/50 border border-emerald-800/20 bg-gradient-to-br from-emerald-950/15 to-slate-900/40">
              <p className="text-base text-slate-200 leading-relaxed font-serif italic">
                Both paths have truth. Measure what you can. Sense what you cannot. Hold the oscillation.
              </p>
            </div>
          </div>
        )}

        {currentStep === 'YOUR_EXAMPLE' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Your example</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Bring one specific moment where you felt the tension between quantifying and sensing your body.
            </p>
            <textarea
              value={userExample}
              onChange={(e) => setUserExample(e.target.value)}
              placeholder="E.g., 'Running on the treadmill, watching the distance counter, but not feeling my breath...'"
              rows={5}
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600/50 resize-none leading-relaxed transition-colors"
            />
          </div>
        )}

        {currentStep === 'AI_REFLECTION' && (
          <QSReflectionStep
            isLoading={isLoading}
            reflection={aiReflection}
            tensionName={aiTensionName}
            reaction={aiReaction}
            onReact={(r) => { setAiReaction(r); saveDraft({ aiReaction: r }); }}
          />
        )}

        {currentStep === 'INTEGRAL_BODY' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono text-emerald-500/50 uppercase tracking-[0.15em]">Three bodies</p>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map(i => (
                  <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                    i <= integralSubStep ? 'bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.4)]' : 'bg-slate-700'
                  }`} />
                ))}
              </div>
            </div>

            {/* Previously viewed */}
            {integralSubStep > 0 && (
              <div className="flex flex-wrap gap-2">
                {INTEGRAL_BODY_PANELS.slice(0, integralSubStep).map(p => (
                  <span key={p.title} className="text-xs font-mono text-slate-500 bg-slate-800/40 px-2.5 py-1 rounded-full border border-slate-700/30">
                    {p.title}
                  </span>
                ))}
              </div>
            )}

            <div
              key={integralSubStep}
              className="p-5 rounded-xl border-l-4 border-l-emerald-500/40 border border-emerald-800/20 bg-gradient-to-br from-emerald-950/10 to-slate-900/40 space-y-3 animate-qs-fadeInUp"
            >
              <h4 className="text-xl font-display text-emerald-100">{INTEGRAL_BODY_PANELS[integralSubStep].title}</h4>
              <p className="text-sm text-slate-300 leading-relaxed">{INTEGRAL_BODY_PANELS[integralSubStep].text}</p>
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setIntegralSubStep(Math.max(0, integralSubStep - 1))}
                disabled={integralSubStep === 0}
                className="text-xs text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
              >
                &larr; Previous
              </button>
              {integralSubStep < 2 ? (
                <button
                  onClick={() => setIntegralSubStep(integralSubStep + 1)}
                  className="text-xs text-emerald-400/60 hover:text-emerald-300 transition-colors"
                >
                  Next &rarr;
                </button>
              ) : (
                <p className="text-xs text-slate-500 italic">All three bodies introduced.</p>
              )}
            </div>
          </div>
        )}

        {currentStep === 'BODY_LAYERS_ACCESS' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Which layers do you most easily access?</h3>
            <div className="space-y-2">
              {BODY_LAYERS_OPTIONS.map(({ id, label }) => (
                <label
                  key={id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-300 ${
                    bodyLayersAccess.includes(id)
                      ? 'border-emerald-600/30 bg-emerald-950/15'
                      : 'border-slate-800/40 bg-slate-900/20 hover:border-slate-700/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={bodyLayersAccess.includes(id)}
                    onChange={(e) => {
                      if (e.target.checked) setBodyLayersAccess([...bodyLayersAccess, id]);
                      else setBodyLayersAccess(bodyLayersAccess.filter(x => x !== id));
                    }}
                    className="accent-emerald-500 w-4 h-4"
                  />
                  <span className="text-sm text-slate-300">{label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'INTEGRATION' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Integration</h3>
            <p className="text-sm text-slate-400 leading-relaxed">One shift you notice about your relationship to your body:</p>
            <textarea
              value={shiftNote}
              onChange={(e) => setShiftNote(e.target.value)}
              placeholder="E.g., 'I'm measuring less and noticing more...'"
              rows={4}
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600/50 resize-none transition-colors"
            />
          </div>
        )}

        {currentStep === 'PRACTICE' && (
          <div className="space-y-5 animate-qs-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Practice</h3>
            <p className="text-xs font-mono text-emerald-500/50 uppercase tracking-wider">Suggested practice from your profile</p>
            <div className="p-5 rounded-xl border-l-4 border-l-emerald-500/50 border border-emerald-800/20 bg-gradient-to-r from-emerald-950/15 to-slate-900/40">
              <p className="text-sm text-slate-300 leading-relaxed">{profile.practice}</p>
            </div>
          </div>
        )}

        {currentStep === 'CLOSE' && (
          <div className="space-y-6 animate-qs-fadeInUp">
            <div className="flex items-center gap-3">
              <PulseMatrixIcon size={20} className="text-emerald-500/40" />
              <h3 className="text-lg font-display text-slate-100">Closing</h3>
            </div>

            {/* Expanding center line */}
            <div className="flex justify-center">
              <div className="h-px w-full max-w-[200px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent animate-sof-expandCenter" />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 block">One open question</label>
              <textarea
                value={openQuestion}
                onChange={(e) => setOpenQuestion(e.target.value)}
                placeholder="What are you still wondering?"
                rows={4}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-600/50 resize-none transition-colors"
              />
            </div>
            <p className="text-xs text-slate-500">
              Session will be saved to your Intelligence Hub.
            </p>
          </div>
        )}
      </div>
    </WizardFrame>
  );
}

// ─── AI Reflection Sub-component ──────────────────────────────────

function QSReflectionStep({ isLoading, reflection, tensionName, reaction, onReact }: {
  isLoading: boolean;
  reflection: string;
  tensionName: string;
  reaction: string;
  onReact: (r: 'resonates' | 'curious' | 'pushback') => void;
}) {
  const [loadingPhase, setLoadingPhase] = useState(0);

  useEffect(() => {
    if (!isLoading) { setLoadingPhase(0); return; }
    const timer = setTimeout(() => setLoadingPhase(1), 2500);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <div className="space-y-5 animate-qs-fadeInUp">
      <h3 className="text-lg font-display text-slate-100">AI reflection</h3>
      {isLoading && (
        <div className="flex items-center gap-3 py-8">
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
          <p className="text-sm text-slate-400 font-mono transition-all duration-300">
            {loadingPhase === 0 ? 'Reading your body stances...' : 'Naming the tension...'}
          </p>
        </div>
      )}
      {!isLoading && reflection && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl border border-slate-700/40 bg-slate-900/40 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap animate-qs-fadeInUp">
            {reflection}
          </div>
          {tensionName && (
            <div className="p-4 rounded-xl border-l-4 border-l-emerald-500/50 border border-emerald-800/20 bg-gradient-to-r from-emerald-950/15 to-transparent animate-qs-fadeInUp qs-stagger-1">
              <p className="text-xs font-mono text-emerald-500/50 uppercase tracking-wider mb-1.5">Your tension</p>
              <p className="text-base text-emerald-200/90 italic font-serif leading-relaxed">"{tensionName}"</p>
            </div>
          )}
          <EmeraldDivider />
          <div className="space-y-2">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">How does this land?</p>
            <ReactionButtons value={reaction} onChange={onReact} />
          </div>
        </div>
      )}
    </div>
  );
}
