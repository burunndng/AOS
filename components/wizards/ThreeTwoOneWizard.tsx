
import { BreathingTransition } from '../shared/BreathingTransition';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ThreeTwoOneSession, IntegratedInsight, FaceItAnalysis, DialogueEntry, EmbodimentAnalysis, IntegrationPlan } from '../../types.ts';
import { Lightbulb, MessageCircle, Heart, Zap, Loader, Eye, Ear, Hand, CheckCircle, Wind, ArrowRight } from 'lucide-react';
import {
  summarizeThreeTwoOneSession,
  generateSocraticProbe,
  generateReflectiveProbe,
  generateShadowGift,
  generateWatchFor,
  generatePhasedSocraticProbe,
  generateDialogueOpeners,
} from '../../services/aiService.ts';
import type { WizardSequenceContext } from '../../services/wizardSequenceContext.ts';
import { detectCrisisLevel, type CrisisLevel } from '../../utils/crisisDetection';
import SafetyBanner from '../shared/SafetyBanner';
import { DisclaimerBanner } from '../shared/DisclaimerBanner';
import { WizardFrame } from '../shared/WizardFrame';
import { WizardLoadingOverlay } from '../shared/WizardLoadingOverlay';
import { useWizardDraft } from '../../hooks/useWizardDraft';

type Step = 'ONBOARDING' | 'TRIGGER' | 'FACE_IT' | 'BREATHE_1' | 'TALK_TO_IT' | 'BREATHE_2' | 'BE_IT' | 'INTEGRATE' | 'SUMMARY';

const STEP_ORDER: Step[] = ['ONBOARDING', 'TRIGGER', 'FACE_IT', 'BREATHE_1', 'TALK_TO_IT', 'BREATHE_2', 'BE_IT', 'INTEGRATE', 'SUMMARY'];
const TOTAL_STEPS = 7; // User-visible steps (breathe steps don't count)

function getVisibleStepIndex(step: Step): number {
  const map: Record<Step, number> = {
    ONBOARDING: 1, TRIGGER: 2, FACE_IT: 3, BREATHE_1: 3,
    TALK_TO_IT: 4, BREATHE_2: 4, BE_IT: 5, INTEGRATE: 6, SUMMARY: 7,
  };
  return map[step];
}

function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}

// --- Sacred Geometry Background ---
// Composed from actual SacredGeometryIcons paths: SeedOfLife, VoidBloom, EnsoTriunity.
// Large tile (480x480) with multiple motifs at varying scales and opacity.
const SACRED_GEOMETRY_SVG = (() => {
  const p = 'rgba(168,130,255,'; // purple base for strokes
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480" fill="none" stroke-linecap="round" stroke-linejoin="round">',

    // === SEED OF LIFE — center-left (scaled 8x from 24→192, translated to 40,40) ===
    '<g transform="translate(40,40) scale(8)" opacity="0.9">',
    // Outer containment
    `<circle cx="12" cy="12" r="10.5" stroke="${p}0.06)" stroke-width="0.4"/>`,
    // Six petal circles
    `<circle cx="12" cy="7.5" r="4.5" stroke="${p}0.10)" stroke-width="0.5"/>`,
    `<circle cx="15.9" cy="9.75" r="4.5" stroke="${p}0.10)" stroke-width="0.5"/>`,
    `<circle cx="15.9" cy="14.25" r="4.5" stroke="${p}0.10)" stroke-width="0.5"/>`,
    `<circle cx="12" cy="16.5" r="4.5" stroke="${p}0.10)" stroke-width="0.5"/>`,
    `<circle cx="8.1" cy="14.25" r="4.5" stroke="${p}0.10)" stroke-width="0.5"/>`,
    `<circle cx="8.1" cy="9.75" r="4.5" stroke="${p}0.10)" stroke-width="0.5"/>`,
    // Central circle
    `<circle cx="12" cy="12" r="4.5" stroke="${p}0.14)" stroke-width="0.7"/>`,
    // Inner hexagon
    `<polygon points="12,7.5 15.9,9.75 15.9,14.25 12,16.5 8.1,14.25 8.1,9.75" stroke="${p}0.08)" stroke-width="0.4"/>`,
    // Center spokes
    `<line x1="12" y1="12" x2="12" y2="7.5" stroke="${p}0.05)" stroke-width="0.3"/>`,
    `<line x1="12" y1="12" x2="15.9" y2="9.75" stroke="${p}0.05)" stroke-width="0.3"/>`,
    `<line x1="12" y1="12" x2="15.9" y2="14.25" stroke="${p}0.05)" stroke-width="0.3"/>`,
    `<line x1="12" y1="12" x2="12" y2="16.5" stroke="${p}0.05)" stroke-width="0.3"/>`,
    `<line x1="12" y1="12" x2="8.1" y2="14.25" stroke="${p}0.05)" stroke-width="0.3"/>`,
    `<line x1="12" y1="12" x2="8.1" y2="9.75" stroke="${p}0.05)" stroke-width="0.3"/>`,
    // Seed dot
    `<circle cx="12" cy="12" r="0.8" fill="${p}0.12)" stroke="none"/>`,
    '</g>',

    // === VOID BLOOM — upper-right (scaled 10x, translated to 260,20) ===
    '<g transform="translate(260,20) scale(10)" opacity="0.85">',
    // Void boundary (dashed)
    `<circle cx="12" cy="12" r="2.5" stroke="${p}0.09)" stroke-width="0.4" stroke-dasharray="1.5 1"/>`,
    // Emergence rays
    `<g stroke="${p}0.07)" stroke-width="0.4">`,
    '<path d="M14.5 12 L19 12"/><path d="M13.25 10.5 L16 5"/><path d="M10.75 10.5 L8 5"/>',
    '<path d="M9.5 12 L5 12"/><path d="M10.75 13.5 L8 19"/><path d="M13.25 13.5 L16 19"/>',
    '</g>',
    // Inner hexagonal threshold
    `<path d="M17 12 L14.5 7.5 L9.5 7.5 L7 12 L9.5 16.5 L14.5 16.5 Z" stroke="${p}0.08)" stroke-width="0.4"/>`,
    // Six petals
    `<g stroke="${p}0.11)" stroke-width="0.6">`,
    '<path d="M14.5 12 Q17 10 20 12 Q17 14 14.5 12"/>',
    '<path d="M13.25 10 Q16 7 16 4 Q13 7 13.25 10"/>',
    '<path d="M10.75 10 Q8 7 8 4 Q11 7 10.75 10"/>',
    '<path d="M9.5 12 Q7 10 4 12 Q7 14 9.5 12"/>',
    '<path d="M10.75 14 Q8 17 8 20 Q11 17 10.75 14"/>',
    '<path d="M13.25 14 Q16 17 16 20 Q13 17 13.25 14"/>',
    '</g>',
    // Containment circle
    `<circle cx="12" cy="12" r="10" stroke="${p}0.04)" stroke-width="0.3"/>`,
    '</g>',

    // === ENSO TRIUNITY — bottom-center (scaled 9x, translated to 150,270) ===
    '<g transform="translate(150,270) scale(9)" opacity="0.85">',
    // The Enso brushstroke
    `<path d="M20 8C21 10.5 21 14 19.5 17C17 21 12 22 7.5 20C3 17.5 2 12 4 7.5C6 3.5 11 2 15.5 3.5" stroke="${p}0.12)" stroke-width="0.8"/>`,
    // Inner triunity arcs
    `<path d="M12 6C14.5 6 16.5 8 16.5 10.5C16.5 11.5 16 12.5 15 13" stroke="${p}0.09)" stroke-width="0.5"/>`,
    `<path d="M9 13C7.5 12 7 10 8 8C8.5 7 9.5 6.5 10.5 6.5" stroke="${p}0.09)" stroke-width="0.5"/>`,
    `<path d="M15 14.5C15.5 16 14.5 18 12 18.5C10.5 18.5 9 17.5 8.5 16" stroke="${p}0.09)" stroke-width="0.5"/>`,
    // Inner triangle
    `<path d="M12 6L8.5 16L15.5 13.5Z" stroke="${p}0.06)" stroke-width="0.4"/>`,
    // Breath lines from gap
    `<path d="M18 5L20 3" stroke="${p}0.07)" stroke-width="0.4"/>`,
    `<path d="M19.5 6.5L21.5 5.5" stroke="${p}0.05)" stroke-width="0.3"/>`,
    `<path d="M16.5 4L17.5 2" stroke="${p}0.06)" stroke-width="0.3"/>`,
    // Inner circulation
    `<circle cx="12" cy="12" r="3" stroke="${p}0.06)" stroke-width="0.3"/>`,
    // Center spiral
    `<path d="M12 10.5C13 10.5 13.5 11 13.5 12C13.5 13 12.5 13.5 11.5 13C10.5 12.5 10.5 11.5 11 11" stroke="${p}0.07)" stroke-width="0.3"/>`,
    // Unity point
    `<circle cx="12" cy="12" r="0.6" fill="${p}0.10)" stroke="none"/>`,
    '</g>',

    // === Connecting geometry — faint lines linking the three motifs ===
    `<line x1="136" y1="136" x2="380" y2="140" stroke="${p}0.03)" stroke-width="0.5"/>`,
    `<line x1="136" y1="136" x2="258" y2="378" stroke="${p}0.03)" stroke-width="0.5"/>`,
    `<line x1="380" y1="140" x2="258" y2="378" stroke="${p}0.03)" stroke-width="0.5"/>`,

    // === Extra large containment circle (encompasses all three) ===
    `<circle cx="240" cy="240" r="220" stroke="${p}0.025)" stroke-width="0.5"/>`,
    `<circle cx="240" cy="240" r="180" stroke="${p}0.02)" stroke-width="0.3"/>`,

    '</svg>',
  ].join('');
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

// --- Somatic Breathing Transition ---
function BreathingTransition({ label, onComplete, onSkip }: { label: string; onComplete: () => void; onSkip: () => void }) {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [cycles, setCycles] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const sequence = [
      { phase: 'inhale' as const, duration: 4000 },
      { phase: 'hold' as const, duration: 2000 },
      { phase: 'exhale' as const, duration: 4000 },
    ];
    let idx = 0;

    const tick = () => {
      const { phase: p, duration } = sequence[idx % 3];
      setPhase(p);
      if (p === 'exhale') setCycles(c => c + 1);
      idx++;
      timerRef.current = setTimeout(tick, duration);
    };

    timerRef.current = setTimeout(tick, 0);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  useEffect(() => {
    if (cycles >= 2) onComplete();
  }, [cycles, onComplete]);

  const circleSize = phase === 'inhale' ? 'scale-110' : phase === 'exhale' ? 'scale-75' : 'scale-100';

  return (
    <div className="flex flex-col items-center justify-center py-8 sm:py-12 space-y-6">
      <p className="text-sm text-purple-300 uppercase tracking-widest font-semibold">{label}</p>
      <div className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full border-2 border-purple-500/50 bg-purple-900/20 flex items-center justify-center transition-transform duration-[3500ms] ease-in-out ${circleSize}`}>
        <Wind className="text-purple-400" size={32} />
      </div>
      <p className="text-lg text-slate-200 font-serif italic">
        {phase === 'inhale' && 'Breathe in...'}
        {phase === 'hold' && 'Hold...'}
        {phase === 'exhale' && 'Breathe out...'}
      </p>
      <p className="text-xs text-slate-500">Let the perspective shift settle into your body</p>
      <button onClick={onSkip} className="text-xs text-slate-600 hover:text-slate-400 transition mt-4">Skip</button>
    </div>
  );
}

// --- Intensity Slider ---
function IntensitySlider({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const labels = ['', 'Barely noticeable', 'Mild', 'Moderate', 'Noticeable', 'Significant', 'Strong', 'Very strong', 'Intense', 'Overwhelming', 'All-consuming'];
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-semibold text-slate-300">{label}</label>
        <span className="text-xs text-purple-300 font-mono">{value}/10</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-purple-500"
      />
      <p className="text-xs text-slate-500 italic">{labels[value]}</p>
    </div>
  );
}

// --- Dialogue Depth Indicator ---
function DialogueDepthIndicator({ exchangeCount }: { exchangeCount: number }) {
  const phase = exchangeCount < 2 ? 'Opening' : exchangeCount < 4 ? 'Exploring' : exchangeCount < 6 ? 'Approaching the gift' : 'Gift territory';
  const color = exchangeCount < 2 ? 'text-slate-500' : exchangeCount < 4 ? 'text-purple-400' : exchangeCount < 6 ? 'text-purple-400' : 'text-emerald-400';
  const ready = exchangeCount >= 3;

  return (
    <div className="flex items-center gap-2 text-xs mt-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className={`w-1.5 h-1.5 rounded-full ${exchangeCount >= i ? 'bg-purple-400' : 'bg-slate-700'}`} />
        ))}
      </div>
      <span className={color}>{phase}</span>
      {ready && <span className="text-emerald-400 flex items-center gap-1"><CheckCircle size={10} /> Ready to continue</span>}
    </div>
  );
}

// --- Main Component ---

interface ThreeTwoOneWizardProps {
  onClose: () => void;
  onSave: (session: ThreeTwoOneSession) => void;
  session: Partial<ThreeTwoOneSession> | null;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  sequenceContext?: WizardSequenceContext | null;
}

export default function ThreeTwoOneWizard({ onClose, onSave, session: initialSession, insightContext, markInsightAsAddressed, sequenceContext }: ThreeTwoOneWizardProps) {
  const [session, updateSession, , clearDraft] = useWizardDraft<Partial<ThreeTwoOneSession>>(
    'three-two-one',
    initialSession || {}
  );

  const [step, setStep] = useState<Step>(() => {
    const s = initialSession;
    if (!s?.trigger) return 'ONBOARDING';
    if (!s?.faceItAnalysis) return 'FACE_IT';
    if (!s?.dialogueTranscript?.length) return 'TALK_TO_IT';
    if (!s?.embodimentAnalysis) return 'BE_IT';
    if (!s?.integrationPlan) return 'INTEGRATE';
    return 'SUMMARY';
  });

  const [compactMode, setCompactMode] = useState(initialSession?.compactMode || false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProbe, setIsLoadingProbe] = useState(false);
  const [faceItAnalysis, setFaceItAnalysis] = useState<Partial<FaceItAnalysis>>(initialSession?.faceItAnalysis || { intensityRating: 5 });
  const [dialogueTranscript, setDialogueTranscript] = useState<DialogueEntry[]>(initialSession?.dialogueTranscript || []);
  const [embodimentAnalysis, setEmbodimentAnalysis] = useState<Partial<EmbodimentAnalysis>>(initialSession?.embodimentAnalysis || { intensityRating: 5 });
  const [integrationPlan, setIntegrationPlan] = useState<Partial<IntegrationPlan>>(initialSession?.integrationPlan || {});
  const [faceItProbe, setFaceItProbe] = useState('');
  const [beItSomaticPrompt, setBeItSomaticPrompt] = useState('');
  const [dialogueInput, setDialogueInput] = useState('');
  const [crisisLevel, setCrisisLevel] = useState<CrisisLevel>('none');
  const [dialogueOpeners, setDialogueOpeners] = useState<string[]>([
    'What do you want for me?', 'Why are you here?', 'What are you protecting?',
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const exchangeCount = Math.floor(dialogueTranscript.filter(e => e.role === 'user').length);

  // Auto-scroll dialogue
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [dialogueTranscript]);

  const setSessionField = (field: keyof ThreeTwoOneSession, value: any) => {
    updateSession({ [field]: value });
  };

  // Dialogue phase based on exchange count
  const getDialoguePhase = (): 'opening' | 'exploring' | 'approaching' | 'gift' => {
    if (exchangeCount < 2) return 'opening';
    if (exchangeCount < 4) return 'exploring';
    if (exchangeCount < 6) return 'approaching';
    return 'gift';
  };

  const handleDialogueSubmit = async (userMessage: string) => {
    if (!userMessage.trim()) return;

    // Crisis detection — check before sending to AI
    const detected = detectCrisisLevel(userMessage);
    setCrisisLevel(detected);

    if (detected === 'high') {
      // Suppress AI response for high-crisis content
      const updatedTranscript = [...dialogueTranscript, { role: 'user' as const, text: userMessage }];
      setDialogueTranscript(updatedTranscript);
      setDialogueInput('');
      return;
    }

    const updatedTranscript = [...dialogueTranscript, { role: 'user' as const, text: userMessage }];
    setDialogueTranscript(updatedTranscript);
    setDialogueInput('');

    setIsLoadingProbe(true);
    try {
      const aiResponse = await generatePhasedSocraticProbe(updatedTranscript, session?.trigger || '', getDialoguePhase());
      setDialogueTranscript(prev => [...prev, { role: 'bot', text: aiResponse }]);
    } catch (e) {
      console.error('Error generating Socratic probe:', e);
      // Fallback to basic probe
      try {
        const fallback = await generateSocraticProbe(updatedTranscript, session?.trigger || '');
        setDialogueTranscript(prev => [...prev, { role: 'bot', text: fallback }]);
      } catch {
        setDialogueTranscript(prev => [...prev, { role: 'bot', text: 'I sense there is more to explore here. What else would you like to ask me?' }]);
      }
    } finally {
      setIsLoadingProbe(false);
    }
  };

  const handleGenerateFaceItProbe = async () => {
    if (!faceItAnalysis.objectiveDescription) return;
    setIsLoadingProbe(true);
    try {
      const probe = await generateReflectiveProbe('FACE_IT', faceItAnalysis, session?.trigger || '');
      setFaceItProbe(probe);
    } catch (e) {
      console.error('Error generating Face It probe:', e);
    } finally {
      setIsLoadingProbe(false);
    }
  };

  // Auto-trigger face it probe when all fields filled
  useEffect(() => {
    if (step === 'FACE_IT' && faceItAnalysis.objectiveDescription && faceItAnalysis.triggeredEmotions?.length && !faceItProbe && !isLoadingProbe) {
      handleGenerateFaceItProbe();
    }
  }, [faceItAnalysis.objectiveDescription, faceItAnalysis.triggeredEmotions, step]);

  const handleGenerateBeItPrompt = useCallback(async () => {
    if (!embodimentAnalysis.embodimentStatement || beItSomaticPrompt) return;
    setIsLoadingProbe(true);
    try {
      const prompt = await generateReflectiveProbe('BE_IT', embodimentAnalysis, session?.trigger || '');
      setBeItSomaticPrompt(prompt);
    } catch (e) {
      console.error('Error generating somatic prompt:', e);
    } finally {
      setIsLoadingProbe(false);
    }
  }, [embodimentAnalysis.embodimentStatement, beItSomaticPrompt, session?.trigger]);

  // Auto-trigger somatic guidance when embodiment statement entered
  useEffect(() => {
    if (step === 'BE_IT' && embodimentAnalysis.embodimentStatement && !beItSomaticPrompt && !isLoadingProbe) {
      const timer = setTimeout(handleGenerateBeItPrompt, 1500); // Small delay to let user finish typing
      return () => clearTimeout(timer);
    }
  }, [embodimentAnalysis.embodimentStatement, step, handleGenerateBeItPrompt]);

  // Generate trigger-adaptive dialogue openers when entering TALK_TO_IT
  useEffect(() => {
    if (step === 'TALK_TO_IT' && session?.trigger && dialogueTranscript.length === 0) {
      generateDialogueOpeners(session.trigger).then(setDialogueOpeners).catch(() => {
        // keep defaults already set in state
      });
    }
  }, [step, session?.trigger]);

  const handleNext = async () => {
    const nextStep = STEP_ORDER[STEP_ORDER.indexOf(step) + 1];

    // Skip breathe steps in compact mode
    if (compactMode && (nextStep === 'BREATHE_1' || nextStep === 'BREATHE_2')) {
      setStep(STEP_ORDER[STEP_ORDER.indexOf(nextStep) + 1]);
      return;
    }

    switch (step) {
      case 'ONBOARDING':
        updateSession({ compactMode });
        setStep('TRIGGER');
        break;
      case 'TRIGGER':
        setStep('FACE_IT');
        break;
      case 'FACE_IT':
        setStep(compactMode ? 'TALK_TO_IT' : 'BREATHE_1');
        break;
      case 'BREATHE_1':
        setStep('TALK_TO_IT');
        break;
      case 'TALK_TO_IT':
        if (exchangeCount < 3) {
          // Gently encourage more dialogue
          return;
        }
        updateSession({ dialogueDepth: exchangeCount });
        setStep(compactMode ? 'BE_IT' : 'BREATHE_2');
        break;
      case 'BREATHE_2':
        setStep('BE_IT');
        break;
      case 'BE_IT':
        setStep('INTEGRATE');
        break;
      case 'INTEGRATE': {
        if (!integrationPlan.reowningStatement) {
          return;
        }
        setIsLoading(true);
        const finalSessionData: ThreeTwoOneSession = {
          id: session?.id || `321-${Date.now()}`,
          date: session?.date || new Date().toISOString(),
          trigger: session?.trigger || '',
          triggerDescription: session?.triggerDescription || '',
          triggerSituation: session?.triggerSituation,
          triggerReminder: session?.triggerReminder,
          dialogue: session?.dialogue || '',
          embodiment: session?.embodiment || '',
          integration: integrationPlan.reowningStatement || '',
          faceItAnalysis: faceItAnalysis as FaceItAnalysis,
          dialogueTranscript,
          embodimentAnalysis: embodimentAnalysis as EmbodimentAnalysis,
          integrationPlan: integrationPlan as IntegrationPlan,
          dialogueDepth: exchangeCount,
          compactMode,
          linkedInsightId: session?.linkedInsightId,
        };

        try {
          // Generate all summary artifacts in parallel
          const [summary, shadowGift, watchFor] = await Promise.all([
            summarizeThreeTwoOneSession(finalSessionData),
            generateShadowGift(finalSessionData).catch(() => ''),
            generateWatchFor(finalSessionData).catch(() => ''),
          ]);
          updateSession({ ...finalSessionData, aiSummary: summary, shadowGift, watchFor });
        } catch (e) {
          console.error('Error generating summary:', e);
          updateSession({ ...finalSessionData, aiSummary: 'Could not generate summary.' });
        } finally {
          setIsLoading(false);
          setStep('SUMMARY');
        }
        break;
      }
      case 'SUMMARY': {
        const sessionToSave: ThreeTwoOneSession = {
          id: session?.id || `321-${Date.now()}`,
          date: session?.date || new Date().toISOString(),
          trigger: session?.trigger || '',
          triggerDescription: session?.triggerDescription || '',
          triggerSituation: session?.triggerSituation,
          triggerReminder: session?.triggerReminder,
          dialogue: session?.dialogue || '',
          embodiment: session?.embodiment || '',
          integration: integrationPlan.reowningStatement || '',
          faceItAnalysis: faceItAnalysis as FaceItAnalysis,
          dialogueTranscript,
          embodimentAnalysis: embodimentAnalysis as EmbodimentAnalysis,
          integrationPlan: integrationPlan as IntegrationPlan,
          aiSummary: session?.aiSummary,
          shadowGift: session?.shadowGift,
          watchFor: session?.watchFor,
          dialogueDepth: exchangeCount,
          compactMode,
          linkedInsightId: session?.linkedInsightId,
        };
        onSave(sessionToSave);
        if (sessionToSave.linkedInsightId) {
          markInsightAsAddressed(sessionToSave.linkedInsightId, '3-2-1 Process', sessionToSave.id);
        }
        clearDraft();
        break;
      }
    }
  };

  const handleBack = () => {
    const idx = STEP_ORDER.indexOf(step);
    if (idx <= 0) return;
    let prev = STEP_ORDER[idx - 1];
    // Skip breathe steps going backwards
    if (prev === 'BREATHE_1' || prev === 'BREATHE_2') {
      prev = STEP_ORDER[STEP_ORDER.indexOf(prev) - 1];
    }
    setStep(prev);
  };

  const getNextButtonText = (): string => {
    switch (step) {
      case 'ONBOARDING': return 'Begin the Process';
      case 'INTEGRATE': return 'Generate Summary';
      case 'SUMMARY': return 'Complete & Save';
      case 'TALK_TO_IT': return exchangeCount < 3 ? `Continue Dialogue (${exchangeCount}/3 min)` : 'Next';
      case 'BREATHE_1': case 'BREATHE_2': return ''; // No next button on breathe steps
      default: return 'Next';
    }
  };

  const isNextDisabled = (): boolean => {
    switch (step) {
      case 'TRIGGER': return !session?.trigger?.trim();
      case 'FACE_IT': return !faceItAnalysis.objectiveDescription?.trim();
      case 'TALK_TO_IT': return exchangeCount < 3;
      case 'BE_IT': return !embodimentAnalysis.embodimentStatement?.trim();
      case 'INTEGRATE': return !integrationPlan.reowningStatement?.trim();
      case 'BREATHE_1': case 'BREATHE_2': return true;
      default: return false;
    }
  };

  const headerSlot = insightContext && step !== 'ONBOARDING' ? (
    <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-3">
      <p className="text-xs sm:text-sm text-purple-200">
        <strong>Working with pattern:</strong> "{insightContext.detectedPattern}"
      </p>
    </div>
  ) : undefined;

  const leftFooterSlot = (
    <button onClick={onClose} className="text-xs sm:text-sm text-slate-500 hover:text-white transition">
      Save Draft & Close
    </button>
  );

  const renderStep = () => {
    switch (step) {
      // ===== ONBOARDING =====
      case 'ONBOARDING':
        return (
          <div className="space-y-5">
            <h3 className="text-lg sm:text-xl font-serif text-slate-100 flex items-center gap-3">
              <Heart className="text-purple-400 shrink-0" size={24} />
              The 3-2-1 Shadow Process
            </h3>
            <p className="text-xs text-slate-500">
              Based on Ken Wilber's Integral 3-2-1 Shadow Process — <em>Integral Life Practice</em> (2008)
            </p>
            {insightContext && (
              <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-4">
                <p className="text-sm text-purple-200">
                  <strong>Starting from insight:</strong> "{insightContext.detectedPattern}"
                </p>
              </div>
            )}
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              You're about to work with a quality that triggers you. Through three perspective shifts,
              you'll move from <em>observing</em> it, to <em>dialoguing</em> with it, to <em>becoming</em> it
              — and discover the hidden gift it carries for you.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-400"><Eye size={18} /><span className="text-sm font-semibold">3rd Person</span></div>
                <p className="text-xs text-slate-400">Face It. Observe the quality as if watching someone else.</p>
              </div>
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-purple-400"><Ear size={18} /><span className="text-sm font-semibold">2nd Person</span></div>
                <p className="text-xs text-slate-400">Talk to It. Dialogue with the quality directly.</p>
              </div>
              <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-yellow-400"><Hand size={18} /><span className="text-sm font-semibold">1st Person</span></div>
                <p className="text-xs text-slate-400">Be It. Become the quality and speak as "I".</p>
              </div>
            </div>
            {!compactMode && (
              <div className="bg-slate-800/40 border border-slate-700/30 rounded-lg p-4">
                <p className="text-sm text-slate-300">
                  <strong className="text-purple-300">The key insight:</strong> What triggers you in others is often a disowned part of yourself.
                  Not because you <em>are</em> that quality, but because it carries a gift you haven't claimed yet.
                </p>
              </div>
            )}
            <label className="flex items-center gap-3 text-sm text-slate-400 cursor-pointer select-none pt-2">
              <input
                type="checkbox"
                checked={compactMode}
                onChange={(e) => setCompactMode(e.target.checked)}
                className="accent-purple-500 w-4 h-4"
              />
              I know this process — skip guidance and breathing pauses
            </label>
          </div>
        );

      // ===== TRIGGER =====
      case 'TRIGGER':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-serif text-slate-100 flex items-center gap-2">
              <Lightbulb className="text-amber-400" size={20} /> Name the Trigger
            </h3>
            {!compactMode && (
              <p className="text-sm text-slate-400 leading-relaxed">
                Think of someone — a person, a character, even a public figure — whose behavior <em>really</em> gets under your skin.
                What is the quality that bothers you most?
              </p>
            )}
            {insightContext && (
              <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-4 text-sm text-purple-200 space-y-2">
                <p className="font-bold flex items-center gap-2"><Lightbulb size={14} /> From your insight:</p>
                <p>"{insightContext.detectedPattern}"</p>
              </div>
            )}
            {sequenceContext && sequenceContext.sessionCount > 0 && (
              <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-4">
                <p className="text-sm text-slate-300">
                  This is your <strong className="text-purple-200">{sequenceContext.sessionCount + 1}{getOrdinalSuffix(sequenceContext.sessionCount + 1)}</strong> session.
                  {sequenceContext.suggestedFocus && <> Suggested focus: <strong className="text-purple-200">{sequenceContext.suggestedFocus}</strong></>}
                </p>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">The triggering quality (1-3 words)</label>
              <input
                type="text"
                value={session?.trigger || ''}
                onChange={(e) => setSessionField('trigger', e.target.value)}
                placeholder="e.g., arrogance, neediness, control, selfishness"
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Describe the situation <span className="text-slate-500 font-normal">(optional)</span></label>
              <textarea
                value={session?.triggerSituation || ''}
                onChange={(e) => setSessionField('triggerSituation', e.target.value)}
                placeholder="What happened? Where were you? What did they do or say?"
                rows={3}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Who does this remind you of? <span className="text-slate-500 font-normal">(optional)</span></label>
              <input
                type="text"
                value={session?.triggerReminder || ''}
                onChange={(e) => setSessionField('triggerReminder', e.target.value)}
                placeholder="A parent, teacher, ex, childhood figure..."
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
              />
            </div>
          </div>
        );

      // ===== FACE IT =====
      case 'FACE_IT':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-serif text-slate-100 flex items-center gap-2">
              <Eye className="text-amber-400" size={20} />
              Face It
              <span className="text-xs text-amber-400/70 font-mono ml-1">3rd person</span>
            </h3>
            {!compactMode && (
              <div className="bg-amber-900/10 border border-amber-800/30 rounded-lg p-3">
                <p className="text-sm text-slate-400">
                  Step back and observe <strong className="text-amber-300">"{session?.trigger}"</strong> as if watching it in someone else.
                  Describe it factually — what does it <em>do</em>, not what it <em>is</em>.
                </p>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">What does this quality do? How does it act?</label>
              <textarea
                value={faceItAnalysis.objectiveDescription || ''}
                onChange={(e) => setFaceItAnalysis(prev => ({ ...prev, objectiveDescription: e.target.value }))}
                placeholder="Describe behaviors you observe: how it moves, speaks, treats others..."
                rows={3}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Specific behaviors <span className="text-slate-500 font-normal">(comma-separated)</span></label>
              <input
                type="text"
                value={faceItAnalysis.specificActions?.join(', ') || ''}
                onChange={(e) => setFaceItAnalysis(prev => ({ ...prev, specificActions: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                placeholder="e.g., Talks over people, takes credit, ignores boundaries"
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">What emotions does this trigger in you?</label>
              <input
                type="text"
                value={faceItAnalysis.triggeredEmotions?.join(', ') || ''}
                onChange={(e) => setFaceItAnalysis(prev => ({ ...prev, triggeredEmotions: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                placeholder="e.g., Anger, frustration, helplessness, envy"
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <IntensitySlider
              value={faceItAnalysis.intensityRating || 5}
              onChange={(v) => setFaceItAnalysis(prev => ({ ...prev, intensityRating: v }))}
              label="How strongly does this trigger you?"
            />
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Where else in your life does this pattern show up? <span className="text-slate-500 font-normal">(optional)</span></label>
              <textarea
                value={faceItAnalysis.patternRecurrence || ''}
                onChange={(e) => setFaceItAnalysis(prev => ({ ...prev, patternRecurrence: e.target.value }))}
                placeholder="Other relationships, situations, or times in your life where this same dynamic appears..."
                rows={2}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
            {faceItProbe && (
              <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-4 animate-fade-in">
                <p className="text-xs text-purple-400 font-semibold mb-1">Aura reflects:</p>
                <p className="text-sm text-purple-200 italic leading-relaxed">{faceItProbe}</p>
              </div>
            )}
            {isLoadingProbe && !faceItProbe && (
              <p className="text-xs text-purple-400 flex items-center gap-2"><Loader size={12} className="animate-spin" /> Reflecting on what you've shared...</p>
            )}
          </div>
        );

      // ===== BREATHING TRANSITIONS =====
      case 'BREATHE_1':
        return (
          <BreathingTransition
            label="Shifting from observer to participant"
            onComplete={() => setStep('TALK_TO_IT')}
            onSkip={() => setStep('TALK_TO_IT')}
          />
        );
      case 'BREATHE_2':
        return (
          <BreathingTransition
            label="Shifting from dialogue to embodiment"
            onComplete={() => setStep('BE_IT')}
            onSkip={() => setStep('BE_IT')}
          />
        );

      // ===== TALK TO IT =====
      case 'TALK_TO_IT':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-serif text-slate-100 flex items-center gap-2">
              <Ear className="text-purple-400" size={20} />
              Talk to It
              <span className="text-xs text-purple-400/70 font-mono ml-1">2nd person</span>
            </h3>
            {!compactMode && (
              <div className="bg-purple-900/10 border border-purple-800/30 rounded-lg p-3">
                <p className="text-sm text-slate-400">
                  Now address <strong className="text-purple-300">"{session?.trigger}"</strong> directly, as a "you."
                  Ask it questions. Listen for its answers. The AI will respond as the quality — let the conversation unfold naturally.
                </p>
              </div>
            )}
            <div className="space-y-3 max-h-72 sm:max-h-96 overflow-y-auto bg-neutral-900/30 rounded-lg p-3 sm:p-4 border border-neutral-800">
              {dialogueTranscript.length === 0 && (
                <p className="text-sm text-slate-600 italic text-center py-4">Start the dialogue by asking a question below...</p>
              )}
              {dialogueTranscript.map((entry, idx) => (
                <div key={idx} className={`flex gap-3 ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] sm:max-w-[70%] rounded-xl p-3 sm:p-4 ${entry.role === 'user'
                    ? 'bg-slate-700/60 border border-slate-600/60 text-slate-100'
                    : 'bg-purple-900/40 border border-purple-700/50 text-purple-100'
                    }`}>
                    <p className="text-[10px] font-semibold mb-1 uppercase tracking-wider opacity-60">
                      {entry.role === 'user' ? 'You' : `"${session?.trigger}"`}
                    </p>
                    <p className="text-sm leading-relaxed">{entry.text}</p>
                  </div>
                </div>
              ))}
              {isLoadingProbe && (
                <div className="flex justify-start">
                  <div className="bg-purple-900/40 border border-purple-700/50 rounded-xl p-3 flex items-center gap-2">
                    <Loader size={14} className="animate-spin text-purple-400" />
                    <span className="text-xs text-purple-300">Listening...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            {!compactMode && dialogueTranscript.length === 0 && (
              <div className="bg-purple-900/10 border border-purple-800/30 rounded-lg p-3">
                <p className="text-xs text-purple-300 font-semibold mb-2">Suggested openings:</p>
                <div className="flex flex-wrap gap-2">
                  {dialogueOpeners.map(q => (
                    <button
                      key={q}
                      onClick={() => handleDialogueSubmit(q)}
                      className="text-xs bg-purple-900/30 border border-purple-700/40 text-purple-200 rounded-full px-3 py-1.5 hover:bg-purple-800/40 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {crisisLevel !== 'none' && (
              <SafetyBanner crisisLevel={crisisLevel} className="mb-2" />
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={dialogueInput}
                onChange={(e) => setDialogueInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && dialogueInput.trim() && !isLoadingProbe) {
                    handleDialogueSubmit(dialogueInput);
                  }
                }}
                placeholder={`Speak to "${session?.trigger}"...`}
                disabled={isLoadingProbe}
                className="flex-1 bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50"
              />
              <button
                onClick={() => dialogueInput.trim() && handleDialogueSubmit(dialogueInput)}
                disabled={!dialogueInput.trim() || isLoadingProbe}
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-30 text-white rounded-lg px-4 transition"
              >
                <ArrowRight size={18} />
              </button>
            </div>
            <DialogueDepthIndicator exchangeCount={exchangeCount} />
          </div>
        );

      // ===== BE IT =====
      case 'BE_IT':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-serif text-slate-100 flex items-center gap-2">
              <Hand className="text-yellow-400" size={20} />
              Be It
              <span className="text-xs text-yellow-400/70 font-mono ml-1">1st person</span>
            </h3>
            <div className="bg-yellow-900/10 border border-yellow-800/30 rounded-lg p-3">
              <p className="text-sm text-slate-400">
                Close your eyes for a moment. Breathe into <strong className="text-yellow-300">"{session?.trigger}"</strong>.
                Let it settle in your body. When you're ready, open your eyes and speak as "I am {session?.trigger}..."
              </p>
            </div>
            {/* BE IT scaffold — give the quality its voice before the full statement */}
            <div className="space-y-3 border border-yellow-800/30 rounded-lg p-4 bg-yellow-900/5">
              <p className="text-xs text-yellow-400/80 uppercase tracking-widest font-semibold">Speak as the quality</p>
              <div>
                <label className="block text-xs text-slate-400 mb-1">What I need from you is...</label>
                <input
                  type="text"
                  value={(embodimentAnalysis as any).qualityNeed || ''}
                  onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, qualityNeed: e.target.value } as any))}
                  placeholder="recognition, space to exist, to stop being hidden..."
                  className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-2.5 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/30 font-serif italic"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">What you've been denying me is...</label>
                <input
                  type="text"
                  value={(embodimentAnalysis as any).qualityDenial || ''}
                  onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, qualityDenial: e.target.value } as any))}
                  placeholder="your anger, your ambition, your tenderness..."
                  className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-2.5 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/30 font-serif italic"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">The gift I'm trying to give you is...</label>
                <input
                  type="text"
                  value={(embodimentAnalysis as any).qualityGift || ''}
                  onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, qualityGift: e.target.value } as any))}
                  placeholder="strength, protection, clarity, aliveness..."
                  className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-2.5 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/30 font-serif italic"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">"I am..." — now speak as the quality in full</label>
              <textarea
                value={embodimentAnalysis.embodimentStatement || ''}
                onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, embodimentStatement: e.target.value }))}
                placeholder={`"I am ${session?.trigger || '___'}. I..."`}
                rows={4}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-yellow-500/30 resize-none font-serif italic"
              />
            </div>
            {beItSomaticPrompt && (
              <div className="bg-yellow-900/15 border border-yellow-700/40 rounded-lg p-4 animate-fade-in">
                <p className="text-xs text-yellow-400 font-semibold mb-2">Somatic guidance:</p>
                <p className="text-sm text-yellow-200/90 leading-relaxed italic">{beItSomaticPrompt}</p>
              </div>
            )}
            {isLoadingProbe && !beItSomaticPrompt && embodimentAnalysis.embodimentStatement && (
              <p className="text-xs text-yellow-400 flex items-center gap-2"><Loader size={12} className="animate-spin" /> Tuning into the body...</p>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Where do you feel this in your body?</label>
              <textarea
                value={embodimentAnalysis.somaticLocation || ''}
                onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, somaticLocation: e.target.value }))}
                placeholder="Chest tightens, jaw clenches, energy rises in my throat..."
                rows={2}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">What is my core message or gift?</label>
              <textarea
                value={embodimentAnalysis.coreMessage || ''}
                onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, coreMessage: e.target.value }))}
                placeholder="I bring strength. I protect what matters. I refuse to be small..."
                rows={2}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
            <IntensitySlider
              value={embodimentAnalysis.intensityRating || 5}
              onChange={(v) => setEmbodimentAnalysis(prev => ({ ...prev, intensityRating: v }))}
              label="How does it feel to BE this quality?"
            />
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">What do you notice shifting? <span className="text-slate-500 font-normal">(optional)</span></label>
              <textarea
                value={embodimentAnalysis.shiftNoticed || ''}
                onChange={(e) => setEmbodimentAnalysis(prev => ({ ...prev, shiftNoticed: e.target.value }))}
                placeholder="Any change in how you see this quality now that you've been it..."
                rows={2}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
          </div>
        );

      // ===== INTEGRATE =====
      case 'INTEGRATE':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-serif text-slate-100 flex items-center gap-2">
              <Heart className="text-pink-400" size={20} />
              Integrate
              <span className="text-xs text-pink-400/70 font-mono ml-1">re-owning</span>
            </h3>
            {!compactMode && (
              <div className="bg-pink-900/10 border border-pink-800/30 rounded-lg p-3">
                <p className="text-sm text-slate-400">
                  You've observed it, spoken to it, and become it. Now claim its gift.
                  How can <strong className="text-pink-300">"{session?.trigger}"</strong> serve you in a healthy, integrated way?
                </p>
              </div>
            )}
            {/* Gift-claimed bridge — surface what was named in BE IT before asking for re-owning */}
            {((embodimentAnalysis as any).qualityGift || embodimentAnalysis.coreMessage) && (
              <div className="bg-purple-900/20 border border-purple-700/40 rounded-lg p-4">
                <p className="text-xs text-purple-400 uppercase tracking-widest mb-2">The gift named</p>
                <p className="text-sm text-purple-200 italic leading-relaxed">
                  "{(embodimentAnalysis as any).qualityGift || embodimentAnalysis.coreMessage}"
                </p>
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">What have you been denying yourself that this quality was trying to give you?</label>
              <p className="text-xs text-slate-500 mb-2">Name it plainly — one sentence.</p>
              <textarea
                value={(integrationPlan as any).giftClaimed || ''}
                onChange={(e) => setIntegrationPlan(prev => ({ ...prev, giftClaimed: e.target.value } as any))}
                placeholder="I've been denying myself..."
                rows={2}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">How will you re-own this quality?</label>
              <textarea
                value={integrationPlan.reowningStatement || ''}
                onChange={(e) => setIntegrationPlan(prev => ({ ...prev, reowningStatement: e.target.value }))}
                placeholder={`"I can embrace ${session?.trigger || 'this quality'} as... while also..."`}
                rows={3}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">One concrete action this week</label>
              <textarea
                value={integrationPlan.actionableStep || ''}
                onChange={(e) => setIntegrationPlan(prev => ({ ...prev, actionableStep: e.target.value }))}
                placeholder="A specific, doable action that puts this integration into practice..."
                rows={2}
                className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
              />
            </div>
          </div>
        );

      // ===== SUMMARY =====
      case 'SUMMARY':
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-serif text-slate-100">Your Shadow Work Journey</h3>

            {/* Shadow Gift - the star of the show */}
            {session?.shadowGift && (
              <div className="bg-gradient-to-r from-purple-900/30 to-pink-900/20 border border-purple-600/40 rounded-xl p-5 text-center">
                <p className="text-xs text-purple-400 uppercase tracking-widest mb-2">A Gift This Shadow May Be Offering</p>
                <p className="text-lg sm:text-xl font-serif text-purple-100 leading-relaxed">{session.shadowGift}</p>
                <p className="text-xs text-purple-300/60 mt-2 italic">Does this resonate? Let it inform your integration.</p>
              </div>
            )}

            {/* Journey arc */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-amber-900/10 border border-amber-800/20 rounded-lg p-3 text-center">
                <Eye className="text-amber-400 mx-auto mb-1" size={16} />
                <p className="text-[10px] text-amber-400 uppercase">Trigger</p>
                <p className="text-xs text-slate-300 mt-1 truncate">{session?.trigger}</p>
              </div>
              <div className="bg-purple-900/10 border border-purple-800/20 rounded-lg p-3 text-center">
                <Ear className="text-purple-400 mx-auto mb-1" size={16} />
                <p className="text-[10px] text-purple-400 uppercase">Dialogue</p>
                <p className="text-xs text-slate-300 mt-1">{exchangeCount} exchanges</p>
              </div>
              <div className="bg-yellow-900/10 border border-yellow-800/20 rounded-lg p-3 text-center">
                <Hand className="text-yellow-400 mx-auto mb-1" size={16} />
                <p className="text-[10px] text-yellow-400 uppercase">Embodied</p>
                <p className="text-xs text-slate-300 mt-1 truncate">{embodimentAnalysis.coreMessage || 'Yes'}</p>
              </div>
              <div className="bg-pink-900/10 border border-pink-800/20 rounded-lg p-3 text-center">
                <Heart className="text-pink-400 mx-auto mb-1" size={16} />
                <p className="text-[10px] text-pink-400 uppercase">Integrated</p>
                <p className="text-xs text-slate-300 mt-1 truncate">{integrationPlan.reowningStatement ? 'Yes' : '-'}</p>
              </div>
            </div>

            {/* AI Summary */}
            {session?.aiSummary && (
              <div className="bg-neutral-800/50 border border-neutral-700/50 rounded-lg p-4">
                <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Aura's Synthesis</p>
                <p className="text-sm text-slate-300 leading-relaxed italic">{session.aiSummary}</p>
              </div>
            )}

            {/* Watch For */}
            {session?.watchFor && (
              <div className="bg-amber-900/10 border border-amber-700/30 rounded-lg p-4">
                <p className="text-xs text-amber-400 mb-2 uppercase tracking-wider">Watch For</p>
                <p className="text-sm text-amber-200/80 leading-relaxed">{session.watchFor}</p>
              </div>
            )}

            {/* Key dialogue moments */}
            {dialogueTranscript.length > 0 && (
              <details className="group">
                <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-300 select-none">
                  View dialogue transcript ({dialogueTranscript.length} messages)
                </summary>
                <div className="mt-2 space-y-2 pl-3 border-l border-purple-800/40 max-h-48 overflow-y-auto">
                  {dialogueTranscript.map((entry, idx) => (
                    <p key={idx} className="text-xs text-slate-500">
                      <span className={entry.role === 'user' ? 'text-slate-400' : 'text-purple-400'}>
                        {entry.role === 'user' ? 'You' : session?.trigger}:
                      </span> {entry.text}
                    </p>
                  ))}
                </div>
              </details>
            )}
          </div>
        );
    }
  };

  return (
    <WizardFrame
      title="3-2-1 Shadow Process"
      currentStep={getVisibleStepIndex(step)}
      totalSteps={TOTAL_STEPS}
      isLoading={isLoading}
      showBackButton={step !== 'ONBOARDING' && step !== 'BREATHE_1' && step !== 'BREATHE_2'}
      nextButtonText={getNextButtonText()}
      onClose={onClose}
      onBack={handleBack}
      onNext={handleNext}
      accentColor="purple"
      headerSlot={headerSlot}
      leftFooterSlot={leftFooterSlot}
    >
      <div
        style={{
          backgroundImage: SACRED_GEOMETRY_SVG,
          backgroundRepeat: 'repeat',
          backgroundSize: '480px 480px',
        }}
      >
        {renderStep()}
      </div>
      <WizardLoadingOverlay
        isLoading={isLoading}
        message="Synthesizing your shadow work..."
        submessage="Generating narrative, shadow gift, and integration guidance"
      />
    </WizardFrame>
  );
}
