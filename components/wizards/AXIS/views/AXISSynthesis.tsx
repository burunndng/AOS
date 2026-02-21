import React, { useEffect, useState } from 'react';
import { AXISSession, AXISAnchor, AXISConversationMessage, AXISSynthesisBrief } from '../../../../types';
import { generateSynthesisBrief, saveSessionToSupabase } from '../../../../services/AXISService';

interface AXISSynthesisProps {
  session: AXISSession;
  anchor: AXISAnchor;
  conversationHistory: AXISConversationMessage[];
  userId: string;
  onComplete: (brief: AXISSynthesisBrief) => void;
}

export default function AXISSynthesis({
  session,
  anchor,
  conversationHistory,
  userId,
  onComplete,
}: AXISSynthesisProps) {
  const [brief, setBrief] = useState<AXISSynthesisBrief | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const handleRetry = () => {
    setError(false);
    setLoading(true);
    setRetryCount(c => c + 1);
  };

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        const generated = await generateSynthesisBrief(
          conversationHistory,
          session.intention,
          anchor,
          session.successCriteria
        );
        if (cancelled) return;

        const updatedSession: AXISSession = {
          ...session,
          synthesisBrief: generated,
          status: 'closed',
          closedAt: new Date().toISOString(),
        };

        await saveSessionToSupabase(updatedSession, userId);
        if (cancelled) return;

        setBrief(generated);
      } catch (err) {
        console.error('[AXISSynthesis] Error generating synthesis:', err);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => { cancelled = true; };
    // Use stable primitive deps — session/anchor are objects that get recreated each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id, anchor.content, conversationHistory, userId, retryCount]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Generating session synthesis…</p>
      </div>
    );
  }

  if (error || !brief) {
    return (
      <div className="flex flex-col items-center gap-6 py-12 px-4">
        <p className="text-slate-300 text-center text-sm">
          Synthesis generation failed. Your session data is preserved.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleRetry}
            className="px-6 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-sm transition-colors"
          >
            Retry Synthesis
          </button>
          <button
            onClick={() => onComplete({
              mainInsight: '',
              unresolvedThreads: [],
              followUpQuestions: [],
              growthEdge: '',
              generatedAt: new Date().toISOString(),
            })}
            className="px-6 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm transition-colors"
          >
            Skip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 py-6 max-w-2xl mx-auto">
      <h2 className="text-lg font-serif text-purple-300 text-center">Session Synthesis</h2>

      {/* Main Insight */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xs uppercase tracking-widest text-slate-500">Main Insight</h3>
        <p className="text-slate-100 text-base sm:text-lg font-semibold leading-snug">
          {brief.mainInsight}
        </p>
      </div>

      {/* Open Threads */}
      {brief.unresolvedThreads.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs uppercase tracking-widest text-slate-500">Open Threads</h3>
          <ul className="flex flex-col gap-1.5 list-disc list-inside">
            {brief.unresolvedThreads.map((thread, i) => (
              <li key={i} className="text-slate-300 text-sm">
                {thread}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next Time */}
      {brief.followUpQuestions.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs uppercase tracking-widest text-slate-500">Next Time</h3>
          <ul className="flex flex-col gap-1.5">
            {brief.followUpQuestions.map((q, i) => (
              <li key={i} className="text-slate-400 text-sm italic">
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Growth Edge */}
      {brief.growthEdge && (
        <div className="rounded-lg border border-purple-700/50 bg-purple-950/40 px-4 py-3">
          <h3 className="text-xs uppercase tracking-widest text-purple-400 mb-1.5">Growth Edge</h3>
          <p className="text-purple-200 text-sm">{brief.growthEdge}</p>
        </div>
      )}

      {/* Complete button */}
      <div className="pt-2 flex justify-center">
        <button
          onClick={() => onComplete(brief)}
          className="px-8 py-2.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-white text-sm font-medium transition-colors"
        >
          Complete Session
        </button>
      </div>
    </div>
  );
}
