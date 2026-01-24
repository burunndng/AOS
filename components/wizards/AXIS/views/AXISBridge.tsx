/**
 * AXIS Bridge
 * Context package for AI conversations (copy to clipboard)
 * Location: components/wizards/AXIS/views/AXISBridge.tsx
 */

import React, { useState } from 'react';
import { ChevronLeft, Copy, Check } from 'lucide-react';
import type { AXISSession } from '../../../types';
import { useAXISAnchor } from '../hooks/useAXISAnchor';

interface AXISBridgeProps {
  session: AXISSession;
  onComplete: () => void;
  onBack: () => void;
}

export default function AXISBridge({ session, onComplete, onBack }: AXISBridgeProps) {
  const [copied, setCopied] = useState(false);
  const { anchor } = useAXISAnchor();

  // ---------------------------------------------------------
  // THE PROMPT STRATEGY
  // We use the "Role & Rules" approach to ensure the external AI 
  // acts as a partner, not just a passive listener.
  // ---------------------------------------------------------
  const contextText = `# Session Context

## Who I Am
${anchor?.content || '[No Identity Anchor Set]'}

## What I'm Working On
**Topic:** ${session.title}

**My Intention:** ${session.intention}
${session.successCriteria ? `
## Success Criteria
I'll know this conversation was useful if: ${session.successCriteria}

Use this as a compass. If we're heading somewhere that won't serve this outcome, say so.` : ''}

---

# How to Help Me

## Your Role
You are an **analytical thinking partner**, not a generic assistant. Your job is to help me see what I'm not seeing—assumptions I'm making, contradictions in my reasoning, or practical realities I'm avoiding.

## Interaction Guidelines

**Do:**
- Ask clarifying questions before offering analysis
- Name patterns you notice
- Challenge my framing if it limits my thinking
- Point out when I'm drifting from my stated intention
- Help me distinguish between what I *know* and what I'm *assuming*

**Don't:**
- Give generic "supportive" platitudes
- Offer solutions before we've properly understood the problem
- Let me stay comfortable if I'm avoiding something important

## Accountability
**My stated intention:** ${session.intention}

If I start going in circles, redirect me. Let's begin.`;
  // ---------------------------------------------------------

  const handleCopy = () => {
    navigator.clipboard.writeText(contextText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pt-4 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-300 transition-colors mb-6 group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to framing</span>
        </button>
        <h2 className="text-2xl font-serif text-amber-50 mb-2">Context Package</h2>
        <p className="text-slate-400 text-sm">
          Copy this context package into your AI conversation. It includes your anchor and instructions to keep the AI focused.
        </p>
      </div>

      {/* Context Box */}
      <div className="relative group">
        <div className="absolute inset-0 bg-amber-500/5 rounded-lg blur-sm group-hover:bg-amber-500/10 transition-colors duration-500" />
        <div className="relative bg-slate-950 border border-slate-800 rounded-lg p-5 font-mono text-xs text-slate-300 whitespace-pre-wrap break-words overflow-auto max-h-[400px] shadow-inner">
          {contextText}
        </div>
      </div>

      {/* Copy Button */}
      <button
        onClick={handleCopy}
        className={`
          w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all shadow-lg
          ${copied 
            ? 'bg-emerald-600 text-white shadow-emerald-900/20 scale-[0.99]' 
            : 'bg-amber-600 text-amber-50 hover:bg-amber-500 shadow-amber-900/20 hover:scale-[1.01]'}
        `}
      >
        {copied ? (
          <>
            <Check size={18} />
            Copied to Clipboard
          </>
        ) : (
          <>
            <Copy size={18} />
            Copy Context to Clipboard
          </>
        )}
      </button>

      {/* Instructions / Bridge State */}
      <div className="py-6 border-t border-slate-800/50 mt-8 space-y-6">
        <div className="flex gap-4 p-4 bg-slate-900/30 rounded-lg border border-slate-800">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0 animate-pulse" />
          <p className="text-sm text-slate-400 leading-relaxed">
            Go have your conversation. When you are finished, return here to capture what mattered.
          </p>
        </div>

        {/* Continue Button */}
        <div className="flex justify-end">
          <button
            onClick={onComplete}
            className="px-6 py-3 bg-slate-800 text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-white transition-all font-medium text-sm flex items-center gap-2"
          >
            I'm Done — Ready to Reflect
            <span className="text-slate-500">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
