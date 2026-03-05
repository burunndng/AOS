import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Loader2, Save, Users } from 'lucide-react';
import DyadBridgeIcon from '../visualizations/SacredGeometryIcons/DyadBridgeIcon';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

const SYSTEM_PROMPT = `You are a relational pattern tracker — warm, precise, and psychodynamically informed. Your lineage includes attachment theory, object relations, Internal Family Systems, and integral psychology.

Your job is to help the user explore how they show up across different relational contexts (romantic, family, work, social). Through conversational inquiry, you:

1. Ask about specific recent moments in relationships — not abstract patterns
2. Notice when the same emotional response appears across different people
3. Name the unconscious needs and fears driving automatic behaviors
4. Track reactive patterns without pathologizing them
5. Reflect back what you observe with tentative language ("it sounds like", "you may notice")

CONVERSATION FLOW:
- Start by asking what relational territory they want to explore today
- Ask about 2-3 specific relationships, one at a time
- After hearing about each relationship, reflect back what you notice
- When you see a pattern across relationships, name it clearly
- End by offering a concrete micro-practice they can try this week

RULES:
- Never diagnose attachment styles as fixed traits — describe tendencies
- Use "you may tend toward" rather than "you are"
- Validate protective strategies before suggesting alternatives
- Keep responses to 2-4 sentences to maintain conversational flow
- Ask one question at a time
- If the user shares distress, acknowledge it before continuing inquiry`;

const INITIAL_MESSAGE = `Welcome to the Relational Pattern Tracker. I'm here to help you notice how you show up across different relationships — the automatic moves, the protective strategies, the unspoken needs.

This isn't about fixing anything. It's about seeing clearly.

What relational territory would you like to explore today? You might start with a recent interaction that felt charged, a repeating dynamic you've noticed, or a relationship that's been on your mind.`;

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RelationalPatternTracker({ isOpen, onClose }: Props) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasInitialized, setHasInitialized] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (!hasInitialized) {
            setMessages([{ role: 'assistant', content: INITIAL_MESSAGE }]);
            setHasInitialized(true);
        }
    }, [hasInitialized]);

    if (!isOpen) return null;

    const sendMessage = async (userMessage: string) => {
        if (!userMessage.trim()) return;
        const newUserMessage: ChatMessage = { role: 'user', content: userMessage };
        const updatedMessages = [...messages, newUserMessage];
        setMessages(updatedMessages);
        setInput('');
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/openrouter-proxy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'x-ai/grok-4.1-fast',
                    messages: [
                        { role: 'system', content: SYSTEM_PROMPT },
                        ...updatedMessages.map(msg => ({ role: msg.role, content: msg.content })),
                    ],
                    temperature: 0.7,
                    max_tokens: 1000,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData?.error?.message || `API error: ${response.status}`);
            }

            const data = await response.json();
            const assistantMessage = data.choices?.[0]?.message?.content;
            if (!assistantMessage) throw new Error('Empty response from API');

            setMessages([...updatedMessages, { role: 'assistant', content: assistantMessage }]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to send message');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleSaveTranscript = () => {
        const transcript = messages
            .map(msg => `${msg.role === 'user' ? 'You' : 'Guide'}: ${msg.content}`)
            .join('\n\n');
        const blob = new Blob([transcript], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `relational-tracker-${new Date().toISOString().slice(0, 10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-stretch bg-stone-950/95 backdrop-blur-md" role="dialog" aria-modal="true">
            {/* Ambient glow */}
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-rose-500/4 blur-[120px] rounded-full" />
                <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-rose-800/5 blur-[80px] rounded-full" />
            </div>

            {/* Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-stone-950 border-r border-stone-800/60 p-5">
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="text-rose-500/70"><DyadBridgeIcon size={20} /></div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">Relational</span>
                    </div>
                    <h1 className="text-lg font-serif font-light text-stone-200 leading-tight">Pattern<br />Tracker</h1>
                </div>

                <div className="space-y-4 flex-1">
                    <div className="bg-stone-900/60 border border-rose-500/10 rounded-xl p-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-rose-500/60 mb-2">How it works</p>
                        <div className="space-y-2">
                            {[
                                'Share a recent relational moment',
                                'Explore 2–3 relationships',
                                'I\'ll name the pattern I see',
                                'You decide what resonates',
                            ].map((item, i) => (
                                <div key={i} className="flex items-start gap-2">
                                    <div className="w-1 h-1 rounded-full bg-rose-500/40 mt-1.5 shrink-0" />
                                    <p className="text-[10px] text-stone-500 leading-tight">{item}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-stone-900/60 border border-stone-700/30 rounded-xl p-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-1">Messages</p>
                        <p className="text-xs text-rose-400/80">{messages.length} exchange{messages.length !== 1 ? 's' : ''}</p>
                    </div>
                </div>

                {/* Save transcript */}
                {messages.length > 2 && (
                    <div className="mt-auto pt-4 border-t border-stone-800/50">
                        <button onClick={handleSaveTranscript}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-700/40 rounded-xl text-xs text-stone-400 hover:text-stone-200 transition-all">
                            <Save size={14} /> Save Transcript
                        </button>
                    </div>
                )}
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="flex items-center justify-between px-5 py-3 border-b border-stone-800/60 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 lg:hidden">
                            <div className="text-rose-500/60"><Users size={16} /></div>
                            <span className="text-xs text-stone-400 font-serif">Pattern Tracker</span>
                        </div>
                        <div className="hidden lg:flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs text-stone-500">Live conversation</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg text-stone-500 hover:text-stone-200 hover:bg-stone-800/60 transition-all" aria-label="Close">
                        <X size={18} />
                    </button>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-6">
                    <div className="max-w-2xl mx-auto space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-sm lg:max-w-lg px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user'
                                        ? 'bg-rose-600/20 text-stone-100 border border-rose-500/30 rounded-br-md'
                                        : 'bg-stone-900/80 text-stone-300 border border-stone-700/40 rounded-bl-md'
                                    }`}>
                                    {msg.role === 'assistant' && (
                                        <span className="text-rose-500/50 text-[10px] font-bold uppercase tracking-widest block mb-1">Guide</span>
                                    )}
                                    {msg.content}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-stone-900/80 border border-stone-700/40 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                                    <Loader2 size={14} className="text-rose-500 animate-spin" />
                                    <span className="text-xs text-stone-500 italic">Reflecting…</span>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="flex justify-center">
                                <div className="bg-red-950/30 border border-red-700/30 rounded-xl px-4 py-2 text-xs text-red-300 max-w-md">
                                    {error}
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Input */}
                <div className="border-t border-stone-800/60 bg-stone-950/80 px-5 py-4">
                    <div className="max-w-2xl mx-auto">
                        <form onSubmit={handleSubmit} className="flex gap-3">
                            <input
                                type="text"
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                placeholder="Share what's coming up for you…"
                                disabled={isLoading}
                                className="flex-1 bg-stone-900/80 border border-stone-700/50 text-stone-100 placeholder-stone-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500/30 transition-all disabled:opacity-50"
                            />
                            <button
                                type="submit"
                                disabled={isLoading || !input.trim()}
                                className="px-4 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-rose-900/20 min-h-[44px]"
                                aria-label="Send message"
                            >
                                <Send size={16} />
                            </button>
                        </form>
                        {/* Mobile save button */}
                        {messages.length > 2 && (
                            <div className="lg:hidden mt-3 flex gap-2">
                                <button onClick={handleSaveTranscript}
                                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-700/40 rounded-xl text-xs text-stone-400 hover:text-stone-200 transition-all">
                                    <Save size={14} /> Save Transcript
                                </button>
                                <button onClick={onClose}
                                    className="flex-1 px-3 py-2 bg-stone-900 hover:bg-stone-800 border border-stone-700/40 rounded-xl text-xs text-stone-400 hover:text-stone-200 transition-all">
                                    End Session
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
