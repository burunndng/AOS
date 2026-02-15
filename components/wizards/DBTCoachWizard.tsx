import React, { useState, useEffect } from 'react';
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
  generateCoachResponse,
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

  const handleSendMessage = async () => {
    if (!state || !state.currentSession || !userInput.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Assess risk
      const risk = await assessRisk(userInput);

      // Add user message
      let session = addMessageToSession(state.currentSession, {
        role: 'user',
        content: userInput,
        metadata: { riskLevel: risk.level },
      });

      // Generate AI response
      const response = await generateCoachResponse(
        session.messages,
        state.currentMode,
        risk,
        state.profile
      );

      // Add assistant message
      session = addMessageToSession(session, {
        role: 'assistant',
        content: response.message,
        metadata: {
          skillTaught: response.skillTaught as any,
          validationLevel: response.validationLevel,
        },
      });

      if (risk.level === 'HIGH' || risk.level === 'CRISIS') {
        session.riskEscalations += 1;
      }

      // Update state
      const updated = { ...state, currentSession: session };
      setState(updated);
      saveDBTState(updated);
      saveSession(session);
      setUserInput('');
    } catch (e: any) {
      setError(e.message || 'Failed to process message');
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

  // Show initialization error if present
  if (initError) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-16 h-16 bg-rose-600/10 rounded-full flex items-center justify-center">
          <span className="text-4xl">⚠️</span>
        </div>
        <div className="text-center">
          <h3 className="text-lg font-serif font-bold text-rose-100 mb-2">Initialization Error</h3>
          <p className="text-sm text-slate-400 mb-4">{initError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  // Show loading state while initializing
  if (!state) {
    return (
      <div className="flex justify-center p-8">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-600/10 to-indigo-600/10 rounded-full flex items-center justify-center animate-pulse">
          <DBTCoachMandalaIcon size={56} color="currentColor" className="text-purple-400" />
        </div>
      </div>
    );
  }

  return (
    <WizardFrame
      title="DBT Skills Coach"
      currentStep={1}
      totalSteps={1}
      onClose={() => onClose?.()}
      onBack={() => onClose?.()}
      onNext={() => {}}
      accentColor="purple"
    >
      <div className="max-w-2xl mx-auto">
        {/* CONSENT */}
        {phase === 'consent' && (
          <div className="space-y-6">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-600/10 to-indigo-600/10 rounded-full flex items-center justify-center">
                <DBTCoachMandalaIcon size={80} color="currentColor" className="text-purple-400" />
              </div>
            </div>

            <div className="bg-purple-950/30 border border-purple-700/50 rounded-lg p-6">
              <h3 className="text-lg font-serif font-bold text-purple-100 mb-3">Welcome to DBT Skills Coach</h3>
              <p className="text-sm text-purple-200 mb-4">
                I'm an AI coach that can teach you Dialectical Behavior Therapy (DBT) skills for managing emotions, distress, and relationships.
              </p>
              <div className="space-y-2 text-sm text-slate-300">
                <p><strong className="text-purple-300">What I can do:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Teach evidence-based coping skills</li>
                  <li>Guide you through practicing techniques</li>
                  <li>Help you track your progress with diary cards</li>
                  <li>Analyze behavior patterns</li>
                </ul>
              </div>
            </div>

            <div className="bg-rose-950/30 border border-rose-700/50 rounded-lg p-6">
              <h3 className="text-lg font-serif font-bold text-rose-100 mb-3">Important Limitations</h3>
              <div className="space-y-2 text-sm text-slate-300">
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>I'm not a therapist or mental health professional</li>
                  <li>I cannot diagnose conditions or prescribe treatment</li>
                  <li>In crisis, please contact <strong className="text-rose-300">988 Suicide & Crisis Lifeline</strong></li>
                  <li>All data stays private in your browser (not sent to servers)</li>
                </ul>
              </div>
            </div>

            <button
              onClick={handleConsent}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition-colors min-h-[44px]"
            >
              I Understand — Begin
            </button>
          </div>
        )}

        {/* MODE SELECT */}
        {phase === 'mode-select' && (
          <div className="space-y-4">
            <h3 className="text-xl font-serif font-bold text-slate-100 mb-6">Choose Your Path</h3>

            <button
              onClick={() => handleModeSelect('cope_now')}
              className="w-full p-6 bg-stone-900/80 border border-rose-500/30 rounded-lg text-left hover:border-rose-400/60 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 flex-shrink-0 mt-1">
                  <DBTDistressToleranceIcon size={48} color="currentColor" className="text-rose-300" />
                </div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-rose-300 mb-1">Cope Now</h4>
                  <p className="text-sm text-slate-400">I need help managing distress RIGHT NOW</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleModeSelect('learn')}
              className="w-full p-6 bg-stone-900/80 border border-purple-500/30 rounded-lg text-left hover:border-purple-400/60 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 flex-shrink-0 mt-1">
                  <DBTMindfulnessIcon size={48} color="currentColor" className="text-purple-300" />
                </div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-purple-300 mb-1">Learn Skills</h4>
                  <p className="text-sm text-slate-400">Explore and practice DBT skills systematically</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleModeSelect('diary')}
              className="w-full p-6 bg-stone-900/80 border border-indigo-500/30 rounded-lg text-left hover:border-indigo-400/60 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 flex-shrink-0 mt-1">
                  <DBTEmotionRegulationIcon size={48} color="currentColor" className="text-indigo-300" />
                </div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-indigo-300 mb-1">Diary Card</h4>
                  <p className="text-sm text-slate-400">Track emotions, urges, and skills used today</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleModeSelect('chain_analysis')}
              className="w-full p-6 bg-stone-900/80 border border-purple-500/30 rounded-lg text-left hover:border-purple-400/60 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 flex-shrink-0 mt-1">
                  <DBTInterpersonalIcon size={48} color="currentColor" className="text-purple-300" />
                </div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-purple-300 mb-1">Chain Analysis</h4>
                  <p className="text-sm text-slate-400">Understand a challenging behavior step-by-step</p>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* CHAT */}
        {phase === 'chat' && state.currentSession && (
          <div className="space-y-4">
            <div className="bg-stone-900/50 border border-purple-500/30 rounded-lg p-4 max-h-[60dvh] overflow-y-auto">
              {state.currentSession.messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-600/10 to-indigo-600/10 rounded-full flex items-center justify-center">
                    <DBTMindfulnessIcon size={56} color="currentColor" className="text-purple-400" />
                  </div>
                  <p className="mt-4 text-slate-400 text-sm">
                    {state.currentMode === 'cope_now'
                      ? "What's happening right now? I'm here to help."
                      : "What would you like to work on today?"}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {state.currentSession.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-purple-900/40 ml-8 border border-purple-500/30'
                          : 'bg-slate-800/40 mr-8 border border-slate-600/30'
                      }`}
                    >
                      <p className="text-sm text-slate-200 whitespace-pre-wrap">{msg.content}</p>
                      {msg.metadata?.skillTaught && (
                        <div className="mt-2 pt-2 border-t border-purple-500/20">
                          <span className="text-xs text-purple-300">
                            Skill: {DBT_SKILLS_METADATA[msg.metadata.skillTaught]?.name || msg.metadata.skillTaught}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 bg-rose-950/40 border border-rose-700/50 rounded-lg text-sm text-rose-300">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 p-3 bg-stone-900 border border-stone-700 rounded-lg text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !userInput.trim()}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-stone-700 text-white rounded-lg font-medium transition-colors min-w-[80px]"
              >
                {isLoading ? <span role="img" aria-label="loading">⏳</span> : 'Send'}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setPhase('mode-select')}
                className="flex-1 py-2 bg-stone-700 hover:bg-stone-600 text-white rounded-lg text-sm"
              >
                ← Change Mode
              </button>
              <button
                onClick={handleFinishSession}
                disabled={state.currentSession.messages.length === 0}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-700 text-white rounded-lg text-sm"
              >
                Finish Session
              </button>
            </div>
          </div>
        )}

        {/* DIARY (Placeholder) */}
        {phase === 'diary' && (
          <div className="space-y-4">
            <div className="bg-indigo-950/30 border border-indigo-700/50 rounded-lg p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600/10 to-purple-600/10 rounded-full flex items-center justify-center mx-auto">
                <DBTEmotionRegulationIcon size={56} color="currentColor" className="text-indigo-400" />
              </div>
              <h3 className="text-lg font-serif font-bold text-indigo-100 mt-4 mb-2">Diary Card</h3>
              <p className="text-sm text-slate-400 mb-4">
                Track your emotions, urges, and skills used today.
              </p>
              <p className="text-xs text-slate-500">(Full diary implementation coming soon)</p>
            </div>
            <button
              onClick={() => setPhase('mode-select')}
              className="w-full py-3 bg-stone-700 hover:bg-stone-600 text-white rounded-lg"
            >
              ← Back to Modes
            </button>
          </div>
        )}

        {/* COMPLETE */}
        {phase === 'complete' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-600/10 to-teal-600/10 rounded-full flex items-center justify-center">
                <DBTCoachMandalaIcon size={72} color="currentColor" className="text-emerald-400" />
              </div>
              <h3 className="text-xl font-serif font-bold text-purple-100 mt-4 mb-2">Session Complete</h3>
              <p className="text-sm text-slate-400 mb-6">
                Great work practicing DBT skills today.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setPhase('mode-select')}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium"
              >
                Start Another Session
              </button>
              <button
                onClick={() => window.history.back()}
                className="flex-1 py-3 bg-stone-700 hover:bg-stone-600 text-white rounded-lg"
              >
                Exit
              </button>
            </div>
          </div>
        )}
      </div>
    </WizardFrame>
  );
}

export default DBTCoachWizard;
