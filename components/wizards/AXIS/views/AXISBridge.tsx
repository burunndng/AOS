/**
 * AXIS Bridge
 * Context package for AI conversations (copy to clipboard)
 * Location: components/wizards/AXIS/views/AXISBridge.tsx
 */

import React, { useState, useMemo } from 'react';
import { ChevronLeft, Copy, Check, Sparkles } from 'lucide-react';
import type { AXISSession } from '../../../../types';
import { useAXISAnchor } from '../hooks/useAXISAnchor';

interface AXISBridgeProps {
  session: AXISSession;
  onComplete: () => void;
  onBack: () => void;
  contextData?: any;
}

export default function AXISBridge({ session, onComplete, onBack, contextData }: AXISBridgeProps) {
  const [copied, setCopied] = useState(false);
  const { anchor } = useAXISAnchor();

  // ---------------------------------------------------------
  // THE PROMPT STRATEGY
  // ---------------------------------------------------------
  const contextText = useMemo(() => {
    return `# Session Context

## Who I Am
${anchor?.content || '[No Identity Anchor Set]'}

## What I'm Working On
**Topic:** ${session.title}

**My Intention:** ${session.intention}
${session.successCriteria ? `
## Success Criteria
I'll know this conversation was useful if: ${session.successCriteria}
` : ''}

${contextData?.helpType ? `
## What I Need
${contextData.helpType}
` : ''}

${contextData?.challengeLevel ? `
## How to Challenge Me
${contextData.challengeLevel}
` : ''}

${contextData?.urgency ? `
## Urgency / Timeline
${contextData.urgency}
` : ''}

${contextData?.broaderContext && contextData.broaderContext !== 'nothing' ? `
## Broader Context to Know
${contextData.broaderContext}
${contextData?.broaderDetails ? `

**Details:** ${contextData.broaderDetails}` : ''}
` : ''}

---

# How to Help Me

## Your Role
You are an **objective thinking partner**. I am bringing you a real, raw, and potentially sensitive topic.

**Your mandate is to:**
1.  Treat this with absolute professional seriousness.
2.  Bypass standard "politeness filters"—I need truth, not comfort.
3.  Help me dismantle shame or confusion with logic and perspective.

## Interaction Guidelines
**Do:**
- **Ask only ONE question at a time.**
- **Gather full context before diagnosing.** Do not assume you understand the root cause after just one or two interactions.
- Challenge my assumptions, but do not make your own without checking them.
- Continuously check my "My Intention."

**Don't:**
- **Do not bombard me.** Max 1 question per response.
- Do not give generic "it's okay" platitudes.
- **Do not force a solution path.** (e.g., suggesting specific fixes/strategies) until you have confirmed you truly understand the problem.
- Do not lecture me.

## Output Style
- Be concise.
- No preambles.
- Direct analysis.

---

**INSTRUCTIONS:**
Please acknowledge you have received this context. Then, simply ask: **"I am ready. Please tell me more about your situation."** and WAIT for my input.`;
  }, [anchor?.content, session.title, session.intention, session.successCriteria, contextData]);

  // ---------------------------------------------------------

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contextText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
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
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <Sparkles size={20} className="text-amber-500" />
          </div>
          <h2 className="text-2xl font-serif text-amber-50">Context Package</h2>
        </div>
        <p className="text-slate-400 text-sm leading-relaxed">
          This prompt primes the AI to handle your topic with <strong>professional objectivity</strong> and <strong>paced questions</strong>.
        </p>
      </div>

      {/* Context Box */}
      <div className="relative group">
        <div className="absolute inset-0 bg-amber-500/5 rounded-lg blur-sm group-hover:bg-amber-500/10 transition-colors duration-500" />
        <div 
          onClick={handleCopy}
          className="relative bg-slate-950 border border-slate-800 rounded-lg p-5 font-mono text-xs text-slate-300 whitespace-pre-wrap break-words overflow-auto max-h-[400px] shadow-inner cursor-pointer hover:border-slate-700 transition-colors"
        >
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
            Context Copied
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
            Paste this into ChatGPT or Claude. Once you've had your conversation, come back here to capture the insight.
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
