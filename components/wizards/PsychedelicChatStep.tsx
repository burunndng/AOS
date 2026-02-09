/**
 * PsychedelicChatStep - Optional AI chat conversation for prep/integration wizards
 *
 * Features:
 * - OpenRouter API with grok-4.1-fast model
 * - System prompts from constants/psychedelicPrompts.ts
 * - Skippable with secondary "Skip Chat" button
 * - Dynamic opening message based on session context
 * - Can finish anytime (no minimum exchanges required)
 * - Soft indicator that chat is optional
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, X, ArrowRight } from 'lucide-react';
import { generateOpenRouterResponse } from '../../services/openRouterService';
import {
  buildSystemPrompt,
  generateOpeningMessage,
  PREP_CHAT_SYSTEM_PROMPT,
  INTEGRATION_CHAT_SYSTEM_PROMPT,
} from '../../constants/psychedelicPrompts';
import type { PsychedelicJourneySession, PsychedelicChatMessage } from '../../types';

interface PsychedelicChatStepProps {
  session: Partial<PsychedelicJourneySession>;
  mode: 'prep' | 'integration';
  onFinish: (messages: PsychedelicChatMessage[], skipped: boolean) => void;
  onBack?: () => void;
}

export function PsychedelicChatStep({
  session,
  mode,
  onFinish,
  onBack,
}: PsychedelicChatStepProps) {
  const [messages, setMessages] = useState<PsychedelicChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Build system prompt based on mode
  const template = mode === 'prep' ? PREP_CHAT_SYSTEM_PROMPT : INTEGRATION_CHAT_SYSTEM_PROMPT;
  const systemPrompt = buildSystemPrompt(template, session, mode);

  // Initialize with AI's opening message
  useEffect(() => {
    const openingMessage: PsychedelicChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: generateOpeningMessage(session, mode),
      timestamp: new Date().toISOString(),
    };
    setMessages([openingMessage]);
  }, [session, mode]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: PsychedelicChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      // Build conversation history for API
      const conversationHistory = [...messages, userMessage].map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Call OpenRouter API
      const response = await generateOpenRouterResponse(conversationHistory, undefined, {
        systemPrompt,
        model: 'x-ai/grok-4.1-fast',
        maxTokens: 800,
        temperature: 0.7,
      });

      if (!response.success || !response.text) {
        setError(response.error || 'Failed to get response');
        return;
      }

      const assistantMessage: PsychedelicChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: response.text,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      setError('Failed to get response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSkip = () => {
    onFinish([], true);
  };

  const handleFinishWithChat = () => {
    onFinish(messages, false);
  };

  const modeLabel = mode === 'prep' ? 'Preparation' : 'Integration';
  const modeColor = mode === 'prep' ? 'cyan' : 'teal';

  return (
    <div className="fixed inset-0 bg-neutral-950 z-50 flex flex-col">
      {/* Header */}
      <div className={`border-b border-${modeColor}-500/30 bg-slate-900/60 px-4 sm:px-8 py-4 flex justify-between items-center`}>
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-100">
            {modeLabel} Conversation
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Explore what's alive for you • Skip anytime • This is optional
          </p>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="text-slate-400 hover:text-slate-200 transition p-2 hover:bg-slate-800 rounded-lg"
            aria-label="Go back"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 pb-32">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3 sm:p-4 ${
                  message.role === 'user'
                    ? `bg-${modeColor}-500/20 border border-${modeColor}-500/30 text-slate-100`
                    : 'bg-slate-900/60 border border-slate-700/50 text-slate-200'
                }`}
              >
                <p className="text-sm sm:text-base whitespace-pre-wrap">{message.content}</p>
                <span className="text-xs text-slate-500 mt-2 block">
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-900/60 border border-slate-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area (Fixed at Bottom) */}
      <div className="border-t border-slate-700/50 bg-slate-900/80 backdrop-blur-sm p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-3">
          {/* Textarea */}
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share what's on your mind... (Enter to send, Shift+Enter for new line)"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none min-h-[80px]"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className={`absolute bottom-3 right-3 p-2 rounded-lg transition ${
                input.trim() && !isLoading
                  ? `bg-${modeColor}-500 hover:bg-${modeColor}-600 text-white`
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
              }`}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={handleSkip}
              className="text-sm text-slate-400 hover:text-slate-300 transition underline"
              aria-label="Skip chat and finish"
            >
              Skip Chat
            </button>

            <button
              onClick={handleFinishWithChat}
              disabled={messages.length <= 1}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition ${
                messages.length > 1
                  ? `bg-${modeColor}-500 hover:bg-${modeColor}-600 text-white`
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
              }`}
              aria-label="Finish and save conversation"
            >
              <span>Finish</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <p className="text-xs text-slate-500 text-center">
            You can continue to chat or finish whenever you're ready
          </p>
        </div>
      </div>
    </div>
  );
}
