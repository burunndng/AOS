import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader, ArrowLeft } from 'lucide-react';
import { AXISAnchor, AXISSynthesisBrief, AXISConversationMessage } from '../../../../types.ts';

const MAX_USER_RESPONSES = 4;
const PROXY_URL = '/api/openrouter-proxy';
const DEFAULT_MODEL = 'x-ai/grok-4.1-fast';

interface AXISPreparationProps {
  anchor: AXISAnchor;
  activityType: string;
  framingIntention: string;
  previousSynthesis: AXISSynthesisBrief | null;
  contextData?: any;
  onComplete: (intention: string, preparationHistory: AXISConversationMessage[]) => void;
  onBack: () => void;
}

const buildSystemPrompt = (
  anchor: AXISAnchor,
  activityType: string,
  framingIntention: string,
  contextData: any,
  previousSynthesis: AXISSynthesisBrief | null
): string => {
  const parts: string[] = [];

  parts.push(
    `You are the AXIS preparation guide. You already have the user's full intake context below — do NOT re-ask what is already captured. Your job: ask 2–3 targeted, precise questions to surface what the form could not — the emotional texture, the specific fear, the real stakes, or the hidden layer beneath the stated topic. Ask ONE question at a time. Keep each response under 60 words. After ${MAX_USER_RESPONSES} user responses you will hand off to the AXIS session guide, so prioritize ruthlessly.`
  );

  parts.push(`\n--- INTAKE CONTEXT ---`);
  parts.push(`**Topic:** ${contextData?.topic || framingIntention}`);
  if (contextData?.prompt && contextData.prompt !== framingIntention) {
    parts.push(`**User wrote:** "${contextData.prompt}"`);
  }
  if (contextData?.context) parts.push(`**Additional context:** ${contextData.context}`);

  parts.push(`\n**User Instructions (MUST FOLLOW):**`);
  if (contextData?.helpType) parts.push(`- What they need: ${contextData.helpType}`);
  if (contextData?.challengeLevel) parts.push(`- Challenge level: ${contextData.challengeLevel}`);
  if (contextData?.urgency) parts.push(`- Urgency: ${contextData.urgency}`);
  
  if (contextData?.broaderContext) {
    parts.push(`\n**Broader context:** ${contextData.broaderContext}`);
    if (contextData?.broaderDetails) parts.push(`*Details:* ${contextData.broaderDetails}`);
  }

  parts.push(`\n--- IDENTITY ANCHOR ---\n${anchor.content}`);

  if (contextData?.priorBrief?.trim()) {
    parts.push(`\n--- PRIOR CONTINUITY BRIEF ---\n${contextData.priorBrief.trim()}`);
  } else if (previousSynthesis) {
    const ns = previousSynthesis.nextSession;
    if (ns?.entryPoint) parts.push(`\n--- PRIOR SESSION ---\nEntry point: ${ns.entryPoint}`);
    if (ns?.hypothesisToTest) parts.push(`Hypothesis: ${ns.hypothesisToTest}`);
  }

  parts.push(`\nActivity type: ${activityType}`);
  parts.push(`\nAsk your first question now — the one thing most likely to sharpen what the session guide needs. Do not explain yourself. Just ask.`);

  return parts.join('\n');
};

export default function AXISPreparation({
  anchor,
  activityType,
  framingIntention,
  previousSynthesis,
  contextData,
  onComplete,
  onBack,
}: AXISPreparationProps) {
  const [messages, setMessages] = useState<AXISConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userResponseCount, setUserResponseCount] = useState(0);
  const [autoTriggered, setAutoTriggered] = useState(false);
  const [intention, setIntention] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const systemPrompt = buildSystemPrompt(anchor, activityType, framingIntention, contextData, previousSynthesis);

  // Fetch opening question from AI on mount
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: [{ role: 'system', content: systemPrompt }],
        temperature: 0.6,
        max_tokens: 120,
      }),
    })
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        const content = data.choices?.[0]?.message?.content?.trim() ||
          `I have your context. Before we begin — what feels most unresolved about "${framingIntention}"?`;
        setMessages([{ role: 'assistant', content, timestamp: new Date().toISOString() }]);
      })
      .catch(() => {
        if (cancelled) return;
        setMessages([{
          role: 'assistant',
          content: `I have your context on "${framingIntention}". Before we begin — what feels most unresolved or unsaid about this?`,
          timestamp: new Date().toISOString(),
        }]);
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const triggerHandoff = async (currentMessages: AXISConversationMessage[], capturedIntention: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: DEFAULT_MODEL,
          messages: [
            {
              role: 'system',
              content: `From this preparation conversation, extract:
1. Refined intention (1-2 sentences)
2. Key context discovered (what matters most about this topic)
3. Constraints or limitations (what blocks them)
4. Tone/style preference (how they want to be guided)

Format as JSON: { "intention": "...", "keyContext": "...", "constraints": "...", "tone": "..." }`,
            },
            ...currentMessages.slice(-10).map(m => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.3,
          max_tokens: 200,
        }),
      });
      const data = await response.json();
      const responseText = data.choices?.[0]?.message?.content?.trim();
      let prepBrief = { intention: capturedIntention || framingIntention, keyContext: '', constraints: '', tone: '' };
      if (responseText) {
        try {
          const parsed = JSON.parse(responseText);
          prepBrief = {
            intention: (parsed.intention?.substring(0, 150) || capturedIntention || framingIntention).trim(),
            keyContext: (parsed.keyContext?.substring(0, 300) || '').trim(),
            constraints: (parsed.constraints?.substring(0, 300) || '').trim(),
            tone: (parsed.tone?.substring(0, 200) || '').trim()
          };
        } catch {
          // JSON parse failed — use responseText as intention
          prepBrief.intention = responseText.substring(0, 150).trim() || capturedIntention || framingIntention;
        }
      }
      const encodedIntention = `${prepBrief.intention}\n\n__PREP_BRIEF__${JSON.stringify({ keyContext: prepBrief.keyContext, constraints: prepBrief.constraints, tone: prepBrief.tone })}`;
      onComplete(encodedIntention, currentMessages);
    } catch {
      onComplete(capturedIntention || framingIntention, currentMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (userMessage: string) => {
    if (!userMessage.trim() || isLoading) return;

    const newMsg: AXISConversationMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setInput('');
    const newCount = userResponseCount + 1;
    setUserResponseCount(newCount);

    if (newCount === 1) setIntention(userMessage);

    setIsLoading(true);
    try {
      const response = await fetch(PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: DEFAULT_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            ...updatedMessages.slice(-10).map(m => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.6,
          max_tokens: 150,
        }),
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const data = await response.json();
      const assistantContent = data.choices?.[0]?.message?.content?.trim();
      if (!assistantContent) throw new Error('Empty response');

      const aiMsg: AXISConversationMessage = {
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date().toISOString(),
      };
      const finalMessages = [...updatedMessages, aiMsg];
      setMessages(finalMessages);

      // Auto-trigger handoff after MAX_USER_RESPONSES
      if (newCount >= MAX_USER_RESPONSES && !autoTriggered) {
        setAutoTriggered(true);
        setTimeout(() => triggerHandoff(finalMessages, userMessage), 1200);
      }
    } catch {
      const fallback: AXISConversationMessage = {
        role: 'assistant',
        content: 'What feels most important to clarify before we begin?',
        timestamp: new Date().toISOString(),
      };
      const finalMessages = [...updatedMessages, fallback];
      setMessages(finalMessages);

      if (newCount >= MAX_USER_RESPONSES && !autoTriggered) {
        setAutoTriggered(true);
        setTimeout(() => triggerHandoff(finalMessages, userMessage), 1200);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage(input);
  };

  const responsesLeft = MAX_USER_RESPONSES - userResponseCount;
  const canHandoff = userResponseCount >= 2 && !autoTriggered;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
        <button
          onClick={onBack}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-slate-100">Preparation</h2>
          <p className="text-xs text-slate-400 capitalize">{activityType.replace(/-/g, ' ')}</p>
        </div>
        {userResponseCount > 0 && (
          <span className="text-xs text-slate-600 border border-slate-700 rounded px-1.5 py-0.5 shrink-0">
            {responsesLeft > 0 ? `${responsesLeft} left` : 'Transitioning…'}
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs sm:max-w-md px-4 py-2 rounded-lg text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-teal-700/40 text-slate-100 border border-teal-600/30'
                  : 'bg-slate-800/60 text-slate-200 border border-slate-700/40'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/60 border border-slate-700/40 rounded-lg px-4 py-2 flex items-center gap-2">
              <Loader className="w-3 h-3 animate-spin text-slate-400" />
              <span className="text-xs text-slate-400">
                {autoTriggered ? 'Starting session…' : '…'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-800 bg-slate-950 px-4 py-3 space-y-2">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your response…"
            disabled={isLoading || autoTriggered}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim() || autoTriggered}
            className="px-3 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {canHandoff && (
          <button
            onClick={() => {
              setAutoTriggered(true);
              triggerHandoff(messages, intention);
            }}
            className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg transition text-sm font-medium"
          >
            I'm Ready →
          </button>
        )}
      </div>
    </div>
  );
}
