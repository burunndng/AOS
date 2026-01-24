/**
 * AXIS Bridge
 * Context package for AI conversations (copy to clipboard)
 */

import React, { useState } from 'react';
import { ChevronLeft, Copy, Check } from 'lucide-react';
import type { AXISSession } from '../../../../types';
import { useAXISAnchor } from '../hooks/useAXISAnchor';

interface AXISBridgeProps {
  session: AXISSession;
  onComplete: () => void;
  onBack: () => void;
}

export default function AXISBridge({ session, onComplete, onBack }: AXISBridgeProps) {
  const [copied, setCopied] = useState(false);
  const { anchor } = useAXISAnchor();

  const contextText = `=== SESSION CONTEXT ===

WHO I AM:
${anchor?.content || 'I am a thoughtful person exploring my growth and patterns.'}

THIS SESSION:
${session.title}

MY INTENTION:
${session.intention}

${session.successCriteria ? `SUCCESS CRITERIA:\n${session.successCriteria}\n` : ''}
Please help me stay focused on this intention.

=== END CONTEXT ===`;

  const handleCopy = () => {
    navigator.clipboard.writeText(contextText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-300 transition-colors mb-4"
        >
          <ChevronLeft size={18} />
          <span className="text-sm">Back</span>
        </button>
        <h2 className="text-2xl font-serif text-amber-50 mb-2">Context Package</h2>
        <p className="text-slate-400 text-sm">Copy this into your AI conversation</p>
      </div>

      {/* Context Box */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 font-mono text-sm text-slate-300 whitespace-pre-wrap break-words overflow-auto max-h-64">
        {contextText}
      </div>

      {/* Copy Button */}
      <button
        onClick={handleCopy}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-amber-600 text-amber-50 rounded-lg hover:bg-amber-500 transition-colors font-medium"
      >
        {copied ? (
          <>
            <Check size={18} />
            Copied to Clipboard
          </>
        ) : (
          <>
            <Copy size={18} />
            Copy to Clipboard
          </>
        )}
      </button>

      {/* Instructions */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-lg p-4">
        <p className="text-sm text-slate-300 leading-relaxed">
          When you're done with your conversation, return here and click "I'm Done — Ready to Reflect" to capture what mattered.
        </p>
      </div>

      {/* Continue Button */}
      <button
        onClick={onComplete}
        className="w-full px-4 py-3 bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors font-medium"
      >
        I'm Done — Ready to Reflect
      </button>
    </div>
  );
}
