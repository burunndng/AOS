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

${contextData?.aiFollowUpQuestion ? `
## One More Thing
**Q:** ${contextData.aiFollowUpQuestion}
**A:** ${contextData.aiFollowUpAnswer}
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
    <div className="space-y-8 max-w-3xl mx-auto pt-4 animate-in fade-in duration-500">
      {/* Header - Oracle Sealed Message */}
      <div className="pb-6 border-b border-amber-900/30">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-300 transition-colors mb-6 group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to framing</span>
        </button>
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-br from-amber-500/20 to-indigo-500/10 rounded-xl border border-amber-500/30">
            <Sparkles size={24} className="text-amber-400" />
          </div>
          <div>
            <h2 className="text-4xl font-serif text-amber-50">Your Context Package</h2>
            <p className="text-sm text-amber-400/70 mt-1">Prepared for objective thinking</p>
          </div>
        </div>
        <p className="text-slate-400 text-base leading-relaxed">
          This prompt primes the AI to handle your topic with <strong className="text-slate-300">professional objectivity</strong>, <strong className="text-slate-300">paced questions</strong>, and <strong className="text-slate-300">no platitudes</strong>. It knows your context and will meet you where you are.
        </p>
      </div>

      {/* Context Box - Premium Sealed Document */}
      <div className="relative">
        {/* Decorative elements */}
        <div className="absolute -top-2 -left-2 w-16 h-16 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full blur-xl" />
        <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-gradient-to-tl from-indigo-500/10 to-transparent rounded-full blur-xl" />

        <div className="relative group">
          {/* Glow effect on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-amber-500/10 to-indigo-500/5 rounded-xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Main code block */}
          <div
            onClick={handleCopy}
            className="relative bg-gradient-to-br from-slate-950 to-slate-900 border-2 border-slate-800 group-hover:border-amber-500/30 rounded-xl p-6 font-mono text-xs text-slate-300 whitespace-pre-wrap break-words overflow-auto max-h-[500px] shadow-2xl shadow-black/40 cursor-pointer transition-all duration-300 scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-700"
          >
            {/* Decorative corner accents */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-500/20 rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-500/20 rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-500/20 rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-500/20 rounded-br-xl" />

            <div className="leading-relaxed">
              {contextText}
            </div>
          </div>
        </div>
      </div>

      {/* Copy Button - Premium CTA */}
      <button
        onClick={handleCopy}
        className={`
          w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-serif text-lg transition-all transform shadow-xl
          ${copied
            ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-emerald-900/40 scale-[0.98]'
            : 'bg-gradient-to-r from-amber-600 to-amber-500 text-amber-50 hover:from-amber-500 hover:to-amber-400 shadow-amber-900/40 hover:shadow-2xl hover:shadow-amber-900/50 hover:scale-[1.02] active:scale-[0.99]'}
        `}
      >
        {copied ? (
          <>
            <Check size={20} className="animate-in zoom-in" />
            <span>Context Copied to Clipboard</span>
          </>
        ) : (
          <>
            <Copy size={20} />
            <span>Copy Context Package</span>
          </>
        )}
      </button>

      {/* Instructions - Oracle Guidance */}
      <div className="py-6 border-t border-amber-900/20 space-y-6">
        <div className="flex gap-4 p-5 bg-gradient-to-br from-slate-900/50 to-slate-800/30 rounded-xl border border-amber-500/10">
          <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0 animate-pulse" />
          <div className="space-y-2">
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              Paste this into <strong className="text-amber-400">ChatGPT</strong> or <strong className="text-indigo-400">Claude</strong>
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Once you've had your conversation, come back here to capture and integrate the insight. The AI is primed for your context—no need to explain from scratch.
            </p>
          </div>
        </div>

        {/* Continue Button - Secondary Style */}
        <div className="flex justify-end">
          <button
            onClick={onComplete}
            className="group px-6 py-3 bg-slate-800/50 text-slate-200 border-2 border-slate-700 hover:border-amber-500/50 rounded-xl hover:bg-slate-800 hover:text-amber-50 transition-all font-serif flex items-center gap-3"
          >
            <span>I'm Done — Ready to Reflect</span>
            <span className="text-slate-500 group-hover:text-amber-400 transition-colors group-hover:translate-x-1 transform">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
