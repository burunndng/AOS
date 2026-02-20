import React, { useState, useEffect, useRef } from 'react';
import { CoherenceAuditSession, CoherenceAuditMessage, IntegratedInsight } from '../../types.ts';
import { X, Send, ChevronDown, ChevronUp } from 'lucide-react';
import VesicaSacraIcon from '../../components/visualizations/SacredGeometryIcons/VesicaSacraIcon';
import * as aiService from '../../services/aiService.ts';
import { supabase } from '../../services/supabaseClient.ts';

interface CoherenceAuditWizardProps {
  onClose: () => void;
  onSave: (session: CoherenceAuditSession) => void;
  draft?: CoherenceAuditSession;
  setDraft?: (s: CoherenceAuditSession) => void;
  userId?: string;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed?: (id: string, type: string, sessionId: string) => void;
}

const INITIAL_MESSAGE = `Hi, I'm here to help you explore the coherence in your life — the alignment between the values you say matter most and where you actually invest your time and energy.

This isn't about judgment. Sometimes we discover we've been loyal to things we didn't consciously choose. The question is: does what you're loyal to still deserve your loyalty?

To start: **What do you most value in life?** What matters most to you?`;

export default function CoherenceAuditWizard({
  onClose,
  onSave,
  draft,
  setDraft,
  userId,
  insightContext,
  markInsightAsAddressed,
}: CoherenceAuditWizardProps) {
  const [session, setSession] = useState<CoherenceAuditSession>(
    draft || {
      id: `coherence-audit-${Date.now()}`,
      wizardType: 'Coherence Audit',
      date: new Date().toISOString(),
      userId: userId || '',
      sessionData: {},
      startedAt: new Date(),
      conversation: [{ role: 'bot', text: INITIAL_MESSAGE, timestamp: new Date().toISOString() }],
      espousedValues: [],
      behavioralFindings: [],
      loyaltyObjects: [],
      linkedInsightId: insightContext?.id,
    }
  );

  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showBehavioralPanel, setShowBehavioralPanel] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.conversation]);

  useEffect(() => {
    if (draft) setSession(draft);
  }, [draft]);

  useEffect(() => {
    if (session.espousedValues.length >= 2 && !session.behavioralFindings.length && userId) {
      fetchBehavioralFindings();
    }
  }, [session.espousedValues, userId]);

  const addMessage = (role: 'user' | 'bot', text: string) => {
    const message: CoherenceAuditMessage = {
      role,
      text,
      timestamp: new Date().toISOString(),
    };
    setSession((prev) => ({
      ...prev,
      conversation: [...prev.conversation, message],
    }));
  };

  const fetchBehavioralFindings = async () => {
    if (!userId) return;

    // Guard against anonymous users
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(userId)) {
      setSession((prev) => ({
        ...prev,
        behavioralFindings: ['(Anonymous user: session history not available)'],
      }));
      return;
    }

    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from('wizard_sessions')
        .select('type, completed_at, created_at')
        .eq('user_id', userId)
        .not('completed_at', 'is', null)
        .gte('created_at', thirtyDaysAgo)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      // Extract behavioral patterns from session types
      const findings: string[] = [];
      const typeCounts: Record<string, number> = {};

      data?.forEach((s) => {
        if (s.type) {
          typeCounts[s.type] = (typeCounts[s.type] || 0) + 1;
        }
      });

      Object.entries(typeCounts).forEach(([type, count]) => {
        findings.push(`${count} session(s) in ${type}`);
      });

      if (findings.length === 0) {
        findings.push('Few sessions in the last 30 days — consider what this says about your current commitments');
      }

      setSession((prev) => ({
        ...prev,
        behavioralFindings: findings,
      }));
    } catch (error) {
      console.error('[CoherenceAudit] fetchBehavioralFindings error:', error);
      setSession((prev) => ({
        ...prev,
        behavioralFindings: ['(Unable to load session history)'],
      }));
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage = inputText.trim();
    addMessage('user', userMessage);
    setInputText('');
    setIsThinking(true);

    try {
      const conversationContext = session.conversation
        .map((m) => `${m.role === 'user' ? 'User' : 'Bot'}: ${m.text}`)
        .join('\n\n');

      const response = await aiService.getCoherenceAuditResponse(
        conversationContext,
        userMessage,
        session.espousedValues,
        session.behavioralFindings
      );

      addMessage('bot', response.message);

      // Extract new value if found
      if (response.extractedValue && !session.espousedValues.includes(response.extractedValue)) {
        setSession((prev) => ({
          ...prev,
          espousedValues: [...prev.espousedValues, response.extractedValue!],
        }));
      }

      // Auto-save draft
      if (setDraft) {
        const updatedSession = {
          ...session,
          conversation: [
            ...session.conversation,
            { role: 'user', text: userMessage, timestamp: new Date().toISOString() },
            { role: 'bot', text: response.message, timestamp: new Date().toISOString() },
          ],
          espousedValues: response.extractedValue
            ? [...session.espousedValues, response.extractedValue]
            : session.espousedValues,
        };
        setDraft(updatedSession);
      }
    } catch (error) {
      console.error('[CoherenceAudit] handleSend error:', error);
      addMessage('bot', 'I encountered an error. Please try again.');
    } finally {
      setIsThinking(false);
    }
  };

  const handleAnalyze = async () => {
    if (session.espousedValues.length < 2) {
      addMessage('bot', 'I need at least 2 values from you before I can analyze the coherence. Tell me more about what matters to you.');
      return;
    }

    setIsAnalyzing(true);

    try {
      const analysis = await aiService.analyzeCoherenceAudit(
        session.espousedValues,
        session.behavioralFindings,
        session.conversation
      );

      const loyaltyObjects = analysis.espousedVsOperativeGaps.map((g) => g.gap).filter((g) => g);

      setSession((prev) => ({
        ...prev,
        coherenceAnalysis: analysis,
        loyaltyObjects,
        completedAt: new Date(),
      }));

      addMessage(
        'bot',
        `I've completed the coherence analysis. Here's what I found:\n\n**Loyalty Reframe:**\n${analysis.loyaltyReframe}\n\n**Shadow Work:**\n${analysis.shadowWork}\n\nClick "Finish & Save" to save this insight.`
      );
    } catch (error) {
      console.error('[CoherenceAudit] handleAnalyze error:', error);
      addMessage('bot', 'I encountered an error during analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFinish = () => {
    if (userId) {
      localStorage.removeItem(`aura-coherence-audit-draft-${userId}`);
    }
    if (session.linkedInsightId && markInsightAsAddressed) {
      markInsightAsAddressed(session.linkedInsightId, 'Coherence Audit', session.id);
    }
    onSave(session);
  };

  const canAnalyze = session.espousedValues.length >= 2;
  const isComplete = !!session.coherenceAnalysis;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-stone-950 rounded-xl border border-amber-500/30 w-full max-w-2xl h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-amber-500/30 bg-neutral-800/50">
          <div>
            <h1 className="text-lg font-semibold font-serif text-slate-100 flex items-center gap-2">
              <VesicaSacraIcon size={20} color="rgb(217, 119, 6)" />
              Coherence Audit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Espoused values: {session.espousedValues.length} {canAnalyze && '✓ Ready for analysis'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-700 rounded-lg transition text-slate-400 hover:text-slate-200"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Values Pills */}
        {session.espousedValues.length > 0 && (
          <div className="px-4 pt-3 pb-2 bg-neutral-800/30 border-b border-neutral-700 flex flex-wrap gap-2">
            {session.espousedValues.map((value, idx) => (
              <div key={idx} className="bg-amber-500/20 border border-amber-500/50 rounded-full px-3 py-1 text-xs text-amber-100">
                {value}
              </div>
            ))}
          </div>
        )}

        {/* Behavioral Findings Collapsible */}
        {session.behavioralFindings.length > 0 && (
          <div className="px-4 py-2 bg-neutral-800/10 border-b border-neutral-700">
            <button
              onClick={() => setShowBehavioralPanel(!showBehavioralPanel)}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-300 transition"
            >
              {showBehavioralPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              Behavioral Evidence ({session.behavioralFindings.length})
            </button>
            {showBehavioralPanel && (
              <div className="mt-2 space-y-1 text-xs text-slate-400">
                {session.behavioralFindings.map((finding, idx) => (
                  <p key={idx}>• {finding}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat Messages */}
        <div
          ref={chatMessagesRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 text-sm"
          style={{ backgroundColor: 'rgba(10, 10, 10, 0.5)' }}
        >
          {session.conversation.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-amber-600/40 text-amber-50 border border-amber-500/40'
                    : 'bg-neutral-800 text-slate-200 border border-neutral-700'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isAnalyzing && (
            <div className="flex justify-start">
              <div className="bg-neutral-800 text-slate-300 border border-neutral-700 px-4 py-2 rounded-lg italic">
                Analyzing coherence gap...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Analysis Results */}
        {isComplete && session.coherenceAnalysis && (
          <div className="px-4 py-3 border-t border-neutral-700 bg-neutral-800/50 space-y-2 max-h-40 overflow-y-auto text-xs text-slate-300">
            <p className="font-semibold text-slate-200">Coherence Analysis:</p>
            {session.coherenceAnalysis.espousedVsOperativeGaps.map((gap, idx) => (
              <p key={idx}>
                <span className="text-amber-400">"{gap.value}"</span> ← Evidence: {gap.evidence}
              </p>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-neutral-700 bg-neutral-800/50 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !isThinking) {
                  handleSend();
                }
              }}
              placeholder="Share a value or response..."
              className="flex-1 px-3 py-2 bg-neutral-700 border border-neutral-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30"
              disabled={isThinking || isAnalyzing}
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isThinking || isAnalyzing}
              className="p-2 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white rounded transition"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-between">
            {canAnalyze && !isComplete && (
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || isThinking}
                className="px-4 py-2 bg-emerald-600/40 hover:bg-emerald-600/60 disabled:bg-neutral-700 text-emerald-50 text-xs rounded border border-emerald-500/40 transition"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Coherence'}
              </button>
            )}
            {isComplete && (
              <button
                onClick={handleFinish}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition"
              >
                Finish & Save
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 text-slate-200 text-xs rounded transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
