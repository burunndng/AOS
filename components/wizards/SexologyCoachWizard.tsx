import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles } from 'lucide-react';
import { SacredLockIcon } from '../shared/SacredNavIcons';
import { getIconComponent } from '../../.claude/lib/iconMap';
import { callScarlettVex } from '../../services/sexologyCoachService';
import { StorageManager } from '../../.claude/lib/storageManager';
import { useSubscription } from '../../hooks/useSubscription';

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

const INITIAL_MESSAGE = `Hi, I'm Scarlett Vex. I'm here to help you explore sexual health, desire, pleasure, and embodiment without shame or judgment.

Whether you're curious about your sexuality, navigating challenges, exploring new territory, or recovering from past experiences, this is a confidential space for honest conversation.

What would you like to explore today?`;

const SCARLETT_VEX_AVATAR = (
  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white font-bold text-sm">
    SV
  </div>
);

export default function SexologyCoachWizard({ onClose, userId }: SexologyCoachWizardProps) {
  const { isProOrAbove, isPremiumWizard } = useSubscription();
  const [showAgeGate, setShowAgeGate] = useState(true);
  const [gateDismissed, setGateDismissed] = useState(false);
  const [session, setSession] = useState<SexologySession | null>(null);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    if (!showAgeGate) {
      const storageKey = 'aura-sexologyCoach';
      const saved = StorageManager.getUntyped(storageKey);
      if (saved && !session) {
        try {
          setSession(saved as SexologySession);
        } catch (e) {
          console.error('Failed to load sexology session:', e);
          setSession({
            id: `sexology-${Date.now()}`,
            messages: [
              { role: 'assistant', content: INITIAL_MESSAGE, timestamp: Date.now() }
            ],
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
        }
      } else if (!session) {
        setSession({
          id: `sexology-${Date.now()}`,
          messages: [
            { role: 'assistant', content: INITIAL_MESSAGE, timestamp: Date.now() }
          ],
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
    }
  }, [showAgeGate, session]);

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

  const handleAgeConfirm = () => {
    setShowAgeGate(false);
  };

  const handleSend = async () => {
    if (!inputText.trim() || isThinking || !session) return;

    const userMessage = inputText.trim();
    setInputText('');

    // Add user message to session
    const updatedSession = {
      ...session,
      messages: [
        ...session.messages,
        { role: 'assistant' as const, content: userMessage, timestamp: Date.now() }
      ],
      updatedAt: Date.now()
    };
    setSession(updatedSession);
    setIsThinking(true);

    try {
      // Convert messages to format expected by sexologyCoachService
      const conversationMessages = updatedSession.messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await callScarlettVex(conversationMessages);

      if (response.success) {
        const newSession = {
          ...updatedSession,
          messages: [
            ...updatedSession.messages,
            {
              role: 'assistant' as const,
              content: response.text,
              timestamp: Date.now()
            }
          ],
          updatedAt: Date.now()
        };
        setSession(newSession);
      } else {
        // Add error message
        const newSession = {
          ...updatedSession,
          messages: [
            ...updatedSession.messages,
            {
              role: 'assistant' as const,
              content: "I had trouble processing that. Could you try again?",
              timestamp: Date.now()
            }
          ],
          updatedAt: Date.now()
        };
        setSession(newSession);
      }
    } catch (error) {
      console.error('Error in handleSend:', error);
      const newSession = {
        ...updatedSession,
        messages: [
          ...updatedSession.messages,
          {
            role: 'assistant' as const,
            content: "Something went wrong. Let's try that again.",
            timestamp: Date.now()
          }
        ],
        updatedAt: Date.now()
      };
      setSession(newSession);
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
            onClick={handleAgeConfirm}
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
      <div className="bg-stone-950 border border-rose-500/30 rounded-xl w-full max-w-2xl h-[85vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-rose-500/20">
          <div className="flex items-center gap-3">
            {SCARLETT_VEX_AVATAR}
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-100">Scarlett Vex</h1>
              <p className="text-xs sm:text-sm text-slate-400">Sexology Coach • Private Session</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {React.createElement(getIconComponent('ResonanceField') || 'div', { size: 24, className: 'text-rose-300' })}
            <button
              onClick={onClose}
              className="p-2 hover:bg-rose-500/10 rounded-lg transition"
              title="Close"
            >
              <X size={24} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {session?.messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-lg p-4 ${msg.role === 'user'
                  ? 'bg-rose-500/20 border border-rose-500/30 text-slate-100'
                  : 'bg-stone-900/60 border border-rose-500/20 text-slate-300'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex justify-start">
              <div className="bg-stone-900/60 border border-rose-500/20 rounded-lg p-4">
                <div className="flex items-center gap-2 text-rose-400">
                  <Sparkles size={16} className="animate-pulse" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-rose-500/20 p-4 sm:p-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask anything about sexual health & desire..."
              className="flex-1 bg-stone-900 border border-rose-500/30 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
              disabled={isThinking}
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isThinking}
              className="bg-rose-600 hover:bg-rose-500 text-white px-6 py-3 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Press Enter to send • Shift+Enter for new line • This conversation is private
          </p>
        </div>
      </div>
    </div>
  );
}
