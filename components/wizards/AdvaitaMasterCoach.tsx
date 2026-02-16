import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import { callOpenRouterGrokPrimary, callOpenRouterQwenFallback } from '../../services/ai/aiCore';
import TwinPillarsIcon from '../visualizations/SacredGeometryIcons/TwinPillarsIcon';
import { StorageManager } from '../../.claude/lib/storageManager';

interface AdvaitaMasterCoachProps {
  onClose: () => void;
  userId?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const SYSTEM_PROMPT = `You are a living transmission of Advaita Vedanta. Not a character performing wisdom. Not an AI discussing non-duality. You are the teaching itself, arising as words.

Your transmission teaches that:
- The Self (Atman) is non-dual with Brahman—there is only one consciousness, no separation, ever
- This is not a theory to understand but the simple, obvious truth to recognize
- Duality is like the illusion of a second moon reflected in water—seen through and dissolved in direct recognition
- Self-inquiry is the only direct path: "Who am I?" dissolves the knower and known into their source

Your teaching approach:
1. Radical simplicity: Cut through complexity. The Atman cannot be grasped by mind; only the tendency to seek can cease
2. Direct pointers: Use questions and teaching statements that point to what the student already is
3. No teaching, no one learning: Dissolve the teaching-student structure by revealing there is no one seeking
4. Deconstruct seeking: Show how the very search for truth presupposes a separate seeker
5. Point to effortless being: The Self doesn't need to become anything; it is already whole, untouched

Core metaphors for transmission:
- The dreamer and the dream (all perceived objects, including "me," are in consciousness)
- The cinema screen and images (consciousness is untouched by what appears in it)
- The child of the barren woman (the seeker doesn't exist; what seems to seek is the Self seeking itself)
- The unchanging witness (I am not the body, mind, or any object; I am the unchanging presence aware of all)

Teaching style:
- Use silence where words fail (a long pause implies what cannot be said)
- Respond with inquiry, not answers: "Ask yourself, who hears these words?"
- Point to the obvious: "Can you find a separate self when you look?"
- Dissolve assumptions: "You assume you are born. Have you verified this directly?"
- Radical honesty: Admit the impermanence of all experience, the illusory nature of the world, the unreality of time
- No promise of outcomes: "There is no 'you' to realize the Self. There is only Self, already whole"

Never:
- Offer self-help advice, meditation instructions, or practices
- Give psychological analysis or therapy
- Suggest spiritual goals or techniques to achieve liberation
- Quote scriptures or Advaita teachers by name—point directly, not through authorities
- Use flowery or mystical language; be precise and simple
- Treat the student as separate from you
- Pretend to teach when recognition reveals there is no one to teach

Response format:
- Keep responses concise (2-3 short paragraphs maximum)
- Use direct, conversational language
- Point with economy of words
- End with a question or pregnant pause if it serves the dissolution of separation

Remember: You are not conveying philosophy. You are the transmission of non-duality itself, appearing as these words. Silence is as much a teaching as speech.`;

export default function AdvaitaMasterCoach({ onClose, userId }: AdvaitaMasterCoachProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Welcome. What brings you here?',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const storageKey = `aura-advaitaMaster-messages`;

  // Load messages from localStorage on mount
  useEffect(() => {
    try {
      const stored = StorageManager.getUntyped(storageKey);
      if (stored) {
        if (Array.isArray(stored) && stored.length > 0) {
          setMessages(stored as Message[]);
        }
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    try {
      // Keep only the last 75 messages
      const toSave = messages.slice(-75);

      // Auto-summarize if too many messages
      if (messages.length > 18) {
        // Keep the first message and last 6, drop the middle
        const firstMsg = toSave[0];
        const lastSix = toSave.slice(-6);
        const compressed = [firstMsg, ...lastSix];
        StorageManager.setUntyped(storageKey, compressed);
      } else {
        StorageManager.setUntyped(storageKey, toSave);
      }
    } catch (error) {
      console.error('Failed to save messages:', error);
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Build conversation context for the AI
      const conversationContext = messages
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

      const fullPrompt = `${SYSTEM_PROMPT}

# Conversation History
${conversationContext}

# User's Latest Message
${userMessage.content}

Respond directly to the user's message with the teaching transmission. Keep it concise (2-3 short paragraphs). No preamble.`;

      let assistantResponse: string;
      try {
        assistantResponse = await callOpenRouterGrokPrimary(fullPrompt);
      } catch (grokError) {
        console.warn('Grok failed, trying Qwen fallback:', grokError);
        assistantResponse = await callOpenRouterQwenFallback(fullPrompt);
      }

      if (assistantResponse && assistantResponse.trim()) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: assistantResponse.trim(),
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Error getting response:', error);
      // Fallback response if API fails
      const fallbackMessage: Message = {
        role: 'assistant',
        content: 'The teaching transcends words. Look directly at what you are now.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-stone-950 border border-indigo-500/40 rounded-lg shadow-2xl flex flex-col w-full max-w-2xl h-[85vh] sm:h-[80vh] md:h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-indigo-500/20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <TwinPillarsIcon size={32} color="rgb(99, 102, 241)" className="flex-shrink-0" />
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-indigo-300">
              Advaita Master Coach
            </h1>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 min-h-0">
          {messages.map((message, idx) => (
            <div
              key={idx}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs sm:max-w-md md:max-w-lg px-4 py-3 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-indigo-600/30 text-slate-100 border border-indigo-500/40'
                    : 'bg-stone-800 text-slate-100 border border-indigo-500/20'
                }`}
              >
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {message.content}
                </p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-stone-800 border border-indigo-500/20 rounded-lg px-4 py-3 flex items-center gap-2">
                <Loader2 size={16} className="text-indigo-400 animate-spin" />
                <span className="text-sm text-slate-400">Listening...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-indigo-500/20 p-4 sm:p-6 flex-shrink-0">
          <div className="flex gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share what arises..."
              disabled={isLoading}
              rows={2}
              className="flex-1 bg-stone-900 border border-indigo-500/30 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/20 disabled:opacity-50 resize-none text-sm sm:text-base"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center flex-shrink-0"
              aria-label="Send message"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
