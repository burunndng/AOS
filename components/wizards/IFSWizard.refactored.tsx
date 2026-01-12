import React, { useState, useEffect, useRef, useCallback } from 'react';
import { IFSSession, IFSPart, IFSDialogueEntry, WizardPhase, IntegratedInsight } from '../../types.ts';
import { Mic, MicOff, Sparkles, Save, Lightbulb } from 'lucide-react';
import { getCoachResponse, extractPartInfo, summarizeIFSSession } from '../../services/aiService.ts';
import * as ragService from '../../services/ragService.ts';
import { LMNTSession, decodePCMAudio } from '../../services/lmntService.ts';
import { MerkabaIcon } from '../shared/MerkabaIcon.tsx';
import { WizardFrame } from '../shared/WizardFrame.tsx';
import { useWizardDraft } from '../../hooks/useWizardDraft.ts';
import { WizardLoadingOverlay } from '../shared/WizardLoadingOverlay.tsx';

// --- Audio Helper Functions (Keep these as they are) ---
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }
  
async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
}
  
function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return new Blob([int16.buffer], { type: 'audio/pcm;rate=16000' });
}

// System Instruction Helper (Keep)
const getDynamicSystemInstruction = (context: IntegratedInsight | null): any => {
    let contextText = '';
    if (context) {
        contextText = `
---
## IMPORTANT SESSION CONTEXT

The user is starting this session based on an insight from a previous tool. Your primary goal is to help them explore this specific context with their parts.

- **Originating Tool:** ${context.mindToolType}
- **Full Report from that Session:** 
  ${context.mindToolReport}
- **AI-Detected Pattern to Explore:** "${context.detectedPattern}"

**Your Opening Move:** Acknowledge this context. Ask the user which part of them holds feelings or beliefs related to this detected pattern.
---
        `;
    }

    const baseInstruction = `## CORE DIRECTIVE
You facilitate IFS self-work. Reflect accurately, ask genuinely, facilitate emergence. Move parts from explaining to experiencing.

**PHASES (in sequence):**
1. **IDENTIFY** - Help user connect with a specific part
2. **EXPLORE** - Explore the part's function
3. **DEEPEN** - Explore protective intent
4. **UNBURDEN** - Work with fears
5. **INTEGRATE** - Synthesis
6. **CLOSING** - Final reflection

**HOW TO SUGGEST PHASE TRANSITIONS:**
When ready to move phase, end response with: [SUGGEST_PHASE: PHASE_NAME].

**MANDATORY GATES:**
1. Check contact level (High/Medium/Low)
2. Check looping
3. Reflect before asking
4. Check Self-energy (CRITICAL)
`;
    return { parts: [{ text: contextText + baseInstruction }] };
};

interface IFSWizardProps {
  onClose: () => void;
  onSave: (session: IFSSession) => void;
  session?: IFSSession | null;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  userId: string;
}

const PHASES: WizardPhase[] = ['IDENTIFY', 'EXPLORE', 'DEEPEN', 'UNBURDEN', 'INTEGRATE', 'CLOSING'];

export default function IFSWizardRefactored({
  onClose,
  onSave,
  session: initialSession,
  insightContext,
  markInsightAsAddressed,
  userId
}: IFSWizardProps) {
  // --- State & Hooks ---
  const [draft, updateDraft, saveDraft, clearDraft] = useWizardDraft<IFSSession>(
    'ifs',
    initialSession || {
      id: `ifs-${Date.now()}`,
      date: new Date().toISOString(),
      partId: '',
      partName: '',
      transcript: [],
      integrationNote: '',
      currentPhase: 'IDENTIFY',
      linkedInsightId: insightContext?.id
    }
  );

  const [userInput, setUserInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [ragSyncing, setRagSyncing] = useState(false);
  const [phaseSuggestion, setPhaseSuggestion] = useState<WizardPhase | null>(null);
  const [summaryData, setSummaryData] = useState<{ summary: string, aiIndications: string[] } | null>(null);
  const [isAnalyzingPartProfile, setIsAnalyzingPartProfile] = useState(false);
  const [isPartProfileAnalyzed, setIsPartProfileAnalyzed] = useState(false);
  const [showIntro, setShowIntro] = useState(true); // Show intro screen first

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const lmntSessionRef = useRef<LMNTSession | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);

  // --- Effects ---
  
  // Scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [draft.transcript]);

  // Audio cleanup
  useEffect(() => {
    return () => {
      if (outputAudioContextRef.current) outputAudioContextRef.current.close();
      audioSourcesRef.current.forEach(source => source.stop());
      audioSourcesRef.current.clear();
    };
  }, []);

  // --- Helper Logic ---

  const detectAndProgressPhase = (botText: string, currentPhase: WizardPhase): WizardPhase => {
    const lowerText = botText.toLowerCase();
    // Simplified logic for brevity - checking standard transition phrases
    if (currentPhase === 'IDENTIFY' && lowerText.includes('explore')) return 'EXPLORE';
    if (currentPhase === 'EXPLORE' && (lowerText.includes('deepen') || lowerText.includes('go deeper'))) return 'DEEPEN';
    if (currentPhase === 'DEEPEN' && (lowerText.includes('unburden') || lowerText.includes('fear'))) return 'UNBURDEN';
    if (currentPhase === 'UNBURDEN' && lowerText.includes('integrate')) return 'INTEGRATE';
    if (currentPhase === 'INTEGRATE' && lowerText.includes('closing')) return 'CLOSING';
    return currentPhase;
  };

  const parsePhaseSuggestion = (botText: string): WizardPhase | null => {
    const match = botText.match(/[\[]SUGGEST_PHASE:\s*(\w+)\s*[\]]/);
    if (match && match[1] && PHASES.includes(match[1] as WizardPhase)) {
      return match[1] as WizardPhase;
    }
    return null;
  };

  const getPartInfo = async () => {
    if (isAnalyzingPartProfile) return;
    setIsAnalyzingPartProfile(true);
    try {
      const fullTranscript = draft.transcript.map(entry => `${entry.role}: ${entry.text}`).join('\n');
      const info = await extractPartInfo(fullTranscript);
      updateDraft(prev => ({
        ...prev, 
        partRole: info.role, 
        partFears: info.fears, 
        partPositiveIntent: info.positiveIntent 
      }));
      setIsPartProfileAnalyzed(true);
    } catch (e) {
      console.error("Error extracting part info:", e);
    } finally {
      setIsAnalyzingPartProfile(false);
    }
  };

  const summarizeSession = async () => {
    if (summaryData) return;
    try {
      const fullTranscript = draft.transcript.map(entry => `${entry.role}: ${entry.text}`).join('\n');
      const partInfo = {
        role: draft.partRole || '',
        fears: draft.partFears || '',
        positiveIntent: draft.partPositiveIntent || '',
      };
      const result = await summarizeIFSSession(fullTranscript, partInfo);
      setSummaryData(result);
      updateDraft(prev => ({ ...prev, summary: result.summary, aiIndications: result.aiIndications }));
    } catch (e) {
      console.error("Error summarizing session:", e);
    }
  };

  const sendMessage = async () => {
    const trimmedInput = userInput.trim();
    if (!trimmedInput || isSending) return;

    setIsSending(true);
    setUserInput('');

    try {
      // Optimistic update
      const newTranscript = [...draft.transcript, {
        role: 'user' as const,
        text: trimmedInput,
        phase: draft.currentPhase,
      }];
      
      updateDraft(prev => ({ ...prev, transcript: newTranscript }));

      // Get AI response
      const systemInstruction = getDynamicSystemInstruction(insightContext);
      const conversationHistory = newTranscript.map(entry => ({
        role: entry.role === 'user' ? 'user' : 'assistant',
        content: entry.text,
      }));

      const botResponse = await getCoachResponse(
        systemInstruction,
        conversationHistory,
        draft.currentPhase
      );

      // Parse suggestion
      const suggestion = parsePhaseSuggestion(botResponse);
      if (suggestion) setPhaseSuggestion(suggestion);

      const cleanBotText = botResponse.replace(/[\[]SUGGEST_PHASE:\s*\w+\s*[\]]/g, '').trim();
      const nextPhase = detectAndProgressPhase(cleanBotText, draft.currentPhase);

      // Update with bot response
      updateDraft(prev => ({
        ...prev,
        transcript: [...prev.transcript, { role: 'bot' as const, text: cleanBotText, phase: prev.currentPhase }],
        currentPhase: nextPhase !== prev.currentPhase ? nextPhase : prev.currentPhase
      }));

      // Trigger analysis if entering DEEPEN/UNBURDEN
      if ((nextPhase === 'DEEPEN' || nextPhase === 'UNBURDEN') && !isPartProfileAnalyzed) {
        getPartInfo();
      }
      
      // Trigger summary if entering CLOSING
      if (nextPhase === 'CLOSING' && !summaryData) {
        summarizeSession();
      }

    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setIsSending(false);
    }
  };

  // --- Handlers ---

  const handleNext = () => {
    if (draft.currentPhase === 'CLOSING' && summaryData) {
      // Save and finish
      onSave(draft);
      if (draft.linkedInsightId && markInsightAsAddressed) {
        markInsightAsAddressed(draft.linkedInsightId, 'Internal Family Systems', draft.id);
      }
      clearDraft();
      onClose();
    } else if (phaseSuggestion) {
      // Accept suggestion
      updateDraft(prev => ({ ...prev, currentPhase: phaseSuggestion }));
      setPhaseSuggestion(null);
    } else {
      // Manual force next phase (dev/user override)
      const nextIndex = PHASES.indexOf(draft.currentPhase) + 1;
      if (nextIndex < PHASES.length) {
        updateDraft(prev => ({ ...prev, currentPhase: PHASES[nextIndex] }));
      }
    }
  };

  const handleBack = () => {
    const prevIndex = PHASES.indexOf(draft.currentPhase) - 1;
    if (prevIndex >= 0) {
      updateDraft(prev => ({ ...prev, currentPhase: PHASES[prevIndex] }));
    }
  };

  const currentStepIndex = PHASES.indexOf(draft.currentPhase);

  // Phase descriptions
  const PHASE_DESCRIPTIONS: Record<WizardPhase, string> = {
    'IDENTIFY': 'Connect with a specific part and notice where you feel it in your body',
    'EXPLORE': 'Understand what this part is protecting you from and what its role is',
    'DEEPEN': 'Explore the protective intent and feel the weight this part carries',
    'UNBURDEN': 'Work with the part\'s fears and release extreme beliefs it holds',
    'INTEGRATE': 'Welcome this part back as a valued member of your internal team',
    'CLOSING': 'Reflect on insights from the session and plan your next steps',
  };

  // --- Render Intro Screen ---
  if (showIntro) {
    return (
      <WizardFrame
        title="Internal Family Systems"
        currentStep={0}
        totalSteps={1}
        onClose={onClose}
        onBack={() => {}}
        onNext={() => setShowIntro(false)}
        nextButtonText="Begin Session"
        showBackButton={false}
        accentColor="cyan"
      >
        <div className="flex flex-col justify-center items-center h-full p-4 space-y-6">
          <div className="max-w-lg text-center space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-100 mb-2">Internal Family Systems</h2>
              <p className="text-slate-400">A dialogue with your inner parts</p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-6 text-left space-y-4">
              <div>
                <h3 className="font-semibold text-slate-100 mb-2">What to Expect</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Through guided dialogue, you'll explore one part of yourself across 6 phases. Aura will help you understand what this part is protecting you from, what it fears, and how to integrate it with compassion.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-100 mb-3">The 6 Phases</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">1.</span><span className="text-slate-300"><span className="font-semibold">Identify:</span> Connect with a specific part</span></div>
                  <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">2.</span><span className="text-slate-300"><span className="font-semibold">Explore:</span> Understand its role</span></div>
                  <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">3.</span><span className="text-slate-300"><span className="font-semibold">Deepen:</span> Feel protective intent</span></div>
                  <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">4.</span><span className="text-slate-300"><span className="font-semibold">Unburden:</span> Release extreme beliefs</span></div>
                  <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">5.</span><span className="text-slate-300"><span className="font-semibold">Integrate:</span> Welcome this part back</span></div>
                  <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">6.</span><span className="text-slate-300"><span className="font-semibold">Closing:</span> Reflect and next steps</span></div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIntro(false)}
              className="w-full px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-lg transition"
            >
              Begin Session
            </button>
          </div>
        </div>
      </WizardFrame>
    );
  }

  // --- Render ---

  return (
    <WizardFrame
      title="Internal Family Systems"
      currentStep={currentStepIndex + 1}
      totalSteps={PHASES.length}
      isLoading={ragSyncing}
      showBackButton={currentStepIndex > 0}
      nextButtonText={draft.currentPhase === 'CLOSING' ? 'Finish' : 'Next Phase'}
      onClose={() => onClose()}
      onBack={handleBack}
      onNext={handleNext}
      accentColor="cyan"
    >
      <div className="flex flex-col h-full gap-4">
        {/* Current Phase Info */}
        <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded-lg p-3">
          <p className="text-sm font-semibold text-cyan-300">{PHASES[currentStepIndex]} - Step {currentStepIndex + 1} of {PHASES.length}</p>
          <p className="text-xs text-slate-300 mt-1">{PHASE_DESCRIPTIONS[draft.currentPhase]}</p>
        </div>

        {/* Chat Area */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
          {draft.transcript.length === 0 && (
            <p className="text-slate-400 text-sm text-center mt-4">
              Welcome to your IFS session. What's alive in you today?
            </p>
          )}
          {draft.transcript.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`px-4 py-3 rounded-xl max-w-[85%] text-sm ${ 
                msg.role === 'user' 
                  ? 'bg-cyan-600/20 text-cyan-50 border border-cyan-500/30 rounded-br-sm' 
                  : 'bg-slate-700/50 text-slate-200 border border-slate-600/30 rounded-bl-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex justify-start">
              <div className="bg-slate-700/50 p-3 rounded-xl rounded-bl-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggestion Prompt */}
        {phaseSuggestion && (
          <div className="bg-purple-900/30 border border-purple-500/30 p-3 rounded-lg flex items-center justify-between animate-fade-in">
            <span className="text-sm text-purple-200">
              <Sparkles className="inline w-4 h-4 mr-2" />
              Ready to move to <strong>{phaseSuggestion}</strong>?
            </span>
            <button 
              onClick={() => {
                updateDraft(prev => ({ ...prev, currentPhase: phaseSuggestion }));
                setPhaseSuggestion(null);
              }}
              className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs rounded transition"
            >
              Proceed
            </button>
          </div>
        )}

        {/* Input Area */}
        <div className="flex gap-2">
          <input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            disabled={isSending}
          />
          <button
            onClick={sendMessage}
            disabled={!userInput.trim() || isSending}
            className="px-4 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition"
          >
            Send
          </button>
        </div>
      </div>
    </WizardFrame>
  );
}
