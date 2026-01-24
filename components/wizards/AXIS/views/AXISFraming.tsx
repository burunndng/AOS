/**
 * AXIS Framing - AI Conversation Prompt Generator
 * Create precise prompts for AI analysis conversations
 *
 * Design: Purple/Violet theme - Shadow Tools integration
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import SacredHexagon from '../../../icons/SacredHexagon';

const MAX_TOPIC_LENGTH = 100;
const MAX_PROMPT_LENGTH = 800;
const MAX_CONTEXT_LENGTH = 300;
const DRAFT_STORAGE_KEY = 'aura-AXIS-prompt-draft';

interface AXISFramingProps {
  onComplete: (topic: string, prompt: string, context?: string) => void;
  onBack: () => void;
}

export default function AXISFraming({ onComplete, onBack }: AXISFramingProps) {
  const [topic, setTopic] = useState('');
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');

  // Load draft on mount
  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      try {
        const draft = JSON.parse(raw);
        setTopic(draft.topic || '');
        setPrompt(draft.prompt || '');
        setContext(draft.context || '');
      } catch (e) {
        console.error('[AXIS] Failed to load prompt draft:', e);
      }
    }
  }, []);

  // Save draft on change
  useEffect(() => {
    if (topic || prompt || context) {
      const draft = { topic, prompt, context };
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch (e) {
        console.error('[AXIS] Failed to save prompt draft:', e);
      }
    }
  }, [topic, prompt, context]);

  const canContinue = topic.trim().length > 0 && prompt.trim().length > 0;

  const handleContinue = () => {
    if (canContinue) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      onComplete(topic.trim(), prompt.trim(), context.trim() || undefined);
    }
  };

  return (
    <div className="space-y-10 max-w-3xl">
      {/* Header */}
      <div className="space-y-6 pb-8 border-b border-purple-400/10 relative">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-purple-300/70 hover:text-purple-300 transition-colors duration-300 group"
        >
          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back</span>
        </button>

        <div className="relative">
          <SacredHexagon className="absolute top-0 right-0 -translate-y-1 translate-x-2 opacity-80" />
          <h2 className="text-5xl font-serif text-neutral-50 mb-4 leading-tight">
            Generate AI Prompt
          </h2>
          <p className="text-neutral-300 text-base leading-relaxed max-w-2xl font-normal">
            Craft a precise prompt to guide AI analysis conversations. Clear framing enables deeper insights.
          </p>
        </div>
      </div>

      {/* Topic */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-purple-400 font-serif text-2xl font-medium">I.</span>
          <label className="text-lg font-serif text-neutral-50 font-medium">What's the main topic?</label>
          <span className="text-xs text-neutral-500 ml-auto">{topic.length} / {MAX_TOPIC_LENGTH}</span>
        </div>
        <p className="text-xs text-neutral-400 font-normal">Brief subject for analysis</p>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value.slice(0, MAX_TOPIC_LENGTH))}
          placeholder="e.g., Fear of commitment in relationships"
          className="w-full px-4 py-3.5 bg-neutral-900/40 border border-purple-400/20 rounded-xl text-neutral-50 placeholder-neutral-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all duration-300 text-base font-normal"
        />
      </div>

      {/* Prompt */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-purple-400 font-serif text-2xl font-medium">II.</span>
          <label className="text-lg font-serif text-neutral-50 font-medium">Write your prompt</label>
          <span className="text-xs text-neutral-500 ml-auto">{prompt.length} / {MAX_PROMPT_LENGTH}</span>
        </div>
        <p className="text-xs text-neutral-400 font-normal">
          Detailed instruction for the AI. Include what you want to explore, analyze, or understand.
        </p>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value.slice(0, MAX_PROMPT_LENGTH))}
          placeholder="e.g., Analyze the psychological roots of my fear of commitment. What patterns from childhood might be contributing? What beliefs am I holding that keep me stuck?"
          rows={6}
          className="w-full px-4 py-3.5 bg-neutral-900/40 border border-purple-400/20 rounded-xl text-neutral-50 placeholder-neutral-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all duration-300 text-base font-normal resize-none"
        />
      </div>

      {/* Context (Optional) */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-purple-300/60 font-serif text-2xl font-medium">III.</span>
          <label className="text-lg font-serif text-neutral-300 font-medium">Additional context (optional)</label>
          <span className="text-xs text-neutral-500 ml-auto">{context.length} / {MAX_CONTEXT_LENGTH}</span>
        </div>
        <p className="text-xs text-neutral-400 font-normal">
          Any background information that helps the AI understand your situation
        </p>
        <textarea
          value={context}
          onChange={(e) => setContext(e.target.value.slice(0, MAX_CONTEXT_LENGTH))}
          placeholder="e.g., I've been in multiple relationships that ended because I withdrew emotionally..."
          rows={3}
          className="w-full px-4 py-3.5 bg-neutral-900/30 border border-purple-400/10 rounded-xl text-neutral-100 placeholder-neutral-500 focus:border-purple-400/40 focus:ring-2 focus:ring-purple-400/15 outline-none transition-all duration-300 text-base font-normal resize-none"
        />
      </div>

      {/* Continue Button */}
      <div className="pt-6">
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`
            w-full px-6 py-4 rounded-xl font-serif text-lg transition-all transform
            ${canContinue
              ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-purple-50 hover:from-purple-500 hover:to-purple-400 shadow-lg shadow-purple-900/30 hover:shadow-xl hover:shadow-purple-900/40 hover:scale-[1.02] active:scale-[0.99]'
              : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'
            }
          `}
        >
          {canContinue ? 'Generate Analysis →' : 'Complete required fields above'}
        </button>
      </div>
    </div>
  );
}
