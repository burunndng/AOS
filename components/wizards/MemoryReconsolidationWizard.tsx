import React, { useReducer, useRef, useEffect } from 'react';
import {
  MemoryReconsolidationSession,
  ImplicitBelief,
  ContradictionInsight,
  JuxtapositionCycle,
  IntegrationSelection,
  GroundingOption,
  SessionCompletionSummary,
  IntegrationChoiceType,
  IntegratedInsight
} from '../../types.ts';
import { X, ArrowRight, Download, Copy, Search, CheckCircle } from 'lucide-react';
import {
  extractImplicitBeliefs,
  type ExtractImplicitBeliefsPayload,
} from '../../services/memoryReconsolidationService.ts';
import { GROUNDING_OPTIONS } from '../../constants.ts';
import { callGrokThenAIJson } from '../../services/ai/aiCore';
import { z } from 'zod';
import { detectCrisisLevel, type CrisisLevel } from '../../utils/crisisDetection';
import SafetyBanner from '../shared/SafetyBanner';
import { DisclaimerBanner } from '../shared/DisclaimerBanner';

interface MemoryReconsolidationWizardProps {
  onClose: () => void;
  onSave: (session: MemoryReconsolidationSession) => void;
  session: any | null;
  setDraft: (session: any | null) => void;
  userId: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}

// ============================================================================
// State Machine & Types
// ============================================================================

type WizardStep =
  | 'ONBOARDING'
  | 'SITUATION_DESCRIPTION'
  | 'SOMATIC_ACTIVATION'
  | 'BELIEF_ARTICULATION'
  | 'CONTRADICTION_DISCOVERY'
  | 'JUXTAPOSITION'
  | 'VERIFICATION'
  | 'INTEGRATION'
  | 'COMPLETE';

interface WizardState {
  // Core session data
  session: MemoryReconsolidationSession;

  // UI state
  currentStep: WizardStep;
  isLoading: boolean;
  error: string | null;

  // Form inputs (scoped by step)
  situationDescription: string;
  somaticLocation: string;
  somaticActivationIntensity: number; // Current body activation BEFORE belief work
  beliefStatement: string;

  // Contradiction discovery (user-led)
  userContradictionExamples: string[]; // User writes their own contradictions
  userGeneratedNewTruths: string[];

  // Juxtaposition state
  currentJuxtapositionIndex: number;
  juxSomaticNotes: Record<number, string>;
  juxVerificationNeeded: boolean;

  // Verification state (NEW)
  verificationIntensity: number; // Re-activation of old belief
  verificationNotes: string;

  // AI Synthesis
  synthesisText: string | null;
  isGeneratingSynthesis: boolean;

  // Post-work check-in
  postActivationIntensity: number; // After all work
  emotionalNotes: string;
  somaticShiftNotes: string;
  cognitiveShifts: string;

  // Integration
  integrationChoice: 'curated' | 'self-guided' | null;
  selectedPractices: string[];
  customPlan: string;
  schedulingCommitment: string;
  selectedGrounding: string[];
  searchFilter: string;

  // Completion
  completionData: any;
  copied: boolean;
  linkedInsightId?: string;
  crisisLevel: CrisisLevel; // Crisis detection
}

type WizardAction =
  | { type: 'SET_SITUATION'; payload: string }
  | { type: 'SET_SOMATIC_LOCATION'; payload: string }
  | { type: 'SET_SOMATIC_INTENSITY'; payload: number }
  | { type: 'SET_BELIEF_STATEMENT'; payload: string }
  | { type: 'ADD_CONTRADICTION'; payload: string }
  | { type: 'REMOVE_CONTRADICTION'; payload: number }
  | { type: 'ADD_NEW_TRUTH'; payload: string }
  | { type: 'REMOVE_NEW_TRUTH'; payload: number }
  | { type: 'SET_JUXTAPOSITION_INDEX'; payload: number }
  | { type: 'SET_JUX_SOMATIC_NOTE'; payload: { index: number; notes: string } }
  | { type: 'SET_VERIFICATION_INTENSITY'; payload: number }
  | { type: 'SET_VERIFICATION_NOTES'; payload: string }
  | { type: 'SET_SYNTHESIS_TEXT'; payload: string | null }
  | { type: 'SET_GENERATING_SYNTHESIS'; payload: boolean }
  | { type: 'SET_POST_INTENSITY'; payload: number }
  | { type: 'SET_EMOTIONAL_NOTES'; payload: string }
  | { type: 'SET_SOMATIC_SHIFT_NOTES'; payload: string }
  | { type: 'SET_COGNITIVE_SHIFTS'; payload: string }
  | { type: 'SET_INTEGRATION_CHOICE'; payload: 'curated' | 'self-guided' }
  | { type: 'TOGGLE_PRACTICE'; payload: string }
  | { type: 'SET_CUSTOM_PLAN'; payload: string }
  | { type: 'SET_SCHEDULING'; payload: string }
  | { type: 'TOGGLE_GROUNDING'; payload: string }
  | { type: 'SET_SEARCH_FILTER'; payload: string }
  | { type: 'ADVANCE_STEP'; payload?: { beliefs?: ImplicitBelief[] } }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_COMPLETION_DATA'; payload: any }
  | { type: 'SET_COPIED'; payload: boolean }
  | { type: 'SET_CRISIS_LEVEL'; payload: CrisisLevel };

// ============================================================================
// Reducer
// ============================================================================

const initialState = (draft: any, insightContext: any): WizardState => ({
  session: draft || {
    id: `memrecon-${Date.now()}`,
    date: new Date().toISOString(),
    currentStep: 'ONBOARDING',
    implicitBeliefs: [],
    contradictionInsights: [],
    juxtapositionCycles: [],
    groundingOptions: GROUNDING_OPTIONS,
    integrationSelections: [],
    baselineIntensity: 5,
  },
  currentStep: draft?.currentStep || 'ONBOARDING',
  isLoading: false,
  error: null,
  situationDescription: draft?.situationDescription || '',
  somaticLocation: draft?.somaticLocation || '',
  somaticActivationIntensity: draft?.somaticActivationIntensity || 5,
  beliefStatement: draft?.beliefStatement || '',
  userContradictionExamples: draft?.userContradictionExamples || [],
  userGeneratedNewTruths: draft?.userGeneratedNewTruths || [],
  currentJuxtapositionIndex: 0,
  juxSomaticNotes: {},
  juxVerificationNeeded: false,
  verificationIntensity: draft?.verificationIntensity || 5,
  verificationNotes: draft?.verificationNotes || '',
  synthesisText: draft?.synthesisText || null,
  isGeneratingSynthesis: false,
  postActivationIntensity: draft?.postActivationIntensity || 5,
  emotionalNotes: draft?.emotionalNotes || '',
  somaticShiftNotes: draft?.somaticShiftNotes || '',
  cognitiveShifts: draft?.cognitiveShifts || '',
  integrationChoice: draft?.integrationChoice || null,
  selectedPractices: draft?.selectedPractices || [],
  customPlan: draft?.customPlan || '',
  schedulingCommitment: draft?.schedulingCommitment || '',
  selectedGrounding: draft?.selectedGrounding || [],
  searchFilter: '',
  completionData: null,
  copied: false,
  linkedInsightId: draft?.linkedInsightId || insightContext?.id,
  crisisLevel: 'none' as CrisisLevel,
});

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_SITUATION':
      return { ...state, situationDescription: action.payload };
    case 'SET_SOMATIC_LOCATION':
      return { ...state, somaticLocation: action.payload };
    case 'SET_SOMATIC_INTENSITY':
      return { ...state, somaticActivationIntensity: action.payload };
    case 'SET_BELIEF_STATEMENT':
      return { ...state, beliefStatement: action.payload };
    case 'ADD_CONTRADICTION':
      return {
        ...state,
        userContradictionExamples: [...state.userContradictionExamples, action.payload],
      };
    case 'REMOVE_CONTRADICTION':
      return {
        ...state,
        userContradictionExamples: state.userContradictionExamples.filter((_, i) => i !== action.payload),
      };
    case 'ADD_NEW_TRUTH':
      return {
        ...state,
        userGeneratedNewTruths: [...state.userGeneratedNewTruths, action.payload],
      };
    case 'REMOVE_NEW_TRUTH':
      return {
        ...state,
        userGeneratedNewTruths: state.userGeneratedNewTruths.filter((_, i) => i !== action.payload),
      };
    case 'SET_JUXTAPOSITION_INDEX':
      return { ...state, currentJuxtapositionIndex: action.payload };
    case 'SET_JUX_SOMATIC_NOTE':
      return {
        ...state,
        juxSomaticNotes: {
          ...state.juxSomaticNotes,
          [action.payload.index]: action.payload.notes,
        },
      };
    case 'SET_VERIFICATION_INTENSITY':
      return { ...state, verificationIntensity: action.payload };
    case 'SET_VERIFICATION_NOTES':
      return { ...state, verificationNotes: action.payload };
    case 'SET_SYNTHESIS_TEXT':
      return { ...state, synthesisText: action.payload };
    case 'SET_GENERATING_SYNTHESIS':
      return { ...state, isGeneratingSynthesis: action.payload };
    case 'SET_POST_INTENSITY':
      return { ...state, postActivationIntensity: action.payload };
    case 'SET_EMOTIONAL_NOTES':
      return { ...state, emotionalNotes: action.payload };
    case 'SET_SOMATIC_SHIFT_NOTES':
      return { ...state, somaticShiftNotes: action.payload };
    case 'SET_COGNITIVE_SHIFTS':
      return { ...state, cognitiveShifts: action.payload };
    case 'SET_INTEGRATION_CHOICE':
      return { ...state, integrationChoice: action.payload };
    case 'TOGGLE_PRACTICE':
      return {
        ...state,
        selectedPractices: state.selectedPractices.includes(action.payload)
          ? state.selectedPractices.filter(p => p !== action.payload)
          : [...state.selectedPractices, action.payload],
      };
    case 'SET_CUSTOM_PLAN':
      return { ...state, customPlan: action.payload };
    case 'SET_SCHEDULING':
      return { ...state, schedulingCommitment: action.payload };
    case 'TOGGLE_GROUNDING':
      return {
        ...state,
        selectedGrounding: state.selectedGrounding.includes(action.payload)
          ? state.selectedGrounding.filter(g => g !== action.payload)
          : [...state.selectedGrounding, action.payload],
      };
    case 'SET_SEARCH_FILTER':
      return { ...state, searchFilter: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_COMPLETION_DATA':
      return { ...state, completionData: action.payload };
    case 'SET_COPIED':
      return { ...state, copied: action.payload };
    case 'SET_CRISIS_LEVEL':
      return { ...state, crisisLevel: action.payload };
    case 'ADVANCE_STEP': {
      const stepSequence: WizardStep[] = [
        'ONBOARDING',
        'SITUATION_DESCRIPTION',
        'SOMATIC_ACTIVATION',
        'BELIEF_ARTICULATION',
        'CONTRADICTION_DISCOVERY',
        'JUXTAPOSITION',
        'VERIFICATION',
        'INTEGRATION',
        'COMPLETE',
      ];
      const currentIndex = stepSequence.indexOf(state.currentStep);
      const nextStep = currentIndex < stepSequence.length - 1
        ? stepSequence[currentIndex + 1]
        : state.currentStep;

      const updatedSession = { ...state.session };
      updatedSession.currentStep = nextStep as any;
      if (action.payload?.beliefs) {
        updatedSession.implicitBeliefs = action.payload.beliefs;
        updatedSession.baselineIntensity = state.somaticActivationIntensity;
      }

      return {
        ...state,
        currentStep: nextStep,
        session: updatedSession,
      };
    }
    default:
      return state;
  }
}

// ============================================================================
// Guiding Questions (AI prompts to help user discover contradictions)
// ============================================================================

const getContradictionGuidingQuestions = (belief: string): string[] => [
  `Can you remember a specific time when "${belief}" was NOT true about you?`,
  `Think of someone in your life who sees you differently than this belief suggests. What do they see in you?`,
  `When have you surprised yourself by doing something that contradicts this belief?`,
  `What evidence from your actual lived experience challenges this belief?`,
  `If someone who loves you heard you say this belief, how would they respond with their own counter-examples?`,
];

// ============================================================================
// Component
// ============================================================================

function MemoryReconsolidationWizard({
  onClose,
  onSave,
  session: draft,
  setDraft,
  userId,
  insightContext,
  markInsightAsAddressed
}: MemoryReconsolidationWizardProps) {
  const [state, dispatch] = useReducer(wizardReducer, initialState(draft, insightContext));
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    prefersReducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const handleSaveDraftAndClose = () => {
    setDraft({
      ...state.session,
      currentStep: state.currentStep,
      situationDescription: state.situationDescription,
      somaticLocation: state.somaticLocation,
      somaticActivationIntensity: state.somaticActivationIntensity,
      beliefStatement: state.beliefStatement,
      userContradictionExamples: state.userContradictionExamples,
      userGeneratedNewTruths: state.userGeneratedNewTruths,
      verificationIntensity: state.verificationIntensity,
      verificationNotes: state.verificationNotes,
      synthesisText: state.synthesisText,
      postActivationIntensity: state.postActivationIntensity,
      emotionalNotes: state.emotionalNotes,
      somaticShiftNotes: state.somaticShiftNotes,
      cognitiveShifts: state.cognitiveShifts,
      integrationChoice: state.integrationChoice,
      selectedPractices: state.selectedPractices,
      customPlan: state.customPlan,
      schedulingCommitment: state.schedulingCommitment,
      selectedGrounding: state.selectedGrounding,
    });
    onClose();
  };

  const handleExtractBeliefs = async () => {
    if (state.beliefStatement.trim().length < 20) {
      dispatch({ type: 'SET_ERROR', payload: 'Please provide a clear belief statement' });
      return;
    }

    // Crisis detection on belief statement
    const beliefCrisisLevel = detectCrisisLevel(state.beliefStatement);
    dispatch({ type: 'SET_CRISIS_LEVEL', payload: beliefCrisisLevel });
    if (beliefCrisisLevel === 'high') {
      dispatch({ type: 'SET_ERROR', payload: 'It sounds like you may be in significant distress. Please reach out to a crisis support line before continuing.' });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Create a belief from user's statement
      const belief: ImplicitBelief = {
        id: `belief-${Date.now()}`,
        belief: state.beliefStatement,
        category: 'identity',
        emotionalCharge: state.somaticActivationIntensity,
        affectTone: 'shame',
        bodyLocation: state.somaticLocation || undefined,
        depth: 'moderate',
      };

      dispatch({
        type: 'ADVANCE_STEP',
        payload: { beliefs: [belief] },
      });
    } catch (err) {
      dispatch({
        type: 'SET_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to process belief',
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleCreateJuxtapositionCycles = () => {
    if (state.userContradictionExamples.length === 0 || state.userGeneratedNewTruths.length === 0) {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Please add at least one contradiction and new truth',
      });
      return;
    }

    const belief = state.session.implicitBeliefs[0];
    const cycles: JuxtapositionCycle[] = state.userGeneratedNewTruths.slice(0, 3).map((newTruth, idx) => ({
      id: `cycle-${idx}`,
      beliefId: belief?.id || '',
      cycleNumber: idx + 1,
      steps: [
        {
          stepNumber: 1,
          prompt: `Hold the old belief: "${belief?.belief}"`,
          timestamp: new Date().toISOString(),
        },
        {
          stepNumber: 2,
          prompt: `Hold the lived contradiction: "${state.userContradictionExamples[idx] || state.userContradictionExamples[0]}"`,
          timestamp: new Date().toISOString(),
        },
        {
          stepNumber: 3,
          prompt: `Experience both simultaneously. Feel the mismatch.`,
          timestamp: new Date().toISOString(),
        },
      ],
      intensity: {
        baselineIntensity: state.somaticActivationIntensity,
      },
      notes: `New truth: ${newTruth}`,
    }));

    const updatedSession = { ...state.session };
    updatedSession.juxtapositionCycles = cycles;

    dispatch({ type: 'ADVANCE_STEP' });
  };

  const handleGenerateSynthesis = async () => {
    dispatch({ type: 'SET_GENERATING_SYNTHESIS', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const synthesisSchema = z.object({
        shiftAnalysis: z.string(),
        contradictionInsight: z.string(),
        maintenanceTips: z.array(z.string()),
        encouragement: z.string(),
      });

      const belief = state.session.implicitBeliefs[0];
      const intensityShift = state.somaticActivationIntensity - state.verificationIntensity;
      const shiftPercentage = Math.round((intensityShift / state.somaticActivationIntensity) * 100);

      const prompt = `You are analyzing a Memory Reconsolidation session. Provide a thoughtful synthesis in JSON format.

Belief addressed: "${belief?.belief}"

Contradictions found:
${state.userContradictionExamples.map((c, i) => `${i + 1}. ${c}`).join('\n')}

New truths discovered:
${state.userGeneratedNewTruths.map((t, i) => `${i + 1}. ${t}`).join('\n')}

Intensity shift: ${state.somaticActivationIntensity}/10 (before) → ${state.verificationIntensity}/10 (after) = ${shiftPercentage}% reduction

Verification notes: ${state.verificationNotes}

Provide a JSON response with:
{
  "shiftAnalysis": "Brief analysis of the belief transformation and intensity shift (2-3 sentences)",
  "contradictionInsight": "Key insight about what the contradictions revealed (2-3 sentences)",
  "maintenanceTips": ["Tip 1", "Tip 2", "Tip 3"] (3-4 concrete tips for maintaining this shift),
  "encouragement": "Warm, supportive closing message (1-2 sentences)"
}`;

      const synthesis = await callGrokThenAIJson(
        'MemoryReconsolidation.synthesis',
        prompt,
        'qwen/qwen3-30b-a3b-instruct-2507',
        synthesisSchema
      );

      const synthesisText = JSON.stringify(synthesis, null, 2);
      dispatch({ type: 'SET_SYNTHESIS_TEXT', payload: synthesisText });
    } catch (error) {
      console.error('AI synthesis failed:', error);
      dispatch({
        type: 'SET_SYNTHESIS_TEXT',
        payload: JSON.stringify({
          shiftAnalysis: 'Synthesis unavailable. Your work is still valuable—the shift you experienced speaks for itself.',
          contradictionInsight: 'The contradictions you found are powerful evidence against the old belief.',
          maintenanceTips: [
            'Review your contradictions regularly',
            'Notice when the old pattern tries to reassert itself',
            'Return to the new truths you discovered',
          ],
          encouragement: 'Trust the process. Memory reconsolidation works at the neurobiological level.',
        }, null, 2),
      });
    } finally {
      dispatch({ type: 'SET_GENERATING_SYNTHESIS', payload: false });
    }
  };

  const handleDownloadReport = () => {
    const belief = state.session.implicitBeliefs[0];
    const intensityShift = state.somaticActivationIntensity - state.verificationIntensity;
    const shiftPercentage = Math.round((intensityShift / state.somaticActivationIntensity) * 100);

    let synthesis = null;
    try {
      if (state.synthesisText) {
        synthesis = JSON.parse(state.synthesisText);
      }
    } catch (e) {
      console.error('Failed to parse synthesis:', e);
    }

    const report = `
═══════════════════════════════════════════════════════════════
MEMORY RECONSOLIDATION SESSION REPORT
═══════════════════════════════════════════════════════════════

Session ID: ${state.session.id}
Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}

───────────────────────────────────────────────────────────────
BELIEF ADDRESSED
───────────────────────────────────────────────────────────────
${belief?.belief || 'Not specified'}

───────────────────────────────────────────────────────────────
SOMATIC ACTIVATION
───────────────────────────────────────────────────────────────
Location: ${state.somaticLocation}
Baseline Intensity: ${state.somaticActivationIntensity}/10
Post-Verification: ${state.verificationIntensity}/10
Intensity Reduction: ${shiftPercentage}%

───────────────────────────────────────────────────────────────
CONTRADICTIONS FOUND
───────────────────────────────────────────────────────────────
${state.userContradictionExamples.map((c, i) => `${i + 1}. ${c}`).join('\n')}

───────────────────────────────────────────────────────────────
NEW TRUTHS DISCOVERED
───────────────────────────────────────────────────────────────
${state.userGeneratedNewTruths.map((t, i) => `${i + 1}. ${t}`).join('\n')}

───────────────────────────────────────────────────────────────
JUXTAPOSITION NOTES
───────────────────────────────────────────────────────────────
${Object.entries(state.juxSomaticNotes)
        .map(([idx, notes]) => `Cycle ${parseInt(idx) + 1}: ${notes}`)
        .join('\n\n')}

───────────────────────────────────────────────────────────────
VERIFICATION RESULTS
───────────────────────────────────────────────────────────────
${state.verificationNotes}

${synthesis ? `───────────────────────────────────────────────────────────────
AI SYNTHESIS
───────────────────────────────────────────────────────────────

SHIFT ANALYSIS:
${synthesis.shiftAnalysis}

CONTRADICTION INSIGHT:
${synthesis.contradictionInsight}

MAINTENANCE TIPS:
${synthesis.maintenanceTips.map((tip: string, i: number) => `${i + 1}. ${tip}`).join('\n')}

ENCOURAGEMENT:
${synthesis.encouragement}
` : ''}
───────────────────────────────────────────────────────────────
INTEGRATION PLAN
───────────────────────────────────────────────────────────────
Approach: ${state.integrationChoice === 'curated' ? 'Curated Practices' : 'Self-Guided Plan'}

${state.integrationChoice === 'curated' ? `Selected Practices: ${state.selectedPractices.join(', ')}` : `Custom Plan:\n${state.customPlan}`}

Scheduling Commitment:
${state.schedulingCommitment}

Nervous System Support:
${state.selectedGrounding.map(g => `- ${g}`).join('\n')}

═══════════════════════════════════════════════════════════════
Generated by Aura OS - Memory Reconsolidation Wizard
═══════════════════════════════════════════════════════════════
`;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `memory-reconsolidation-${state.session.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const canProceed = (): boolean => {
    switch (state.currentStep) {
      case 'SITUATION_DESCRIPTION':
        return state.situationDescription.trim().length > 50;
      case 'SOMATIC_ACTIVATION':
        return state.somaticActivationIntensity > 0 && state.somaticLocation.trim().length > 0;
      case 'BELIEF_ARTICULATION':
        return state.beliefStatement.trim().length > 20;
      case 'CONTRADICTION_DISCOVERY':
        return state.userContradictionExamples.length > 0 && state.userGeneratedNewTruths.length > 0;
      case 'JUXTAPOSITION':
        return Object.keys(state.juxSomaticNotes).length === state.session.juxtapositionCycles.length;
      case 'VERIFICATION':
        return state.verificationNotes.trim().length > 0;
      case 'INTEGRATION':
        return (
          state.integrationChoice &&
          ((state.integrationChoice === 'curated' && state.selectedPractices.length > 0) ||
            (state.integrationChoice === 'self-guided' && state.customPlan.trim().length > 20)) &&
          state.schedulingCommitment.trim().length > 0 &&
          state.selectedGrounding.length > 0
        );
      default:
        return true;
    }
  };

  // Render steps
  const renderStep = () => {
    switch (state.currentStep) {
      case 'ONBOARDING':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Welcome to Memory Reconsolidation</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 space-y-4">
              <p className="text-purple-100 font-medium">What You're About to Do:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                Memory reconsolidation is a neurobiological process where beliefs are opened for updating. This protocol
                requires specific conditions: your nervous system must feel the belief activated, experience real contradictions
                from your own life, and hold both realities simultaneously until the shift occurs.
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-slate-200 font-medium">The process has 8 steps:</p>
              <ul className="space-y-2 text-slate-300 text-sm">
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">1.</span>
                  <span><strong>Situation Description</strong> — Describe the pattern you want to shift</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">2.</span>
                  <span><strong>Somatic Activation</strong> — Feel where it lives in your body right now</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">3.</span>
                  <span><strong>Belief Articulation</strong> — Name the deep belief underneath</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">4.</span>
                  <span><strong>Contradiction Discovery</strong> — Find your OWN evidence that contradicts it</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">5.</span>
                  <span><strong>Juxtaposition</strong> — Hold both truths at once (the mechanism of change)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">6.</span>
                  <span><strong>Verification</strong> — Test if the old belief still has charge</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-purple-400 font-bold mt-0.5">7.</span>
                  <span><strong>Integration</strong> — Anchor the shift with practices</span>
                </li>
              </ul>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
              <p className="text-amber-200 text-sm font-medium mb-2">⏱️ Time & Readiness:</p>
              <p className="text-amber-100 text-sm">
                Set aside 45-60 minutes of uninterrupted time. This process works best when you're emotionally resourced and
                not in crisis.
              </p>
            </div>
          </div>
        );

      case 'SITUATION_DESCRIPTION':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Step 1: Describe the Situation</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                Describe a specific situation or recurring pattern you'd like to shift. Be vivid and specific—include details
                about what happens, how you react, and what you feel. This is the ground truth from your life.
              </p>
            </div>

            <label className="block">
              <span className="text-slate-200 font-medium mb-2 block">Describe the situation or pattern:</span>
              <textarea
                value={state.situationDescription}
                onChange={e => {
                  dispatch({ type: 'SET_SITUATION', payload: e.target.value });
                  // Detect crisis on every change (debounce via React rendering)
                  if (e.target.value.length > 30) {
                    dispatch({ type: 'SET_CRISIS_LEVEL', payload: detectCrisisLevel(e.target.value) });
                  }
                }}
                rows={8}
                placeholder="Example: 'Whenever I'm in a meeting and have an idea, I feel my chest tighten and convince myself it's not important enough to share. I stay quiet, and afterward I'm frustrated with myself...'"
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </label>
            <div className="text-sm text-slate-400">
              Minimum 50 characters • {state.situationDescription.length}/50
            </div>
            {state.crisisLevel !== 'none' && (
              <SafetyBanner crisisLevel={state.crisisLevel} />
            )}
          </div>
        );

      case 'SOMATIC_ACTIVATION':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Step 2: Feel It in Your Body</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                As you re-read what you wrote, the belief becomes active in your nervous system. Where do you feel it? Tightness
                in your chest? Heaviness in your belly? Constriction in your throat? This is where the nervous system holds the
                pattern—and where reconsolidation happens.
              </p>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-slate-200 font-medium mb-2 block">Where do you feel this in your body?</span>
                <input
                  type="text"
                  value={state.somaticLocation}
                  onChange={e => dispatch({ type: 'SET_SOMATIC_LOCATION', payload: e.target.value })}
                  placeholder="E.g., 'Chest tightness', 'Throat constriction', 'Stomach heaviness'"
                  className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </label>

              <label className="block">
                <span className="text-slate-200 font-medium mb-2 block">How activated are you right now? (1-10)</span>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={state.somaticActivationIntensity}
                    onChange={e => dispatch({ type: 'SET_SOMATIC_INTENSITY', payload: parseInt(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-xl font-bold text-amber-300 w-12 text-center">{state.somaticActivationIntensity}</span>
                </div>
                <p className="text-sm text-slate-400 mt-2">This is your baseline: how activated the belief is RIGHT NOW in your nervous system.</p>
              </label>
            </div>
          </div>
        );

      case 'BELIEF_ARTICULATION':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Step 3: Name the Belief</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                Deep down beneath the pattern, what do you believe to be true about yourself, others, or the world? Complete
                this sentence: "Deep down, I believe that I am..." or "...that people are..." or "...that the world is..."
              </p>
            </div>

            <label className="block">
              <span className="text-slate-200 font-medium mb-2 block">Complete the sentence:</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-medium">Deep down, I believe that I am...</span>
              </div>
              <input
                type="text"
                value={state.beliefStatement}
                onChange={e => dispatch({ type: 'SET_BELIEF_STATEMENT', payload: e.target.value })}
                placeholder="E.g., 'not good enough', 'not worth listening to', 'fundamentally flawed'"
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 mt-2"
              />
            </label>

            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 text-sm text-emerald-100">
              ✓ This belief is now active in your system at intensity <strong>{state.somaticActivationIntensity}/10</strong>.
              Next, we'll find real evidence that contradicts it.
            </div>
          </div>
        );

      case 'CONTRADICTION_DISCOVERY':
        const guidingQuestions = getContradictionGuidingQuestions(state.beliefStatement);
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Step 4: Find Contradictions</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                Memory reconsolidation requires contradictory evidence that disconfirms the old belief. This must come from
                YOUR life experience. Below are guiding questions to help you discover your own contradictions.
              </p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 space-y-2">
              <p className="text-amber-100 font-medium text-sm">💡 Guiding Questions:</p>
              <ul className="space-y-2 text-amber-100 text-sm">
                {guidingQuestions.map((q, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-400 flex-shrink-0 mt-0.5">•</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block mb-2">
                  <span className="text-slate-200 font-medium">Contradictions (Add specific examples from your life):</span>
                </label>
                <div className="space-y-2 mb-3">
                  {state.userContradictionExamples.map((contradiction, idx) => (
                    <div key={idx} className="flex items-start gap-3 bg-neutral-800/50 border border-neutral-700 rounded-lg p-3">
                      <span className="text-emerald-400 flex-shrink-0 mt-0.5">✓</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-200 text-sm break-words">{contradiction}</p>
                      </div>
                      <button
                        onClick={() => dispatch({ type: 'REMOVE_CONTRADICTION', payload: idx })}
                        className="text-slate-500 hover:text-red-400 flex-shrink-0 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="contradictionInput"
                    placeholder="Type a real example, then press Enter..."
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        const input = e.currentTarget;
                        if (input.value.trim()) {
                          dispatch({ type: 'ADD_CONTRADICTION', payload: input.value.trim() });
                          input.value = '';
                        }
                      }
                    }}
                    className="flex-1 bg-neutral-900/50 border border-neutral-700 rounded-lg p-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2">
                  <span className="text-slate-200 font-medium">New Truths (What do your contradictions reveal?):</span>
                </label>
                <div className="space-y-2 mb-3">
                  {state.userGeneratedNewTruths.map((truth, idx) => (
                    <div key={idx} className="flex items-start gap-3 bg-neutral-800/50 border border-neutral-700 rounded-lg p-3">
                      <span className="text-purple-400 flex-shrink-0 mt-0.5">→</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-200 text-sm break-words">{truth}</p>
                      </div>
                      <button
                        onClick={() => dispatch({ type: 'REMOVE_NEW_TRUTH', payload: idx })}
                        className="text-slate-500 hover:text-red-400 flex-shrink-0 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="newTruthInput"
                    placeholder="What new truth emerges from these contradictions? Press Enter..."
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        const input = e.currentTarget;
                        if (input.value.trim()) {
                          dispatch({ type: 'ADD_NEW_TRUTH', payload: input.value.trim() });
                          input.value = '';
                        }
                      }
                    }}
                    className="flex-1 bg-neutral-900/50 border border-neutral-700 rounded-lg p-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'JUXTAPOSITION':
        const currentCycle = state.session.juxtapositionCycles[state.currentJuxtapositionIndex];
        const totalCycles = state.session.juxtapositionCycles.length;
        const belief = state.session.implicitBeliefs[0];

        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold font-mono text-slate-100">Step 5: Juxtaposition (Hold Both)</h3>
              <div className="text-slate-400 text-sm">Cycle {state.currentJuxtapositionIndex + 1} of {totalCycles}</div>
            </div>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                This is the core mechanism: hold both truths in awareness AT THE SAME TIME. Not switching between them—feeling
                both simultaneously. Let your nervous system notice the mismatch. This is where reconsolidation happens.
              </p>
            </div>

            {currentCycle && (
              <div className="space-y-4">
                {/* Simultaneous Display (BOTH visible) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Old Truth */}
                  <div className="bg-gradient-to-br from-red-950/30 to-red-900/20 border-2 border-red-500/40 rounded-xl p-6 space-y-3">
                    <div className="text-sm font-semibold text-red-300 uppercase tracking-wide">Old Truth</div>
                    <div className="text-lg text-slate-100 leading-relaxed font-medium">
                      {belief?.belief}
                    </div>
                    <p className="text-xs text-red-200 italic">Feel this in your body...</p>
                  </div>

                  {/* New Truth */}
                  <div className="bg-gradient-to-br from-emerald-950/30 to-emerald-900/20 border-2 border-emerald-500/40 rounded-xl p-6 space-y-3">
                    <div className="text-sm font-semibold text-emerald-300 uppercase tracking-wide">Your Contradiction</div>
                    <div className="text-lg text-slate-100 leading-relaxed font-medium">
                      {state.userContradictionExamples[state.currentJuxtapositionIndex] || state.userContradictionExamples[0]}
                    </div>
                    <p className="text-xs text-emerald-200 italic">Remember this moment...</p>
                  </div>
                </div>

                {/* Guidance */}
                <div className="bg-purple-950/30 border border-purple-500/30 rounded-lg p-4 text-center">
                  <p className="text-purple-100 text-sm">
                    Hold both at once. Feel the mismatch. What happens in your body when both are true?
                  </p>
                </div>

                {/* Somatic Check-in */}
                <label className="block">
                  <span className="text-slate-200 font-medium mb-2 block">What do you notice? (Sensations, emotions, insights)</span>
                  <textarea
                    value={state.juxSomaticNotes[state.currentJuxtapositionIndex] || ''}
                    onChange={e =>
                      dispatch({
                        type: 'SET_JUX_SOMATIC_NOTE',
                        payload: { index: state.currentJuxtapositionIndex, notes: e.target.value },
                      })
                    }
                    rows={4}
                    placeholder="Write what you experience..."
                    className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </label>

                {/* Navigation */}
                <div className="flex gap-3 pt-4 border-t border-neutral-700">
                  {state.currentJuxtapositionIndex < totalCycles - 1 ? (
                    <button
                      onClick={() =>
                        dispatch({ type: 'SET_JUXTAPOSITION_INDEX', payload: state.currentJuxtapositionIndex + 1 })
                      }
                      className="btn-luminous px-6 py-2 rounded-lg font-semibold w-full"
                    >
                      Next Cycle
                    </button>
                  ) : (
                    <button
                      onClick={() => dispatch({ type: 'ADVANCE_STEP' })}
                      className="btn-luminous px-6 py-2 rounded-lg font-semibold w-full"
                    >
                      All Cycles Complete →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case 'VERIFICATION':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Step 6: Verification</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                Now we test whether the reconsolidation worked. Try to re-invoke the old belief. Does it still feel true?
                Does it have the same emotional charge? This is how you know if the shift actually occurred.
              </p>
            </div>

            <div className="bg-purple-950/30 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 text-sm font-medium mb-3">Test the Old Belief:</p>
              <p className="text-purple-100 text-sm leading-relaxed mb-4">
                Try to believe again: <em>"{state.session.implicitBeliefs[0]?.belief}"</em>
              </p>
              <p className="text-purple-200 text-sm">Really try. Can you feel it with the same intensity as before?</p>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-slate-200 font-medium mb-2 block">How true does the old belief feel NOW? (1-10)</span>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={state.verificationIntensity}
                    onChange={e => dispatch({ type: 'SET_VERIFICATION_INTENSITY', payload: parseInt(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-xl font-bold text-emerald-300 w-12 text-center">{state.verificationIntensity}</span>
                </div>
              </label>

              <label className="block">
                <span className="text-slate-200 font-medium mb-2 block">What did you notice?</span>
                <textarea
                  value={state.verificationNotes}
                  onChange={e => dispatch({ type: 'SET_VERIFICATION_NOTES', payload: e.target.value })}
                  rows={4}
                  placeholder="Did the belief feel different? More distant? Hollow? What changed?"
                  className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </label>

              {state.verificationIntensity < state.somaticActivationIntensity && (
                <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-4">
                  <p className="text-emerald-100 text-sm">
                    ✓ The old belief has lost charge ({state.verificationIntensity}/10 vs {state.somaticActivationIntensity}/10 at start).
                    This suggests reconsolidation is occurring.
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      case 'INTEGRATION':
        const integrationOptions = [
          { practiceId: 'meditation', practiceName: 'Daily Meditation', description: 'Mindful awareness practice', bestFor: ['grounding', 'awareness'] },
          { practiceId: 'expressive-writing', practiceName: 'Expressive Writing', description: 'Process emotions through writing', bestFor: ['emotional-regulation', 'integration'] },
          { practiceId: 'loving-kindness', practiceName: 'Loving-Kindness Meditation', description: 'Cultivate self-compassion', bestFor: ['compassion', 'self-acceptance'] },
          { practiceId: 'coherent-breathing', practiceName: 'Coherent Breathing', description: 'Regulate nervous system through breath', bestFor: ['regulation', 'grounding'] },
        ];

        const filteredPractices = integrationOptions.filter(p =>
          p.practiceName.toLowerCase().includes(state.searchFilter.toLowerCase())
        );

        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100">Step 7: Integration</h3>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
              <p className="text-purple-100 font-medium mb-2">What You're Doing:</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                Reconsolidation opens the window—integration cements the new pattern. You'll select practices, schedule them
                concretely, and choose nervous system support over the coming weeks.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => dispatch({ type: 'SET_INTEGRATION_CHOICE', payload: 'curated' })}
                className={`p-4 rounded-lg border-2 transition ${state.integrationChoice === 'curated'
                  ? 'bg-purple-900/30 border-purple-500'
                  : 'bg-neutral-800/30 border-neutral-700 hover:border-neutral-600'
                  }`}
              >
                <div className="font-semibold text-slate-100">Curated Practices</div>
                <div className="text-sm text-slate-400 mt-1">Evidence-based options</div>
              </button>
              <button
                onClick={() => dispatch({ type: 'SET_INTEGRATION_CHOICE', payload: 'self-guided' })}
                className={`p-4 rounded-lg border-2 transition ${state.integrationChoice === 'self-guided'
                  ? 'bg-purple-900/30 border-purple-500'
                  : 'bg-neutral-800/30 border-neutral-700 hover:border-neutral-600'
                  }`}
              >
                <div className="font-semibold text-slate-100">Self-Guided Plan</div>
                <div className="text-sm text-slate-400 mt-1">Your own approach</div>
              </button>
            </div>

            {state.integrationChoice === 'curated' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={state.searchFilter}
                    onChange={e => dispatch({ type: 'SET_SEARCH_FILTER', payload: e.target.value })}
                    placeholder="Search practices..."
                    className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-700 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  />
                </div>
                <div className="space-y-2">
                  {filteredPractices.map(practice => (
                    <div
                      key={practice.practiceId}
                      onClick={() => dispatch({ type: 'TOGGLE_PRACTICE', payload: practice.practiceId })}
                      className={`p-4 rounded-lg border cursor-pointer transition ${state.selectedPractices.includes(practice.practiceId)
                        ? 'bg-purple-900/30 border-purple-500'
                        : 'bg-neutral-800/30 border-neutral-700 hover:border-neutral-600'
                        }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-slate-100">{practice.practiceName}</div>
                          <div className="text-sm text-slate-400 mt-1">{practice.description}</div>
                        </div>
                        {state.selectedPractices.includes(practice.practiceId) && (
                          <CheckCircle className="text-purple-400 flex-shrink-0 ml-2" size={20} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {state.integrationChoice === 'self-guided' && (
              <textarea
                value={state.customPlan}
                onChange={e => dispatch({ type: 'SET_CUSTOM_PLAN', payload: e.target.value })}
                placeholder="Describe your self-guided integration plan... (minimum 20 characters)"
                rows={6}
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            )}

            <div className="space-y-4 pt-4 border-t border-neutral-700">
              <label className="block">
                <span className="text-slate-300 font-medium mb-2 block">Scheduling Commitment:</span>
                <textarea
                  value={state.schedulingCommitment}
                  onChange={e => dispatch({ type: 'SET_SCHEDULING', payload: e.target.value })}
                  placeholder="When and how? Be specific: 'Morning meditation for 10 minutes before work, 5 days/week'"
                  rows={3}
                  className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </label>

              <div>
                <span className="text-slate-300 font-medium mb-3 block">Nervous System Support:</span>
                <div className="space-y-2">
                  {(state.session.groundingOptions || []).slice(0, 5).map(grounding => (
                    <div
                      key={grounding.id}
                      onClick={() => dispatch({ type: 'TOGGLE_GROUNDING', payload: grounding.id })}
                      className={`p-3 rounded-lg border cursor-pointer transition ${state.selectedGrounding.includes(grounding.id)
                        ? 'bg-purple-900/30 border-purple-500'
                        : 'bg-neutral-800/30 border-neutral-700 hover:border-neutral-600'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-slate-100 text-sm">{grounding.name}</div>
                          <div className="text-xs text-slate-400 mt-1">{grounding.description}</div>
                        </div>
                        {state.selectedGrounding.includes(grounding.id) && (
                          <CheckCircle className="text-purple-400 flex-shrink-0 ml-2" size={18} />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'COMPLETE':
        const beliefForSummary = state.session.implicitBeliefs[0];
        const shiftPercentage = Math.round(
          ((state.somaticActivationIntensity - state.verificationIntensity) / state.somaticActivationIntensity) * 100
        );

        let parsedSynthesis = null;
        try {
          if (state.synthesisText) {
            parsedSynthesis = JSON.parse(state.synthesisText);
          }
        } catch (e) {
          console.error('Failed to parse synthesis:', e);
        }

        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold font-mono text-slate-100">Session Complete</h3>
              <p className="text-slate-300 mt-2">Your memory reconsolidation work has been processed.</p>
            </div>

            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-purple-500/30 rounded-xl p-6 space-y-4">
              <div>
                <div className="text-sm text-slate-400 mb-1">Belief Addressed</div>
                <div className="text-lg font-medium text-slate-100">{beliefForSummary?.belief}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-slate-400 mb-1">Activation Shift</div>
                  <div className="text-2xl font-bold text-emerald-300">{shiftPercentage}%</div>
                </div>
                <div>
                  <div className="text-sm text-slate-400 mb-1">Baseline → Current</div>
                  <div className="text-lg text-slate-300">{state.somaticActivationIntensity} → {state.verificationIntensity}</div>
                </div>
              </div>
            </div>

            {parsedSynthesis && (
              <div className="bg-gradient-to-br from-purple-950/30 to-emerald-950/30 border-2 border-purple-500/40 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                  <h4 className="text-lg font-bold text-purple-100">AI Synthesis</h4>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-purple-300 font-semibold mb-2">Shift Analysis</div>
                    <p className="text-slate-200 text-sm leading-relaxed">{parsedSynthesis.shiftAnalysis}</p>
                  </div>

                  <div>
                    <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold mb-2">Contradiction Insight</div>
                    <p className="text-slate-200 text-sm leading-relaxed">{parsedSynthesis.contradictionInsight}</p>
                  </div>

                  <div>
                    <div className="text-xs uppercase tracking-wider text-purple-300 font-semibold mb-2">Maintenance Tips</div>
                    <ul className="space-y-2">
                      {parsedSynthesis.maintenanceTips.map((tip: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-slate-200 text-sm">
                          <span className="text-emerald-400 flex-shrink-0 mt-0.5">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-purple-500/20">
                    <p className="text-purple-100 text-sm italic leading-relaxed">{parsedSynthesis.encouragement}</p>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleDownloadReport}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-stone-800 hover:bg-stone-700 text-slate-100 rounded-lg text-sm font-semibold transition-all border border-stone-700"
            >
              <Download size={18} />
              Download Session Report
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  const stepSequence: WizardStep[] = [
    'ONBOARDING',
    'SITUATION_DESCRIPTION',
    'SOMATIC_ACTIVATION',
    'BELIEF_ARTICULATION',
    'CONTRADICTION_DISCOVERY',
    'JUXTAPOSITION',
    'VERIFICATION',
    'INTEGRATION',
    'COMPLETE',
  ];
  const currentStepIndex = stepSequence.indexOf(state.currentStep);
  const progress = ((currentStepIndex + 1) / stepSequence.length) * 100;

  return (
    <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xl animate-fade-in flex justify-center items-center z-50 p-0 sm:p-4">
      <div className="bg-stone-900 border-x border-stone-800 sm:border rounded-none sm:rounded-3xl shadow-2xl w-full max-w-4xl flex flex-col h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90dvh] overflow-hidden">
        {/* Header */}
        <header className="p-5 border-b border-stone-800/60 flex justify-between items-center bg-stone-900/90 backdrop-blur-md">
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-stone-100 font-serif italic">Memory Reconsolidation</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] uppercase tracking-widest text-stone-500 font-bold">
                Step {currentStepIndex + 1} of {stepSequence.length}: {state.currentStep.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
          <button
            onClick={handleSaveDraftAndClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-500 hover:text-stone-100 transition-colors rounded-full hover:bg-stone-800"
            aria-label="Save and Exit"
          >
            <X size={24} />
          </button>
        </header>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-stone-950">
          <div
            className="h-full bg-gradient-to-r from-emerald-600 to-purple-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Main content */}
        <main className="flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-stone-800 flex flex-col">
          <div className="p-6 sm:p-8 max-w-3xl mx-auto w-full">
            {state.error && (
              <div className="mb-6 bg-rose-900/20 border border-rose-500/30 rounded-xl p-4 animate-shake">
                <div className="flex items-center gap-2 mb-2 text-rose-400 font-bold text-xs uppercase tracking-widest">
                  <X size={14} /> Error
                </div>
                <div className="text-rose-200 text-sm">{state.error}</div>
                <button
                  onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
                  className="mt-3 px-4 py-1.5 bg-stone-800 hover:bg-stone-700 rounded-lg text-rose-200 text-xs font-bold transition uppercase"
                >
                  Clear
                </button>
              </div>
            )}

            {renderStep()}
          </div>
        </main>

        {/* Footer */}
        <footer className="p-5 border-t border-stone-800/60 flex justify-between items-center bg-stone-900/90 backdrop-blur-md">
          <button
            onClick={handleSaveDraftAndClose}
            className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500 hover:text-stone-200 transition-colors flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-stone-700" />
            Save Draft
          </button>

          {state.currentStep !== 'COMPLETE' && (
            <button
              onClick={() => {
                if (state.currentStep === 'BELIEF_ARTICULATION') {
                  handleExtractBeliefs();
                } else if (state.currentStep === 'CONTRADICTION_DISCOVERY') {
                  handleCreateJuxtapositionCycles();
                } else if (state.currentStep === 'VERIFICATION') {
                  // Generate synthesis before advancing to INTEGRATION
                  handleGenerateSynthesis();
                  dispatch({ type: 'ADVANCE_STEP' });
                } else {
                  dispatch({ type: 'ADVANCE_STEP' });
                }
              }}
              disabled={!canProceed() || state.isLoading || state.isGeneratingSynthesis}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-stone-950 rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/10 disabled:opacity-20 disabled:grayscale"
            >
              {(state.isLoading || state.isGeneratingSynthesis) ? (
                <>
                  <div className="animate-spin w-3 h-3 border-2 border-stone-950 border-t-transparent rounded-full"></div>
                  {state.isGeneratingSynthesis ? 'Generating Synthesis...' : 'Processing...'}
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          )}

          {state.currentStep === 'COMPLETE' && (
            <button
              onClick={() => {
                const finalSession = {
                  ...state.session,
                  completedAt: new Date().toISOString(),
                  linkedInsightId: state.linkedInsightId,
                  baselineIntensity: state.somaticActivationIntensity,
                };
                onSave(finalSession);
                if (state.linkedInsightId) {
                  markInsightAsAddressed(state.linkedInsightId, 'Memory Reconsolidation', state.session.id);
                }
                setDraft(null);
              }}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-stone-950 rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/10"
            >
              Save & Close
              <CheckCircle size={16} />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

export default React.memo(MemoryReconsolidationWizard);
