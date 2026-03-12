// components/wizards/KeganAssessmentWizard.tsx
// Meaning-Making Mirror — Revised Assessment Experience
// All sub-steps extracted as proper components to respect Rules of Hooks.
// Narrative-first, scaffolded option, three-strategy scoring, epistemic humility.

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  KeganAssessmentSession,
  KeganNarrativeResponse,
  KeganDilemmaProbe,
  KeganScoringResult,
  KeganInterpretation,
  IntegratedInsight,
} from '../../types';
import {
  X,
  ArrowRight,
  Loader2,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Edit3,
  List,
} from 'lucide-react';
import {
  KEGAN_DOMAINS,
  KeganDomainId,
  NARRATIVE_PROMPTS,
  FIXED_PROBES,
  CULTURAL_CONTEXT_OPTIONS,
  AGE_RANGE_OPTIONS,
  CulturalContextId,
  AgeRange,
  UserContext,
  ProbeType,
  ScaffoldedStoryParts,
  assembleScaffoldedStory,
  generateAdaptiveProbe,
  generateSecondAdaptiveProbe,
  generateDilemmaPrompt,
  generateCounterPerspective,
  analyzeKeganSession,
} from '../../services/keganService';

// ═══════════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════════

type WizardStep =
  | 'FRAMING'
  | 'CONTEXT'
  | 'DOMAIN_SELECTION'
  | 'GROWTH_EDGE'
  | 'NARRATIVE_INTRO'
  | 'NARRATIVE_CAPTURE'
  | 'FIXED_PROBES'
  | 'ADAPTIVE_PROBE'
  | 'SECOND_ADAPTIVE_PROBE'
  | 'BETWEEN_NARRATIVES'
  | 'DILEMMA_INTRO'
  | 'DILEMMA_CAPTURE'
  | 'COUNTER_PERSPECTIVE'
  | 'PRE_RESULTS'
  | 'ANALYSIS'
  | 'RESULTS'
  | 'REFLECTION';

interface AdaptiveProbeData {
  probeType: ProbeType;
  question: string;
}

interface WizardState {
  step: WizardStep;
  // Context
  userContext: UserContext;
  selectedDomains: KeganDomainId[];
  growthEdgeNote: string;
  // Narratives
  narratives: KeganNarrativeResponse[];
  currentNarrativeIndex: number;
  currentNarrative: Partial<KeganNarrativeResponse>;
  useScaffolded: boolean;
  scaffoldedParts: ScaffoldedStoryParts;
  scaffoldStep: number;
  // Probes
  currentFixedProbeIndex: number;
  currentAdaptiveProbe: AdaptiveProbeData | null;
  firstAdaptiveProbeResponse: string;
  secondAdaptiveProbe: AdaptiveProbeData | null;
  // Dilemma
  dilemmaPrompt: string;
  dilemmaResponse: Partial<KeganDilemmaProbe>;
  counterPerspective: string;
  // Results
  scoringResult: KeganScoringResult | null;
  selfReflection: string;
  resultResonance: 'resonates' | 'partially' | 'doesnt' | null;
}

interface KeganAssessmentWizardProps {
  onClose: () => void;
  onSave: (session: KeganAssessmentSession) => void;
  session: KeganAssessmentSession | null;
  setDraft: (session: KeganAssessmentSession | null) => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (
    insightId: string,
    wizardType: string,
    sessionId: string
  ) => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════════════

const EMPTY_SCAFFOLD: ScaffoldedStoryParts = {
  whoInvolved: '',
  whatHappened: '',
  whatYouDid: '',
  whatYouFelt: '',
  whatWasAtStake: '',
};

const SCAFFOLD_STEPS: {
  key: keyof ScaffoldedStoryParts;
  prompt: string;
  placeholder: string;
}[] = [
  {
    key: 'whatHappened',
    prompt: 'What happened?',
    placeholder: 'Describe the situation briefly…',
  },
  {
    key: 'whoInvolved',
    prompt: 'Who was involved?',
    placeholder: 'The people who were part of this…',
  },
  {
    key: 'whatYouDid',
    prompt: 'What did you do or say?',
    placeholder: 'How you responded…',
  },
  {
    key: 'whatYouFelt',
    prompt: 'What were you feeling in the moment?',
    placeholder: 'The emotions that were present…',
  },
  {
    key: 'whatWasAtStake',
    prompt: 'What felt most at stake?',
    placeholder: 'What mattered most here…',
  },
];

function createInitialState(session: KeganAssessmentSession | null): WizardState {
  if (session?.scoringResult) {
    return {
      step: 'RESULTS',
      userContext: session.userContext ?? { ageRange: null, culturalContext: null },
      selectedDomains: session.selectedDomains ?? [],
      growthEdgeNote: session.growthEdgeNote ?? '',
      narratives: session.narratives ?? [],
      currentNarrativeIndex: 0,
      currentNarrative: {},
      useScaffolded: false,
      scaffoldedParts: { ...EMPTY_SCAFFOLD },
      scaffoldStep: 0,
      currentFixedProbeIndex: 0,
      currentAdaptiveProbe: null,
      firstAdaptiveProbeResponse: '',
      secondAdaptiveProbe: null,
      dilemmaPrompt: session.dilemmaProbe?.dilemmaPrompt ?? '',
      dilemmaResponse: session.dilemmaProbe ?? {},
      counterPerspective: session.dilemmaProbe?.counterPerspective ?? '',
      scoringResult: session.scoringResult,
      selfReflection: session.selfReflection ?? '',
      resultResonance: session.resultResonance ?? null,
    };
  }

  return {
    step: 'FRAMING',
    userContext: { ageRange: null, culturalContext: null },
    selectedDomains: [],
    growthEdgeNote: '',
    narratives: [],
    currentNarrativeIndex: 0,
    currentNarrative: {},
    useScaffolded: false,
    scaffoldedParts: { ...EMPTY_SCAFFOLD },
    scaffoldStep: 0,
    currentFixedProbeIndex: 0,
    currentAdaptiveProbe: null,
    firstAdaptiveProbeResponse: '',
    secondAdaptiveProbe: null,
    dilemmaPrompt: '',
    dilemmaResponse: {},
    counterPerspective: '',
    scoringResult: null,
    selfReflection: '',
    resultResonance: null,
  };
}

/** Build a draft session object for persistence. */
function buildSessionFromState(state: WizardState): KeganAssessmentSession {
  return {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    userContext: state.userContext,
    selectedDomains: state.selectedDomains,
    growthEdgeNote: state.growthEdgeNote,
    narratives: state.narratives,
    dilemmaProbe:
      state.dilemmaResponse.narrativeResponse
        ? (state.dilemmaResponse as KeganDilemmaProbe)
        : undefined,
    scoringResult: state.scoringResult ?? undefined,
    selfReflection: state.selfReflection,
    resultResonance: state.resultResonance,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// Shared UI atoms
// ═══════════════════════════════════════════════════════════════════════════════

function ProgressDots({
  total,
  current,
}: {
  total: number;
  current: number;
}) {
  return (
    <div className="flex items-center justify-center gap-2 mb-4">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full transition-colors ${
            i < current
              ? 'bg-amber-600'
              : i === current
                ? 'bg-amber-400'
                : 'bg-stone-700'
          }`}
        />
      ))}
    </div>
  );
}

function PrimaryButton({
  onClick,
  disabled,
  loading,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full bg-amber-700/80 hover:bg-amber-600/80 disabled:opacity-40 disabled:cursor-not-allowed text-amber-100 font-medium py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Processing…
        </>
      ) : (
        children
      )}
    </button>
  );
}

function SecondaryButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium py-3 px-4 rounded-xl transition-colors text-sm min-h-[44px]"
    >
      {children}
    </button>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="bg-rose-950/40 border border-rose-800/40 rounded-xl px-4 py-3 text-sm text-rose-300">
      {message}
    </div>
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
  rows = 4,
  minHeight = 'min-h-[120px]',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  rows?: number;
  minHeight?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full bg-stone-800/50 border border-stone-700/50 focus:border-amber-700/50 rounded-xl p-4 text-stone-200 placeholder:text-stone-600 text-sm resize-none outline-none transition-colors ${minHeight}`}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Step Components (proper React components → hooks-safe)
// ═══════════════════════════════════════════════════════════════════════════════

// ─── FRAMING ──────────────────────────────────────────────────────────────────

function FramingStep({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="font-serif text-xl text-stone-200">Meaning-Making Mirror</h3>
        <div className="space-y-3 text-sm text-stone-400 leading-relaxed">
          <p>
            This exploration looks at how you make sense of important moments
            in your life — not what you believe or value, but the underlying
            patterns in how you organize your experience.
          </p>
          <p>A few things worth knowing:</p>
          <ul className="list-disc list-inside space-y-2 ml-2">
            <li>
              There are no "better" or "worse" results. Each pattern has real
              strengths and real costs.
            </li>
            <li>
              How we organize experience often differs from how we think about
              or describe ourselves. If what shows up here surprises you, that
              gap itself is useful information.
            </li>
            <li>
              This is a reflective mirror informed by developmental research,
              not a clinical diagnosis. It works best when you write from
              actual lived experience rather than how you think you "should"
              respond.
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-stone-800/40 border border-stone-700/30 rounded-xl p-4 space-y-3">
        <p className="text-sm text-stone-300">
          Before we begin: how important is it to you to get a particular
          result from this?
        </p>
        <p className="text-xs text-stone-500">
          Notice that honestly — it won't affect anything, but your awareness
          of it will make the reflection more useful.
        </p>
      </div>

      <PrimaryButton onClick={onContinue}>
        Begin <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── CONTEXT ──────────────────────────────────────────────────────────────────

function ContextStep({
  userContext,
  onUpdate,
  onContinue,
}: {
  userContext: UserContext;
  onUpdate: (ctx: UserContext) => void;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="font-serif text-lg text-stone-200">A bit of context</h3>
        <p className="text-sm text-stone-400">
          This helps us interpret your responses more accurately, as
          meaning-making patterns show up differently across cultures and life
          stages. Both are optional.
        </p>
      </div>

      {/* Age range */}
      <div className="space-y-2">
        <label className="text-xs text-stone-500 uppercase tracking-wider">
          Age range
        </label>
        <div className="flex flex-wrap gap-2">
          {AGE_RANGE_OPTIONS.map((age) => (
            <button
              key={age}
              onClick={() => onUpdate({ ...userContext, ageRange: age })}
              className={`text-xs py-1.5 px-3 rounded-lg border transition-all ${
                userContext.ageRange === age
                  ? 'bg-amber-900/30 border-amber-700/50 text-amber-200'
                  : 'bg-stone-800/40 border-stone-700/30 text-stone-500 hover:border-stone-600'
              }`}
            >
              {age}
            </button>
          ))}
        </div>
      </div>

      {/* Cultural context */}
      <div className="space-y-2">
        <label className="text-xs text-stone-500 uppercase tracking-wider">
          Cultural background
        </label>
        <div className="flex flex-wrap gap-2">
          {CULTURAL_CONTEXT_OPTIONS.map((ctx) => (
            <button
              key={ctx.id}
              onClick={() =>
                onUpdate({ ...userContext, culturalContext: ctx.id })
              }
              className={`text-xs py-1.5 px-3 rounded-lg border transition-all ${
                userContext.culturalContext === ctx.id
                  ? 'bg-amber-900/30 border-amber-700/50 text-amber-200'
                  : 'bg-stone-800/40 border-stone-700/30 text-stone-500 hover:border-stone-600'
              }`}
            >
              {ctx.label}
            </button>
          ))}
        </div>
      </div>

      <PrimaryButton onClick={onContinue}>
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── DOMAIN SELECTION ─────────────────────────────────────────────────────────

function DomainSelectionStep({
  selectedDomains,
  onToggle,
  onContinue,
}: {
  selectedDomains: KeganDomainId[];
  onToggle: (id: KeganDomainId) => void;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="font-serif text-lg text-stone-200">
          What feels most alive right now?
        </h3>
        <p className="text-sm text-stone-400">
          Select 2–3 areas where things feel edgy, uncertain, or in motion.
          We'll explore stories from these domains.
        </p>
      </div>

      <div className="space-y-3">
        {KEGAN_DOMAINS.map((domain) => {
          const isSelected = selectedDomains.includes(domain.id);
          return (
            <button
              key={domain.id}
              onClick={() => onToggle(domain.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-amber-900/30 border-amber-700/50 text-stone-200'
                  : 'bg-stone-800/40 border-stone-700/30 text-stone-400 hover:border-stone-600/50'
              }`}
            >
              <div className="font-medium text-sm">{domain.label}</div>
              <div className="text-xs mt-1 opacity-70">
                {domain.description}
              </div>
            </button>
          );
        })}
      </div>

      <PrimaryButton
        onClick={onContinue}
        disabled={selectedDomains.length < 2}
      >
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── GROWTH EDGE ──────────────────────────────────────────────────────────────

function GrowthEdgeStep({
  value,
  onChange,
  onContinue,
}: {
  value: string;
  onChange: (v: string) => void;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="font-serif text-lg text-stone-200">Your growth edge</h3>
        <p className="text-sm text-stone-400">
          In a sentence or two, what feels like your biggest growth edge right
          now? Where are you being stretched or challenged?
        </p>
      </div>

      <Textarea
        value={value}
        onChange={onChange}
        placeholder="What's the edge you're working on…"
        rows={3}
        minHeight="min-h-[100px]"
      />

      <PrimaryButton onClick={onContinue} disabled={!value.trim()}>
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── NARRATIVE INTRO ──────────────────────────────────────────────────────────

function NarrativeIntroStep({
  narrativeCount,
  domainLabel,
  prompt,
  minimumReached,
  onChooseFreeform,
  onChooseScaffolded,
  onSkipToDilemma,
}: {
  narrativeCount: number;
  domainLabel: string;
  prompt: string;
  minimumReached: boolean;
  onChooseFreeform: () => void;
  onChooseScaffolded: () => void;
  onSkipToDilemma: () => void;
}) {
  const isFirst = narrativeCount === 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <span>Story {narrativeCount + 1}</span>
          <span>•</span>
          <span>{domainLabel}</span>
        </div>
        <h3 className="font-serif text-lg text-stone-200">
          {isFirst ? 'Tell me about a moment that mattered' : 'One more story'}
        </h3>
        <p className="text-sm text-stone-400 leading-relaxed">{prompt}</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onChooseFreeform}
          className="flex-1 bg-stone-800/60 hover:bg-stone-700/60 border border-stone-700/50 text-stone-300 py-4 px-4 rounded-xl transition-all flex flex-col items-center gap-2"
        >
          <Edit3 className="w-5 h-5" />
          <span className="text-sm">Write freely</span>
        </button>
        <button
          onClick={onChooseScaffolded}
          className="flex-1 bg-stone-800/60 hover:bg-stone-700/60 border border-stone-700/50 text-stone-300 py-4 px-4 rounded-xl transition-all flex flex-col items-center gap-2"
        >
          <List className="w-5 h-5" />
          <span className="text-sm">Step by step</span>
        </button>
      </div>

      {!isFirst && minimumReached && (
        <button
          onClick={onSkipToDilemma}
          className="w-full text-stone-500 hover:text-stone-400 text-sm py-2"
        >
          Skip to dilemma exploration →
        </button>
      )}
    </div>
  );
}

// ─── NARRATIVE CAPTURE (free-form) ────────────────────────────────────────────

function NarrativeFreeformStep({
  prompt,
  story,
  onStoryChange,
  onSubmit,
  onSwitchToScaffolded,
  error,
}: {
  prompt: string;
  story: string;
  onStoryChange: (v: string) => void;
  onSubmit: () => void;
  onSwitchToScaffolded: () => void;
  error: string | null;
}) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-400 leading-relaxed">{prompt}</p>

      {error && <ErrorBanner message={error} />}

      <Textarea
        value={story}
        onChange={onStoryChange}
        placeholder="Tell your story here…"
        rows={6}
        minHeight="min-h-[180px]"
      />

      <div className="flex justify-between items-center text-xs text-stone-500">
        <span>{story.length} characters</span>
        <button
          onClick={onSwitchToScaffolded}
          className="text-amber-600/70 hover:text-amber-500"
        >
          Switch to step-by-step →
        </button>
      </div>

      <PrimaryButton onClick={onSubmit} disabled={story.length < 50}>
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── NARRATIVE CAPTURE (scaffolded) ───────────────────────────────────────────

function NarrativeScaffoldedStep({
  scaffoldedParts,
  scaffoldStep,
  onPartsChange,
  onStepChange,
  onSubmit,
  error,
}: {
  scaffoldedParts: ScaffoldedStoryParts;
  scaffoldStep: number;
  onPartsChange: (parts: ScaffoldedStoryParts) => void;
  onStepChange: (step: number) => void;
  onSubmit: () => void;
  error: string | null;
}) {
  const current = SCAFFOLD_STEPS[scaffoldStep];
  const isLast = scaffoldStep === SCAFFOLD_STEPS.length - 1;

  return (
    <div className="space-y-6">
      <ProgressDots total={SCAFFOLD_STEPS.length} current={scaffoldStep} />

      <h3 className="font-serif text-lg text-stone-200">{current.prompt}</h3>

      {error && <ErrorBanner message={error} />}

      <Textarea
        value={scaffoldedParts[current.key]}
        onChange={(v) => onPartsChange({ ...scaffoldedParts, [current.key]: v })}
        placeholder={current.placeholder}
        rows={3}
        minHeight="min-h-[100px]"
      />

      <div className="flex gap-3">
        {scaffoldStep > 0 && (
          <button
            onClick={() => onStepChange(scaffoldStep - 1)}
            className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        )}
        <button
          onClick={() => {
            if (isLast) {
              onSubmit();
            } else {
              onStepChange(scaffoldStep + 1);
            }
          }}
          disabled={!scaffoldedParts[current.key]?.trim()}
          className="flex-1 bg-amber-700/80 hover:bg-amber-600/80 disabled:opacity-40 text-amber-100 py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isLast ? 'Continue' : 'Next'}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── FIXED PROBES ─────────────────────────────────────────────────────────────

function FixedProbesStep({
  probeIndex,
  onResponse,
}: {
  probeIndex: number;
  onResponse: (response: string) => void;
}) {
  const [response, setResponse] = useState('');
  const currentProbe = FIXED_PROBES[probeIndex];

  // Reset local state when probeIndex advances
  useEffect(() => {
    setResponse('');
  }, [probeIndex]);

  return (
    <div className="space-y-6">
      <ProgressDots total={FIXED_PROBES.length} current={probeIndex} />

      <p className="font-serif text-base text-stone-200 leading-relaxed">
        {currentProbe}
      </p>

      <Textarea
        value={response}
        onChange={setResponse}
        placeholder="Your response…"
      />

      <PrimaryButton
        onClick={() => onResponse(response.trim())}
        disabled={!response.trim()}
      >
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── ADAPTIVE PROBE ───────────────────────────────────────────────────────────

function AdaptiveProbeStep({
  narrative,
  existingProbeTypes,
  onComplete,
}: {
  narrative: Partial<KeganNarrativeResponse>;
  existingProbeTypes: ProbeType[];
  onComplete: (probeType: ProbeType, response: string) => void;
}) {
  const [probeData, setProbeData] = useState<AdaptiveProbeData | null>(null);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    generateAdaptiveProbe(narrative as KeganNarrativeResponse, existingProbeTypes)
      .then(setProbeData)
      .catch(() =>
        setProbeData({
          probeType: 'espousedVsLived',
          question:
            "You've described how you see this. Was there a moment when your actions didn't match that? What happened inside?",
        })
      )
      .finally(() => setLoading(false));
  }, [narrative, existingProbeTypes]);

  if (loading || !probeData) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
        <p className="text-sm text-stone-400">Preparing follow-up question…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs text-stone-500 uppercase tracking-widest">
          Follow-up
        </p>
        <p className="font-serif text-base text-stone-200 leading-relaxed">
          {probeData.question}
        </p>
      </div>

      <Textarea
        value={response}
        onChange={setResponse}
        placeholder="Your response…"
      />

      <PrimaryButton
        onClick={() => onComplete(probeData.probeType, response.trim())}
        disabled={!response.trim()}
      >
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── SECOND ADAPTIVE PROBE ───────────────────────────────────────────────────

function SecondAdaptiveProbeStep({
  narrative,
  firstProbe,
  existingProbeTypes,
  onComplete,
  onSkip,
}: {
  narrative: Partial<KeganNarrativeResponse>;
  firstProbe: { probeType: ProbeType; question: string; response: string };
  existingProbeTypes: ProbeType[];
  onComplete: (probeType: ProbeType, response: string) => void;
  onSkip: () => void;
}) {
  const [probeData, setProbeData] = useState<AdaptiveProbeData | null>(null);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    generateSecondAdaptiveProbe(
      narrative as KeganNarrativeResponse,
      firstProbe,
      existingProbeTypes
    )
      .then((result) => {
        if (result) {
          setProbeData(result);
        } else {
          // AI decided a second probe isn't needed
          onSkip();
        }
      })
      .catch(() => onSkip())
      .finally(() => setLoading(false));
  }, [narrative, firstProbe, existingProbeTypes, onSkip]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
        <p className="text-sm text-stone-400">Checking if one more question would help…</p>
      </div>
    );
  }

  if (!probeData) return null; // Will have called onSkip already

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs text-stone-500 uppercase tracking-widest">
          One more question
        </p>
        <p className="font-serif text-base text-stone-200 leading-relaxed">
          {probeData.question}
        </p>
      </div>

      <Textarea
        value={response}
        onChange={setResponse}
        placeholder="Your response…"
      />

      <PrimaryButton
        onClick={() => onComplete(probeData.probeType, response.trim())}
        disabled={!response.trim()}
      >
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── BETWEEN NARRATIVES ──────────────────────────────────────────────────────

function BetweenNarrativesStep({
  narrativeCount,
  canAddMore,
  onAddAnother,
  onMoveToDilemma,
}: {
  narrativeCount: number;
  canAddMore: boolean;
  onAddAnother: () => void;
  onMoveToDilemma: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <p className="text-sm text-stone-300">
          {narrativeCount === 2
            ? "That's a solid foundation. You can share one more story for a more detailed picture, or move to the dilemma exploration."
            : "Great — we have enough for a thorough analysis."}
        </p>
      </div>

      <div className="flex gap-3">
        {canAddMore && (
          <SecondaryButton onClick={onAddAnother}>
            One more story
          </SecondaryButton>
        )}
        <button
          onClick={onMoveToDilemma}
          className="flex-1 bg-amber-700/80 hover:bg-amber-600/80 text-amber-100 font-medium py-3 px-4 rounded-xl transition-colors text-sm flex items-center justify-center gap-2 min-h-[44px]"
        >
          Continue <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── DILEMMA INTRO ────────────────────────────────────────────────────────────

function DilemmaIntroStep({
  prompt,
  onContinue,
}: {
  prompt: string;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs text-stone-500 uppercase tracking-widest">
          Dilemma Exploration
        </p>
        <h3 className="font-serif text-lg text-stone-200">
          A moment of real tension
        </h3>
      </div>

      <div className="bg-stone-800/40 border border-stone-700/30 rounded-xl p-4">
        <p className="text-sm text-stone-300 leading-relaxed">{prompt}</p>
      </div>

      <PrimaryButton onClick={onContinue}>
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── DILEMMA CAPTURE ──────────────────────────────────────────────────────────

function DilemmaCaptureStep({
  prompt,
  response,
  onChange,
  onSubmit,
  loading,
  error,
}: {
  prompt: string;
  response: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading: boolean;
  error: string | null;
}) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-400 leading-relaxed">{prompt}</p>

      {error && <ErrorBanner message={error} />}

      <Textarea
        value={response}
        onChange={onChange}
        placeholder="What happened? How did you navigate it? What was hardest?"
        rows={6}
        minHeight="min-h-[180px]"
      />

      <PrimaryButton
        onClick={onSubmit}
        disabled={!response.trim()}
        loading={loading}
      >
        Continue <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── COUNTER PERSPECTIVE ──────────────────────────────────────────────────────

function CounterPerspectiveStep({
  counterPerspective,
  onSubmit,
  loading,
}: {
  counterPerspective: string;
  onSubmit: (response: string) => void;
  loading: boolean;
}) {
  const [response, setResponse] = useState('');

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs text-stone-500 uppercase tracking-widest">
          Another perspective
        </p>
      </div>

      <div className="bg-stone-800/40 border border-stone-700/30 rounded-xl p-4">
        <p className="text-sm text-stone-300 leading-relaxed italic">
          {counterPerspective}
        </p>
      </div>

      <Textarea
        value={response}
        onChange={setResponse}
        placeholder="How do you relate to that perspective?"
      />

      <PrimaryButton
        onClick={() => onSubmit(response.trim())}
        disabled={!response.trim()}
        loading={loading}
      >
        Complete assessment <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── PRE-RESULTS ──────────────────────────────────────────────────────────────

function PreResultsStep({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-4 py-8">
        <p className="text-sm text-stone-300 leading-relaxed max-w-md mx-auto">
          Before we share what we noticed: take a breath. Check in with
          yourself — is there a result you're hoping for or afraid of?
        </p>
        <p className="text-xs text-stone-500 max-w-sm mx-auto">
          Whatever comes up, hold it lightly. How we organize experience is
          not a measure of our worth, intelligence, or spiritual development.
        </p>
      </div>

      <PrimaryButton onClick={onContinue}>
        Show me <ArrowRight className="w-4 h-4" />
      </PrimaryButton>
    </div>
  );
}

// ─── ANALYSIS ─────────────────────────────────────────────────────────────────

function AnalysisStep() {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4">
      <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      <p className="font-serif text-stone-300 text-center">
        Mapping your meaning-making patterns…
      </p>
      <p className="text-xs text-stone-500 text-center max-w-xs">
        Running three independent scoring strategies and cross-validating
        results. This may take 20–30 seconds.
      </p>
    </div>
  );
}

// ─── RESULTS ──────────────────────────────────────────────────────────────────

const CONFIDENCE_BADGES = {
  clear_signal: {
    text: 'Clear signal',
    cls: 'text-emerald-400 bg-emerald-950/50 border-emerald-800/40',
  },
  suggestive_pattern: {
    text: 'Suggestive pattern',
    cls: 'text-amber-400 bg-amber-950/50 border-amber-800/40',
  },
  insufficient_data: {
    text: 'Insufficient data — descriptive only',
    cls: 'text-rose-400 bg-rose-950/50 border-rose-800/40',
  },
} as const;

function ResultsStep({
  interpretation,
  onSaveAndClose,
  onContinueToReflection,
}: {
  interpretation: KeganInterpretation;
  onSaveAndClose: () => void;
  onContinueToReflection: () => void;
}) {
  const [showAbout, setShowAbout] = useState(false);
  const [showStageInfo, setShowStageInfo] = useState(false);
  const badge = CONFIDENCE_BADGES[interpretation.confidenceLevel];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="text-center space-y-2">
        <p className="text-xs text-stone-500 uppercase tracking-widest">
          Current Operating Pattern
        </p>
        {interpretation.confidenceLevel !== 'insufficient_data' && (
          <h3 className="font-serif text-xl text-amber-300">
            {interpretation.centerOfGravityLabel}
          </h3>
        )}
        <span
          className={`inline-block text-xs px-3 py-1 rounded-full border ${badge.cls}`}
        >
          {badge.text}
        </span>
      </div>

      {/* Subject / Object Map */}
      <div className="bg-stone-800/60 border border-stone-700/40 rounded-xl p-5 space-y-4">
        <h4 className="text-xs text-stone-400 uppercase tracking-wider font-medium">
          What You're Embedded In vs. What You Can See
        </h4>
        <div className="space-y-3">
          <div className="space-y-1">
            <p className="text-xs text-amber-600/80 uppercase tracking-wider">
              Currently Subject To
            </p>
            <p className="text-sm text-stone-300 leading-relaxed">
              {interpretation.subjectObjectMap.subjectTo}
            </p>
          </div>
          <div className="border-t border-stone-700/30" />
          <div className="space-y-1">
            <p className="text-xs text-emerald-600/80 uppercase tracking-wider">
              Can Hold as Object
            </p>
            <p className="text-sm text-stone-300 leading-relaxed">
              {interpretation.subjectObjectMap.objectTo}
            </p>
          </div>
        </div>
      </div>

      {/* Consolidation Strengths */}
      <div className="bg-stone-800/60 border border-stone-700/40 rounded-xl p-5 space-y-2">
        <h4 className="text-xs text-stone-400 uppercase tracking-wider font-medium">
          Consolidation Strengths
        </h4>
        <p className="text-sm text-stone-300 leading-relaxed">
          {interpretation.consolidationStrengths}
        </p>
      </div>

      {/* Domain Variation */}
      <div className="bg-stone-800/60 border border-stone-700/40 rounded-xl p-5 space-y-2">
        <h4 className="text-xs text-stone-400 uppercase tracking-wider font-medium">
          Contextual Variation
        </h4>
        <p className="text-sm text-stone-300 leading-relaxed">
          {interpretation.domainVariation}
        </p>
      </div>

      {/* Pattern Consistency */}
      <div className="bg-stone-800/60 border border-stone-700/40 rounded-xl p-5 space-y-2">
        <h4 className="text-xs text-stone-400 uppercase tracking-wider font-medium">
          Pattern Consistency
        </h4>
        <p className="text-sm text-stone-300 leading-relaxed">
          {interpretation.tightness}
        </p>
      </div>

      {/* Growth Frontier */}
      <div className="bg-stone-800/60 border border-amber-900/30 rounded-xl p-5 space-y-2">
        <h4 className="text-xs text-amber-700/80 uppercase tracking-wider font-medium">
          Growth Frontier
        </h4>
        <p className="text-sm text-stone-300 leading-relaxed">
          {interpretation.growthFrontier}
        </p>
      </div>

      {/* Practice Recommendation */}
      {interpretation.practiceRecommendation?.practice && (
        <div className="bg-stone-800/60 border border-stone-700/40 rounded-xl p-5 space-y-2">
          <h4 className="text-xs text-stone-400 uppercase tracking-wider font-medium">
            Something to Try
          </h4>
          {interpretation.practiceRecommendation.storyReference && (
            <p className="text-xs text-stone-500 italic">
              Based on: {interpretation.practiceRecommendation.storyReference}
            </p>
          )}
          <p className="text-sm text-stone-300 leading-relaxed">
            {interpretation.practiceRecommendation.practice}
          </p>
          {interpretation.practiceRecommendation.observation && (
            <p className="text-xs text-stone-500 mt-1">
              Notice: {interpretation.practiceRecommendation.observation}
            </p>
          )}
        </div>
      )}

      {/* Opt-in stage info */}
      {interpretation.confidenceLevel !== 'insufficient_data' && (
        <button
          onClick={() => setShowStageInfo(!showStageInfo)}
          className="w-full text-left flex items-center gap-2 text-xs text-amber-600/60 hover:text-amber-500 py-1"
        >
          <ChevronRight
            className={`w-3.5 h-3.5 transition-transform ${showStageInfo ? 'rotate-90' : ''}`}
          />
          Learn about this developmental pattern
        </button>
      )}

      {showStageInfo && (
        <div className="bg-stone-800/30 border border-stone-700/20 rounded-xl p-4 text-xs text-stone-400 leading-relaxed space-y-2">
          <p>
            This pattern corresponds to what developmental researchers call{' '}
            <span className="text-stone-300">
              {interpretation.centerOfGravityLabel}
            </span>{' '}
            in Robert Kegan's constructive-developmental framework.
          </p>
          <p>
            Kegan describes adult development as a series of qualitative shifts
            in how we organize meaning. Each shift involves something that was
            previously invisible (subject) becoming something we can see and
            work with (object). This is not about intelligence, skill, or
            maturity in the colloquial sense — it's about the underlying
            structure of how you make sense of experience.
          </p>
        </div>
      )}

      {/* About this mirror */}
      <button
        onClick={() => setShowAbout(!showAbout)}
        className="w-full text-left flex items-center gap-2 text-xs text-stone-500 hover:text-stone-400 py-1"
      >
        <HelpCircle className="w-3.5 h-3.5" />
        About this mirror
      </button>

      {showAbout && (
        <div className="bg-stone-800/30 border border-stone-700/20 rounded-xl p-4 space-y-2 text-xs text-stone-500 leading-relaxed">
          <ul className="list-disc list-inside space-y-1.5 ml-1">
            <li>
              This is an approximate mirror, not a formal assessment. A full
              Subject-Object Interview with a trained interviewer would likely
              surface things this format cannot.
            </li>
            <li>
              Kegan's model was developed primarily in Western cultural
              contexts. Some patterns identified here may reflect cultural
              values rather than developmental structure.
            </li>
            <li>
              Developmental models are maps, not territory. This one has been
              influential in leadership and education research but does not
              have the same evidence base as established personality
              assessments.
            </li>
            <li>
              The primary value is in the reflection itself, not in any label.
            </li>
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <SecondaryButton onClick={onSaveAndClose}>Save & close</SecondaryButton>
        <button
          onClick={onContinueToReflection}
          className="flex-1 bg-amber-700/80 hover:bg-amber-600/80 text-amber-100 font-medium py-3 px-4 rounded-xl transition-colors text-sm flex items-center justify-center gap-2 min-h-[44px]"
        >
          Reflect <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── REFLECTION ───────────────────────────────────────────────────────────────

function ReflectionStep({
  selfReflection,
  resultResonance,
  onReflectionChange,
  onResonanceChange,
  onSave,
}: {
  selfReflection: string;
  resultResonance: 'resonates' | 'partially' | 'doesnt' | null;
  onReflectionChange: (v: string) => void;
  onResonanceChange: (v: 'resonates' | 'partially' | 'doesnt') => void;
  onSave: () => void;
}) {
  const resonanceOptions: {
    value: 'resonates' | 'partially' | 'doesnt';
    label: string;
  }[] = [
    { value: 'resonates', label: 'This rings true' },
    { value: 'partially', label: 'Partly — some surprises' },
    { value: 'doesnt', label: "This doesn't feel like me" },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="font-serif text-lg text-stone-200">
          What lands, and what doesn't?
        </h3>
        <p className="text-xs text-stone-500">
          Engaging with your reaction is part of the process.
        </p>
      </div>

      <div className="flex gap-2">
        {resonanceOptions.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => onResonanceChange(value)}
            className={`flex-1 text-xs py-2 px-3 rounded-lg border transition-all ${
              resultResonance === value
                ? 'bg-amber-900/30 border-amber-700/50 text-amber-200'
                : 'bg-stone-800/40 border-stone-700/30 text-stone-500 hover:border-stone-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <Textarea
        value={selfReflection}
        onChange={onReflectionChange}
        placeholder="What surprised you? What feels accurate? What feels off?"
      />

      <PrimaryButton onClick={onSave}>Save & complete</PrimaryButton>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main Wizard Orchestrator
// ═══════════════════════════════════════════════════════════════════════════════

export default function KeganAssessmentWizard({
  onClose,
  onSave,
  session,
  setDraft,
  insightContext,
  markInsightAsAddressed,
}: KeganAssessmentWizardProps) {
  const [state, setState] = useState<WizardState>(() =>
    createInitialState(session)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── State helpers ───────────────────────────────────────────────────────────

  const patch = useCallback((updates: Partial<WizardState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  /** Persist current state as a draft so refresh doesn't lose data. */
  const persistDraft = useCallback(
    (overrides?: Partial<WizardState>) => {
      const merged = overrides ? { ...state, ...overrides } : state;
      setDraft(buildSessionFromState(merged));
    },
    [state, setDraft]
  );

  // ── Derived values ─────────────────────────────────────────────────────────

  const currentDomain = useMemo(
    () =>
      state.selectedDomains[state.currentNarrativeIndex] ??
      state.selectedDomains[0],
    [state.selectedDomains, state.currentNarrativeIndex]
  );

  const currentDomainLabel = useMemo(
    () => KEGAN_DOMAINS.find((d) => d.id === currentDomain)?.label ?? '',
    [currentDomain]
  );

  const currentPrompt = useMemo(() => {
    if (!currentDomain) return '';
    const prompts = NARRATIVE_PROMPTS[currentDomain];
    return prompts[state.currentNarrativeIndex % prompts.length];
  }, [currentDomain, state.currentNarrativeIndex]);

  const minimumNarrativesReached = state.narratives.length >= 2;
  const canAddMoreNarratives = state.narratives.length < 3;

  const allUsedProbeTypes = useMemo(
    () =>
      state.narratives.flatMap(
        (n) => n.adaptiveProbeResponses?.map((p) => p.probeType) ?? []
      ),
    [state.narratives]
  );

  // ── Navigation handlers ────────────────────────────────────────────────────

  const handleFramingContinue = useCallback(() => {
    patch({ step: 'CONTEXT' });
  }, [patch]);

  const handleContextContinue = useCallback(() => {
    persistDraft({ step: 'DOMAIN_SELECTION' });
    patch({ step: 'DOMAIN_SELECTION' });
  }, [patch, persistDraft]);

  const handleDomainToggle = useCallback(
    (domainId: KeganDomainId) => {
      setState((prev) => {
        const isSelected = prev.selectedDomains.includes(domainId);
        if (isSelected) {
          return {
            ...prev,
            selectedDomains: prev.selectedDomains.filter((d) => d !== domainId),
          };
        }
        if (prev.selectedDomains.length < 3) {
          return {
            ...prev,
            selectedDomains: [...prev.selectedDomains, domainId],
          };
        }
        return prev;
      });
    },
    []
  );

  const handleDomainContinue = useCallback(() => {
    persistDraft({ step: 'GROWTH_EDGE' });
    patch({ step: 'GROWTH_EDGE' });
  }, [patch, persistDraft]);

  const handleGrowthEdgeContinue = useCallback(() => {
    const prompt = generateDilemmaPrompt(state.selectedDomains);
    persistDraft({ dilemmaPrompt: prompt, step: 'NARRATIVE_INTRO' });
    patch({ dilemmaPrompt: prompt, step: 'NARRATIVE_INTRO' });
  }, [state.selectedDomains, patch, persistDraft]);

  // ── Narrative flow ─────────────────────────────────────────────────────────

  const handleChooseFreeform = useCallback(() => {
    patch({ useScaffolded: false, step: 'NARRATIVE_CAPTURE' });
  }, [patch]);

  const handleChooseScaffolded = useCallback(() => {
    patch({
      useScaffolded: true,
      scaffoldStep: 0,
      scaffoldedParts: { ...EMPTY_SCAFFOLD },
      step: 'NARRATIVE_CAPTURE',
    });
  }, [patch]);

  const handleStorySubmit = useCallback(() => {
    const story = state.useScaffolded
      ? assembleScaffoldedStory(state.scaffoldedParts)
      : state.currentNarrative.story ?? '';

    if (story.trim().length < 50) {
      setError('Please share a bit more detail about what happened.');
      return;
    }
    setError(null);

    patch({
      currentNarrative: {
        ...state.currentNarrative,
        domain: currentDomain,
        story: story.trim(),
        promptUsed: currentPrompt,
        isScaffolded: state.useScaffolded,
      },
      step: 'FIXED_PROBES',
      currentFixedProbeIndex: 0,
    });
  }, [state, currentDomain, currentPrompt, patch]);

  const handleFixedProbeResponse = useCallback(
    (response: string) => {
      const idx = state.currentFixedProbeIndex;
      const updated = { ...state.currentNarrative };

      if (idx === 0) updated.stakesResponse = response;
      else if (idx === 1) updated.perspectiveResponse = response;
      else updated.retrospectiveResponse = response;

      if (idx < FIXED_PROBES.length - 1) {
        patch({
          currentNarrative: updated,
          currentFixedProbeIndex: idx + 1,
        });
      } else {
        // Move to first adaptive probe
        patch({
          currentNarrative: updated,
          step: 'ADAPTIVE_PROBE',
          currentAdaptiveProbe: null,
          firstAdaptiveProbeResponse: '',
        });
      }
    },
    [state.currentFixedProbeIndex, state.currentNarrative, patch]
  );

  const handleFirstAdaptiveProbeComplete = useCallback(
    (probeType: ProbeType, response: string) => {
      // Store first probe result, try for a second
      patch({
        currentAdaptiveProbe: { probeType, question: '' },
        firstAdaptiveProbeResponse: response,
        currentNarrative: {
          ...state.currentNarrative,
          adaptiveProbeResponses: [
            ...(state.currentNarrative.adaptiveProbeResponses ?? []),
            { probeType, response },
          ],
        },
        step: 'SECOND_ADAPTIVE_PROBE',
        secondAdaptiveProbe: null,
      });
    },
    [state.currentNarrative, patch]
  );

  const completeNarrative = useCallback(
    (additionalProbe?: { probeType: ProbeType; response: string }) => {
      const probes = [
        ...(state.currentNarrative.adaptiveProbeResponses ?? []),
      ];
      if (additionalProbe) probes.push(additionalProbe);

      const completedNarrative: KeganNarrativeResponse = {
        domain: state.currentNarrative.domain!,
        story: state.currentNarrative.story!,
        promptUsed: state.currentNarrative.promptUsed!,
        isScaffolded: state.currentNarrative.isScaffolded ?? false,
        stakesResponse: state.currentNarrative.stakesResponse!,
        perspectiveResponse: state.currentNarrative.perspectiveResponse!,
        retrospectiveResponse: state.currentNarrative.retrospectiveResponse!,
        adaptiveProbeResponses: probes,
      };

      const updatedNarratives = [...state.narratives, completedNarrative];
      const nextIndex = state.currentNarrativeIndex + 1;

      const newState: Partial<WizardState> = {
        narratives: updatedNarratives,
        currentNarrative: {},
        scaffoldedParts: { ...EMPTY_SCAFFOLD },
        scaffoldStep: 0,
        currentNarrativeIndex: nextIndex,
        currentAdaptiveProbe: null,
        firstAdaptiveProbeResponse: '',
        secondAdaptiveProbe: null,
      };

      if (updatedNarratives.length >= 2) {
        newState.step =
          updatedNarratives.length < 3
            ? 'BETWEEN_NARRATIVES'
            : 'DILEMMA_INTRO';
      } else {
        newState.step = 'NARRATIVE_INTRO';
      }

      persistDraft(newState);
      patch(newState);
    },
    [state, patch, persistDraft]
  );

  const handleSecondAdaptiveProbeComplete = useCallback(
    (probeType: ProbeType, response: string) => {
      completeNarrative({ probeType, response });
    },
    [completeNarrative]
  );

  const handleSecondAdaptiveProbeSkip = useCallback(() => {
    completeNarrative();
  }, [completeNarrative]);

  // ── Dilemma flow ───────────────────────────────────────────────────────────

  const handleDilemmaSubmit = useCallback(async () => {
    const text = state.dilemmaResponse.narrativeResponse?.trim();
    if (!text) {
      setError('Please share your experience with this dilemma.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const counter = await generateCounterPerspective(
        state.dilemmaResponse.userDilemma ?? state.dilemmaPrompt,
        text
      );
      patch({ counterPerspective: counter, step: 'COUNTER_PERSPECTIVE' });
    } catch {
      setError('Failed to generate follow-up. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [state, patch]);

  const handleCounterPerspectiveSubmit = useCallback(
    async (response: string) => {
      const completedDilemma: KeganDilemmaProbe = {
        dilemmaPrompt: state.dilemmaPrompt,
        userDilemma:
          state.dilemmaResponse.userDilemma ?? state.dilemmaPrompt,
        narrativeResponse: state.dilemmaResponse.narrativeResponse!,
        counterPerspective: state.counterPerspective,
        counterPerspectiveResponse: response,
      };

      patch({
        dilemmaResponse: completedDilemma,
        step: 'ANALYSIS',
      });
      persistDraft({ dilemmaResponse: completedDilemma });

      setIsLoading(true);
      setError(null);

      try {
        const result = await analyzeKeganSession(
          state.narratives,
          completedDilemma,
          state.selectedDomains,
          state.growthEdgeNote,
          state.userContext
        );

        // Persist profile for cross-wizard injection
        localStorage.setItem(
          'aura-kegan-profile',
          JSON.stringify({
            numericScore: result.interpretation.numericScore,
            centerOfGravityLabel: result.interpretation.centerOfGravityLabel,
            confidenceLevel: result.interpretation.confidenceLevel,
          })
        );

        patch({ scoringResult: result, step: 'PRE_RESULTS' });
        persistDraft({ scoringResult: result });
      } catch {
        setError('Analysis failed. Please check your connection and try again.');
        patch({ step: 'COUNTER_PERSPECTIVE' });
      } finally {
        setIsLoading(false);
      }
    },
    [state, patch, persistDraft]
  );

  // ── Save handlers ──────────────────────────────────────────────────────────

  const doSave = useCallback(
    (continueToReflection: boolean) => {
      if (!state.scoringResult) return;

      const sess = buildSessionFromState(state);
      setDraft(sess);

      if (continueToReflection) {
        patch({ step: 'REFLECTION' });
      } else {
        onSave(sess);
        if (insightContext?.id) {
          markInsightAsAddressed(
            insightContext.id,
            'Kegan Assessment',
            sess.id
          );
        }
        onClose();
      }
    },
    [
      state,
      setDraft,
      onSave,
      onClose,
      insightContext,
      markInsightAsAddressed,
      patch,
    ]
  );

  const handleFinalSave = useCallback(() => {
    if (!state.scoringResult) return;
    const sess = buildSessionFromState(state);
    onSave(sess);
    if (insightContext?.id) {
      markInsightAsAddressed(insightContext.id, 'Kegan Assessment', sess.id);
    }
    onClose();
  }, [state, onSave, onClose, insightContext, markInsightAsAddressed]);

  // ── Render step ────────────────────────────────────────────────────────────

  const renderStep = (): React.ReactNode => {
    switch (state.step) {
      case 'FRAMING':
        return <FramingStep onContinue={handleFramingContinue} />;

      case 'CONTEXT':
        return (
          <ContextStep
            userContext={state.userContext}
            onUpdate={(ctx) => patch({ userContext: ctx })}
            onContinue={handleContextContinue}
          />
        );

      case 'DOMAIN_SELECTION':
        return (
          <DomainSelectionStep
            selectedDomains={state.selectedDomains}
            onToggle={handleDomainToggle}
            onContinue={handleDomainContinue}
          />
        );

      case 'GROWTH_EDGE':
        return (
          <GrowthEdgeStep
            value={state.growthEdgeNote}
            onChange={(v) => patch({ growthEdgeNote: v })}
            onContinue={handleGrowthEdgeContinue}
          />
        );

      case 'NARRATIVE_INTRO':
        return (
          <NarrativeIntroStep
            narrativeCount={state.narratives.length}
            domainLabel={currentDomainLabel}
            prompt={currentPrompt}
            minimumReached={minimumNarrativesReached}
            onChooseFreeform={handleChooseFreeform}
            onChooseScaffolded={handleChooseScaffolded}
            onSkipToDilemma={() => patch({ step: 'DILEMMA_INTRO' })}
          />
        );

      case 'NARRATIVE_CAPTURE':
        return state.useScaffolded ? (
          <NarrativeScaffoldedStep
            scaffoldedParts={state.scaffoldedParts}
            scaffoldStep={state.scaffoldStep}
            onPartsChange={(parts) => patch({ scaffoldedParts: parts })}
            onStepChange={(s) => patch({ scaffoldStep: s })}
            onSubmit={handleStorySubmit}
            error={error}
          />
        ) : (
          <NarrativeFreeformStep
            prompt={currentPrompt}
            story={state.currentNarrative.story ?? ''}
            onStoryChange={(v) =>
              patch({
                currentNarrative: { ...state.currentNarrative, story: v },
              })
            }
            onSubmit={handleStorySubmit}
            onSwitchToScaffolded={handleChooseScaffolded}
            error={error}
          />
        );

      case 'FIXED_PROBES':
        return (
          <FixedProbesStep
            probeIndex={state.currentFixedProbeIndex}
            onResponse={handleFixedProbeResponse}
          />
        );

      case 'ADAPTIVE_PROBE':
        return (
          <AdaptiveProbeStep
            narrative={state.currentNarrative}
            existingProbeTypes={allUsedProbeTypes}
            onComplete={handleFirstAdaptiveProbeComplete}
          />
        );

      case 'SECOND_ADAPTIVE_PROBE':
        return (
          <SecondAdaptiveProbeStep
            narrative={state.currentNarrative}
            firstProbe={{
              probeType: state.currentAdaptiveProbe!.probeType,
              question: state.currentAdaptiveProbe!.question,
              response: state.firstAdaptiveProbeResponse,
            }}
            existingProbeTypes={allUsedProbeTypes}
            onComplete={handleSecondAdaptiveProbeComplete}
            onSkip={handleSecondAdaptiveProbeSkip}
          />
        );

      case 'BETWEEN_NARRATIVES':
        return (
          <BetweenNarrativesStep
            narrativeCount={state.narratives.length}
            canAddMore={canAddMoreNarratives}
            onAddAnother={() => patch({ step: 'NARRATIVE_INTRO' })}
            onMoveToDilemma={() => patch({ step: 'DILEMMA_INTRO' })}
          />
        );

      case 'DILEMMA_INTRO':
        return (
          <DilemmaIntroStep
            prompt={state.dilemmaPrompt}
            onContinue={() => patch({ step: 'DILEMMA_CAPTURE' })}
          />
        );

      case 'DILEMMA_CAPTURE':
        return (
          <DilemmaCaptureStep
            prompt={state.dilemmaPrompt}
            response={state.dilemmaResponse.narrativeResponse ?? ''}
            onChange={(v) =>
              patch({
                dilemmaResponse: {
                  ...state.dilemmaResponse,
                  narrativeResponse: v,
                  userDilemma: state.dilemmaPrompt,
                },
              })
            }
            onSubmit={handleDilemmaSubmit}
            loading={isLoading}
            error={error}
          />
        );

      case 'COUNTER_PERSPECTIVE':
        return (
          <CounterPerspectiveStep
            counterPerspective={state.counterPerspective}
            onSubmit={handleCounterPerspectiveSubmit}
            loading={isLoading}
          />
        );

      case 'PRE_RESULTS':
        return (
          <PreResultsStep onContinue={() => patch({ step: 'RESULTS' })} />
        );

      case 'ANALYSIS':
        return <AnalysisStep />;

      case 'RESULTS':
        if (!state.scoringResult) return <AnalysisStep />;
        return (
          <ResultsStep
            interpretation={state.scoringResult.interpretation}
            onSaveAndClose={() => doSave(false)}
            onContinueToReflection={() => doSave(true)}
          />
        );

      case 'REFLECTION':
        return (
          <ReflectionStep
            selfReflection={state.selfReflection}
            resultResonance={state.resultResonance}
            onReflectionChange={(v) => patch({ selfReflection: v })}
            onResonanceChange={(v) => patch({ resultResonance: v })}
            onSave={handleFinalSave}
          />
        );

      default:
        return null;
    }
  };

  // ── Shell ──────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 bg-stone-950/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-900 border border-stone-700/50 rounded-2xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-stone-900/95 backdrop-blur-sm border-b border-stone-700/30 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="font-serif text-lg text-stone-100">
              Meaning-Making Mirror
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Developmental Reflection
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-stone-500 hover:text-stone-300 transition-colors p-1 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">{renderStep()}</div>
      </div>
    </div>
  );
}
