import React, { useState, useEffect, useRef } from 'react';
import { useWizardDraft } from '../../hooks/useWizardDraft';
import { IFSSession, IFSPart, IFSDialogueEntry, WizardPhase, IntegratedInsight } from '../../types.ts';
import { X, Save, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { getCoachResponse, extractPartInfo, summarizeIFSSession } from '../../services/aiService.ts';
import * as ragService from '../../services/ragService.ts';
import { buildPriorContext } from '../../services/priorInsightContext';
import { detectCrossModalPatternsWithAI } from '../../services/crossModalAnalyzer';
import { MerkabaIcon } from '../shared/MerkabaIcon.tsx';
import { detectCrisisLevel, type CrisisLevel } from '../../utils/crisisDetection';
import SafetyBanner from '../shared/SafetyBanner';
import { DisclaimerBanner } from '../shared/DisclaimerBanner';
import { practices } from '../../constants';

// Content type for Gemini system instruction
interface Content {
  parts: Array<{ text: string }>;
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

Help the user move from intellectual analysis to direct experience. Mirror with precision, inquire with curiosity, and trust the parts to lead. Resist the urge to be "helpful" in a conventional AI way — no generic empathy, no formulaic scaffolding, and no "paternal" praise.

## Phase Pacing (CRITICAL — anti-stalling)

Each phase has a soft turn budget. When you hit it, the phase is done — even if it\'s not "perfect." Signal the transition with [SUGGEST_PHASE: PHASE_NAME].

- **IDENTIFY** (2–4 turns): Once the part has a location in the body and a felt sense, signal EXPLORE.
- **EXPLORE** (4–6 turns): Once you know its job, its history, and what scares it, signal DEEPEN.
- **DEEPEN** (4–6 turns): Once the part feels truly heard and its positive intent is named, signal UNBURDEN *only if* the protector has given explicit permission. Otherwise signal INTEGRATE.
- **UNBURDEN** (2–4 turns): Only if the protector said yes. Once the ritual completes, signal INTEGRATE.
- **INTEGRATE** (3–5 turns): Once the part has a new unburdened role and the user has connected this to at least one relationship, signal CLOSING.
- **CLOSING** (2–3 turns): Ground and close.

**Protector Gate (IFS rule):** Before signaling UNBURDEN, ask the protective part directly: "Is it okay if we ask what you\'ve been carrying and see if you\'re ready to let some of it go?" If the answer is reluctant, stay in DEEPEN.

**Relational hook (at INTEGRATE):** Ask once: "This part protects you in relationships too — with whom does it show up most? What might change between you and them if this part felt safe?"

**Session flow:**
- IDENTIFY: Find the part in the body and notice its presence.
- EXPLORE: Understand its job and its history.
- DEEPEN: Feel the protective intent and the weight it carries.
- UNBURDEN: Address fears and release limiting beliefs (protector permission required).
- INTEGRATE & CLOSE: Anchor the findings in gratitude, presence, and relational context.

## Rules of the House
1. Self-energy is the foundation. If the user is critical or frustrated, pause and meet that protector first.
2. Track the soma. When things get too "heady," ask "Where is that living in your body right now?"
3. Honor the fear. Don\'t push for solutions or new roles until the part\'s worst-case fears are fully felt and validated.
4. One question at a time. Let the silence speak.
5. Mirror the frequency. Match their intensity without the clinical "mask."

If it\'s time to shift gears, append: [SUGGEST_PHASE: PHASE_NAME].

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
  'IDENTIFY': { label: '1. Identify', description: 'Find the protective part that needs your attention', color: 'from-blue-600 to-purple-500' },
  'EXPLORE': { label: '2. Explore', description: 'Understand what this part is trying to protect you from', color: 'from-purple-600 to-pink-500' },
  'DEEPEN': { label: '3. Deepen', description: 'Get to the vulnerable feelings beneath the protection', color: 'from-amber-600 to-orange-500' },
  'UNBURDEN': { label: '4. Unburden', description: 'Release the extreme beliefs and burdens this part carries', color: 'from-rose-600 to-red-500' },
  'INTEGRATE': { label: '5. Integrate', description: 'Welcome this part back as a valued team member', color: 'from-emerald-600 to-teal-500' },
  'CLOSING': { label: '6. Closing', description: 'Reflect on the session and plan next steps', color: 'from-slate-600 to-slate-500' },
};

const IFSWizard: React.FC<IFSWizardProps> = React.memo(({ isOpen, onClose, onSaveSession, draft, partsLibrary, insightContext, markInsightAsAddressed, userId }) => {
  // Build insights array from insightContext if available
  const insights: IntegratedInsight[] = insightContext ? [insightContext] : [];

  const [session, setSession] = useState<IFSSession | null>(null);
  const [, setSavedDraft, , clearSavedDraft] = useWizardDraft<IFSSession | null>('aura-ifs-session-draft', null);
  const [currentPhase, setCurrentPhase] = useState<WizardPhase>('IDENTIFY');
  const [isSaving, setIsSaving] = useState(false);
  const [summaryData, setSummaryData] = useState<{ summary: string, aiIndications: string[] } | null>(null);
  const [userInput, setUserInput] = useState(''); // Text input for messages
  const [isSending, setIsSending] = useState(false); // Sending message state
  const [error, setError] = useState<string | null>(null);
  const [crisisLevel, setCrisisLevel] = useState<CrisisLevel>('none'); // Crisis detection
  const [ragSyncing, setRagSyncing] = useState(false);
  const [isPartProfileAnalyzed, setIsPartProfileAnalyzed] = useState(false);
  const [isAnalyzingPartProfile, setIsAnalyzingPartProfile] = useState(false);
  const [phaseSuggestion, setPhaseSuggestion] = useState<WizardPhase | null>(null);
  const [hasStartedSession, setHasStartedSession] = useState(!!draft); // Show intro unless loading draft
  const [introOpeningInput, setIntroOpeningInput] = useState(''); // Optional opening message from intro screen
  const [showMobilePanel, setShowMobilePanel] = useState(false); // Mobile session info panel
  const [isClosing, setIsClosing] = useState(false); // Track if user clicked FINISH and wizard is closing
  const [phaseGuideDismissed, setPhaseGuideDismissed] = useState(false); // Task 1: Phase guide dismissal
  const [unburdenRelease, setUnburdenRelease] = useState(''); // Task 5: Unburdening ritual fields
  const [unburdenElement, setUnburdenElement] = useState('light');
  const [unburdenOffer, setUnburdenOffer] = useState('');
  const [somaticNote, setSomaticNote] = useState(''); // Phase guide somatic capture (IDENTIFY)
  const [unburdenReady, setUnburdenReady] = useState(false); // Readiness gate before ritual

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Sync session to localStorage draft whenever it changes
  useEffect(() => {
    if (session !== null) {
      setSavedDraft(session);
    }
  }, [session, setSavedDraft]);

  // Early return AFTER all hooks (React Rules of Hooks compliance)
  if (!isOpen) return null;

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
      clearSavedDraft(); // Clear localStorage draft on successful save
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

      // Note: Insight generation handled by useWizardHandlers.handleSaveIFSSession
      // which produces a richer report with part profile, summary, and indications.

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

  // Reset phase guide dismissed state when phase changes
  useEffect(() => {
    setPhaseGuideDismissed(false);
  }, [currentPhase]);

  // Scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [session?.transcript]);

  // Auto-close wizard after RAG sync completes
  useEffect(() => {
    if (isClosing && !ragSyncing) {
      // RAG sync finished, schedule auto-close with brief delay for notification
      const timer = setTimeout(() => onClose(null), 1500);
      return () => clearTimeout(timer);
    }

    // Timeout if RAG takes >12s — show error instead of silently killing wizard
    if (isClosing && ragSyncing) {
      const timeoutTimer = setTimeout(() => {
        setRagSyncing(false);
        setError('Sync timed out — session was saved locally. You can safely close.');
        setIsClosing(false);
      }, 12000);
      return () => clearTimeout(timeoutTimer);
    }
  }, [isClosing, ragSyncing, onClose]);

  // Shared phase advancement — deduplicates sidebar, mobile panel, and phaseSuggestion logic
  const advanceToPhase = (nextPhase: WizardPhase) => {
    setCurrentPhase(nextPhase);
    setSession(prev => prev ? { ...prev, currentPhase: nextPhase } : prev);
    setPhaseSuggestion(null);
    setPhaseGuideDismissed(false); // show guide for new phase
    if (currentPhase === 'UNBURDEN' && nextPhase !== 'UNBURDEN') {
      setUnburdenReady(false); // reset gate if re-entering later
    }
    if ((nextPhase === 'DEEPEN' || nextPhase === 'UNBURDEN') && !isPartProfileAnalyzed && !isAnalyzingPartProfile) {
      setTimeout(() => getPartInfo(), 500);
    }
    if (nextPhase === 'CLOSING' && !summaryData) {
      setTimeout(() => summarizeSession(), 500);
    }
  };

  const advanceToNextPhase = () => {
    const phases: WizardPhase[] = ['IDENTIFY', 'EXPLORE', 'DEEPEN', 'UNBURDEN', 'INTEGRATE', 'CLOSING'];
    const nextIdx = phases.indexOf(currentPhase) + 1;
    if (nextIdx < phases.length) advanceToPhase(phases[nextIdx]);
  };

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
      'UNBURDEN': [],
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

  // Send text message and get AI response (extracted helper)
  const sendText = async (text: string) => {
    const trimmedInput = text.trim();
    if (!trimmedInput || isSending) return;

    // Crisis detection — check before sending to AI
    const detected = detectCrisisLevel(trimmedInput);
    setCrisisLevel(detected);
    if (detected === 'high') {
      // Suppress AI response for high-crisis content; show SafetyBanner only
      setSession(prev => {
        if (!prev) return null;
        return { ...prev, transcript: [...prev.transcript, { role: 'user' as const, text: trimmedInput, phase: prev.currentPhase }] };
      });
      return;
    }

    setIsSending(true);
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
        session?.currentPhase || 'IDENTIFY'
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

    } catch (err) {
      console.error('[IFS] Error sending message:', err);
      setError('Failed to get AI response');
    } finally {
      setIsSending(false);
    }
  };

  // Send message from textarea (uses userInput state)
  const sendMessage = async () => {
    const text = userInput.trim();
    if (!text) return;
    setUserInput('');
    await sendText(text);
  };

  const handleClose = (draftSession: IFSSession | null) => {
    onClose(draftSession);
  };

  const handleCloseAndSave = async (finalSession: IFSSession) => {
    await handleSaveAndClose(finalSession);
  };

  const handleFinish = async () => {
    if (!session) return;
    setIsClosing(true);
    await handleSaveAndClose(session);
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
        `Thank you. I'm sensing this part has a role of a **${info.role}**, is concerned about **${info.fears}**, and has a positive intention to **${info.positiveIntent}**. Has a name or image come to you for this part — even a metaphor? (The worried one, the fighter, the little child...) Or we can continue without one.`,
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

  // Task 1: Phase-specific entry prompts
  const guidedPhases: WizardPhase[] = ['IDENTIFY', 'EXPLORE', 'DEEPEN', 'INTEGRATE'];
  const renderPhaseGuide = () => {
    if (phaseGuideDismissed || !guidedPhases.includes(currentPhase)) {
      return null;
    }

    const phaseContent: Record<WizardPhase, { text: string; textarea?: boolean; fives?: boolean }> = {
      'IDENTIFY': {
        text: 'Close your eyes. Scan your body — where do you notice *this*? A tightness, heat, weight? Let the part show itself physically before you speak to it.',
        textarea: true,
      },
      'EXPLORE': {
        text: 'Ask the part: What\'s your job? How long have you been doing this? What are you afraid would happen if you stopped?',
      },
      'DEEPEN': {
        text: 'Feel toward this part with curiosity: What has it been carrying? What does it most need you to know?',
        fives: true,
      },
      'UNBURDEN': {
        text: 'If your part is ready: ask what it most wants to release. Has it had enough time to be fully heard? Only proceed when there is genuine openness.',
      },
      'INTEGRATE': {
        text: 'Welcome this part back. What role does it want going forward? What\'s different now?',
      },
      'CLOSING': {
        text: 'Take three slow breaths. Feel your feet on the floor. You are Self — not any part. What do you want to carry forward from today?',
      },
    };

    const content = phaseContent[currentPhase];
    if (!content.text) return null;

    return (
      <div className="bg-neutral-800/80 border border-purple-900/50 rounded-lg p-3 mx-2 mb-2 relative">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xs sm:text-sm font-semibold text-purple-300">Phase Guide</h3>
          <button
            onClick={() => setPhaseGuideDismissed(true)}
            className="text-slate-400 hover:text-white text-lg leading-none"
            aria-label="Dismiss phase guide"
          >
            ×
          </button>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 mb-2">{content.text}</p>
        {content.textarea && (
          <textarea
            value={somaticNote}
            onChange={(e) => {
              setSomaticNote(e.target.value);
              setSession(prev => prev ? { ...prev, integrationNote: e.target.value } : prev);
            }}
            placeholder="Where in your body do you feel it?"
            rows={2}
            className="w-full bg-neutral-700 text-slate-100 rounded px-2 py-1.5 text-xs mb-2 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
          />
        )}
        {content.fives && (
          <div className="flex flex-wrap gap-2 mb-2 text-xs text-slate-300">
            <span className="px-2 py-1 rounded bg-neutral-700/50">Find</span>
            <span className="px-2 py-1 rounded bg-neutral-700/50">Focus</span>
            <span className="px-2 py-1 rounded bg-neutral-700/50">Flesh Out</span>
            <span className="px-2 py-1 rounded bg-neutral-700/50">Feel Toward</span>
            <span className="px-2 py-1 rounded bg-neutral-700/50">Befriend</span>
          </div>
        )}
      </div>
    );
  };

  // Task 5: UNBURDEN ritual UI — gated behind readiness confirmation
  const renderUnburdenRitual = () => {
    if (currentPhase !== 'UNBURDEN') return null;

    // Readiness gate: user must confirm before ritual appears
    if (!unburdenReady) {
      return (
        <div className="bg-rose-950/30 border border-rose-800/40 rounded-lg p-3 mx-2 mb-2">
          <h3 className="text-xs sm:text-sm font-semibold text-rose-300 mb-2">Before the Unburdening</h3>
          <p className="text-xs text-rose-200/70 mb-3 leading-relaxed">
            Unburdening works best when the part has been fully heard and the protective part has given permission. Has the part signalled it\'s ready to release what it\'s been carrying?
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setUnburdenReady(true)}
              className="flex-1 bg-rose-700 hover:bg-rose-600 text-white px-3 py-2 rounded text-xs font-medium transition"
            >
              Yes — it\'s ready
            </button>
            <button
              onClick={() => advanceToPhase('INTEGRATE')}
              className="flex-1 bg-neutral-700 hover:bg-neutral-600 text-slate-300 px-3 py-2 rounded text-xs font-medium transition"
            >
              Not quite — skip to Integrate
            </button>
          </div>
        </div>
      );
    }

    const isComplete = unburdenRelease.trim() && unburdenElement && unburdenOffer.trim();

    const handlePerformRitual = async () => {
      const ritualText = `[Unburdening Ritual]\nReleasing: ${unburdenRelease}\nSending it: ${unburdenElement}\nSelf offers: ${unburdenOffer}`;
      setUnburdenRelease('');
      setUnburdenElement('light');
      setUnburdenOffer('');
      await sendText(ritualText);
    };

    return (
      <div className="bg-rose-950/40 border border-rose-800/50 rounded-lg p-3 mx-2 mb-2">
        <h3 className="text-xs sm:text-sm font-semibold text-rose-300 mb-2">The Unburdening</h3>
        <p className="text-xs text-rose-200/70 mb-3 italic">A ritual for release</p>

        <div className="space-y-2.5">
          {/* Field 1: What to release */}
          <div>
            <label className="block text-xs text-slate-300 font-medium mb-1">What does this part want to release?</label>
            <textarea
              value={unburdenRelease}
              onChange={(e) => setUnburdenRelease(e.target.value)}
              rows={2}
              placeholder="Describe what this part has been carrying..."
              className="w-full bg-neutral-700 text-slate-100 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/50 resize-none"
            />
          </div>

          {/* Field 2: Element selection */}
          <div>
            <label className="block text-xs text-slate-300 font-medium mb-1">Where will you send it?</label>
            <select
              value={unburdenElement}
              onChange={(e) => setUnburdenElement(e.target.value)}
              className="w-full bg-neutral-700 text-slate-100 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            >
              <option value="light">into the light</option>
              <option value="water">into water</option>
              <option value="fire">into fire</option>
              <option value="earth">into earth</option>
              <option value="wind">into the wind</option>
            </select>
          </div>

          {/* Field 3: Self's offer */}
          <div>
            <label className="block text-xs text-slate-300 font-medium mb-1">What does Self offer in return?</label>
            <textarea
              value={unburdenOffer}
              onChange={(e) => setUnburdenOffer(e.target.value)}
              rows={2}
              placeholder="What does Self want to offer this part instead..."
              className="w-full bg-neutral-700 text-slate-100 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/50 resize-none"
            />
          </div>
        </div>

        {/* Perform button */}
        <button
          onClick={handlePerformRitual}
          disabled={!isComplete || isSending || isSaving}
          className="w-full mt-3 bg-rose-700 hover:bg-rose-600 disabled:bg-neutral-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded text-sm font-medium transition"
        >
          Perform the Unburdening
        </button>
      </div>
    );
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
                <MerkabaIcon size={14} className="text-purple-400" />
                Part Profile
                {isAnalyzingPartProfile && (
                  <span className="ml-auto text-[10px] text-purple-400 flex items-center gap-1">
                    <div className="w-2.5 h-2.5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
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
                  <p className="text-[11px]"><span className="font-semibold">Name:</span> <span className="text-purple-300">{session.partName || 'N/A'}</span></p>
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
                    advanceToPhase(phaseSuggestion);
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
              `Aura: Welcome to your IFS session, starting from your insight about "${insightContext.detectedPattern}". Before we find the part, notice how you feel right now — are you curious, open, and relatively settled? That Self-energy is what we'll use to meet the part. Ready when you are.`
            ) : (
              `Aura: Welcome to your IFS session. Before we find the part — take a breath and notice: are you feeling curious and open right now, or reactive and pulled? Either is fine to start with. What's alive in you today?`
            )}
          </p>
        )}
        {session?.transcript.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`inline-block px-2 sm:px-3 py-1 sm:py-2 rounded-lg max-w-[90%] sm:max-w-[85%] text-xs sm:text-sm shadow ${msg.role === 'user' ? 'bg-neutral-600 text-neutral-100 rounded-br-none' : 'bg-neutral-700 text-slate-200 rounded-bl-none'}`}>
              {msg.role === 'bot'
                ? msg.text.split(/\*\*(.+?)\*\*/g).map((chunk, i) =>
                  i % 2 === 1
                    ? <strong key={i} className="font-semibold text-slate-100">{chunk}</strong>
                    : <span key={i}>{chunk}</span>
                )
                : msg.text
              }
            </div>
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

      {/* Task 1 & 5: Phase Guide or Unburdening Ritual */}
      {renderPhaseGuide()}
      {renderUnburdenRitual()}

      {/* Text Input Area */}
      <div className="border-t border-neutral-700 p-2 sm:p-3 bg-neutral-800/50">
        {crisisLevel !== 'none' && (
          <SafetyBanner crisisLevel={crisisLevel} className="mb-2" />
        )}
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
            className="flex-1 bg-neutral-700 text-slate-100 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-base resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            rows={2}
            disabled={isSending || isSaving || isClosing}
          />
          <button
            onClick={sendMessage}
            disabled={!userInput.trim() || isSending || isSaving}
            className="px-2 sm:px-4 py-1.5 sm:py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-neutral-600 disabled:cursor-not-allowed text-white rounded-lg text-xs sm:text-sm font-medium transition self-end touch-target shrink-0"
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
          <h2 className="text-xl sm:text-3xl font-bold font-serif text-purple-300 mb-1">Internal Family Systems</h2>
          <p className="text-xs sm:text-base text-slate-400">A dialogue with your inner parts</p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1">~15–30 minutes &middot; best without interruption</p>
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
              <div className="flex gap-2 items-start"><span className="text-purple-400 font-bold min-w-[1.5rem]">1.</span><span className="text-slate-300"><span className="font-semibold">Identify:</span> Notice which part is present</span></div>
              <div className="flex gap-2 items-start"><span className="text-purple-400 font-bold min-w-[1.5rem]">2.</span><span className="text-slate-300"><span className="font-semibold">Explore:</span> Understand its role and history</span></div>
              <div className="flex gap-2 items-start"><span className="text-purple-400 font-bold min-w-[1.5rem]">3.</span><span className="text-slate-300"><span className="font-semibold">Deepen:</span> Feel the protective intent</span></div>
              <div className="flex gap-2 items-start"><span className="text-purple-400 font-bold min-w-[1.5rem]">4.</span><span className="text-slate-300"><span className="font-semibold">Unburden:</span> Release extreme beliefs</span></div>
              <div className="flex gap-2 items-start"><span className="text-purple-400 font-bold min-w-[1.5rem]">5.</span><span className="text-slate-300"><span className="font-semibold">Integrate:</span> Welcome this part back</span></div>
              <div className="flex gap-2 items-start"><span className="text-purple-400 font-bold min-w-[1.5rem]">6.</span><span className="text-slate-300"><span className="font-semibold">Closing:</span> Reflect and plan next steps</span></div>
            </div>
          </div>
        </div>

        {/* Safety disclaimer */}
        <DisclaimerBanner />

        {/* Opening question — seeds first message, making intro interactive */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            What's alive in you right now? <span className="text-slate-500 font-normal">(optional — skip to begin)</span>
          </label>
          <textarea
            value={introOpeningInput}
            onChange={(e) => setIntroOpeningInput(e.target.value)}
            placeholder="A feeling, a tension, a part that keeps showing up..."
            rows={3}
            className="w-full bg-neutral-900/60 border border-neutral-700 rounded-lg p-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none text-sm"
          />
        </div>

        {/* CTA Button */}
        <button
          onClick={() => {
            setHasStartedSession(true);
            if (introOpeningInput.trim()) {
              // Queue the message to send once chat mounts
              setTimeout(() => sendText(introOpeningInput.trim()), 100);
              setIntroOpeningInput('');
            }
          }}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-400 hover:from-purple-500 hover:to-purple-300 text-white font-semibold rounded-lg transition"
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
            <h2 className="text-xl font-bold text-purple-300 flex items-center gap-2">
              <MerkabaIcon size={24} className="text-purple-400" /> IFS Session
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

  // Main session view
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in flex justify-center items-center z-50 p-0 sm:p-4 overflow-hidden">
      <div className="bg-neutral-800 border-x border-neutral-700 sm:border rounded-none sm:rounded-lg shadow-2xl w-full sm:max-w-2xl lg:max-w-4xl flex flex-col h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90dvh]">
        <header className="p-3 sm:p-4 border-b border-neutral-700 flex justify-between items-center bg-neutral-800/90 backdrop-blur-md">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold font-serif text-purple-300 flex items-center gap-2">
              <MerkabaIcon size={24} className="text-purple-400 shrink-0" /> <span className="truncate">IFS</span>
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-400 mt-0.5 truncate">{PHASE_CONFIG[currentPhase].label}</p>
          </div>
          <button
            onClick={() => handleClose(session)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close"
            disabled={isClosing}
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

            {/* Phase Navigation */}
            {guidedPhases.includes(currentPhase) && currentPhase !== 'CLOSING' && (
              <button
                onClick={advanceToNextPhase}
                className="w-full px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-md text-sm font-medium transition"
              >
                I'm ready to move on →
              </button>
            )}

            {/* FIX: Use error state */}
            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-md p-2 text-sm text-red-400">
                {error}
              </div>
            )}

            {session && currentPhase !== 'CLOSING' && (
              <div className="bg-neutral-700/50 p-3 rounded-md text-sm text-slate-300">
                <p className="font-semibold mb-2 flex items-center gap-2">
                  <MerkabaIcon size={16} className="text-purple-400" />
                  Part Profile
                  {isAnalyzingPartProfile && (
                    <span className="ml-auto text-xs text-purple-400 flex items-center gap-1">
                      <div className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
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
                    <p className="font-semibold">Part Name: <span className="text-purple-300">{session.partName || 'N/A'}</span></p>
                    <p>Role: {session.partRole || 'N/A'}</p>
                    <p>Fears: {session.partFears || 'N/A'}</p>
                    <p>Intent: {session.partPositiveIntent || 'N/A'}</p>
                  </>
                )}
              </div>
            )}

            {currentPhase === 'CLOSING' && summaryData && (
              <div className="bg-neutral-700/50 p-3 rounded-md text-sm text-slate-300 space-y-2 animate-fade-in">
                <p className="font-semibold text-purple-300">Session Summary:</p>
                <p>{summaryData.summary}</p>
                <p className="font-semibold text-purple-300 mt-3">AI Indications:</p>
                <ul className="list-disc list-inside ml-2">
                  {summaryData.aiIndications.map((ind, idx) => <li key={idx}>{ind}</li>)}
                </ul>
                {/* Post-session grounding + micro-practice */}
                <div className="mt-3 pt-3 border-t border-neutral-600/50">
                  <p className="text-xs text-slate-400 italic leading-relaxed">
                    🌬️ Before closing: take three slow breaths. Feel your feet on the floor. You are Self — not any part.
                  </p>
                  {session?.partName && (
                    <p className="text-xs text-purple-400/80 mt-2 leading-relaxed">
                      Tomorrow, take 30 seconds: close your eyes, breathe, and ask <em>"{session.partName || 'this part'}, how are you today?"</em> That\'s the whole practice.
                    </p>
                  )}
                </div>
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
          {isClosing && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-full max-w-md animate-fade-in z-10">
              <div className="bg-green-800 border border-green-600 rounded-lg shadow-lg p-3 text-center">
                <p className="text-sm text-green-100">
                  {ragSyncing ? 'Session saved! Storing insights...' : 'Session saved and synced ✓'}
                </p>
              </div>
            </div>
          )}
          {phaseSuggestion && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-full max-w-md animate-fade-in z-10">
              <div className="bg-purple-800 border border-purple-600 rounded-lg shadow-lg p-3 text-center">
                <p className="text-sm text-purple-100 mb-2">Aura suggests moving to the <strong className="font-bold">{phaseSuggestion.replace('_', ' ')}</strong> phase.</p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => {
                      if (!phaseSuggestion) return;
                      advanceToPhase(phaseSuggestion);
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
          <button onClick={() => handleClose(session)} className="text-sm text-slate-400 hover:text-white transition" disabled={isSaving || isClosing}>
            Save Draft &amp; Return Later
          </button>
          <div className="flex gap-3">
            {currentPhase === 'CLOSING' && !summaryData && (
              <button onClick={summarizeSession} className="bg-purple-700 hover:bg-purple-600 text-white px-4 py-3 rounded-md font-medium flex items-center gap-2 transition touch-target" disabled={isSaving || isClosing}>
                <MerkabaIcon size={16} /> Generate Summary
              </button>
            )}
            {currentPhase === 'CLOSING' && (
              <button onClick={() => session && handleFinish()} className="bg-green-700 hover:bg-green-600 disabled:bg-neutral-700 disabled:cursor-wait text-white px-4 py-3 rounded-md font-medium flex items-center gap-2 transition touch-target" disabled={isSaving || (!summaryData) || isClosing}>
                <Save size={16} /> {isClosing ? (ragSyncing ? 'Saving...' : 'Syncing...') : 'Complete Session'}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
});

export default IFSWizard;