import React, { useState, useEffect, useRef } from 'react';
import { WizardFrame } from '../shared/WizardFrame';
import {
  DBTMindfulnessIcon,
  DBTDistressToleranceIcon,
  DBTEmotionRegulationIcon,
  DBTInterpersonalIcon,
  DBTCoachMandalaIcon
} from '../visualizations/SacredGeometryIcons/DBTIcons';
import {
  getDBTState,
  saveDBTState,
  createSession,
  addMessageToSession,
  saveSession,
  assessRisk,
  streamCoachResponse,
  CRISIS_RESOURCES,
  DBT_SKILLS_METADATA
} from '../../services/dbtService';
import type { DBTCoachMode, DBTCoachState, DBTMessage } from '../../types';

type Phase = 'consent' | 'mode-select' | 'chat' | 'diary' | 'complete';

interface DBTCoachWizardProps {
  onClose?: () => void;
}

function DBTCoachWizard({ onClose }: DBTCoachWizardProps) {
  const [phase, setPhase] = useState<Phase>('consent');
  const [state, setState] = useState<DBTCoachState | null>(null);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const loaded = getDBTState();
      setState(loaded);
      if (loaded.hasConsented) {
        setPhase('mode-select');
      }
    } catch (err: any) {
      console.error('DBT Coach initialization error:', err);
      setInitError(err?.message || 'Failed to initialize DBT Coach');
    }
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state?.currentSession?.messages.length]);

  const handleConsent = () => {
    if (!state) return;
    const updated = { ...state, hasConsented: true };
    setState(updated);
    saveDBTState(updated);
    setPhase('mode-select');
  };

  const handleModeSelect = (mode: DBTCoachMode) => {
    if (!state) return;
    const session = createSession(mode);
    const updated = { ...state, currentMode: mode, currentSession: session };
    setState(updated);
    saveDBTState(updated);

    if (mode === 'diary') {
      setPhase('diary');
    } else {
      setPhase('chat');
    }
  };

  const [streamingText, setStreamingText] = useState('');

  const handleSendMessage = async () => {
    if (!state || !state.currentSession || !userInput.trim()) return;

    const input = userInput;
    setUserInput('');
    setError(null);
    setStreamingText('');

    // Add user message IMMEDIATELY (no await) for instant feedback
    let session = addMessageToSession(state.currentSession, {
      role: 'user',
      content: input,
      metadata: {},
    });
    setState(prev => prev ? { ...prev, currentSession: session } : prev);

    setIsLoading(true);

    try {
      // Run risk assessment in parallel with UI update
      const risk = await assessRisk(input);

      // Update with risk level
      session = { ...session, messages: session.messages.map(m =>
        m.content === input && m.role === 'user' ? { ...m, metadata: { riskLevel: risk.level } } : m
      )};

      const fullText = await streamCoachResponse(
        session.messages,
        state.currentMode,
        risk,
        state.profile,
        (chunk) => setStreamingText(prev => prev + chunk),
      );

      session = addMessageToSession(session, {
        role: 'assistant',
        content: fullText,
      });

      if (risk.level === 'HIGH' || risk.level === 'CRISIS') {
        session.riskEscalations += 1;
      }

      const updated = { ...state, currentSession: session };
      setState(updated);
      saveDBTState(updated);
      saveSession(session);
      setStreamingText('');
    } catch (e: any) {
      setError(e.message || 'Failed to process message');
      setStreamingText('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinishSession = () => {
    if (!state || !state.currentSession) return;

    const session = { ...state.currentSession, endTime: new Date().toISOString() };
    const updated = {
      ...state,
      currentSession: null,
      sessionHistory: [...state.sessionHistory, session].slice(-75),
    };
    setState(updated);
    saveDBTState(updated);
    saveSession(session);
    setPhase('complete');
  };

  if (initError) {
    return (
      <div className="fixed inset-0 z-50 bg-stone-950 flex flex-col items-center justify-center p-8 space-y-4" style={{ height: '100dvh' }}>
        <div className="w-20 h-20 bg-rose-950/40 border border-rose-700/30 rounded-full flex items-center justify-center">
          <span className="text-3xl" role="img" aria-label="warning">⚠️</span>
        </div>
        <div className="text-center max-w-sm">
          <h3 className="text-lg font-serif font-bold text-rose-100 mb-2">Initialization Error</h3>
          <p className="text-sm text-slate-400 mb-6">{initError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium transition-all min-h-[44px]"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="fixed inset-0 z-50 bg-stone-950 flex justify-center items-center" style={{ height: '100dvh' }}>
        <div className="w-20 h-20 bg-gradient-to-br from-purple-600/10 to-indigo-600/10 rounded-full flex items-center justify-center animate-pulse">
          <DBTCoachMandalaIcon size={64} color="currentColor" className="text-purple-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-stone-950 text-stone-100 overflow-y-auto" style={{ height: '100dvh' }}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-stone-950/90 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <DBTCoachMandalaIcon size={28} color="currentColor" className="text-purple-400" />
            <h1 className="font-serif text-lg sm:text-xl font-bold text-stone-100">DBT Skills Coach</h1>
          </div>
          <button
            onClick={() => onClose?.()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-stone-800/60 hover:bg-stone-700 text-stone-400 hover:text-stone-200 transition-colors min-h-[44px] min-w-[44px]"
            aria-label="Close DBT Coach"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* CONSENT */}
        {phase === 'consent' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-center mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-600/15 to-indigo-600/15 border border-purple-500/20 rounded-full flex items-center justify-center">
                <DBTCoachMandalaIcon size={72} color="currentColor" className="text-purple-400" />
              </div>
            </div>

            <div className="text-center mb-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-100 mb-2">
                Welcome to DBT Skills Coach
              </h2>
              <p className="text-sm sm:text-base text-stone-400 max-w-md mx-auto">
                Learn and practice evidence-based Dialectical Behavior Therapy skills
              </p>
            </div>

            <div className="bg-purple-950/30 border border-purple-700/30 rounded-2xl p-5 sm:p-6">
              <h3 className="text-base font-serif font-semibold text-purple-200 mb-3">What I can help with</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-stone-300">
                <div className="flex items-start gap-2.5">
                  <span className="text-purple-500 mt-0.5 flex-shrink-0">·</span>
                  <span>Teach evidence-based coping skills</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-purple-500 mt-0.5 flex-shrink-0">·</span>
                  <span>Guide you through practice techniques</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-purple-500 mt-0.5 flex-shrink-0">·</span>
                  <span>Track progress with diary cards</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-purple-500 mt-0.5 flex-shrink-0">·</span>
                  <span>Analyze behavior patterns</span>
                </div>
              </div>
            </div>

            <div className="bg-rose-950/20 border border-rose-800/30 rounded-2xl p-5 sm:p-6">
              <h3 className="text-base font-serif font-semibold text-rose-200 mb-3">Important Limitations</h3>
              <ul className="space-y-2 text-sm text-stone-400">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 mt-0.5 flex-shrink-0">·</span>
                  <span>I'm not a therapist or mental health professional</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 mt-0.5 flex-shrink-0">·</span>
                  <span>I cannot diagnose conditions or prescribe treatment</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 mt-0.5 flex-shrink-0">·</span>
                  <span>In crisis, contact <strong className="text-rose-300">988 Suicide & Crisis Lifeline</strong></span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 mt-0.5 flex-shrink-0">·</span>
                  <span>All data stays private in your browser</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleConsent}
              className="w-full py-3.5 bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-purple-900/30 min-h-[44px]"
            >
              I Understand — Begin
            </button>
          </div>
        )}

        {/* MODE SELECT */}
        {phase === 'mode-select' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="mb-6">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-100 mb-1">Choose Your Path</h2>
              <p className="text-sm text-stone-500">Select how you'd like to work today</p>
            </div>

            {[
              { mode: 'cope_now' as DBTCoachMode, icon: DBTDistressToleranceIcon, title: 'Cope Now', desc: 'I need help managing distress RIGHT NOW', color: 'rose', border: 'border-rose-500/30 hover:border-rose-400/50', iconColor: 'text-rose-400', titleColor: 'text-rose-300', glow: 'hover:shadow-rose-500/10' },
              { mode: 'learn' as DBTCoachMode, icon: DBTMindfulnessIcon, title: 'Learn Skills', desc: 'Explore and practice DBT skills systematically', color: 'purple', border: 'border-purple-500/30 hover:border-purple-400/50', iconColor: 'text-purple-400', titleColor: 'text-purple-300', glow: 'hover:shadow-purple-500/10' },
              { mode: 'diary' as DBTCoachMode, icon: DBTEmotionRegulationIcon, title: 'Diary Card', desc: 'Track emotions, urges, and skills used today', color: 'indigo', border: 'border-indigo-500/30 hover:border-indigo-400/50', iconColor: 'text-indigo-400', titleColor: 'text-indigo-300', glow: 'hover:shadow-indigo-500/10' },
              { mode: 'chain_analysis' as DBTCoachMode, icon: DBTInterpersonalIcon, title: 'Chain Analysis', desc: 'Understand a challenging behavior step-by-step', color: 'violet', border: 'border-violet-500/30 hover:border-violet-400/50', iconColor: 'text-violet-400', titleColor: 'text-violet-300', glow: 'hover:shadow-violet-500/10' },
            ].map(({ mode, icon: Icon, title, desc, border, iconColor, titleColor, glow }) => (
              <button
                key={mode}
                onClick={() => handleModeSelect(mode)}
                className={`w-full p-5 sm:p-6 bg-stone-900/60 border ${border} rounded-2xl text-left transition-all duration-200 hover:bg-stone-900/80 hover:shadow-lg ${glow} group`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-stone-800/50 rounded-xl group-hover:bg-stone-800/80 transition-colors">
                    <Icon size={32} color="currentColor" className={iconColor} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-base sm:text-lg font-serif font-bold ${titleColor} mb-0.5`}>{title}</h3>
                    <p className="text-sm text-stone-500 group-hover:text-stone-400 transition-colors">{desc}</p>
                  </div>
                  <svg className="w-5 h-5 text-stone-600 group-hover:text-stone-400 transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* CHAT */}
        {phase === 'chat' && state.currentSession && (
          <div className="flex flex-col" style={{ height: 'calc(100dvh - 120px)' }}>
            {/* Mode indicator */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                  {state.currentMode === 'cope_now' ? 'Cope Now' : state.currentMode === 'learn' ? 'Learn Skills' : 'Chain Analysis'}
                </span>
              </div>
              <span className="text-xs text-stone-600">
                {state.currentSession.messages.length} messages
              </span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto rounded-2xl bg-stone-900/40 border border-stone-800/50 p-4 space-y-4 mb-4">
              {state.currentSession.messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-600/10 to-indigo-600/10 rounded-full flex items-center justify-center mb-4">
                    <DBTMindfulnessIcon size={48} color="currentColor" className="text-purple-400" />
                  </div>
                  <p className="text-stone-400 text-sm max-w-xs">
                    {state.currentMode === 'cope_now'
                      ? "What's happening right now? I'm here to help you through this."
                      : "What would you like to work on today?"}
                  </p>
                </div>
              ) : (
                <>
                  {state.currentSession.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3.5 rounded-xl ${
                        msg.role === 'user'
                          ? 'bg-purple-900/30 ml-6 sm:ml-12 border border-purple-500/20'
                          : 'bg-stone-800/50 mr-6 sm:mr-12 border border-stone-700/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-[10px] font-medium uppercase tracking-wider ${
                          msg.role === 'user' ? 'text-purple-400' : 'text-stone-500'
                        }`}>
                          {msg.role === 'user' ? 'You' : 'Coach'}
                        </span>
                      </div>
                      <p className="text-sm text-stone-200 whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      {msg.metadata?.skillTaught && (
                        <div className="mt-2.5 pt-2 border-t border-purple-500/15 flex items-center gap-1.5">
                          <DBTMindfulnessIcon size={14} color="currentColor" className="text-purple-400" />
                          <span className="text-xs text-purple-300/80">
                            {DBT_SKILLS_METADATA[msg.metadata.skillTaught]?.name || msg.metadata.skillTaught}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                  {isLoading && streamingText && (
                    <div className="p-3.5 rounded-xl bg-stone-800/50 mr-6 sm:mr-12 border border-stone-700/30">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-stone-500">Coach</span>
                      </div>
                      <p className="text-sm text-stone-200 whitespace-pre-wrap leading-relaxed">{streamingText}</p>
                    </div>
                  )}
                  {isLoading && !streamingText && (
                    <div className="p-3.5 rounded-xl bg-stone-800/50 mr-6 sm:mr-12 border border-stone-700/30">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse [animation-delay:150ms]" />
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse [animation-delay:300ms]" />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 mb-3 bg-rose-950/40 border border-rose-800/30 rounded-xl text-sm text-rose-300">
                {error}
              </div>
            )}

            {/* Input */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 p-3.5 bg-stone-900/80 border border-stone-700/50 rounded-xl text-stone-100 placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all min-h-[44px]"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !userInput.trim()}
                className="px-5 py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-stone-800 disabled:text-stone-600 text-white rounded-xl font-medium transition-all min-h-[44px] min-w-[72px]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-purple-300/30 border-t-purple-300 rounded-full animate-spin mx-auto" />
                ) : 'Send'}
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setPhase('mode-select')}
                className="flex-1 py-2.5 bg-stone-800/60 hover:bg-stone-700/60 text-stone-400 hover:text-stone-300 border border-stone-700/30 rounded-xl text-sm transition-all min-h-[44px]"
              >
                Change Mode
              </button>
              <button
                onClick={handleFinishSession}
                disabled={state.currentSession.messages.length === 0}
                className="flex-1 py-2.5 bg-emerald-900/40 hover:bg-emerald-800/50 text-emerald-300 border border-emerald-700/30 hover:border-emerald-600/40 disabled:bg-stone-800/40 disabled:text-stone-600 disabled:border-stone-700/20 rounded-xl text-sm transition-all min-h-[44px]"
              >
                Finish Session
              </button>
            </div>
          </div>
        )}

        {/* DIARY (Placeholder) */}
        {phase === 'diary' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="bg-indigo-950/20 border border-indigo-700/30 rounded-2xl p-6 sm:p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-600/15 to-purple-600/15 border border-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <DBTEmotionRegulationIcon size={56} color="currentColor" className="text-indigo-400" />
              </div>
              <h3 className="text-xl font-serif font-bold text-indigo-100 mb-2">Diary Card</h3>
              <p className="text-sm text-stone-400 mb-2 max-w-sm mx-auto">
                Track your emotions, urges, and skills used today.
              </p>
              <p className="text-xs text-stone-600">(Full diary implementation coming soon)</p>
            </div>
            <button
              onClick={() => setPhase('mode-select')}
              className="w-full py-3 bg-stone-800/60 hover:bg-stone-700/60 text-stone-400 hover:text-stone-300 border border-stone-700/30 rounded-xl transition-all min-h-[44px]"
            >
              Back to Modes
            </button>
          </div>
        )}

        {/* COMPLETE */}
        {phase === 'complete' && (
          <div className="space-y-6 animate-in fade-in duration-500 text-center py-8">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-600/15 to-indigo-600/15 border border-purple-500/20 rounded-full flex items-center justify-center mb-4">
                <DBTCoachMandalaIcon size={72} color="currentColor" className="text-purple-400" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-stone-100 mb-2">Session Complete</h2>
              <p className="text-sm text-stone-400 max-w-xs">
                Great work practicing DBT skills today. Consistency builds resilience.
              </p>
            </div>

            <div className="flex gap-3 max-w-sm mx-auto">
              <button
                onClick={() => setPhase('mode-select')}
                className="flex-1 py-3 bg-gradient-to-r from-purple-700 to-purple-600 hover:from-purple-600 hover:to-purple-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-purple-900/30 min-h-[44px]"
              >
                New Session
              </button>
              <button
                onClick={() => onClose?.()}
                className="flex-1 py-3 bg-stone-800/60 hover:bg-stone-700/60 text-stone-400 hover:text-stone-300 border border-stone-700/30 rounded-xl transition-all min-h-[44px]"
              >
                Exit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DBTCoachWizard;
