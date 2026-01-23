/**
 * Schema Reflection Wizard - Chat Step
 * Interactive AI exploration of schema analysis results
 */

import React, { useState, useRef, useEffect } from 'react';
import { SchemaDefinition } from './schemaContent';
import { AIAnalysisResult, ChatMessage } from '../../../services/schemaReflectionService';
import { Send, Loader } from 'lucide-react';

interface SchemaChatProps {
  schema: SchemaDefinition;
  analysis: AIAnalysisResult;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

export default function SchemaChat({
  schema,
  analysis,
  messages,
  onSendMessage,
  isLoading
}: SchemaChatProps) {
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (chatInput.trim() && !isLoading) {
      onSendMessage(chatInput);
      setChatInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSend();
    }
  };

  // Determine if we should show suggested questions (only at start)
  const showSuggestions = messages.length === 1;

  // Get suggested questions from the last AI message
  const getRelevantSuggestions = (): string[] => {
    if (messages.length > 1) {
      return [];
    }
    return [
      'When did this pattern start?',
      'How can I work with this pattern?',
      'What are my next steps?'
    ];
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-serif text-amber-50 mb-2">
          Explore {schema.plain_name}
        </h3>
        <p className="text-slate-400 text-sm">
          Let's dive deeper into your responses. Ask anything about what emerged in the analysis.
        </p>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-slate-900/30 border border-slate-700 rounded-lg p-4 space-y-4 max-h-96 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <p className="text-sm">Start by asking about your patterns, themes, or what you'd like to understand better.</p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-amber-600 text-amber-50'
                      : 'bg-slate-800 border border-slate-700 text-slate-200'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 flex items-center gap-2">
                  <Loader className="animate-spin text-amber-400" size={16} />
                  <span className="text-sm text-slate-400">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* Chat Input */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your pattern, themes, or what to do next..."
            className="flex-1 px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !chatInput.trim()}
            className="px-4 py-3 bg-amber-600 text-amber-50 rounded-lg hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            <Send size={18} />
          </button>
        </div>

        {/* Suggested Questions (shown at start) - Click to send */}
        {showSuggestions && (
          <div className="flex flex-wrap gap-2">
            {getRelevantSuggestions().map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => {
                  onSendMessage(suggestion);
                }}
                disabled={isLoading}
                className="text-xs px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-slate-400 hover:text-amber-300 hover:border-amber-700/50 hover:bg-slate-700/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Character hint */}
        <div className="text-xs text-slate-500 text-center">
          Press Enter to send. This conversation is private to you.
        </div>
      </div>
    </div>
  );
}
