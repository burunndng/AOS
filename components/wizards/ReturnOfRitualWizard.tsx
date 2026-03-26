import React, { useState, useCallback, useEffect } from 'react';
import { z } from 'zod';
import { WizardFrame } from '../shared/WizardFrame';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import type { ReturnOfRitualSession, ReturnOfRitualDraft } from '../../types';
import { AscensionFlameIcon } from '../visualizations/SacredGeometryIcons';

// ─── Types ────────────────────────────────────────────────────────
type WizardStep =
  | 'RITUAL_CHECK'
  | 'ROUTINE_REVEAL'
  | 'REFRAME'
  | 'DEFINITION'
  | 'WHY_WORKS'
  | 'WHAT_HAPPENED'
  | 'POSTMODERN_PROBLEM'
  | 'METAMODERN_PROP'
  | 'EXAMPLES'
  | 'RELATIONSHIP'
  | 'YOUR_EXAMPLE'
  | 'AI_REFLECTION'
  | 'PRINCIPLES'
  | 'PRINCIPLE_AUDIT'
  | 'GAP_ANALYSIS'
  | 'INTEGRAL_STATES'
  | 'PRACTICE'
  | 'CLOSE';

const STEP_ORDER: WizardStep[] = [
  'RITUAL_CHECK',
  'ROUTINE_REVEAL',
  'REFRAME',
  'DEFINITION',
  'WHY_WORKS',
  'WHAT_HAPPENED',
  'POSTMODERN_PROBLEM',
  'METAMODERN_PROP',
  'EXAMPLES',
  'RELATIONSHIP',
  'YOUR_EXAMPLE',
  'AI_REFLECTION',
  'PRINCIPLES',
  'PRINCIPLE_AUDIT',
  'GAP_ANALYSIS',
  'INTEGRAL_STATES',
  'PRACTICE',
  'CLOSE',
];

// ─── Constants ────────────────────────────────────────────────────
const ROUTINE_CHECKLIST = [
  { id: 'morning_tea', label: 'Morning tea/coffee ritual' },
  { id: 'walk', label: 'Daily walk or movement' },
  { id: 'meditation', label: 'Meditation or contemplation' },
  { id: 'evening_wind', label: 'Evening wind-down routine' },
  { id: 'bedtime', label: 'Bedtime ritual' },
  { id: 'meals', label: 'Intentional eating practice' },
  { id: 'cleaning', label: 'Tidying or cleaning space' },
  { id: 'journaling', label: 'Writing or journaling' },
  { id: 'music', label: 'Music or sound practice' },
  { id: 'none', label: 'I don\'t have consistent routines' },
];

const EXAMPLE_RITUALS = [
  {
    id: 'morning_light',
    title: 'Morning Light Ritual',
    description: 'Step outside at sunrise with intention. Notice the light, the temperature, your breath. You know light doesn\'t have supernatural power — yet the practice works. The body knows.',
  },
  {
    id: 'tea_ceremony',
    title: 'Tea as Ceremony',
    description: 'Boil water, steep, taste with full attention. You could chug coffee. Instead, you pause. Constructed? Yes. Meaningless? No. The ritual creates a threshold between rush and presence.',
  },
  {
    id: 'threshold_prayer',
    title: 'Threshold Prayer (No Belief Required)',
    description: 'A hand on the doorframe before entering the world, or upon returning home. A pause. You may not believe in God. The gesture itself is the work — a somatic reset.',
  },
  {
    id: 'meal_gathering',
    title: 'Intentional Meal',
    description: 'Food on a table. No phone. Attention to flavors and company. Ritually mundane. The structure — not the supernatural — holds the space.',
  },
];

const PRINCIPLE_DEFINITIONS = [
  {
    id: 'sincerity',
    name: 'Sincerity',
    desc: 'You mean what you do. The ritual is not performed for show or superstition; it expresses what truly matters to you.',
  },
  {
    id: 'container',
    name: 'Container',
    desc: 'The ritual holds a boundary. It separates sacred time from profane time, creates a vessel. Without form, there is no container.',
  },
  {
    id: 'stakes',
    name: 'Stakes',
    desc: 'Something is at risk or valued. The ritual matters to you; you show up for it. Low stakes = it dissolves.',
  },
  {
    id: 'form',
    name: 'Form',
    desc: 'The ritual has a repeatable structure. Form is not rigidity; it is recognizability. You know what comes next.',
  },
  {
    id: 'repetition',
    name: 'Repetition',
    desc: 'You do it again. Ritual lives in return. Once is not ritual; it is event. Five times a week becomes ritual.',
  },
];

const PRACTICE_TEMPLATES: Record<string, string> = {
  sincerity: 'Write: Why does this routine truly matter to you? Not why you think it should, but what it actually provides.',
  container: 'Add one boundary marker — opening and closing gesture. Candle, bell, hand gesture. Something that says "now we are here."',
  stakes: 'Commit to this routine for 40 days. Stakes are the commitment. Track it. See what happens.',
  form: 'Write down the exact sequence. Every step. Then follow it exactly for two weeks. Notice what the repetition reveals.',
  repetition: 'Choose the time and day this happens. Same time, same place. Consistency is the ritual\'s skeleton.',
};

const POSTMODERN_COST = `Postmodernism deconstructed rituals. If it's constructed, is it real? If there's no objective truth, why follow form? Irony infected even our sacred acts. The ritual became suspect precisely because we could see it was made.`;

const METAMODERN_PATH = `Metamodernism says: Yes, it is constructed. Yes, you made it up. Proceed anyway. Hold both truths: it is artificial AND it works. The oscillation between knowing and not-knowing is where ritual lives now.`;

// ─── AI Schema ────────────────────────────────────────────────────
const ritualReflectionSchema = z.object({
  reflection: z.string().min(50).max(400),
  keyInsight: z.string().min(10).max(150),
});

// ─── Shared decorative elements ──────────────────────────────────

function AmberDivider() {
  return (
    <div className="flex items-center justify-center py-2">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-700/30 to-transparent" />
    </div>
  );
}

function ThresholdDivider() {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-800/30" />
      <div className="w-1 h-1 rounded-full bg-amber-500/30" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-800/30" />
    </div>
  );
}

function ProgressPips({ count, total }: { count: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
            i < count ? 'bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.4)]' : 'bg-slate-700'
          }`}
        />
      ))}
    </div>
  );
}

function ReactionButtons({ value, onChange, color = 'amber' }: {
  value: string;
  onChange: (v: 'resonates' | 'curious' | 'pushback') => void;
  color?: 'amber' | 'teal';
}) {
  const colorMap = {
    amber: {
      active: 'border-amber-500/50 bg-gradient-to-r from-amber-950/30 to-slate-900/40 text-amber-200',
      inactive: 'border-slate-700/40 bg-slate-900/20 text-slate-400 hover:border-slate-600/60',
    },
    teal: {
      active: 'border-teal-500/50 bg-gradient-to-r from-teal-950/30 to-slate-900/40 text-teal-200',
      inactive: 'border-slate-700/40 bg-slate-900/20 text-slate-400 hover:border-slate-600/60',
    },
  };
  const c = colorMap[color];

  return (
    <div className="flex gap-2 flex-wrap">
      {(['resonates', 'curious', 'pushback'] as const).map((r) => (
        <button
          key={r}
          onClick={() => onChange(r)}
          className={`px-4 py-2 rounded-xl border text-xs font-mono transition-all duration-300 ${
            value === r ? c.active : c.inactive
          }`}
        >
          {r === 'resonates' ? 'Resonates' : r === 'curious' ? 'Curious' : 'Push back'}
        </button>
      ))}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────
interface Props {
  onClose: () => void;
  onSave: (session: ReturnOfRitualSession) => void;
  draft?: ReturnOfRitualDraft | null;
  setDraft?: (d: ReturnOfRitualDraft | null) => void;
  userId?: string;
}

export default function ReturnOfRitualWizard({ onClose, onSave, draft, setDraft, userId }: Props) {
  const [hasRituals, setHasRituals] = useState(draft?.hasRituals ?? '');
  const [routineChecklist, setRoutineChecklist] = useState<string[]>(draft?.routineChecklist ?? []);
  const [postDeconstructionFeeling, setPostDeconstructionFeeling] = useState(draft?.postDeconstructionFeeling ?? '');
  const [ritualRelationship, setRitualRelationship] = useState(draft?.ritualRelationship ?? '');
  const [userRoutine, setUserRoutine] = useState(draft?.userRoutine ?? '');
  const [routineFunction, setRoutineFunction] = useState(draft?.routineFunction ?? '');
  const [aiReflection, setAiReflection] = useState(draft?.aiReflection ?? '');
  const [aiKeyInsight, setAiKeyInsight] = useState('');
  const [aiReaction, setAiReaction] = useState<'resonates' | 'curious' | 'pushback' | ''>(draft?.aiReaction ?? '');
  const [principlesPresent, setPrinciplesPresent] = useState<string[]>(draft?.principlesPresent ?? []);
  const [gapResponse, setGapResponse] = useState(draft?.gapResponse ?? '');
  const [integralReaction, setIntegralReaction] = useState<'resonates' | 'curious' | 'pushback' | ''>(draft?.integralReaction ?? '');
  const [shiftNote, setShiftNote] = useState(draft?.shiftNote ?? '');
  const [openQuestion, setOpenQuestion] = useState(draft?.openQuestion ?? '');

  const [isLoading, setIsLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [whyWorksSubStep, setWhyWorksSubStep] = useState(0);
  const [expandedExampleCard, setExpandedExampleCard] = useState<string | null>(null);
  const [principleIndex, setPrincipleIndex] = useState(0);

  const currentStep = STEP_ORDER[stepIndex];
  const totalSteps = STEP_ORDER.length;

  const checklistCount = routineChecklist.filter(id => id !== 'none').length;
  const missingPrinciples = PRINCIPLE_DEFINITIONS.filter(p => !principlesPresent.includes(p.id));
  const dominantMissing = missingPrinciples[0];

  const saveDraft = useCallback((updates: Partial<ReturnOfRitualDraft> = {}) => {
    if (!setDraft) return;
    setDraft({
      hasRituals,
      routineChecklist,
      postDeconstructionFeeling,
      ritualRelationship,
      userRoutine,
      routineFunction,
      aiReflection,
      aiReaction,
      principlesPresent,
      gapResponse,
      integralReaction,
      shiftNote,
      openQuestion,
      ...updates,
    });
  }, [hasRituals, routineChecklist, postDeconstructionFeeling, ritualRelationship, userRoutine, routineFunction, aiReflection, aiReaction, principlesPresent, gapResponse, integralReaction, shiftNote, openQuestion, setDraft]);

  const handleAIReflection = useCallback(async () => {
    if (aiReflection) return;
    setIsLoading(true);
    try {
      const prompt = `You are reflecting with someone exploring ritual after postmodern deconstruction.

Their routine: "${userRoutine}"
What it provides: ${routineFunction}
Relationship to ritual: ${ritualRelationship}
Feeling after deconstruction: ${postDeconstructionFeeling}
Principles they notice: ${principlesPresent.join(', ') || 'none identified yet'}

Generate a JSON response with TWO fields:
1. "reflection": A 3-4 sentence reflection (50-400 chars) that:
   - Names specifically what their routine is doing (e.g., "your morning tea is holding a threshold")
   - Acknowledges it is constructed AND works
   - Works with their actual practice

2. "keyInsight": A precise name for one key insight (10-150 chars), e.g., "the ceremony is the medicine" or "form is freedom now"

Return ONLY valid JSON, no markdown, no explanation.`;

      const result = await callGrokThenAIJson(
        'ReturnOfRitual-AIReflection',
        prompt,
        undefined,
        ritualReflectionSchema
      );

      setAiReflection(result.reflection);
      setAiKeyInsight(result.keyInsight);
      saveDraft({ aiReflection: result.reflection });
    } catch (err) {
      console.error('AI reflection failed:', err);
      setAiReflection('Unable to generate reflection. Your practice is still captured in the session.');
      setAiKeyInsight('The form holds what the mind cannot.');
    } finally {
      setIsLoading(false);
    }
  }, [userRoutine, routineFunction, ritualRelationship, postDeconstructionFeeling, principlesPresent, aiReflection, saveDraft]);

  // Auto-trigger AI when entering the reflection step
  useEffect(() => {
    if (currentStep === 'AI_REFLECTION' && !aiReflection && !isLoading) {
      handleAIReflection();
    }
  }, [currentStep, aiReflection, isLoading, handleAIReflection]);

  const handleNext = useCallback(() => {
    saveDraft();
    if (currentStep === 'CLOSE') {
      const session: ReturnOfRitualSession = {
        id: `return-of-ritual-${crypto.randomUUID()}`,
        createdAt: Date.now(),
        userId,
        draft: {
          hasRituals,
          routineChecklist,
          postDeconstructionFeeling,
          ritualRelationship,
          userRoutine,
          routineFunction,
          aiReflection,
          aiReaction,
          principlesPresent,
          gapResponse,
          integralReaction,
          shiftNote,
          openQuestion,
        },
      };
      onSave(session);
      return;
    }
    if (stepIndex < totalSteps - 1) {
      setStepIndex(stepIndex + 1);
      setWhyWorksSubStep(0);
      setExpandedExampleCard(null);
      setPrincipleIndex(0);
    }
  }, [currentStep, stepIndex, totalSteps, saveDraft, userId, hasRituals, routineChecklist, postDeconstructionFeeling, ritualRelationship, userRoutine, routineFunction, aiReflection, aiReaction, principlesPresent, gapResponse, integralReaction, shiftNote, openQuestion, onSave]);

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
      title="The Return of Ritual"
      currentStep={stepIndex + 1}
      totalSteps={totalSteps}
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      nextButtonText={nextButtonText}
      isLoading={isLoading}
      accentColor="amber"
    >
      <div className="space-y-6">
        {currentStep === 'RITUAL_CHECK' && (
          <div className="space-y-6 animate-ror-fadeInUp">
            {/* Hero */}
            <div className="flex flex-col items-center text-center pt-2">
              <div className="animate-ror-flicker mb-5">
                <AscensionFlameIcon size={44} className="text-amber-400/70" />
              </div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-500/40 mb-2">Spirit</p>
              <h2 className="text-3xl font-display text-slate-100 tracking-wide">The Return of Ritual</h2>
              <p className="text-sm text-slate-400 mt-3 max-w-md leading-relaxed">
                Design sacred space after deconstruction — knowing it's constructed, letting it work anyway.
              </p>
            </div>

            <ThresholdDivider />

            <p className="text-sm text-slate-300 leading-relaxed">Do you have rituals or routines in your life right now?</p>
            <div className="space-y-3">
              {['Yes, several', 'A few', 'Almost nothing'].map((option, i) => (
                <button
                  key={option}
                  onClick={() => setHasRituals(option)}
                  className={`w-full p-4 rounded-xl border text-left transition-all duration-300 animate-ror-fadeInUp ror-stagger-${i + 1} ${
                    hasRituals === option
                      ? 'border-amber-500/50 bg-gradient-to-r from-amber-950/30 to-slate-900/40 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.06)]'
                      : 'border-slate-700/40 bg-slate-900/20 text-slate-300 hover:border-slate-600/60'
                  }`}
                >
                  <span className="text-sm font-medium">{option}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'ROUTINE_REVEAL' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Which of these do you have?</h3>
            <div className="space-y-2">
              {ROUTINE_CHECKLIST.map(({ id, label }, i) => (
                <label
                  key={id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-300 ${
                    routineChecklist.includes(id)
                      ? 'border-amber-600/30 bg-amber-950/15'
                      : 'border-slate-800/40 bg-slate-900/20 hover:border-slate-700/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={routineChecklist.includes(id)}
                    onChange={(e) => {
                      if (e.target.checked) setRoutineChecklist([...routineChecklist, id]);
                      else setRoutineChecklist(routineChecklist.filter(x => x !== id));
                    }}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span className="text-sm text-slate-300">{label}</span>
                </label>
              ))}
            </div>
            {checklistCount > 0 && (
              <p className="text-xs text-amber-500/50 font-mono text-center">{checklistCount} routines identified</p>
            )}
          </div>
        )}

        {currentStep === 'REFRAME' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <div className="text-center py-4">
              <p className="text-2xl font-display text-slate-100 leading-relaxed">
                {checklistCount === 0
                  ? 'You have almost nothing — yet.'
                  : `You checked ${checklistCount} things.`}
              </p>
              <p className="text-lg font-display text-amber-300/80 mt-2 italic">
                {checklistCount === 0 ? 'That is the beginning.' : 'These are seeds.'}
              </p>
            </div>
            <AmberDivider />
            <p className="text-sm text-slate-300 leading-relaxed text-center max-w-md mx-auto">
              A ritual is more than a habit. It's a practice with meaning, form, and intention.
            </p>
          </div>
        )}

        {currentStep === 'DEFINITION' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">What makes a ritual</h3>
            <div className="p-5 rounded-xl border-l-4 border-l-amber-500/50 border border-amber-800/20 bg-gradient-to-br from-amber-950/15 to-slate-900/40 space-y-3">
              <p className="text-sm text-slate-200 leading-relaxed">
                A <strong className="text-amber-200">ritual</strong> is a repeated practice with:
              </p>
              <ul className="space-y-2 text-sm text-slate-300">
                {[
                  { label: 'Form', desc: 'a recognizable structure' },
                  { label: 'Intention', desc: 'it means something to you' },
                  { label: 'Repetition', desc: 'you return to it' },
                  { label: 'Stakes', desc: 'it matters; you show up for it' },
                ].map((item, i) => (
                  <li key={item.label} className={`flex items-start gap-2 animate-ror-fadeInUp ror-stagger-${i + 1}`}>
                    <span className="text-amber-500/60 mt-0.5">&#9671;</span>
                    <span><strong className="text-slate-200">{item.label}</strong> &mdash; {item.desc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {currentStep === 'WHY_WORKS' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono text-amber-500/50 uppercase tracking-[0.15em]">Why ritual works</p>
              <ProgressPips count={whyWorksSubStep + 1} total={3} />
            </div>
            <div
              key={whyWorksSubStep}
              className="p-5 rounded-xl border-l-4 border-l-amber-500/40 border border-amber-800/20 bg-gradient-to-br from-amber-950/10 to-slate-900/40 space-y-3 animate-ror-fadeInUp"
            >
              <h4 className="text-xl font-display text-amber-100">
                {whyWorksSubStep === 0 && 'Rituals Create Containers'}
                {whyWorksSubStep === 1 && 'Form Enables Transformation'}
                {whyWorksSubStep === 2 && 'Return Deepens Meaning'}
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {whyWorksSubStep === 0 && 'A ritual marks a boundary. Before the ritual / after the ritual. This separation is not magic; it is psychological. The form itself signals a shift.'}
                {whyWorksSubStep === 1 && 'Repetition rewires the nervous system. Your body recognizes the sequence and enters a state. The form is the invitation your body learns to accept.'}
                {whyWorksSubStep === 2 && 'You do it again. And again. Each repetition layers meaning. The ritual becomes a conversation between your conscious self and your deeper knowing.'}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setWhyWorksSubStep(Math.max(0, whyWorksSubStep - 1))}
                disabled={whyWorksSubStep === 0}
                className="text-xs text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
              >
                &larr; Previous
              </button>
              <button
                onClick={() => setWhyWorksSubStep(Math.min(2, whyWorksSubStep + 1))}
                disabled={whyWorksSubStep === 2}
                className="text-xs text-amber-400/60 hover:text-amber-300 disabled:opacity-30 transition-colors"
              >
                Next &rarr;
              </button>
            </div>
          </div>
        )}

        {currentStep === 'WHAT_HAPPENED' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">What happened to ritual</h3>
            <div className="p-5 rounded-xl border border-slate-700/40 bg-slate-900/40">
              <p className="text-sm text-slate-300 leading-relaxed font-serif italic">{POSTMODERN_COST}</p>
            </div>
          </div>
        )}

        {currentStep === 'POSTMODERN_PROBLEM' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">The question</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              You can see your rituals are constructed. Does that make them false or less real?
            </p>
            <div className="space-y-3">
              {['Yes, the construction ruins it', 'No, the form still works', 'I\'m not sure'].map((option, i) => (
                <button
                  key={option}
                  onClick={() => setPostDeconstructionFeeling(option)}
                  className={`w-full p-4 rounded-xl border text-left transition-all duration-300 animate-ror-fadeInUp ror-stagger-${i + 1} ${
                    postDeconstructionFeeling === option
                      ? 'border-amber-500/50 bg-gradient-to-r from-amber-950/30 to-slate-900/40 text-amber-100'
                      : 'border-slate-700/40 bg-slate-900/20 text-slate-300 hover:border-slate-600/60'
                  }`}
                >
                  <span className="text-sm">{option}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'METAMODERN_PROP' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-500/40">The metamodern answer</p>
            <div className="p-6 rounded-xl border-l-4 border-l-amber-500/50 border border-amber-800/20 bg-gradient-to-br from-amber-950/15 to-slate-900/40 animate-ror-glow">
              <p className="text-base text-slate-200 leading-relaxed font-serif italic">{METAMODERN_PATH}</p>
            </div>
          </div>
        )}

        {currentStep === 'EXAMPLES' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Rituals that work because they are constructed</h3>
            <div className="space-y-3">
              {EXAMPLE_RITUALS.map(({ id, title, description }, i) => (
                <button
                  key={id}
                  onClick={() => setExpandedExampleCard(expandedExampleCard === id ? null : id)}
                  className={`w-full p-4 rounded-xl border text-left transition-all duration-300 animate-ror-fadeInUp ror-stagger-${i + 1} ${
                    expandedExampleCard === id
                      ? 'border-amber-500/40 bg-gradient-to-r from-amber-950/20 to-slate-900/40'
                      : 'border-slate-700/40 bg-slate-900/20 hover:border-slate-600/60'
                  }`}
                >
                  <span className="font-medium text-sm text-slate-100">{title}</span>
                  {expandedExampleCard === id && (
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed animate-ror-fadeInUp">{description}</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'RELATIONSHIP' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Your relationship to ritual</h3>
            <p className="text-sm text-slate-400 leading-relaxed">Where do you stand now?</p>
            <textarea
              value={ritualRelationship}
              onChange={(e) => setRitualRelationship(e.target.value)}
              placeholder="E.g., 'I want rituals but feel like they are too constructed to be real...'"
              rows={4}
              className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-600/50 resize-none leading-relaxed transition-colors"
            />
          </div>
        )}

        {currentStep === 'YOUR_EXAMPLE' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Your routine</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Bring one routine you have (or want to build). Describe it.
            </p>
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 block">The routine</label>
              <textarea
                value={userRoutine}
                onChange={(e) => setUserRoutine(e.target.value)}
                placeholder="E.g., 'Morning tea, same mug, by the window, before checking my phone...'"
                rows={3}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-600/50 resize-none leading-relaxed transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 block">What it provides</label>
              <textarea
                value={routineFunction}
                onChange={(e) => setRoutineFunction(e.target.value)}
                placeholder="E.g., 'A moment of slowness, a pause before the day...'"
                rows={3}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-600/50 resize-none leading-relaxed transition-colors"
              />
            </div>
          </div>
        )}

        {currentStep === 'AI_REFLECTION' && (
          <AIReflectionStep
            isLoading={isLoading}
            reflection={aiReflection}
            keyInsight={aiKeyInsight}
            reaction={aiReaction}
            onReact={(r) => { setAiReaction(r); saveDraft({ aiReaction: r }); }}
          />
        )}

        {currentStep === 'PRINCIPLES' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <div className="flex items-center justify-between">
              <p className="text-xs font-mono text-amber-500/50 uppercase tracking-[0.15em]">Ritual principles</p>
              <ProgressPips count={principleIndex + 1} total={PRINCIPLE_DEFINITIONS.length} />
            </div>

            {/* Previously viewed principles */}
            {principleIndex > 0 && (
              <div className="flex flex-wrap gap-2">
                {PRINCIPLE_DEFINITIONS.slice(0, principleIndex).map(p => (
                  <span key={p.id} className="text-xs font-mono text-slate-500 bg-slate-800/40 px-2.5 py-1 rounded-full border border-slate-700/30">
                    {p.name}
                  </span>
                ))}
              </div>
            )}

            <div
              key={PRINCIPLE_DEFINITIONS[principleIndex].id}
              className="p-5 rounded-xl border-l-4 border-l-amber-500/50 border border-amber-800/20 bg-gradient-to-br from-amber-950/10 to-slate-900/40 space-y-3 animate-ror-fadeInUp"
            >
              <h4 className="text-xl font-display text-amber-100">{PRINCIPLE_DEFINITIONS[principleIndex].name}</h4>
              <p className="text-sm text-slate-300 leading-relaxed">{PRINCIPLE_DEFINITIONS[principleIndex].desc}</p>
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setPrincipleIndex(Math.max(0, principleIndex - 1))}
                disabled={principleIndex === 0}
                className="text-xs text-slate-500 hover:text-slate-300 disabled:opacity-30 transition-colors"
              >
                &larr; Previous
              </button>
              {principleIndex < PRINCIPLE_DEFINITIONS.length - 1 ? (
                <button
                  onClick={() => setPrincipleIndex(principleIndex + 1)}
                  className="text-xs text-amber-400/60 hover:text-amber-300 transition-colors"
                >
                  Next principle &rarr;
                </button>
              ) : (
                <p className="text-xs text-slate-500 italic">All principles introduced.</p>
              )}
            </div>
          </div>
        )}

        {currentStep === 'PRINCIPLE_AUDIT' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Principle audit</h3>
            <p className="text-sm text-slate-400">Which principles are already present in your routine?</p>
            <div className="space-y-2">
              {PRINCIPLE_DEFINITIONS.map(({ id, name }) => (
                <label
                  key={id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-300 ${
                    principlesPresent.includes(id)
                      ? 'border-amber-600/30 bg-amber-950/15'
                      : 'border-slate-800/40 bg-slate-900/20 hover:border-slate-700/60'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={principlesPresent.includes(id)}
                    onChange={(e) => {
                      if (e.target.checked) setPrinciplesPresent([...principlesPresent, id]);
                      else setPrinciplesPresent(principlesPresent.filter(x => x !== id));
                    }}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <span className="text-sm text-slate-300">{name}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-amber-500/50 font-mono text-center">
              {principlesPresent.length} of {PRINCIPLE_DEFINITIONS.length} present
            </p>
          </div>
        )}

        {currentStep === 'GAP_ANALYSIS' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Gap analysis</h3>
            {missingPrinciples.length > 0 ? (
              <>
                <div className="space-y-2">
                  <p className="text-xs font-mono text-amber-500/50 uppercase tracking-wider">Not yet present</p>
                  <div className="flex flex-wrap gap-2">
                    {missingPrinciples.map(({ id, name }) => (
                      <span key={id} className="text-xs font-mono text-amber-300/60 bg-amber-950/20 px-3 py-1.5 rounded-full border border-amber-800/20">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
                <AmberDivider />
                <p className="text-sm text-slate-300 leading-relaxed">
                  What would it take to bring <span className="text-amber-200">{dominantMissing?.name.toLowerCase()}</span> into your routine?
                </p>
                <textarea
                  value={gapResponse}
                  onChange={(e) => setGapResponse(e.target.value)}
                  placeholder="E.g., 'Add an opening gesture...'"
                  rows={3}
                  className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-600/50 resize-none transition-colors"
                />
              </>
            ) : (
              <div className="p-5 rounded-xl border border-amber-800/20 bg-gradient-to-br from-amber-950/15 to-slate-900/40">
                <p className="text-sm text-amber-200 font-serif italic">All principles are present. Your routine is already ritually complete.</p>
              </div>
            )}
          </div>
        )}

        {currentStep === 'INTEGRAL_STATES' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">States within ritual</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              The ritual allows you to move between states: gross embodiment, subtle presence, and causal awareness.
            </p>
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Does this resonate?</p>
              <ReactionButtons value={integralReaction} onChange={(r) => setIntegralReaction(r)} />
            </div>
          </div>
        )}

        {currentStep === 'PRACTICE' && (
          <div className="space-y-5 animate-ror-fadeInUp">
            <h3 className="text-lg font-display text-slate-100">Practice</h3>
            <p className="text-xs font-mono text-amber-500/50 uppercase tracking-wider">One practice for deepening your ritual</p>
            <div className="p-5 rounded-xl border-l-4 border-l-amber-500/50 border border-amber-800/20 bg-gradient-to-r from-amber-950/15 to-slate-900/40">
              <p className="text-sm text-slate-300 leading-relaxed">
                {dominantMissing ? PRACTICE_TEMPLATES[dominantMissing.id] : PRACTICE_TEMPLATES.sincerity}
              </p>
            </div>
          </div>
        )}

        {currentStep === 'CLOSE' && (
          <div className="space-y-6 animate-ror-fadeInUp">
            <div className="flex items-center gap-3">
              <AscensionFlameIcon size={20} className="text-amber-500/40" />
              <h3 className="text-lg font-display text-slate-100">Closing</h3>
            </div>

            {/* Expanding center line */}
            <div className="flex justify-center">
              <div className="h-px w-full max-w-[200px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent animate-sof-expandCenter" />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 block">One shift in how you hold ritual</label>
              <textarea
                value={shiftNote}
                onChange={(e) => setShiftNote(e.target.value)}
                placeholder="E.g., 'I can construct ritual and it still works...'"
                rows={3}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-600/50 resize-none transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 block">One open question</label>
              <textarea
                value={openQuestion}
                onChange={(e) => setOpenQuestion(e.target.value)}
                placeholder="What are you still wondering?"
                rows={3}
                className="w-full bg-slate-900/60 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-600/50 resize-none transition-colors"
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

function AIReflectionStep({ isLoading, reflection, keyInsight, reaction, onReact }: {
  isLoading: boolean;
  reflection: string;
  keyInsight: string;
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
    <div className="space-y-5 animate-ror-fadeInUp">
      <h3 className="text-lg font-display text-slate-100">AI reflection</h3>
      {isLoading && (
        <div className="flex items-center gap-3 py-8">
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
          <p className="text-sm text-slate-400 font-mono transition-all duration-300">
            {loadingPhase === 0 ? 'Reading your routine...' : 'Finding what the form holds...'}
          </p>
        </div>
      )}
      {!isLoading && reflection && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl border border-slate-700/40 bg-slate-900/40 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap animate-ror-fadeInUp">
            {reflection}
          </div>
          {keyInsight && (
            <div className="p-4 rounded-xl border-l-4 border-l-amber-500/50 border border-amber-800/20 bg-gradient-to-r from-amber-950/15 to-transparent animate-ror-fadeInUp ror-stagger-1">
              <p className="text-xs font-mono text-amber-500/50 uppercase tracking-wider mb-1.5">Key insight</p>
              <p className="text-base text-amber-200/90 italic font-serif leading-relaxed">"{keyInsight}"</p>
            </div>
          )}
          <AmberDivider />
          <div className="space-y-2">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">Does this land?</p>
            <ReactionButtons value={reaction} onChange={onReact} />
          </div>
        </div>
      )}
    </div>
  );
}
