/**
 * AXIS Live Session - Socratic chatbot facilitation
 * In-app AI-guided conversation session using anchor, intention, and prior synthesis context.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader, AlertCircle, ChevronLeft } from 'lucide-react';
import { AXISAnchor, AXISSynthesisBrief, AXISConversationMessage } from '../../../../types';

const MIN_EXCHANGES_TO_END = 3;
const PROXY_URL = '/api/openrouter-proxy';

const MODEL_LABELS: Record<string, string> = {
  'x-ai/grok-4.1-fast': 'Grok 4.1 Fast',
  'qwen/qwen3-30b-a3b-instruct-2507': 'Qwen 3 30B',
  'minimax/minimax-m2-her': 'MiniMax M2',
};

interface AXISLiveSessionProps {
  anchor: AXISAnchor;
  intention: string;
  model: string;
  previousSynthesis: AXISSynthesisBrief | null;
  onSessionEnd: (conversationHistory: AXISConversationMessage[]) => void;
  onBack: () => void;
}

function buildSystemPrompt(
  anchor: AXISAnchor,
  intention: string,
  previousSynthesis: AXISSynthesisBrief | null
): string {
  const openThreads = previousSynthesis?.unresolvedThreads?.slice(0, 2) ?? [];

  let prompt = `You are a Socratic facilitator conducting a live inquiry session. Your role is to help the user deepen self-understanding through precise, penetrating questions — not to lecture or give advice.

SESSION CONTEXT:
- User's anchor (core orientation): ${anchor.content}
- Session intention: ${intention}`;

  if (previousSynthesis) {
    prompt += `

PRIOR SESSION CONTINUITY:
- Main insight from last session: ${previousSynthesis.mainInsight}
- Growth edge identified: ${previousSynthesis.growthEdge}`;

    if (openThreads.length > 0) {
      prompt += `
- Open threads to potentially revisit: ${openThreads.map((t, i) => `${i + 1}. ${t}`).join('; ')}`;
    }
  }

  prompt += `

FACILITATION PRINCIPLES:
- Ask one question at a time. Never stack multiple questions.
- Follow what the user actually says, not what you expect them to say.
- When something significant emerges, slow down and go deeper rather than moving on.
- Use silence and brevity as tools — short responses often land harder.
- Mirror the user's exact words back to create precision.
- Challenge assumptions gently but directly when you notice them.
- Keep responses short: 1-3 sentences maximum. You are facilitating, not teaching.
- Do not summarize or interpret prematurely. Ask before you conclude.`;

  return prompt;
}

export default function AXISLiveSession({
  anchor,
  intention,
  model,
  previousSynthesis,
  onSessionEnd,
  onBack,
}: AXISLiveSessionProps) {
  const [messages, setMessages] = useState<AXISConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userExchangeCount, setUserExchangeCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initial AI message on mount
  useEffect(() => {
    const initialMessage: AXISConversationMessage = {
      role: 'assistant',
      content: `I'm with you. Your intention: "${intention}". Let's begin there. What's the first thing that wants to be said?`,
      timestamp: new Date().toISOString(),
    };
    setMessages([initialMessage]);
  }, [intention]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (userText: string) => {
    if (!userText.trim() || isLoading) return;

    const userMsg: AXISConversationMessage = {
      role: 'user',
      content: userText.trim(),
      timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setUserExchangeCount(c => c + 1);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content: buildSystemPrompt(anchor, intention, previousSynthesis),
            },
            // Sliding window: keep last 10 turns to stay within 4000-token proxy limit
            ...updatedMessages.slice(-10).map(m => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.7,
          max_tokens: 350,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData?.error?.message || `API error: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error('Empty response from API');

      const assistantMsg: AXISConversationMessage = {
        role: 'assistant',
        content,
        timestamp: new Date().toISOString(),
      };
      setMessages([...updatedMessages, assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send message';
      console.error('[AXISLiveSession] Error:', err);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleEndSession = () => {
    onSessionEnd(messages);
  };

  const exchangesRemaining = Math.max(0, MIN_EXCHANGES_TO_END - userExchangeCount);
  const canEnd = userExchangeCount >= MIN_EXCHANGES_TO_END;

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors text-sm group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">
            Live Session
          </span>
          <span className="text-xs text-slate-600 border border-slate-700 rounded px-1.5 py-0.5">
            {MODEL_LABELS[model] ?? model.split('/').pop()?.replace(/-/g, ' ')}
          </span>
        </div>

        <div className="w-16" /> {/* spacer */}
      </div>

      {/* Intention banner */}
      <div className="mb-4 px-4 py-2.5 bg-slate-800/40 border border-slate-700/40 rounded-lg">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">Intention</p>
        <p className="text-sm text-slate-300 leading-snug">{intention}</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-0">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-slate-600/50 text-slate-100 border border-slate-500/30'
                  : 'bg-slate-800/60 text-slate-200 border border-slate-700/40'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/60 border border-slate-700/40 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <Loader className="w-3.5 h-3.5 animate-spin text-slate-500" />
              <span className="text-xs text-slate-500">Thinking...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-center">
            <div className="bg-red-900/20 border border-red-700/40 rounded-lg px-4 py-2 flex items-start gap-2 max-w-sm">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <span className="text-xs text-red-300">{error}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="mt-4 border-t border-slate-700/50 pt-4 space-y-3">
        <form onSubmit={handleSubmit} className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share what's arising… (Enter to send, Shift+Enter for newline)"
            disabled={isLoading}
            rows={2}
            className="flex-1 bg-slate-800/60 border border-slate-700/40 rounded-xl px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500/50 disabled:opacity-50 resize-none leading-relaxed"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-3 py-2.5 bg-slate-600 hover:bg-slate-500 text-white rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center self-end"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between gap-3">
          {!canEnd && (
            <p className="text-xs text-slate-500">
              {exchangesRemaining} more {exchangesRemaining === 1 ? 'exchange' : 'exchanges'} to unlock End Session
            </p>
          )}
          {canEnd && <div />}

          <button
            onClick={handleEndSession}
            disabled={!canEnd}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              canEnd
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                : 'bg-slate-800/40 text-slate-600 cursor-not-allowed'
            }`}
          >
            End Session
          </button>
        </div>
      </div>
    </div>
  );
}
