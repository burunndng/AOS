import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X } from 'lucide-react';
import { SacredLockIcon } from '../shared/SacredNavIcons';
import { getIconComponent } from '../../.claude/lib/iconMap';
import { callScarlettVex } from '../../services/sexologyCoachService';
import { StorageManager } from '../../.claude/lib/storageManager';
import { useSubscription } from '../../hooks/useSubscription';
import { detectCrisisLevel } from '../../utils/crisisDetection';
import SafetyBanner from '../shared/SafetyBanner';
import ProtocolPanel from './sexology/ProtocolPanel';
import ProtocolDrawer from './sexology/ProtocolDrawer';
import type { SexologyProtocol } from '../../data/sexologyProtocols';

interface SexologyMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface SexologySession {
  id: string;
  messages: SexologyMessage[];
  createdAt: number;
  updatedAt: number;
}

interface SexologyCoachWizardProps {
  onClose: () => void;
  userId?: string;
}

const INITIAL_MESSAGE = `I'm Scarlett Vex — dual doctorates in clinical sexology and comparative theology, which is an odd combination that turns out to be useful.

What brings you here? Curiosity, a specific challenge, recovering from something, or you just want to understand how you work?`;

const SCARLETT_VEX_AVATAR = (
  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
    SV
  </div>
);

type OverlayView = 'none' | 'drawer' | 'protocol';

export default function SexologyCoachWizard({ onClose, userId }: SexologyCoachWizardProps) {
  const { isProOrAbove, isPremiumWizard } = useSubscription();
  const [showAgeGate, setShowAgeGate] = useState(true);
  const [gateDismissed, setGateDismissed] = useState(false);
  const [session, setSession] = useState<SexologySession | null>(null);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [crisisLevel, setCrisisLevel] = useState<'none' | 'concern' | 'high'>('none');
  const [overlayView, setOverlayView] = useState<OverlayView>('none');
  const [activeProtocol, setActiveProtocol] = useState<SexologyProtocol | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    if (!showAgeGate) {
      const storageKey = 'aura-sexologyCoach';
      const saved = StorageManager.getUntyped(storageKey);
      if (saved && typeof saved === 'object' && Array.isArray((saved as any).messages) && (saved as any).id) {
        try {
          setSession(saved as SexologySession);
        } catch (e) {
          console.error('Failed to load sexology session:', e);
          initNewSession();
        }
      } else if (!session) {
        initNewSession();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAgeGate]);

  const initNewSession = () => {
    setSession({
      id: `sexology-${Date.now()}`,
      messages: [
        { role: 'assistant', content: INITIAL_MESSAGE, timestamp: Date.now() }
      ],
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.messages]);

  // Save session to localStorage whenever it changes
  useEffect(() => {
    if (session) {
      StorageManager.setUntyped('aura-sexologyCoach', session);
    }
  }, [session]);

  const appendAssistantMessage = useCallback((content: string, baseSession: SexologySession): SexologySession => ({
    ...baseSession,
    messages: [
      ...baseSession.messages,
      { role: 'assistant' as const, content, timestamp: Date.now() }
    ],
    updatedAt: Date.now()
  }), []);

  const handleSend = async () => {
    if (!inputText.trim() || isThinking || !session) return;

    const userMessage = inputText.trim();
    setInputText('');

    // Crisis detection — run before anything else
    const level = detectCrisisLevel(userMessage);
    setCrisisLevel(level);
    if (level === 'high') return; // block AI call on high crisis

    // Add user message to session
    const updatedSession: SexologySession = {
      ...session,
      messages: [
        ...session.messages,
        { role: 'user' as const, content: userMessage, timestamp: Date.now() }
      ],
      updatedAt: Date.now()
    };
    setSession(updatedSession);
    setIsThinking(true);

    try {
      const conversationMessages = updatedSession.messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await callScarlettVex(conversationMessages);

      const replyText = response.success
        ? response.text
        : "I had trouble with that. Try again?";

      setSession(appendAssistantMessage(replyText, updatedSession));
    } catch (error) {
      console.error('Error in handleSend:', error);
      setSession(appendAssistantMessage("Something went wrong. Let's try again.", updatedSession));
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectProtocol = (protocol: SexologyProtocol) => {
    setActiveProtocol(protocol);
    setOverlayView('protocol');
  };

  const handleProtocolComplete = async (debriefContext: string) => {
    if (!session || !activeProtocol) return;

    setOverlayView('none');
    setActiveProtocol(null);

    // Inject a debrief message into the chat from Scarlett
    const debriefSetup = debriefContext
      ? `[User just completed the ${activeProtocol.name} protocol. Their reflections: ${debriefContext}] ${activeProtocol.debriefPrompt}`
      : `[User just completed the ${activeProtocol.name} protocol with no written reflections.] ${activeProtocol.debriefPrompt}`;

    // Add a completion marker in the visible chat
    const markerSession: SexologySession = {
      ...session,
      messages: [
        ...session.messages,
        {
          role: 'assistant' as const,
          content: `— ${activeProtocol.name} protocol complete —`,
          timestamp: Date.now()
        }
      ],
      updatedAt: Date.now()
    };
    setSession(markerSession);
    setIsThinking(true);

    try {
      const conversationMessages = [
        ...markerSession.messages.filter(m => !m.content.startsWith('—')).map(m => ({
          role: m.role,
          content: m.content
        })),
        { role: 'user' as const, content: debriefSetup }
      ];

      const response = await callScarlettVex(conversationMessages);
      const replyText = response.success ? response.text : activeProtocol.debriefPrompt;
      setSession(appendAssistantMessage(replyText, markerSession));
    } catch {
      setSession(appendAssistantMessage(activeProtocol.debriefPrompt, markerSession));
    } finally {
      setIsThinking(false);
    }
  };

  const handleProtocolDismiss = () => {
    setOverlayView('none');
    setActiveProtocol(null);
  };

  // Premium gate
  if (!isProOrAbove && isPremiumWizard('sexology-coach') && !gateDismissed) {
    return (
      <div className="fixed inset-0 bg-black/80 animate-fade-in z-50 flex items-center justify-center p-4">
        <div className="bg-stone-950 border border-amber-700/40 rounded-2xl max-w-sm p-8 shadow-2xl text-center">
          <div className="w-14 h-14 rounded-full bg-amber-900/30 border border-amber-600/40 flex items-center justify-center mx-auto mb-4">
            <SacredLockIcon size={32} className="text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-amber-300 mb-2">Pro Feature</h3>
          <p className="text-sm text-slate-400 mb-5 leading-relaxed">
            Scarlett Vex is available on the Pro plan. Upgrade to unlock unlimited access.
          </p>
          <button
            onClick={onClose}
            className="w-full bg-stone-800 hover:bg-stone-700 text-slate-300 px-6 py-3 rounded-lg font-semibold transition"
          >
            Close
          </button>
          <button
            onClick={() => setGateDismissed(true)}
            className="mt-3 text-xs text-slate-500 hover:text-slate-300 transition-colors w-full"
          >
            Maybe Later
          </button>
        </div>
      </div>
    );
  }

  // Age gate modal
  if (showAgeGate) {
    return (
      <div className="fixed inset-0 bg-black/80 animate-fade-in z-50 flex items-center justify-center p-4">
        <div className="bg-stone-950 border border-rose-500/30 rounded-xl max-w-md p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            {SCARLETT_VEX_AVATAR}
          </div>
          <h2 className="text-2xl font-bold text-slate-100 mb-4 text-center">Scarlett Vex</h2>
          <p className="text-slate-300 mb-6 text-center leading-relaxed">
            This is an explicit sexual health coaching space for adults only.
          </p>
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 mb-6">
            <p className="text-sm text-rose-300 font-semibold mb-2">⚠️ 18+ Only</p>
            <p className="text-xs text-slate-400">
              By continuing, you confirm that you are 18 years or older and consent to discuss sexual health, desire, pleasure, and embodiment without euphemism.
            </p>
          </div>
          <button
            onClick={() => setShowAgeGate(false)}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            I Understand & Continue
          </button>
          <button
            onClick={onClose}
            className="w-full mt-3 bg-stone-800 hover:bg-stone-700 text-slate-300 px-6 py-3 rounded-lg font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  // Main chat interface
  return (
    <div className="fixed inset-0 bg-black/80 animate-fade-in z-50 flex items-center justify-center p-2 md:p-4">
      <div className="bg-stone-950 border border-rose-500/30 rounded-xl w-full max-w-2xl h-[85vh] flex flex-col shadow-2xl relative overflow-hidden">

        {/* Protocol overlays — rendered above chat */}
        {overlayView === 'drawer' && (
          <ProtocolDrawer
            onSelectProtocol={handleSelectProtocol}
            onClose={() => setOverlayView('none')}
          />
        )}
        {overlayView === 'protocol' && activeProtocol && (
          <ProtocolPanel
            protocol={activeProtocol}
            onComplete={handleProtocolComplete}
            onDismiss={handleProtocolDismiss}
          />
        )}

        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-rose-500/20 flex-shrink-0">
          <div className="flex items-center gap-3">
            {SCARLETT_VEX_AVATAR}
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-100">Scarlett Vex</h1>
              <p className="text-xs text-slate-500">Sexology Coach · Private Session</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {React.createElement(getIconComponent('ResonanceField') || 'div', { size: 20, className: 'text-rose-400' })}
            <button
              onClick={() => setOverlayView('drawer')}
              className="p-2 hover:bg-rose-500/10 rounded-lg transition ml-1"
              title="Protocols"
            >
              {React.createElement(getIconComponent('Resonator') || 'div', { size: 20, className: 'text-slate-400 hover:text-rose-300 transition' })}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-rose-500/10 rounded-lg transition"
              title="Close"
            >
              <X size={20} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {crisisLevel !== 'none' && (
            <SafetyBanner crisisLevel={crisisLevel} />
          )}

          {session?.messages.map((msg, idx) => {
            const isMarker = msg.content.startsWith('—') && msg.content.endsWith('—');
            if (isMarker) {
              return (
                <div key={idx} className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-px bg-rose-500/15" />
                  <span className="text-xs text-rose-500/60 font-mono whitespace-nowrap">{msg.content}</span>
                  <div className="flex-1 h-px bg-rose-500/15" />
                </div>
              );
            }
            return (
              <div
                key={idx}
                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start items-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0 mt-0.5">
                    SV
                  </div>
                )}
                <div
                  className={`max-w-[75%] rounded-xl px-4 py-3 ${msg.role === 'user'
                    ? 'bg-rose-500/20 border border-rose-500/25 text-slate-100'
                    : 'bg-stone-900/70 border border-rose-500/15 text-slate-300'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  <p className="text-xs text-slate-600 mt-1.5">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}

          {isThinking && (
            <div className="flex items-start gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                SV
              </div>
              <div className="bg-stone-900/70 border border-rose-500/15 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 text-rose-400">
                  {React.createElement(getIconComponent('CelestialRose') || 'div', { size: 14, className: 'animate-pulse' })}
                  <span className="text-xs">thinking</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-rose-500/15 p-3 sm:p-4 flex-shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything about sexual health & desire..."
              className="flex-1 bg-stone-900 border border-rose-500/25 rounded-lg px-4 py-2.5 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-rose-500/40 text-sm"
              disabled={isThinking}
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isThinking}
              className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-lg font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send"
            >
              {React.createElement(getIconComponent('ApophaticFrame') || 'div', { size: 18 })}
            </button>
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <p className="text-xs text-slate-600">Enter to send · private</p>
            <button
              onClick={() => setOverlayView('drawer')}
              className="text-xs text-rose-500/60 hover:text-rose-400 transition flex items-center gap-1"
            >
              {React.createElement(getIconComponent('Resonator') || 'div', { size: 11 })} Try a protocol
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
