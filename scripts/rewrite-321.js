const fs = require('fs');

const stepOne = `import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ThreeTwoOneSession, IntegratedInsight, FaceItAnalysis, DialogueEntry, EmbodimentAnalysis, IntegrationPlan } from '../../types.ts';
import { Eye, Ear, Hand, ArrowRight, Save, ChevronRight, X, AlertTriangle, Info } from 'lucide-react';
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
import { useWizardDraft } from '../../hooks/useWizardDraft';
import SeedOfLifeIcon from '../visualizations/SacredGeometryIcons/SeedOfLifeIcon';
import VoidBloomIcon from '../visualizations/SacredGeometryIcons/VoidBloomIcon';
import EnsoTriunityIcon from '../visualizations/SacredGeometryIcons/EnsoTriunityIcon';

type Step = 'ONBOARDING' | 'TRIGGER' | 'FACE_IT' | 'TALK_TO_IT' | 'BE_IT' | 'INTEGRATE' | 'SUMMARY';
const STEP_META = [
  { id: 'ONBOARDING', label: 'The Process' },
  { id: 'TRIGGER', label: 'The Trigger' },
  { id: 'FACE_IT', label: '3rd Person' },
  { id: 'TALK_TO_IT', label: '2nd Person' },
  { id: 'BE_IT', label: '1st Person' },
  { id: 'INTEGRATE', label: 'Synthesis' },
  { id: 'SUMMARY', label: 'Artifact' },
];

function getStepIndex(step: Step) { return STEP_META.findIndex(s => s.id === step); }

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-2">{children}</div>;
}

function AiThinking({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-amber-500/60 text-xs font-bold uppercase tracking-widest mt-4">
      <div className="w-4 h-4 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      {label}
    </div>
  );
}

function WarningBanner({ variant, children }: { variant: 'info' | 'danger', children: React.ReactNode }) {
  const Icon = variant === 'danger' ? AlertTriangle : Info;
  const bg = variant === 'danger' ? 'bg-red-950/30 border-red-500/30 text-red-300' : 'bg-amber-950/20 border-amber-500/20 text-stone-300';
  const iconColor = variant === 'danger' ? 'text-red-400' : 'text-amber-500';
  return (
    <div className={\`flex items-start gap-3 p-4 rounded-xl border \${bg}\`}>
      <Icon className={\`\${iconColor} shrink-0 mt-0.5\`} size={18} />
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}

function AiCard({ text, label = "MIRROR" }: { text: string, label?: string }) {
  return (
    <div className="bg-gradient-to-br from-amber-950/20 to-stone-900/60 border border-amber-500/15 rounded-xl p-5 mb-6">
      <SectionLabel>{label}</SectionLabel>
      <div className="text-sm text-stone-300 leading-relaxed italic">{text}</div>
    </div>
  );
}

function IntensitySlider({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="text-sm text-stone-300 font-serif">{label}</label>
        <span className={\`text-xs font-mono font-bold \${value >= 7 ? 'text-red-400' : 'text-amber-400'}\`}>{value}/10</span>
      </div>
      <input
        type="range" min={1} max={10} value={value} onChange={e => onChange(parseInt(e.target.value))}
        className="w-full accent-amber-500"
      />
    </div>
  );
}
`;

const stepTwo = `
export default function ThreeTwoOneWizard({ onClose, onSave, session: initialSession, insightContext, markInsightAsAddressed, sequenceContext }: any) {
  const [session, updateSession, , clearDraft] = useWizardDraft<Partial<ThreeTwoOneSession>>('aura-draft-321', initialSession || {});
  
  const [step, setStep] = useState<Step>(() => {
    if (!session?.trigger) return 'ONBOARDING';
    if (!session?.faceItAnalysis) return 'FACE_IT';
    if (!session?.dialogueTranscript?.length) return 'TALK_TO_IT';
    if (!session?.embodimentAnalysis) return 'BE_IT';
    if (!session?.integrationPlan) return 'INTEGRATE';
    return 'SUMMARY';
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProbe, setIsLoadingProbe] = useState(false);
  
  const [faceItAnalysis, setFaceItAnalysis] = useState<Partial<FaceItAnalysis>>(session?.faceItAnalysis || { intensityRating: 5 });
  const [dialogueTranscript, setDialogueTranscript] = useState<DialogueEntry[]>(session?.dialogueTranscript || []);
  const [embodimentAnalysis, setEmbodimentAnalysis] = useState<Partial<EmbodimentAnalysis>>(session?.embodimentAnalysis || { intensityRating: 5 });
  const [integrationPlan, setIntegrationPlan] = useState<Partial<IntegrationPlan>>(session?.integrationPlan || {});
  
  const [faceItProbe, setFaceItProbe] = useState(session?.faceItProbe || '');
  const [beItSomaticPrompt, setBeItSomaticPrompt] = useState(session?.beItSomaticPrompt || '');
  const [dialogueInput, setDialogueInput] = useState('');
  const [crisisLevel, setCrisisLevel] = useState<CrisisLevel>('none');
  const [initialIntensity, setInitialIntensity] = useState<number>(session?.initialIntensity || 5);
  const [dialogueOpeners, setDialogueOpeners] = useState<string[]>(['What do you want for me?', 'Why are you here?', 'What are you protecting?']);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const exchangeCount = Math.floor(dialogueTranscript.filter(e => e.role === 'user').length);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [dialogueTranscript]);
  useEffect(() => { contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' }); }, [step]);

  const setSessionField = (field: keyof ThreeTwoOneSession, value: any) => updateSession({ [field]: value });

  const getDialoguePhase = () => {
    if (exchangeCount < 2) return 'opening';
    if (exchangeCount < 4) return 'exploring';
    if (exchangeCount < 6) return 'approaching';
    return 'gift';
  };

  const handleDialogueSubmit = async (userMessage: string) => {
    if (!userMessage.trim()) return;
    const detected = detectCrisisLevel(userMessage);
    setCrisisLevel(detected);

    const updatedTranscript = [...dialogueTranscript, { role: 'user' as const, text: userMessage }];
    setDialogueTranscript(updatedTranscript);
    setDialogueInput('');

    if (detected === 'high') return; // Silence AI if crisis

    setIsLoadingProbe(true);
    try {
      const aiResponse = await generatePhasedSocraticProbe(updatedTranscript, session?.trigger || '', getDialoguePhase());
      setDialogueTranscript(prev => [...prev, { role: 'bot', text: aiResponse }]);
    } catch {
      setDialogueTranscript(prev => [...prev, { role: 'bot', text: 'I sense there is more to explore here. What else would you like to ask me?' }]);
    } finally {
      setIsLoadingProbe(false);
    }
  };

  const attemptAdvance = async () => {
    if (step === 'ONBOARDING') return setStep('TRIGGER');
    if (step === 'TRIGGER') return setStep('FACE_IT');
    if (step === 'FACE_IT') {
      if (!faceItProbe) {
        setIsLoadingProbe(true);
        try {
          const probe = await generateReflectiveProbe('FACE_IT', faceItAnalysis, session?.trigger || '');
          setFaceItProbe(probe);
          updateSession({ faceItAnalysis: faceItAnalysis as FaceItAnalysis, faceItProbe: probe });
        } catch {}
        setIsLoadingProbe(false);
      }
      return setStep('TALK_TO_IT');
    }
    if (step === 'TALK_TO_IT') return setStep('BE_IT');
    if (step === 'BE_IT') {
      if (!beItSomaticPrompt) {
        setIsLoadingProbe(true);
        try {
          const prompt = await generateReflectiveProbe('BE_IT', embodimentAnalysis, session?.trigger || '');
          setBeItSomaticPrompt(prompt);
          updateSession({ embodimentAnalysis: embodimentAnalysis as EmbodimentAnalysis, beItSomaticPrompt: prompt });
        } catch {}
        setIsLoadingProbe(false);
      }
      return setStep('INTEGRATE');
    }
    if (step === 'INTEGRATE') {
      setIsLoading(true);
      const finalData: any = {
        ...session,
        id: session?.id || \`321-\${Date.now()}\`,
        date: session?.date || new Date().toISOString(),
        faceItAnalysis, dialogueTranscript, embodimentAnalysis, integrationPlan,
        dialogueDepth: exchangeCount, initialIntensity
      };
      
      try {
        const [summary, shadowGift, watchFor] = await Promise.all([
          summarizeThreeTwoOneSession(finalData),
          generateShadowGift(finalData).catch(()=>'You hold a deeper capacity for wholeness.'),
          generateWatchFor(finalData).catch(()=>'Notice when you project this outward.')
        ]);
        updateSession({ ...finalData, aiSummary: summary, shadowGift, watchFor });
      } catch (e) {
        updateSession({ ...finalData, aiSummary: 'You have completed the integration. The shadow is now seen.', shadowGift: 'Wholeness', watchFor: 'Notice your reactions' });
      } finally {
        setIsLoading(false);
        setStep('SUMMARY');
      }
    }
    if (step === 'SUMMARY') {
      onSave({ ...session, faceItAnalysis, dialogueTranscript, embodimentAnalysis, integrationPlan } as any);
      if (session?.linkedInsightId && markInsightAsAddressed) {
        markInsightAsAddressed(session.linkedInsightId, '3-2-1 Process', session.id!);
      }
      clearDraft();
    }
  };

  const handleBack = () => {
    const idx = getStepIndex(step);
    if (idx > 0) setStep(STEP_META[idx - 1].id as Step);
  };
`;

const stepThree = `
  const marginalia = (
    <div className="mt-auto space-y-4 pt-6 border-t border-stone-800/60">
      {session?.trigger && (
        <div className="space-y-1">
          <SectionLabel>The Shadow</SectionLabel>
          <div className="text-sm font-serif text-stone-200">{session.trigger}</div>
        </div>
      )}
      {initialIntensity > 0 && <div className="space-y-1">
        <SectionLabel>Intensity Shift</SectionLabel>
        <div className="text-xs font-mono">
          <span className="text-amber-400/60">{initialIntensity}/10</span>
          {embodimentAnalysis.intensityRating && <span className="text-stone-500 mx-2">→</span>}
          {embodimentAnalysis.intensityRating && <span className={embodimentAnalysis.intensityRating < initialIntensity ? "text-emerald-400" : "text-amber-400"}>{embodimentAnalysis.intensityRating}/10</span>}
        </div>
      </div>}
      {integrationPlan.reowningStatement && (
        <div className="space-y-1">
          <SectionLabel>Integration</SectionLabel>
          <div className="text-xs text-stone-400 italic leading-relaxed truncate">"{integrationPlan.reowningStatement}"</div>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/95 backdrop-blur-md flex text-stone-300">
      {/* Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-violet-500/4 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-stone-500/5 blur-[100px] pointer-events-none" />

      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-stone-950 border-r border-stone-800/60 p-5 z-10">
        <div className="flex items-center gap-3 mb-10">
          <VoidBloomIcon className="text-amber-500/80" size={24} />
          <div>
            <SectionLabel>Shadow Tool</SectionLabel>
            <h2 className="text-lg font-serif font-light text-stone-200 leading-tight">3-2-1 Process</h2>
          </div>
        </div>
        
        <div className="space-y-1">
          {STEP_META.slice(0, 6).map((s, i) => {
            const isActive = s.id === step;
            const isDone = getStepIndex(s.id as Step) < getStepIndex(step);
            return (
              <div key={s.id} className={\`flex items-center gap-3 p-2 rounded-lg transition-all \${isActive ? 'bg-amber-500/10 border border-amber-500/20' : ''}\`}>
                <div className={\`w-1.5 h-1.5 rounded-full \${isActive ? 'bg-amber-400' : isDone ? 'bg-amber-600/50' : 'bg-stone-800'}\`} />
                <span className={\`text-sm \${isActive ? 'text-amber-300 font-medium' : isDone ? 'text-stone-500' : 'text-stone-700'}\`}>{s.label}</span>
              </div>
            );
          })}
        </div>
        {marginalia}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="flex items-center justify-between px-5 py-3 border-b border-stone-800/60 shrink-0 bg-stone-950/80">
          <div className="flex gap-1.5">
            {STEP_META.slice(0, 6).map((s, i) => (
              <div key={i} className={\`h-0.5 w-6 rounded-full \${i <= getStepIndex(step) ? 'bg-amber-600' : 'bg-stone-800'}\`} />
            ))}
          </div>
          <button onClick={onClose} className="p-2 text-stone-500 hover:text-stone-300 transition-colors">
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-8" ref={contentRef}>
          <div className="max-w-2xl mx-auto space-y-8">
            {crisisLevel !== 'none' && (
              <WarningBanner variant={crisisLevel === 'high' ? 'danger' : 'info'}>
                {crisisLevel === 'high' ? 'This territory seems deeply activating. Please ensure you have support. You can save and exit at any time.' : 'Notice the activation arising. Keep your breathing steady as you proceed.'}
              </WarningBanner>
            )}

            {step === 'ONBOARDING' && (
              <div className="space-y-6 animate-fade-in text-center pt-10">
                <VoidBloomIcon size={44} className="text-amber-400/60 mx-auto" />
                <h1 className="text-2xl font-serif font-light text-stone-100">The 3-2-1 Shadow Process</h1>
                <p className="text-sm text-stone-400 max-w-lg mx-auto leading-relaxed">
                  What triggers you in others often holds a disowned part of yourself. 
                  Not because you *are* that quality, but because it carries a gift you haven't claimed yet.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left pt-6">
                  <div className="p-5 rounded-xl border border-stone-800/60 bg-stone-900/40">
                    <Eye className="text-amber-500/60 mb-3" />
                    <SectionLabel>Face It</SectionLabel>
                    <p className="text-xs text-stone-400">Observe the trigger objectively as if watching a stranger.</p>
                  </div>
                  <div className="p-5 rounded-xl border border-stone-800/60 bg-stone-900/40">
                    <Ear className="text-violet-400/60 mb-3" />
                    <SectionLabel>Talk to It</SectionLabel>
                    <p className="text-xs text-stone-400">Dialogue directly with the quality to uncover its hidden need.</p>
                  </div>
                  <div className="p-5 rounded-xl border border-stone-800/60 bg-stone-900/40">
                    <Hand className="text-teal-400/60 mb-3" />
                    <SectionLabel>Be It</SectionLabel>
                    <p className="text-xs text-stone-400">Embody the quality from the inside to reclaim its raw energy.</p>
                  </div>
                </div>
              </div>
            )}
`;

const stepFour = `
            {step === 'TRIGGER' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-center pb-6">
                  <Eye size={40} className="text-amber-400/60 mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-light text-stone-100 mb-2">Identify the Disowned</h2>
                  <p className="text-sm text-stone-400">Think of someone whose behavior deeply disturbs or irritates you.</p>
                </div>
                {insightContext && <AiCard label="FROM YOUR JOURNEY" text={\`We are investigating: "\${insightContext.detectedPattern}"\`} />}
                
                <div className="bg-stone-950/80 border border-stone-700/50 p-1 rounded-xl">
                  <div className="p-3">
                    <SectionLabel>The Quality</SectionLabel>
                    <input 
                      autoFocus
                      className="w-full bg-transparent text-stone-100 text-lg placeholder-stone-600 focus:outline-none py-1"
                      placeholder="e.g. Arrogance, helplessness, control..."
                      value={session?.trigger || ''}
                      onChange={e => setSessionField('trigger', e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-stone-950/80 border border-stone-700/50 p-4 rounded-xl">
                  <SectionLabel>Specific Incident (Optional)</SectionLabel>
                  <textarea 
                    className="w-full bg-transparent text-stone-300 text-sm placeholder-stone-600 focus:outline-none resize-none pt-2"
                    rows={2}
                    placeholder="Briefly describe what happened..."
                    value={session?.triggerSituation || ''}
                    onChange={e => setSessionField('triggerSituation', e.target.value)}
                  />
                </div>
                
                <div className="pt-4 px-2">
                  <IntensitySlider
                    label="How intense is the reaction?"
                    value={initialIntensity}
                    onChange={v => setInitialIntensity(v)}
                  />
                </div>
              </div>
            )}

            {step === 'FACE_IT' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-center pb-6">
                  <Eye size={40} className="text-amber-400/60 mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-light text-stone-100 mb-2">Face It (3rd Person)</h2>
                  <p className="text-sm text-stone-400">Observe "{session?.trigger}" factually, stepping back from the story.</p>
                </div>

                <div className="bg-stone-950/80 border border-stone-700/50 p-4 rounded-xl">
                  <SectionLabel>Objective Description</SectionLabel>
                  <textarea 
                    autoFocus
                    className="w-full bg-transparent text-stone-300 text-sm placeholder-stone-600 focus:outline-none resize-none pt-2"
                    rows={3}
                    placeholder="What does it actually do? How does it behave?"
                    value={faceItAnalysis.objectiveDescription || ''}
                    onChange={e => setFaceItAnalysis(p => ({...p, objectiveDescription: e.target.value}))}
                  />
                </div>

                <div className="bg-stone-950/80 border border-stone-700/50 p-4 rounded-xl">
                  <SectionLabel>Triggered Emotions</SectionLabel>
                  <input 
                    className="w-full bg-transparent text-stone-300 text-sm placeholder-stone-600 focus:outline-none"
                    placeholder="e.g. Anger, smallness, fear..."
                    value={faceItAnalysis.triggeredEmotions?.join(', ') || ''}
                    onChange={e => setFaceItAnalysis(p => ({...p, triggeredEmotions: e.target.value.split(',').map(s=>s.trim())}))}
                  />
                </div>
                
                {faceItProbe && <AiCard text={faceItProbe} />}
                {isLoadingProbe && <AiThinking label="Analyzing pattern..." />}
              </div>
            )}
`;

const stepFive = `
            {step === 'TALK_TO_IT' && (
              <div className="space-y-6 animate-fade-in flex flex-col h-full min-h-[500px]">
                <div className="text-center pb-4 shrink-0">
                  <Ear size={40} className="text-violet-400/60 mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-light text-stone-100 mb-2">Talk to It (2nd Person)</h2>
                  <p className="text-sm text-stone-400">Speak directly to "{session?.trigger}". Ask it what it wants.</p>
                </div>

                <div className="flex-1 bg-stone-900/20 border border-stone-800/60 rounded-xl p-4 overflow-y-auto space-y-4">
                  {dialogueTranscript.length === 0 && (
                    <div className="text-center text-sm text-stone-500 italic mt-10">
                      Begin the dialogue below...
                    </div>
                  )}
                  {dialogueTranscript.map((entry, idx) => (
                    <div key={idx} className={\`flex \${entry.role === 'user' ? 'justify-end' : 'justify-start'}\`}>
                      <div className={\`max-w-[80%] rounded-xl p-4 \${entry.role === 'user' ? 'bg-stone-800 text-stone-200' : 'bg-violet-950/20 border border-violet-500/20 text-violet-200'}\`}>
                        <SectionLabel>{entry.role === 'user' ? 'You' : session?.trigger}</SectionLabel>
                        <div className="text-sm leading-relaxed">{entry.text}</div>
                      </div>
                    </div>
                  ))}
                  {isLoadingProbe && (
                    <div className="flex justify-start">
                      <div className="bg-violet-950/20 border border-violet-500/20 rounded-xl p-4">
                        <SectionLabel>{session?.trigger}</SectionLabel>
                        <AiThinking label="Responding..." />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="shrink-0 pt-4">
                  {dialogueTranscript.length === 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {dialogueOpeners.map(q => (
                        <button key={q} onClick={() => handleDialogueSubmit(q)} className="text-xs px-3 py-1.5 rounded-full bg-stone-800 text-stone-400 hover:text-stone-200 hover:bg-stone-700 transition">
                          "{q}"
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      className="flex-1 bg-stone-950/80 border border-stone-700/50 rounded-xl px-4 py-3 text-sm text-stone-200 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
                      placeholder="Say something..."
                      value={dialogueInput}
                      onChange={e => setDialogueInput(e.target.value)}
                      onKeyDown={e => { if(e.key==='Enter' && dialogueInput.trim()) handleDialogueSubmit(dialogueInput); }}
                      disabled={isLoadingProbe}
                    />
                    <button onClick={() => handleDialogueSubmit(dialogueInput)} disabled={!dialogueInput.trim() || isLoadingProbe} className="px-4 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 text-stone-300 rounded-xl transition">
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 'BE_IT' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-center pb-6">
                  <Hand size={40} className="text-teal-400/60 mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-light text-stone-100 mb-2">Be It (1st Person)</h2>
                  <p className="text-sm text-stone-400">Let the resistance drop. Speak as "I am {session?.trigger}".</p>
                </div>

                <div className="bg-teal-950/10 border border-teal-500/20 p-5 rounded-xl space-y-4">
                  <SectionLabel>Speak from inside it</SectionLabel>
                  <div>
                    <label className="block text-xs text-stone-500 mb-1">What I need from you is...</label>
                    <input 
                      className="w-full bg-stone-900/50 text-stone-200 text-sm focus:outline-none p-2 rounded-lg font-serif italic"
                      value={embodimentAnalysis.qualityNeed || ''}
                      onChange={e => setEmbodimentAnalysis(p => ({...p, qualityNeed: e.target.value}))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-500 mb-1">The gift I am trying to bring you is...</label>
                    <input 
                      className="w-full bg-stone-900/50 text-stone-200 text-sm focus:outline-none p-2 rounded-lg font-serif italic"
                      value={embodimentAnalysis.qualityGift || ''}
                      onChange={e => setEmbodimentAnalysis(p => ({...p, qualityGift: e.target.value}))}
                    />
                  </div>
                </div>

                <div className="bg-stone-950/80 border border-stone-700/50 p-4 rounded-xl">
                  <SectionLabel>"I am..." Statement</SectionLabel>
                  <textarea 
                    className="w-full bg-transparent text-stone-300 text-sm placeholder-stone-600 focus:outline-none resize-none pt-2 font-serif italic"
                    rows={3}
                    placeholder={\`"I am \${session?.trigger}. I..."\`}
                    value={embodimentAnalysis.embodimentStatement || ''}
                    onChange={e => setEmbodimentAnalysis(p => ({...p, embodimentStatement: e.target.value}))}
                  />
                </div>
                
                <div className="pt-4 px-2">
                  <IntensitySlider
                    label="How intense is the body mapping?"
                    value={embodimentAnalysis.intensityRating || 5}
                    onChange={v => setEmbodimentAnalysis(p=>({...p, intensityRating: v}))}
                  />
                </div>

                {beItSomaticPrompt && <AiCard label="SOMA" text={beItSomaticPrompt} />}
                {isLoadingProbe && <AiThinking label="Somatic grounding..." />}
              </div>
            )}
`;

const stepSix = `
            {step === 'INTEGRATE' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-center pb-6">
                  <EnsoTriunityIcon size={44} className="text-amber-400/60 mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-light text-stone-100 mb-2">Synthesis</h2>
                  <p className="text-sm text-stone-400">Claim the raw energy of the shadow without its destructive expression.</p>
                </div>

                <div className="bg-stone-950/80 border border-stone-700/50 p-4 rounded-xl">
                  <SectionLabel>The Re-owning</SectionLabel>
                  <textarea 
                    className="w-full bg-transparent text-stone-300 text-sm placeholder-stone-600 focus:outline-none resize-none pt-2"
                    rows={3}
                    placeholder="How will you honor this quality's gift while keeping it healthy? 'I can embrace __ by...'"
                    value={integrationPlan.reowningStatement || ''}
                    onChange={e => setIntegrationPlan(p => ({...p, reowningStatement: e.target.value}))}
                  />
                </div>

                <div className="bg-stone-950/80 border border-stone-700/50 p-4 rounded-xl">
                  <SectionLabel>Concrete Action</SectionLabel>
                  <textarea 
                    className="w-full bg-transparent text-stone-300 text-sm placeholder-stone-600 focus:outline-none resize-none pt-2"
                    rows={2}
                    placeholder="One small, specific action to practice this integration this week..."
                    value={integrationPlan.actionableStep || ''}
                    onChange={e => setIntegrationPlan(p => ({...p, actionableStep: e.target.value}))}
                  />
                </div>
              </div>
            )}

            {step === 'SUMMARY' && (
              <div className="space-y-8 animate-fade-in pb-10">
                <div className="text-center">
                  <SeedOfLifeIcon size={44} className="text-amber-400/80 mx-auto mb-4" />
                  <h2 className="text-2xl font-serif font-light text-stone-100 mb-2">Your Shadow Portrait</h2>
                  <p className="text-sm text-stone-400">The journey from projection to wholeness.</p>
                </div>

                <div className="bg-stone-950/40 border border-amber-500/20 rounded-2xl overflow-hidden shadow-2xl shadow-amber-900/5">
                  <div className="p-6 md:p-8 space-y-8">
                    
                    <div className="text-center space-y-4 pb-6 border-b border-stone-800">
                      <SectionLabel>The Hidden Gift</SectionLabel>
                      <div className="text-xl font-serif text-amber-300 italic">
                        "{session?.shadowGift}"
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <SectionLabel>The Projection</SectionLabel>
                        <p className="text-sm text-stone-300">{session?.trigger}</p>
                      </div>
                      <div className="space-y-2">
                        <SectionLabel>The Embodyment</SectionLabel>
                        <p className="text-sm text-stone-300 italic">"{embodimentAnalysis.embodimentStatement}"</p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-6 border-t border-stone-800">
                      <SectionLabel>Guide's Synthesis</SectionLabel>
                      <p className="text-sm text-stone-300 leading-relaxed">{session?.aiSummary}</p>
                    </div>

                    <div className="space-y-2 pt-6 border-t border-stone-800">
                      <SectionLabel>Watch Notice</SectionLabel>
                      <p className="text-sm text-amber-500/70">{session?.watchFor}</p>
                    </div>

                    <div className="pt-8 text-center text-[10px] text-stone-600 italic">
                      "That which we do not bring to consciousness appears in our lives as fate." — C.G. Jung
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-center gap-3">
                  <span className="text-xs text-stone-500">Related Tools:</span>
                  <div className="flex gap-4">
                    <div className="text-xs text-stone-400 border border-stone-800 px-3 py-1.5 rounded-lg flex items-center gap-2"><ArrowRight size={12}/> Shadow Journal</div>
                    <div className="text-xs text-stone-400 border border-stone-800 px-3 py-1.5 rounded-lg flex items-center gap-2"><ArrowRight size={12}/> IFS Parts Work</div>
                  </div>
                </div>
              </div>
            )}
            
          </div>
        </div>

        <footer className="shrink-0 border-t border-stone-800/60 px-5 py-4 flex items-center justify-between bg-stone-950/80 z-20">
          <button 
            onClick={handleBack} 
            disabled={step === 'ONBOARDING' || isLoading}
            className="px-4 py-2 text-sm text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:hover:text-stone-400 transition"
          >
            Back
          </button>
          
          <button 
            onClick={attemptAdvance}
            disabled={isLoading || (step === 'TALK_TO_IT' && exchangeCount < 2)}
            className={\`px-6 py-2.5 rounded-lg text-sm font-medium transition flex items-center gap-2 \${step === 'SUMMARY' ? 'bg-amber-500 hover:bg-amber-400 text-stone-950' : step === 'INTEGRATE' ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-900/20' : 'bg-stone-800 hover:bg-stone-700 text-stone-100'}\`}
          >
            {isLoading && <div className="w-4 h-4 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />}
            {!isLoading && step === 'SUMMARY' ? <><Save size={16} /> Save Session</> : 
             !isLoading && step === 'INTEGRATE' ? <>Synthesise</> :
             !isLoading && <>Continue <ChevronRight size={16} /></>}
          </button>
        </footer>
        
        {isLoading && (
          <div className="absolute inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center space-y-4">
              <EnsoTriunityIcon className="text-amber-500/60 mx-auto animate-spin-slow" size={48} />
              <div className="text-amber-500/80 text-sm tracking-widest uppercase font-bold">Synthesising Depth...</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
`;

fs.writeFileSync('/home/trip/Videos/AOS-claude-audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak/components/wizards/ThreeTwoOneWizard.tsx', stepOne + stepTwo + stepThree + stepFour + stepFive + stepSix);
