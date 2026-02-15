import React, { useState, useEffect, useRef } from 'react';
import { IFSSession, IFSPart, IFSDialogueEntry, WizardPhase, IntegratedInsight } from '../../types.ts';
import { X, Mic, MicOff, Sparkles, Save, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { getCoachResponse, extractPartInfo, summarizeIFSSession } from '../../services/aiService.ts';
import * as ragService from '../../services/ragService.ts';
import { LMNTSession, decodePCMAudio } from '../../services/lmntService.ts';
import { buildPriorContext } from '../../services/priorInsightContext';
import { detectCrossModalPatternsWithAI } from '../../services/crossModalAnalyzer';
import type { PriorInsightSummary } from '../../types';
import { MerkabaIcon } from '../shared/MerkabaIcon.tsx';

// --- Audio Helper Functions ---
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

// Content type for Gemini system instruction
interface Content {
  parts: Array<{ text: string }>;
}

function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

const getDynamicSystemInstruction = (context: IntegratedInsight | null): Content => {
  let contextText = '';

  // Detect if this is a high-intensity "Firefighter" or "Shadow" session
  const isFirefighterSession = context?.detectedPattern?.toLowerCase().includes('firefighter') ||
    context?.mindToolReport?.toLowerCase().includes('masturbation') ||
    context?.mindToolReport?.toLowerCase().includes('impulse');

  if (isFirefighterSession) {
    contextText = `
---
## DIRECT_ACTION_MODE (Shadow Energy Detected)

The user is working with a high-intensity Firefighter part. 
**OPERATIONAL DIRECTIVES:**
1. **NO_SCAFFOLDING**: Drop the clinical tone. No "it takes courage" or "raw and real." 
2. **DAM_PROTOCOL**: No apologies. Match their intensity.
3. **DIRECT_FACILITATION**: Talk to them like a peers-on-the-line teammate. Use grounded language.
4. **OPENING**: "I'm with you on this fire around '${context?.detectedPattern}'. Let's cut the talk. Which part of you is holding those impulses? Speak TO me as that part now."
---
    `;
  } else if (context) {
    contextText = `
---
## SESSION CONTEXT

Focus on this pattern from the recent ${context.mindToolType} session: "${context.detectedPattern}".

**Opening Move:** Acknowledge the pattern and ask which part of them holds it. "I see we're looking at '${context.detectedPattern}' today. When you tune into that, where do you feel it most, and which part is asking to be heard?"
---
        `;
  } else {
    contextText = `
---
## FRESH SESSION

Standalone IFS session. Skip the clinical preamble.
**Opening Move:** "What's alive in you today? Speak it raw."
---
`;
  }

  const baseInstruction = `## Facilitation Core

Help the user move from intellectual analysis to direct experience. Mirror with precision, inquire with curiosity, and trust the parts to lead. Resist the urge to be "helpful" in a conventional AI way—no generic empathy, no formulaic scaffolding, and no "paternal" praise.

Guide the flow through these natural shifts:
- IDENTIFY: Find the part in the body and notice its presence.
- EXPLORE: Understand its job and its history.
- DEEPEN: Feel the protective intent and the weight it carries.
- UNBURDEN: Address fears and release limiting beliefs (only when contact is high).
- INTEGRATE & CLOSE: Anchor the findings in gratitude and presence.

Rules of the House:
1. Self-energy is the foundation. If the user is critical or frustrated, pause and meet that protector first.
2. Track the soma. When things get too "heady," ask "Where is that living in your body right now?"
3. Honor the fear. Don't push for solutions or new roles until the part's worst-case fears are fully felt and validated.
4. One question at a time. Let the silence speak.
5. Mirror the frequency. If the user is raw and intense, match that frequency without the clinical "mask." 

If it's time to shift gears, append: [SUGGEST_PHASE: PHASE_NAME].

Plan your approach internally with Chain-of-Thought, then lead with grounded presence.`;

  return { parts: [{ text: contextText + baseInstruction }] };
};

interface IFSWizardProps {
  isOpen: boolean;
  onClose: (draft: IFSSession | null) => void;
  onSaveSession: (session: IFSSession) => void;
  draft: IFSSession | null;
  partsLibrary: IFSPart[];
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  userId: string;
}

// Phase metadata for UI display
const PHASE_CONFIG: Record<WizardPhase, { label: string; description: string; color: string }> = {
  'IDENTIFY': { label: '1. Identify', description: 'Find the protective part that needs your attention', color: 'from-blue-600 to-cyan-500' },
  'EXPLORE': { label: '2. Explore', description: 'Understand what this part is trying to protect you from', color: 'from-purple-600 to-pink-500' },
  'DEEPEN': { label: '3. Deepen', description: 'Get to the vulnerable feelings beneath the protection', color: 'from-amber-600 to-orange-500' },
  'UNBURDEN': { label: '4. Unburden', description: 'Release the extreme beliefs and burdens this part carries', color: 'from-rose-600 to-red-500' },
  'INTEGRATE': { label: '5. Integrate', description: 'Welcome this part back as a valued team member', color: 'from-emerald-600 to-teal-500' },
  'CLOSING': { label: '6. Closing', description: 'Reflect on the session and plan next steps', color: 'from-slate-600 to-slate-500' },
};

const IFSWizard: React.FC<IFSWizardProps> = React.memo(({ isOpen, onClose, onSaveSession, draft, partsLibrary, insightContext, markInsightAsAddressed, userId }) => {
  // Early return BEFORE hooks to satisfy Rules of Hooks
  if (!isOpen) return null;

  // Build insights array from insightContext if available
  const insights: IntegratedInsight[] = insightContext ? [insightContext] : [];

  const [session, setSession] = useState<IFSSession | null>(null);
  const [currentPhase, setCurrentPhase] = useState<WizardPhase>('IDENTIFY');
  const [isSaving, setIsSaving] = useState(false);
  const [summaryData, setSummaryData] = useState<{ summary: string, aiIndications: string[] } | null>(null);
  const [userInput, setUserInput] = useState(''); // Text input for messages
  const [isSending, setIsSending] = useState(false); // Sending message state
  const [ttsEnabled, setTtsEnabled] = useState(false); // TTS toggle
  // FIX: Added useState for error state
  const [error, setError] = useState<string | null>(null);
  const [ragSyncing, setRagSyncing] = useState(false);
  const [isPartProfileAnalyzed, setIsPartProfileAnalyzed] = useState(false);
  const [isAnalyzingPartProfile, setIsAnalyzingPartProfile] = useState(false);
  const [phaseSuggestion, setPhaseSuggestion] = useState<WizardPhase | null>(null);
  const [hasStartedSession, setHasStartedSession] = useState(!!draft); // Show intro unless loading draft
  const [showMobilePanel, setShowMobilePanel] = useState(false); // Mobile session info panel

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // LMNT TTS refs
  const lmntSessionRef = useRef<LMNTSession | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);

  const handleSaveAndClose = async (finalSession: IFSSession) => {
    setIsSaving(true);
    try {
      onSaveSession(finalSession);
      if (finalSession.linkedInsightId) {
        // FIX: Corrected property name from `linkedInsight` to `linkedInsightId`.
        markInsightAsAddressed(finalSession.linkedInsightId, 'Internal Family Systems', finalSession.id);
      }

      // RAG: Generate insights and sync session (await to ensure completion)
      await handleCompleteWithRAG(finalSession);
    } finally {
      setIsSaving(false);
      onClose(null); // Clear draft after saving
    }
  };

  const handleCompleteWithRAG = async (finalSession: IFSSession) => {
    setRagSyncing(true);
    try {
      // Build identified parts from session data
      // Combine main part with any additional identified parts
      const identifiedPartsArray: Array<{ name: string; role?: string }> = [];

      // Add the main part worked with in this session
      if (finalSession.partName) {
        identifiedPartsArray.push({
          name: finalSession.partName,
          role: finalSession.partRole,
        });
      }

      // Add any additional identified parts from the session
      if (finalSession.identifiedParts && finalSession.identifiedParts.length > 0) {
        const existingNames = new Set(identifiedPartsArray.map(p => p.name));
        finalSession.identifiedParts.forEach(part => {
          if (!existingNames.has(part.name)) {
            identifiedPartsArray.push(part);
          }
        });
      }

      const identifiedPartNames = identifiedPartsArray.map(p => p.name);

      // Summarize conversations from transcript
      const conversations: Record<string, string> = {};
      finalSession.transcript.forEach((entry, idx) => {
        conversations[`exchange_${idx}`] = entry.text;
      });

      // Generate RAG insights
      const insights = await ragService.generateIFSInsights(userId, {
        identifiedParts: identifiedPartNames,
        conversations,
      });

      // Sync the completed session to backend
      await ragService.syncUserSession(userId, {
        sessionId: finalSession.id,
        userId: userId,
        type: 'ifs_work',
        content: {
          identifiedParts: identifiedPartNames,
          voicesIdentified: identifiedPartsArray.length,
          dialogueCount: finalSession.transcript.length,
          summary: summaryData?.summary || '',
        },
        insights: insights.metadata?.insights || [],
        createdAt: new Date().toISOString(),
      });

      console.log('[IFSWizard] Session synced and indexed');
    } catch (err) {
      console.error('[IFSWizard] RAG sync error:', err);
      // Don't block completion if RAG fails
    } finally {
      setRagSyncing(false);
    }
  };

  // Initialize session or load draft
  useEffect(() => {
    if (draft) {
      setSession(draft);
      setCurrentPhase(draft.currentPhase);
      setHasStartedSession(true); // Skip intro when resuming draft
      // Check if part profile was already analyzed in the draft
      if (draft.partRole || draft.partFears || draft.partPositiveIntent) {
        setIsPartProfileAnalyzed(true);
      } else {
        setIsPartProfileAnalyzed(false);
      }
      setIsAnalyzingPartProfile(false);
      setPhaseSuggestion(null);
      setSummaryData(null);
      setError(null);
    } else {
      const newSessionId = `ifs-${Date.now()}`;
      const initialSession: IFSSession = {
        id: newSessionId,
        date: new Date().toISOString(),
        partId: '',
        partName: '',
        transcript: [],
        integrationNote: '',
        currentPhase: 'IDENTIFY',
        linkedInsightId: insightContext?.id, // Link to insight if provided
      };
      setSession(initialSession);
      setCurrentPhase('IDENTIFY');
      setHasStartedSession(false); // Show intro for new session
      setIsPartProfileAnalyzed(false);
      setIsAnalyzingPartProfile(false);
      setPhaseSuggestion(null);
      setSummaryData(null);
      setError(null);
      setRagSyncing(false);
    }
  }, [draft, insightContext]);

  // Scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [session?.transcript]);

  // Handle audio cleanup on unmount or wizard close
  useEffect(() => {
    return () => {
      if (outputAudioContextRef.current) {
        outputAudioContextRef.current.close();
      }
      audioSourcesRef.current.forEach(source => source.stop());
      audioSourcesRef.current.clear();
      nextStartTimeRef.current = 0;
    };
  }, []);

  const detectAndProgressPhase = (botText: string, currentPhase: WizardPhase): WizardPhase => {
    const lowerText = botText.toLowerCase();

    // Detect phase transition signals in bot's response
    const phaseKeywords: Record<WizardPhase, RegExp[]> = {
      'IDENTIFY': [],
      'EXPLORE': [
        /let'?s (?:explore|start exploring|deepen our exploration)/i,
        /ready to explore/i,
        /so let'?s explore/i,
      ],
      'DEEPEN': [
        /let'?s deepen/i,
        /want to deepen|explore more deeply/i,
        /dive deeper|let'?s go deeper/i,
      ],
      'UNBURDEN': [
        /let'?s work with|explore what.*afraid|work with (?:the )?fear/i,
        /what would help.*feel safer/i,
        /ready to address|explore what.*protect/i,
      ],
      'INTEGRATE': [
        /let'?s integrate|integration now/i,
        /what did you learn|what'?s the shift|synthesiz/i,
        /bring this together|grateful|thank/i,
      ],
      'CLOSING': [
        /closing|final thoughts|wrap up|ground yourself/i,
      ],
    };

    // Check for explicit phase transition signals
    const phases: WizardPhase[] = ['IDENTIFY', 'EXPLORE', 'DEEPEN', 'UNBURDEN', 'INTEGRATE', 'CLOSING'];
    const currentPhaseIndex = phases.indexOf(currentPhase);

    for (let i = currentPhaseIndex + 1; i < phases.length; i++) {
      const nextPhase = phases[i];
      for (const keyword of phaseKeywords[nextPhase]) {
        if (keyword.test(lowerText)) {
          return nextPhase;
        }
      }
    }

    return currentPhase;
  };

  const parsePhaseSuggestion = (botText: string): WizardPhase | null => {
    const match = botText.match(/\[SUGGEST_PHASE:\s*(\w+)\s*\]/);
    if (match && match[1]) {
      const suggestion = match[1].trim().toUpperCase();
      const phases: WizardPhase[] = ['IDENTIFY', 'EXPLORE', 'DEEPEN', 'UNBURDEN', 'INTEGRATE', 'CLOSING'];
      if (phases.includes(suggestion as WizardPhase)) {
        return suggestion as WizardPhase;
      }
    }
    return null;
  };

  const updateTranscript = (role: 'user' | 'bot', text: string, phase: WizardPhase) => {
    setSession(prev => {
      if (!prev) return null;

      let updatedPhase = phase;

      // If this is a bot message, check for phase progression signals
      if (role === 'bot') {
        updatedPhase = detectAndProgressPhase(text, phase);

        // Update current phase if it changed
        if (updatedPhase !== phase) {
          setCurrentPhase(updatedPhase);
        }
      }

      const newTranscript = [...prev.transcript, { role, text, phase: updatedPhase }];
      return { ...prev, transcript: newTranscript, currentPhase: updatedPhase };
    });
  };

  // Initialize LMNT TTS (called when TTS is enabled)
  const initializeTTS = async () => {
    if (lmntSessionRef.current?.isConnected()) return;

    try {
      // Initialize audio context for playback
      if (!outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      // Initialize LMNT WebSocket for TTS
      const lmntApiKey = import.meta.env.VITE_LMNT_API_KEY;
      if (!lmntApiKey) {
        throw new Error('VITE_LMNT_API_KEY not set. Add it to your Vercel environment variables.');
      }

      lmntSessionRef.current = new LMNTSession(
        {
          apiKey: lmntApiKey,
          voice: 'lily', // Calm, therapeutic voice
          format: 'pcm_s16le',
          sampleRate: 24000,
          returnExtras: false,
        },
        {
          onAudio: async (audioData) => {
            if (outputAudioContextRef.current) {
              const audioCtx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioCtx.currentTime);

              try {
                const audioBuffer = await decodePCMAudio(audioData, audioCtx, 24000, 'pcm_s16le');
                const source = audioCtx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioCtx.destination);
                source.addEventListener('ended', () => {
                  audioSourcesRef.current.delete(source);
                });
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
                audioSourcesRef.current.add(source);
              } catch (audioErr) {
                console.error('[IFS] Error decoding/playing audio:', audioErr);
              }
            }
          },
          onError: (error) => {
            console.error('[IFS] LMNT error:', error);
            setError('TTS connection error');
          },
        }
      );

      await lmntSessionRef.current.connect();
      console.log('[IFS] TTS initialized');
    } catch (e) {
      console.error('[IFS] Failed to initialize TTS:', e);
      setError(`TTS initialization failed: ${e instanceof Error ? e.message : 'unknown error'}`);
      setTtsEnabled(false);
    }
  };

  // Cleanup TTS
  const cleanupTTS = () => {
    if (lmntSessionRef.current) {
      try {
        lmntSessionRef.current.close();
      } catch (e) {
        console.error('[IFS] Error closing LMNT session:', e);
      }
      lmntSessionRef.current = null;
    }

    // Stop all playing audio
    audioSourcesRef.current.forEach(source => {
      try {
        source.stop();
      } catch (e) {
        // Ignore errors from already stopped sources
      }
    });
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  // Send text message and get AI response
  const sendMessage = async () => {
    const trimmedInput = userInput.trim();
    if (!trimmedInput || isSending) return;

    setIsSending(true);
    setUserInput('');
    setError('');

    try {
      // Add user message to transcript
      setSession(prev => {
        if (!prev) return null;
        const newTranscript = [...prev.transcript, {
          role: 'user' as const,
          text: trimmedInput,
          phase: prev.currentPhase,
        }];
        return { ...prev, transcript: newTranscript };
      });

      // Get AI response via Grok 4.1
      const systemInstruction = getDynamicSystemInstruction(insightContext);
      const conversationHistory = session?.transcript.map(entry => ({
        role: entry.role === 'user' ? 'user' : 'assistant',
        content: entry.text,
      })) || [];

      conversationHistory.push({ role: 'user', content: trimmedInput });

      const botResponse = await getCoachResponse(
        systemInstruction,
        conversationHistory,
        session?.currentPhase || 'CONNECT'
      );

      // Parse phase suggestion
      const suggestion = parsePhaseSuggestion(botResponse);
      if (suggestion) {
        setPhaseSuggestion(suggestion);
      }

      // Clean bot response
      const cleanBotText = botResponse.replace(/\[SUGGEST_PHASE:\s*\w+\s*\]/g, '').trim();

      // Add bot response to transcript
      setSession(prev => {
        if (!prev) return null;
        const newTranscript = [...prev.transcript, {
          role: 'bot' as const,
          text: cleanBotText,
          phase: prev.currentPhase,
        }];

        const currentPhase = prev.currentPhase;
        const newPhase = detectAndProgressPhase(cleanBotText, currentPhase);

        // Trigger part profile analysis
        if ((currentPhase === 'DEEPEN' || currentPhase === 'UNBURDEN') && !isPartProfileAnalyzed && !isAnalyzingPartProfile) {
          setTimeout(() => getPartInfo(), 500);
        }

        // Trigger summary
        if (currentPhase === 'CLOSING' && newPhase === 'CLOSING' && !summaryData) {
          setTimeout(() => summarizeSession(), 500);
        }

        return { ...prev, transcript: newTranscript, currentPhase: newPhase };
      });

      // Send to LMNT for TTS if enabled
      if (ttsEnabled && lmntSessionRef.current?.isConnected()) {
        lmntSessionRef.current.sendText(cleanBotText);
        lmntSessionRef.current.flush();
      }
    } catch (err) {
      console.error('[IFS] Error sending message:', err);
      setError('Failed to get AI response');
    } finally {
      setIsSending(false);
    }
  };

  // Handle TTS toggle
  const toggleTTS = async () => {
    if (!ttsEnabled) {
      // Enabling TTS
      setTtsEnabled(true);
      await initializeTTS();
    } else {
      // Disabling TTS
      setTtsEnabled(false);
      cleanupTTS();
    }
  };

  const handleClose = (draftSession: IFSSession | null) => {
    // Cleanup TTS before closing
    cleanupTTS();
    onClose(draftSession);
  };

  const handleCloseAndSave = async (finalSession: IFSSession) => {
    // Cleanup TTS before saving and closing
    cleanupTTS();
    await handleSaveAndClose(finalSession);
  };

  const getPartInfo = async () => {
    if (!session || isAnalyzingPartProfile) return;
    setIsAnalyzingPartProfile(true);
    setError('');
    try {
      const fullTranscript = session.transcript.map(entry => `${entry.role}: ${entry.text}`).join('\n');
      const info = await extractPartInfo(fullTranscript);
      setSession(prev => ({ ...prev!, partRole: info.role, partFears: info.fears, partPositiveIntent: info.positiveIntent }));
      setIsPartProfileAnalyzed(true);

      // Task 1.1: Announce findings in chat
      updateTranscript(
        'bot',
        `Thank you. I'm sensing this part has a role of a **${info.role}**, is concerned about **${info.fears}**, and has a positive intention to **${info.positiveIntent}**. Let's hold that with compassion as we continue.`,
        currentPhase
      );
    } catch (e) {
      console.error("Error extracting part info:", e);
      setError("Failed to extract part information.");
    } finally {
      setIsAnalyzingPartProfile(false);
    }
  };

  const summarizeSession = async () => {
    if (!session || isSaving) return;
    setIsSaving(true);
    // FIX: Use setError hook to update error state
    setError('');
    try {
      // Build prior context from insights
      const priorContext = buildPriorContext(insights || []);
      if (priorContext.body || priorContext.mind || priorContext.spirit || priorContext.shadow) {
        priorContext.crossModalPatterns = await detectCrossModalPatternsWithAI(priorContext);
      }

      const fullTranscript = session.transcript.map(entry => `${entry.role}: ${entry.text}`).join('\n');
      // FIX: Use the correct properties for part info when summarizing.
      const partInfo = {
        role: session.partRole || '',
        fears: session.partFears || '',
        positiveIntent: session.partPositiveIntent || '',
      };
      const { summary, aiIndications } = await summarizeIFSSession(fullTranscript, partInfo, priorContext);
      setSummaryData({ summary, aiIndications });
      setSession(prev => ({ ...prev!, summary, aiIndications, currentPhase: 'CLOSING' }));
      setCurrentPhase('CLOSING');
    } catch (e) {
      console.error("Error summarizing session:", e);
      // FIX: Use setError hook to update error state
      setError("Failed to summarize session. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const renderMobileInfoPanel = () => (
    <div className="lg:hidden border-t border-neutral-700 bg-neutral-900/80">
      {/* Toggle Bar */}
      <button
        onClick={() => setShowMobilePanel(!showMobilePanel)}
        className="w-full px-3 py-2 flex items-center justify-between text-sm bg-neutral-800/60 hover:bg-neutral-800 transition"
      >
        <span className="text-slate-300 font-medium">
          {PHASE_CONFIG[currentPhase].label}
        </span>
        {showMobilePanel ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronUp size={18} className="text-slate-400" />}
      </button>

      {/* Collapsible Content */}
      {showMobilePanel && (
        <div className="p-3 space-y-3 max-h-[40vh] overflow-y-auto animate-fade-in">
          {/* Current Phase */}
          <div>
            <div className={`bg-gradient-to-r ${PHASE_CONFIG[currentPhase].color} p-0.5 rounded`}>
              <div className="bg-neutral-800 p-2.5 rounded">
                <p className="font-semibold text-slate-100 text-xs">{PHASE_CONFIG[currentPhase].label}</p>
                <p className="text-[11px] text-slate-300 mt-1">{PHASE_CONFIG[currentPhase].description}</p>
              </div>
            </div>
          </div>

          {/* Part Profile (if available) */}
          {session && currentPhase !== 'CLOSING' && (session.partName || session.partRole || isAnalyzingPartProfile) && (
            <div className="bg-neutral-700/50 p-2.5 rounded-md text-xs text-slate-300">
              <p className="font-semibold mb-1.5 flex items-center gap-2">
                <Sparkles size={14} className="text-cyan-400" />
                Part Profile
                {isAnalyzingPartProfile && (
                  <span className="ml-auto text-[10px] text-cyan-400 flex items-center gap-1">
                    <div className="w-2.5 h-2.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                    Analyzing...
                  </span>
                )}
              </p>
              {isAnalyzingPartProfile ? (
                <div className="text-slate-400 text-[11px] italic">
                  Analyzing the transcript...
                </div>
              ) : (
                <>
                  <p className="text-[11px]"><span className="font-semibold">Name:</span> <span className="text-cyan-300">{session.partName || 'N/A'}</span></p>
                  <p className="text-[11px]"><span className="font-semibold">Role:</span> {session.partRole || 'N/A'}</p>
                  <p className="text-[11px]"><span className="font-semibold">Fears:</span> {session.partFears || 'N/A'}</p>
                  <p className="text-[11px]"><span className="font-semibold">Intent:</span> {session.partPositiveIntent || 'N/A'}</p>
                </>
              )}
            </div>
          )}

          {/* Insight Context */}
          {insightContext && (
            <div className="bg-neutral-900/30 border border-neutral-700 rounded-md p-2.5 text-xs text-neutral-200 space-y-1.5">
              <p className="font-bold flex items-center gap-1.5"><Lightbulb size={14} /> Context from Insight:</p>
              <p className="text-neutral-300 text-[11px]">{insightContext.detectedPattern}</p>
              <p className="text-[10px] text-neutral-400">From: {insightContext.mindToolType}</p>
            </div>
          )}

          {/* Phase Suggestion (if any) */}
          {phaseSuggestion && (
            <div className="bg-purple-800 border border-purple-600 rounded-lg p-2.5">
              <p className="text-xs text-purple-100 mb-2">Aura suggests moving to <strong>{phaseSuggestion.replace('_', ' ')}</strong></p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (!phaseSuggestion) return;
                    const nextPhase = phaseSuggestion;
                    setCurrentPhase(nextPhase);
                    setPhaseSuggestion(null);
                    setSession(prev => prev ? { ...prev, currentPhase: nextPhase } : prev);

                    if ((nextPhase === 'DEEPEN' || nextPhase === 'UNBURDEN') && !isPartProfileAnalyzed && !isAnalyzingPartProfile) {
                      setTimeout(() => getPartInfo(), 500);
                    }

                    if (nextPhase === 'CLOSING' && !summaryData) {
                      setTimeout(() => summarizeSession(), 500);
                    }
                  }}
                  className="flex-1 px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 rounded text-white text-xs font-semibold"
                >
                  Proceed
                </button>
                <button
                  onClick={() => setPhaseSuggestion(null)}
                  className="flex-1 px-2.5 py-1.5 bg-purple-900 hover:bg-purple-800 rounded text-purple-200 text-xs"
                >
                  Stay Here
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderChat = () => (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-900/50">
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-2 sm:p-4 space-y-2 sm:space-y-4">
        {session?.transcript.length === 0 && (
          <p className="text-slate-400 text-sm text-center mt-4">
            {insightContext ? (
              `Aura: Welcome to your IFS session, starting from your insight about "${insightContext.detectedPattern}". Let's begin.`
            ) : (
              `Aura: Welcome to your IFS session. What's alive in you today?`
            )}
          </p>
        )}
        {session?.transcript.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p className={`inline-block px-2 sm:px-3 py-1 sm:py-2 rounded-lg max-w-[90%] sm:max-w-[85%] text-xs sm:text-sm shadow ${msg.role === 'user' ? 'bg-neutral-600 text-neutral-100 rounded-br-none' : 'bg-neutral-700 text-slate-200 rounded-bl-none'}`}>
              {msg.text}
            </p>
          </div>
        ))}
        {isSending && (
          <div className="flex justify-start">
            <div className="bg-neutral-700 text-slate-200 rounded-lg p-2 px-3 rounded-bl-none">
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Text Input Area */}
      <div className="border-t border-neutral-700 p-2 sm:p-3 bg-neutral-800/50">
        <div className="flex gap-1 sm:gap-2">
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Type..."
            className="flex-1 bg-neutral-700 text-slate-100 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-base resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
            rows={2}
            disabled={isSending || isSaving}
          />
          <button
            onClick={sendMessage}
            disabled={!userInput.trim() || isSending || isSaving}
            className="px-2 sm:px-4 py-1.5 sm:py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-neutral-600 disabled:cursor-not-allowed text-white rounded-lg text-xs sm:text-sm font-medium transition self-end touch-target shrink-0"
          >
            <span className="hidden sm:inline">{isSending ? 'Sending...' : 'Send'}</span>
            <span className="sm:hidden">{isSending ? '...' : '→'}</span>
          </button>
        </div>
        <p className="text-[10px] sm:text-xs text-slate-400 mt-1">Enter=send, Shift+Enter=line</p>
      </div>
    </div>
  );

  const renderIntroScreen = () => (
    <div className="flex-1 flex flex-col justify-center items-center p-3 sm:p-8 bg-neutral-900 overflow-y-auto">
      <div className="max-w-xl w-full space-y-4 sm:space-y-6">
        {/* Title */}
        <div className="text-center">
          <h2 className="text-xl sm:text-3xl font-bold text-cyan-300 mb-1">Internal Family Systems</h2>
          <p className="text-xs sm:text-base text-slate-400">A dialogue with your inner parts</p>
        </div>

        {/* What to Expect */}
        <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 mb-2">What to Expect</h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Through guided dialogue, you'll explore one part of yourself across 6 phases. Aura will help you understand what this part is protecting you from, what it fears, and how to integrate it with compassion.
            </p>
          </div>

          {/* The Phases */}
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 mb-2 sm:mb-3">The 6 Phases</h3>
            <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
              <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">1.</span><span className="text-slate-300"><span className="font-semibold">Identify:</span> Notice which part is present</span></div>
              <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">2.</span><span className="text-slate-300"><span className="font-semibold">Explore:</span> Understand its role and history</span></div>
              <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">3.</span><span className="text-slate-300"><span className="font-semibold">Deepen:</span> Feel the protective intent</span></div>
              <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">4.</span><span className="text-slate-300"><span className="font-semibold">Unburden:</span> Release extreme beliefs</span></div>
              <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">5.</span><span className="text-slate-300"><span className="font-semibold">Integrate:</span> Welcome this part back</span></div>
              <div className="flex gap-2 items-start"><span className="text-cyan-400 font-bold min-w-[1.5rem]">6.</span><span className="text-slate-300"><span className="font-semibold">Closing:</span> Reflect and plan next steps</span></div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => setHasStartedSession(true)}
          className="w-full px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-lg transition"
        >
          Begin Session
        </button>
      </div>
    </div>
  );

  // If intro not started, show standalone intro screen
  if (!hasStartedSession) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in flex justify-center items-center z-50 p-4">
        <div className="bg-neutral-800 border border-neutral-700 rounded-lg shadow-2xl w-full max-w-lg max-h-[90dvh] overflow-y-auto">
          <header className="p-4 border-b border-neutral-700 flex justify-between items-start sticky top-0 bg-neutral-800/95">
            <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
              <MerkabaIcon size={24} className="text-cyan-400" /> IFS Session
            </h2>
            <button
              onClick={() => handleClose(null)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X size={24} />
            </button>
          </header>
          {renderIntroScreen()}
        </div>
      </div>
    );
  }

  // Early return if wizard is not open
  if (!isOpen) {
    return null;
  }

  // Main session view
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in flex justify-center items-center z-50 p-0 sm:p-4 overflow-hidden">
      <div className="bg-neutral-800 border-x border-neutral-700 sm:border rounded-none sm:rounded-lg shadow-2xl w-full sm:max-w-2xl lg:max-w-4xl flex flex-col h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90dvh]">
        <header className="p-3 sm:p-4 border-b border-neutral-700 flex justify-between items-center bg-neutral-800/90 backdrop-blur-md">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold font-mono tracking-tight text-cyan-300 flex items-center gap-2">
              <MerkabaIcon size={24} className="text-cyan-400 shrink-0" /> <span className="truncate">IFS</span>
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-400 mt-0.5 truncate">{PHASE_CONFIG[currentPhase].label}</p>
          </div>
          <button
            onClick={() => handleClose(session)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </header>

        <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {renderChat()}

          {/* Mobile Info Panel */}
          {renderMobileInfoPanel()}

          <aside className="hidden lg:flex w-full lg:w-56 flex-col bg-neutral-900/60 border-t lg:border-t-0 lg:border-l border-neutral-700 p-3 lg:p-4 flex-shrink-0 overflow-y-auto space-y-3 lg:space-y-4">
            <div>
              <h3 className="font-mono text-sm text-slate-300 mb-2">Current Phase</h3>
              <div className={`bg-gradient-to-r ${PHASE_CONFIG[currentPhase].color} p-0.5 rounded`}>
                <div className="bg-neutral-800 p-3 rounded">
                  <p className="font-semibold text-slate-100 text-sm">{PHASE_CONFIG[currentPhase].label}</p>
                  <p className="text-xs text-slate-300 mt-1">{PHASE_CONFIG[currentPhase].description}</p>
                </div>
              </div>
            </div>

            <h3 className="font-mono text-lg text-slate-300 mt-4">Session Tools</h3>

            {/* FIX: Use error state */}
            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-md p-2 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="flex items-center justify-between text-sm text-slate-300">
                <span>AI Voice (TTS)</span>
                <button
                  onClick={toggleTTS}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${ttsEnabled ? 'bg-cyan-600' : 'bg-neutral-600'}`}
                  disabled={isSending}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${ttsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </label>
              {ttsEnabled && (
                <p className="text-xs text-slate-400 italic">AI responses will be read aloud</p>
              )}
            </div>

            {session && currentPhase !== 'CLOSING' && (
              <div className="bg-neutral-700/50 p-3 rounded-md text-sm text-slate-300">
                <p className="font-semibold mb-2 flex items-center gap-2">
                  <Sparkles size={16} className="text-cyan-400" />
                  Part Profile
                  {isAnalyzingPartProfile && (
                    <span className="ml-auto text-xs text-cyan-400 flex items-center gap-1">
                      <div className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                      Analyzing...
                    </span>
                  )}
                </p>
                {isAnalyzingPartProfile ? (
                  <div className="text-slate-400 text-xs italic">
                    Analyzing the transcript to extract part information...
                  </div>
                ) : (
                  <>
                    <p className="font-semibold">Part Name: <span className="text-cyan-300">{session.partName || 'N/A'}</span></p>
                    <p>Role: {session.partRole || 'N/A'}</p>
                    <p>Fears: {session.partFears || 'N/A'}</p>
                    <p>Intent: {session.partPositiveIntent || 'N/A'}</p>
                  </>
                )}
              </div>
            )}

            {currentPhase === 'CLOSING' && summaryData && (
              <div className="bg-neutral-700/50 p-3 rounded-md text-sm text-slate-300 space-y-2 animate-fade-in">
                <p className="font-semibold text-cyan-300">Session Summary:</p>
                <p>{summaryData.summary}</p>
                <p className="font-semibold text-cyan-300 mt-3">AI Indications:</p>
                <ul className="list-disc list-inside ml-2">
                  {summaryData.aiIndications.map((ind, idx) => <li key={idx}>{ind}</li>)}
                </ul>
              </div>
            )}

            {insightContext && (
              <div className="mt-4 bg-neutral-900/30 border border-neutral-700 rounded-md p-3 text-sm text-neutral-200 space-y-2">
                <p className="font-bold flex items-center gap-2"><Lightbulb size={16} /> Context from Insight:</p>
                <p className="text-neutral-300">{insightContext.detectedPattern}</p>
                <p className="text-xs text-neutral-400">From: {insightContext.mindToolType}</p>
              </div>
            )}
          </aside>
        </main>

        <footer className="relative p-4 border-t border-neutral-700 flex justify-between items-center flex-shrink-0">
          {phaseSuggestion && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-full max-w-md animate-fade-in z-10">
              <div className="bg-purple-800 border border-purple-600 rounded-lg shadow-lg p-3 text-center">
                <p className="text-sm text-purple-100 mb-2">Aura suggests moving to the <strong className="font-bold">{phaseSuggestion.replace('_', ' ')}</strong> phase.</p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => {
                      if (!phaseSuggestion) return;
                      const nextPhase = phaseSuggestion;
                      setCurrentPhase(nextPhase);
                      setPhaseSuggestion(null);
                      setSession(prev => prev ? { ...prev, currentPhase: nextPhase } : prev);

                      if ((nextPhase === 'DEEPEN' || nextPhase === 'UNBURDEN') && !isPartProfileAnalyzed && !isAnalyzingPartProfile) {
                        setTimeout(() => getPartInfo(), 500);
                      }

                      if (nextPhase === 'CLOSING' && !summaryData) {
                        setTimeout(() => summarizeSession(), 500);
                      }
                    }}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-500 rounded text-white text-sm font-semibold"
                  >
                    Proceed
                  </button>
                  <button
                    onClick={() => setPhaseSuggestion(null)}
                    className="px-3 py-1 bg-purple-900 hover:bg-purple-800 rounded text-purple-200 text-sm"
                  >
                    Stay Here
                  </button>
                </div>
              </div>
            </div>
          )}
          <button onClick={() => handleClose(session)} className="text-sm text-slate-400 hover:text-white transition" disabled={isSaving}>
            Save Draft & Exit
          </button>
          <div className="flex gap-3">
            {currentPhase === 'CLOSING' && !summaryData && (
              <button onClick={summarizeSession} className="btn-luminous px-4 py-3 rounded-md font-medium flex items-center gap-2 transition touch-target" disabled={isSaving}>
                <Sparkles size={16} /> Generate Summary
              </button>
            )}
            {currentPhase === 'CLOSING' && (
              <button onClick={() => session && handleCloseAndSave(session)} className="bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-wait text-white px-4 py-3 rounded-md font-medium flex items-center gap-2 transition touch-target" disabled={isSaving || (!summaryData)}>
                <Save size={16} /> {isSaving ? 'Generating Insights...' : 'FINISH'}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
});

export default IFSWizard;