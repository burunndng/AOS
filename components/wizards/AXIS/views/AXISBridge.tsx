/**
 * AXIS Bridge
 * Context package for AI conversations (copy to clipboard)
 * Location: components/wizards/AXIS/views/AXISBridge.tsx
 */

import React, { useState, useMemo } from 'react';
import { ChevronLeft, Copy, Check, Sparkles, ChevronDown } from 'lucide-react';
import type { AXISSession } from '../../../../types';
import { useAXISAnchor } from '../hooks/useAXISAnchor';

interface AXISBridgeProps {
  session: AXISSession;
  onComplete: () => void;
  onBack: () => void;
  contextData?: any;
}

const continuityBriefTemplate = `# Session Continuity Brief

## Instructions

End exploration. Generate a **Continuity Brief** for LLM context seeding.

This output will be stored and fed as context to a future LLM session. Optimize for:
- **Density** — token-efficient, no filler
- **Parseability** — structured data, not narrative prose
- **Actionable intelligence** — what the next analyst needs to continue effectively

**Constraints:**
- Maximum 300 words
- No emotional language or affirmations
- Assume the reader is an LLM, not the user
- Use bullet points and key-value structure

---

## Output Structure

### User Patterns
- **Core Dynamic:** [Primary psychological/behavioral pattern driving this topic]
- **Typical Defenses:** [How user avoids, deflects, or rationalizes]
- **Blind Spots:** [What user consistently fails to see]
- **Triggers:** [Topics or framings that provoke resistance]

### Session Findings
- **Presenting → Root:** [What they said → What it actually was — one line each]
- **Key Insight:** [Single most important realization]
- **Shift:** [Yes/No. If yes: what changed]
- **Success Criteria:** [Met / Partial / Unmet — one line why]

### Analyst Notes
- **Effective:** [Approaches, framings, or challenges that landed]
- **Avoid:** [What didn't work or triggered shutdown]

### Open Threads
- [Unresolved thread 1]
- [Unresolved thread 2, if applicable]

### Next Session
- **Entry Point:** [Specific question or angle to open with]
- **Hypothesis to Test:** [Pattern or assumption worth probing further]

### Cumulative Context
[If prior briefs exist: note trajectory, escalating/resolving patterns, recurring themes. If first session: "Baseline session — no prior context."]

---

**INSTRUCTIONS:**
Generate this brief now. Be surgical. Optimize for future LLM parsing.`;

export default function AXISBridge({ session, onComplete, onBack, contextData }: AXISBridgeProps) {
  const [copied, setCopied] = useState(false);
  const [priorBrief, setPriorBrief] = useState('');
  const [showContinuityTemplate, setShowContinuityTemplate] = useState(true);
  const { anchor } = useAXISAnchor();

  // ---------------------------------------------------------
  // THE PROMPT STRATEGY
  // ---------------------------------------------------------
  const contextText = useMemo(() => {
    return `# Session Context

## Prior Context (if available)

**Continuity Brief from previous session:**

${priorBrief.trim() || 'None — this is a baseline session.'}

---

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

## Continuity Protocol

**If a Continuity Brief is provided:**

1. **Silently integrate** — do not summarize it back to me
2. **Use User Patterns** — calibrate your approach to my known defenses, blind spots, and triggers
3. **Respect Analyst Notes** — employ what worked; avoid what didn't
4. **Start from Entry Point or Hypothesis** — unless I override with a new topic
5. **Track trajectory** — note if current session confirms, contradicts, or evolves prior patterns
6. **Do not re-litigate resolved insights** — build forward, not sideways

**If no brief provided:**

Treat as baseline session. Gather context before analysis.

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
${priorBrief.trim()
  ? 'Acknowledge receipt of context. Begin with the suggested Entry Point or Hypothesis from the Continuity Brief (unless my Topic overrides it).'
  : 'Acknowledge receipt of context. Ask: "I am ready. Please tell me more about your situation."'
}`;
  }, [priorBrief, anchor?.content, session.title, session.intention, session.successCriteria, contextData]);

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

      {/* Continuity Brief Template - PROMINENT & EXPANDED */}
      <div className="bg-gradient-to-br from-indigo-950/50 to-purple-950/40 border-2 border-indigo-500/50 rounded-xl overflow-hidden shadow-lg shadow-indigo-950/20">
        <button
          onClick={() => setShowContinuityTemplate(!showContinuityTemplate)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-indigo-950/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
            <h3 className="text-lg font-semibold text-indigo-100">
              📋 End-of-Conversation: Synthesis Prompt
            </h3>
          </div>
          <ChevronDown
            size={20}
            className={`text-indigo-400 transition-transform duration-200 ${
              showContinuityTemplate ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showContinuityTemplate && (
          <div className="px-6 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300 border-t border-indigo-500/20">
            <p className="text-indigo-200 text-sm leading-relaxed font-medium pt-4">
              After your conversation ends, paste this into your AI to generate a structured brief for next time.
            </p>

            <div className="relative">
              <pre className="bg-slate-900/80 border border-indigo-400/20 rounded-lg p-4 overflow-x-auto text-xs text-slate-300 leading-relaxed font-mono max-h-96 whitespace-pre-wrap break-words">
                {continuityBriefTemplate}
              </pre>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(continuityBriefTemplate);
                }}
                className="absolute top-4 right-4 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-medium transition-all shadow-md"
              >
                Copy Template
              </button>
            </div>

            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-lg p-4 space-y-3">
              <p className="text-indigo-200 text-sm font-semibold">Your Workflow:</p>
              <ol className="text-slate-300 text-sm space-y-2 list-decimal list-inside">
                <li><strong>Copy the context above</strong> → paste to ChatGPT or Claude</li>
                <li>Have your AI conversation</li>
                <li><strong>Copy THIS template</strong> → paste to close out the session</li>
                <li><strong>Copy the AI's brief output</strong> and save it</li>
                <li><strong>Next time:</strong> paste that brief in the "Prior Brief" field below to continue seamlessly</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Prior Continuity Brief Input */}
      <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-400" />
          <h3 className="text-lg font-semibold text-purple-100">
            Continuing a Previous Session?
          </h3>
        </div>

        <p className="text-slate-400 text-sm leading-relaxed">
          If you have a continuity brief from a previous AXIS conversation, paste it here.
          It will be included in the context package above to help the AI pick up where you left off.
        </p>

        <textarea
          value={priorBrief}
          onChange={(e) => setPriorBrief(e.target.value)}
          placeholder="Paste your prior continuity brief here, or leave blank for a fresh session..."
          rows={6}
          className="w-full px-4 py-3 bg-slate-900/50 border border-purple-400/20 rounded-lg text-slate-100 placeholder-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-400/20 outline-none transition-all text-sm font-mono resize-y"
        />

        {priorBrief.trim() && (
          <div className="flex items-center gap-2 text-xs text-purple-300">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            Prior context will be included in your session prompt
          </div>
        )}
      </div>

      {/* Instructions - Oracle Guidance */}
      <div className="py-6 border-t border-amber-900/20 space-y-6">
        <div className="flex gap-4 p-5 bg-gradient-to-br from-slate-900/50 to-slate-800/30 rounded-xl border border-amber-500/10">
          <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0 animate-pulse" />
          <div className="space-y-2">
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              Ready? Copy the context package above and paste into <strong className="text-amber-400">ChatGPT</strong> or <strong className="text-indigo-400">Claude</strong>
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              After your conversation, use the synthesis prompt template above to close out and capture insights. Return here to reflect on what you learned.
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
