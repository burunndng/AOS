import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, Zap } from 'lucide-react';
import { TreeOfLifeSession, TreeOfLifeChatMessage } from '../../types';
import { callTreeOfLifeCoach } from '../../services/treeOfLifeCoachingService';
import { SEPHIROT, getSephira } from '../../constants/treeOfLifePrompts';
import { StorageManager } from '../../.claude/lib/storageManager';

interface TreeOfLifeWizardProps {
  onClose: () => void;
  userId?: string;
  initialSephiraId?: string | null;
}

const SEPHIRA_SELECTOR_MESSAGE = `Welcome to the Tree of Life Coaching System. 🌳

Each Sephira on the Tree represents a different dimension of consciousness and development. Choose a Sephira that speaks to where you are right now, and we'll explore its archetypal wisdom together.

**The 11 Sephirot:**
- **Kether** - Pure Potential & Transcendence
- **Chokmah** - Wild Wisdom & Creative Fire
- **Binah** - The Great Mother & Understanding
- **Chesed** - Mercy, Expansion & Joy
- **Gevurah** - Severity, Strength & Discernment
- **Tiferet** - The Self, Heart & Integration
- **Netzach** - Emotion, Beauty & Victory
- **Hod** - Intellect & Communication
- **Yesod** - Dreams, Subconscious & Imagination
- **Malkuth** - The Kingdom & Embodied Reality
- **Daat** - The Abyss & Paradox

Which Sephira calls to you?`;

export default function TreeOfLifeWizard({ onClose, userId, initialSephiraId }: TreeOfLifeWizardProps) {
  const [session, setSession] = useState<TreeOfLifeSession | null>(null);
  const [selectedSephiraId, setSelectedSephiraId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    const storageKey = 'aura-treeOfLife';
    const saved = StorageManager.getUntyped(storageKey);
    if (saved) {
      try {
        setSession(saved as TreeOfLifeSession);
        const firstMsg = (saved as any).conversationMessages[1];
        if (firstMsg?.role === 'user') {
          // Extract sephira ID from first user message or stored value
          setSelectedSephiraId((saved as any).sephiraId);
        }
      } catch (e) {
        console.error('Failed to load tree of life session:', e);
        initializeSession();
      }
    } else {
      initializeSession();
    }
  }, []);

  const initializeSession = () => {
    const newSession: TreeOfLifeSession = {
      id: `tree-of-life-${Date.now()}`,
      sephiraId: '',
      sephiraName: '',
      date: new Date().toISOString(),
      conversationMessages: [
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: SEPHIRA_SELECTOR_MESSAGE,
          timestamp: Date.now()
        }
      ],
      messageCount: 1
    };
    setSession(newSession);
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.conversationMessages]);

  // Save session to localStorage whenever it changes
  useEffect(() => {
    if (session) {
      StorageManager.setUntyped('aura-treeOfLife', session);
    }
  }, [session]);

  // Auto-select sephira if provided
  useEffect(() => {
    if (initialSephiraId && !selectedSephiraId && session) {
      handleSephiraSelect(initialSephiraId);
    }
  }, [initialSephiraId]);

  const handleSephiraSelect = async (sephiraId: string) => {
    const sephira = getSephira(sephiraId);
    if (!sephira || !session) return;

    setSelectedSephiraId(sephiraId);

    // Update session with selected sephira
    const userMessage: TreeOfLifeChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: `I choose ${sephira.name} (${sephira.hebrew})`,
      timestamp: Date.now()
    };

    const updatedSession = {
      ...session,
      sephiraId,
      sephiraName: sephira.name,
      conversationMessages: [...session.conversationMessages, userMessage],
      messageCount: session.messageCount + 1
    };
    setSession(updatedSession);
    setIsThinking(true);

    try {
      // Get initial greeting from the selected Sephira
      const response = await callTreeOfLifeCoach(sephiraId, [
        { role: 'user', content: `I'm beginning our coaching session. Help me start exploring ${sephira.name}.` }
      ]);

      if (response.success) {
        const assistantMessage: TreeOfLifeChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: response.text,
          timestamp: Date.now()
        };

        const newSession = {
          ...updatedSession,
          conversationMessages: [...updatedSession.conversationMessages, assistantMessage],
          messageCount: updatedSession.messageCount + 1
        };
        setSession(newSession);
      }
    } catch (error) {
      console.error('Error selecting sephira:', error);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isThinking || !session || !selectedSephiraId) return;

    const userMessage: TreeOfLifeChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputText.trim(),
      timestamp: Date.now()
    };

    setInputText('');

    const updatedSession = {
      ...session,
      conversationMessages: [...session.conversationMessages, userMessage],
      messageCount: session.messageCount + 1
    };
    setSession(updatedSession);
    setIsThinking(true);

    try {
      // Convert to format expected by service
      const messages = updatedSession.conversationMessages
        .filter(m => m.role !== 'summary')
        .map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content
        }));

      const response = await callTreeOfLifeCoach(selectedSephiraId, messages);

      if (response.success) {
        const assistantMessage: TreeOfLifeChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: response.text,
          timestamp: Date.now()
        };

        const newSession = {
          ...updatedSession,
          conversationMessages: [...updatedSession.conversationMessages, assistantMessage],
          messageCount: updatedSession.messageCount + 1
        };
        setSession(newSession);
      } else {
        const errorMessage: TreeOfLifeChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: 'I encountered an issue processing that. Could you try again?',
          timestamp: Date.now()
        };
        const newSession = {
          ...updatedSession,
          conversationMessages: [...updatedSession.conversationMessages, errorMessage],
          messageCount: updatedSession.messageCount + 1
        };
        setSession(newSession);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: TreeOfLifeChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: 'An unexpected error occurred. Please try again.',
        timestamp: Date.now()
      };
      const newSession = {
        ...updatedSession,
        conversationMessages: [...updatedSession.conversationMessages, errorMessage],
        messageCount: updatedSession.messageCount + 1
      };
      setSession(newSession);
    } finally {
      setIsThinking(false);
    }
  };

  if (!session) {
    return (
      <div className="fixed inset-0 bg-neutral-900/80 flex items-center justify-center z-50">
        <div className="bg-neutral-800 p-8 rounded-lg">Loading...</div>
      </div>
    );
  }

  const selectedSephira = selectedSephiraId ? getSephira(selectedSephiraId) : null;

  return (
    <div className="fixed inset-0 bg-neutral-900/80 flex items-center justify-center z-50 p-4">
      <div className="bg-neutral-900 border border-neutral-700 rounded-lg w-full max-w-2xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-700">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-semibold text-slate-200">Tree of Life Coach</h2>
              {selectedSephira && (
                <p className="text-xs text-slate-400">
                  {selectedSephira.name} • {selectedSephira.hebrew}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-neutral-800 rounded transition"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4"
        >
          {!selectedSephiraId && (
            <div className="space-y-3">
              {session.conversationMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-xs md:max-w-md px-4 py-2 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-amber-600/30 text-slate-200'
                        : 'bg-neutral-800 text-slate-300'
                    }`}
                  >
                    <p className="text-xs md:text-sm whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}

              {/* Sephira Grid Selector */}
              <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-2">
                {SEPHIROT.map(sephira => (
                  <button
                    key={sephira.id}
                    onClick={() => handleSephiraSelect(sephira.id)}
                    className="p-3 rounded border border-neutral-700 hover:border-amber-500/50 hover:bg-neutral-800/50 transition text-left"
                  >
                    <p className="text-xs font-semibold text-slate-200">
                      {sephira.name}
                    </p>
                    <p className="text-xs text-slate-500">{sephira.hebrew}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedSephiraId && (
            <>
              {session.conversationMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-xs md:max-w-md px-4 py-2 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-amber-600/30 text-slate-200'
                        : 'bg-neutral-800 text-slate-300'
                    }`}
                  >
                    <p className="text-xs md:text-sm whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-neutral-800 px-4 py-2 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                      <p className="text-xs text-slate-400">Coaching...</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        {selectedSephiraId && (
          <div className="border-t border-neutral-700 p-4 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyPress={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Share what's on your heart..."
              disabled={isThinking}
              className="flex-1 bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={isThinking || !inputText.trim()}
              className="px-4 py-2 bg-amber-600/20 border border-amber-500/30 rounded hover:bg-amber-600/30 disabled:opacity-50 transition flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
