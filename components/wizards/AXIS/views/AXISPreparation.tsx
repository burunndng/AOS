import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader, ArrowLeft } from 'lucide-react';
import { AXISAnchor, AXISSynthesisBrief, AXISConversationMessage } from '../../../../types.ts';

const MODELS = [
  { id: 'x-ai/grok-4.1-fast', label: 'Grok 4.1 Fast' },
  { id: 'qwen/qwen3-30b-a3b-instruct-2507', label: 'Qwen 3 30B' },
  { id: 'minimax/minimax-m2-her', label: 'MiniMax M2' },
] as const;

type ModelId = typeof MODELS[number]['id'];

interface AXISPreparationProps {
  anchor: AXISAnchor;
  activityType: string;
  framingIntention: string;
  previousSynthesis: AXISSynthesisBrief | null;
  onComplete: (intention: string, preparationHistory: AXISConversationMessage[], model: string) => void;
  onBack: () => void;
}

const ACTIVITY_CONTEXT: Record<string, string> = {
  'therapy': 'The user is about to enter a therapy or coaching session. Help them identify what they most need to bring to it and what they hope will shift.',
  'meditation': 'The user is about to meditate. Help them clarify what quality of attention or inquiry they want to bring — not a goal, but an orientation.',
  'difficult-conversation': 'The user is preparing for a difficult conversation. Help them clarify their deepest intention — beyond just "getting through it" — and what they need to stay grounded.',
  'journal': 'The user is about to journal. Help them identify what wants to be explored — the question or feeling underneath the surface topic.',
  'ai-conversation': 'The user is about to have an AI-guided inquiry session. Help them sharpen the specific thread they want to follow.',
};

const buildSystemPrompt = (
  anchor: AXISAnchor,
  activityType: string,
  framingIntention: string,
  previousSynthesis: AXISSynthesisBrief | null
): string => {
  let prompt = `You are AXIS — a Socratic preparation guide helping users clarify and deepen their intention before a ${activityType} session. Keep responses under 80 words. Ask ONE precise question at a time. Do not lecture or give advice — only ask questions that help the user discover their own clarity.

User's stated intention: "${framingIntention}"

ANCHOR (user's core values and commitments):
${anchor.content}`;

  const activityContext = ACTIVITY_CONTEXT[activityType];
  if (activityContext) {
    prompt += `\n\n${activityContext}`;
  }

  if (previousSynthesis) {
    prompt += `

PREVIOUS SESSION CONTEXT:
- Growth edge from last session: ${previousSynthesis.growthEdge}
- Open threads: ${previousSynthesis.unresolvedThreads.join('; ')}

Consider whether these threads are relevant to what the user brings today.`;
  }

  prompt += `

Guide the user toward a clear, specific intention for this session. Once they have articulated it, acknowledge it briefly and ask if they feel ready.`;

  return prompt;
};

const getInitialMessage = (
  activityType: string,
  previousSynthesis: AXISSynthesisBrief | null
): string => {
  if (previousSynthesis) {
    return `Welcome back. Last time we touched on: "${previousSynthesis.growthEdge}". Is that thread still alive for you today, or is something else calling for attention before your ${activityType}?`;
  }
  return `Before we begin your ${activityType}, let's take a moment to get clear. What's on your mind as you approach this?`;
};

export default function AXISPreparation({
  anchor,
  activityType,
  framingIntention,
  previousSynthesis,
  onComplete,
  onBack,
}: AXISPreparationProps) {
  const [messages, setMessages] = useState<AXISConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [intention, setIntention] = useState('');
  const [userResponseCount, setUserResponseCount] = useState(0);
  const [selectedModel, setSelectedModel] = useState<ModelId>('x-ai/grok-4.1-fast');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with AI greeting
  useEffect(() => {
    const initial: AXISConversationMessage = {
      role: 'assistant',
      content: getInitialMessage(activityType, previousSynthesis),
      timestamp: new Date().toISOString(),
    };
    setMessages([initial]);
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (userMessage: string) => {
    if (!userMessage.trim() || isLoading) return;

    const newUserMessage: AXISConversationMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    // Capture intention from first user response
    if (userResponseCount === 0) {
      setIntention(userMessage);
    }
    setUserResponseCount(prev => prev + 1);

    try {
      const response = await fetch('/api/openrouter-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            {
              role: 'system',
              content: buildSystemPrompt(anchor, activityType, framingIntention, previousSynthesis),
            },
            // Sliding window: keep last 10 turns to stay within 4000-token proxy limit
            ...updatedMessages.slice(-10).map(msg => ({
              role: msg.role,
              content: msg.content,
            })),
          ],
          temperature: 0.7,
          max_tokens: 300,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData?.error?.message || `API error: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      const assistantContent = data.choices?.[0]?.message?.content;

      if (!assistantContent) throw new Error('Empty response from API');

      const assistantMessage: AXISConversationMessage = {
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date().toISOString(),
      };

      setMessages([...updatedMessages, assistantMessage]);
    } catch (err) {
      console.error('[AXISPreparation] Error sending message:', err);
      const fallback: AXISConversationMessage = {
        role: 'assistant',
        content: 'What feels most important to you right now as you enter this session?',
        timestamp: new Date().toISOString(),
      };
      setMessages([...updatedMessages, fallback]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReady = async () => {
    setIsLoading(true);
    try {
      // Summarize the full preparation conversation into a refined intention statement
      const response = await fetch('/api/openrouter-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            {
              role: 'system',
              content: 'Summarize this preparation conversation into a single clear intention statement (1-2 sentences). Return only the intention statement, no explanation or preamble.',
            },
            ...messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.3,
          max_tokens: 150,
        }),
      });
      const data = await response.json();
      const summary = data.choices?.[0]?.message?.content?.trim() || intention || framingIntention || 'Present and open';
      onComplete(summary, messages, selectedModel);
    } catch {
      onComplete(intention || framingIntention || 'Present and open', messages, selectedModel);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
        <button
          onClick={onBack}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-slate-100">Preparation</h2>
          <p className="text-xs text-slate-400 capitalize">{activityType}</p>
        </div>
        {/* Locked model badge — shown after first message */}
        {userResponseCount > 0 && (
          <span className="text-xs text-slate-600 border border-slate-700 rounded px-1.5 py-0.5 shrink-0">
            {MODELS.find(m => m.id === selectedModel)?.label}
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs sm:max-w-md px-4 py-2 rounded-lg text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-teal-700/40 text-slate-100 border border-teal-600/30'
                  : 'bg-slate-800/60 text-slate-200 border border-slate-700/40'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/60 border border-slate-700/40 rounded-lg px-4 py-2 flex items-center gap-2">
              <Loader className="w-3 h-3 animate-spin text-slate-400" />
              <span className="text-xs text-slate-400">…</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input & Actions */}
      <div className="border-t border-slate-800 bg-slate-950 px-4 py-3 space-y-2">
        {/* Model selector — visible and changeable before first message only */}
        {userResponseCount === 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pb-1">
            <span className="text-xs text-slate-500 mr-0.5">Model:</span>
            {MODELS.map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                  selectedModel === m.id
                    ? 'bg-teal-800/80 border-teal-600/70 text-teal-200'
                    : 'bg-slate-800/40 border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-500'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type your response…"
            disabled={isLoading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-3 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {userResponseCount >= 2 && (
          <button
            onClick={handleReady}
            className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg transition text-sm font-medium"
          >
            I'm Ready →
          </button>
        )}
      </div>
    </div>
  );
}
