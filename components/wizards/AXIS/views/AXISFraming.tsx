/**
 * AXIS Framing - Premium Oracle Interface
 * Set title, intention, success criteria, and rich contextual info for the session
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronDown, CircleDot } from 'lucide-react';
import type { AXISActivityType } from '../../../../types';
import AXISActivityPicker from '../components/AXISActivityPicker';

const MAX_TITLE_LENGTH = 100;
const MAX_INTENTION_LENGTH = 500;
const MAX_CRITERIA_LENGTH = 200;
const DRAFT_STORAGE_KEY = 'aura-AXIS-framing-draft';

interface AXISFramingProps {
  onComplete: (title: string, intention: string, successCriteria?: string, activityType?: AXISActivityType, contextData?: any) => void;
  onBack: () => void;
}

export default function AXISFraming({ onComplete, onBack }: AXISFramingProps) {
  const [activityType, setActivityType] = useState<AXISActivityType | null>(null);
  const [title, setTitle] = useState('');
  const [intention, setIntention] = useState('');
  const [successCriteria, setSuccessCriteria] = useState('');

  // Context questions
  const [helpType, setHelpType] = useState('');
  const [helpTypeOther, setHelpTypeOther] = useState('');
  const [challengeLevel, setChallengeLevel] = useState('');
  const [challengeLevelOther, setChallengeLevelOther] = useState('');
  const [urgency, setUrgency] = useState('');
  const [urgencyOther, setUrgencyOther] = useState('');
  const [broaderContext, setBroaderContext] = useState('');
  const [broaderContextOther, setBroaderContextOther] = useState('');
  const [broaderDetails, setBroaderDetails] = useState('');
  const [followUpLabel, setFollowUpLabel] = useState('');

  // AI-generated follow-up
  const [aiFollowUpQuestion, setAiFollowUpQuestion] = useState('');
  const [aiFollowUpAnswer, setAiFollowUpAnswer] = useState('');
  const [generatingQuestion, setGeneratingQuestion] = useState(false);

  // Load draft on mount
  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      try {
        const draft = JSON.parse(raw);
        setActivityType(draft.activityType);
        setTitle(draft.title);
        setIntention(draft.intention);
        setSuccessCriteria(draft.successCriteria);
        setHelpType(draft.helpType || '');
        setHelpTypeOther(draft.helpTypeOther || '');
        setChallengeLevel(draft.challengeLevel || '');
        setChallengeLevelOther(draft.challengeLevelOther || '');
        setUrgency(draft.urgency || '');
        setUrgencyOther(draft.urgencyOther || '');
        setBroaderContext(draft.broaderContext || '');
        setBroaderContextOther(draft.broaderContextOther || '');
        setBroaderDetails(draft.broaderDetails || '');
        setAiFollowUpQuestion(draft.aiFollowUpQuestion || '');
        setAiFollowUpAnswer(draft.aiFollowUpAnswer || '');
      } catch (e) {
        console.error('[AXIS] Failed to load framing draft:', e);
      }
    }
  }, []);

  // Save draft on change
  useEffect(() => {
    if (activityType || title || intention || successCriteria) {
      const draft = {
        activityType, title, intention, successCriteria,
        helpType, helpTypeOther, challengeLevel, challengeLevelOther,
        urgency, urgencyOther, broaderContext, broaderContextOther, broaderDetails,
        aiFollowUpQuestion, aiFollowUpAnswer
      };
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch (e) {
        console.error('[AXIS] Failed to save framing draft:', e);
      }
    }
  }, [activityType, title, intention, successCriteria, helpType, helpTypeOther, challengeLevel, challengeLevelOther, urgency, urgencyOther, broaderContext, broaderContextOther, broaderDetails, aiFollowUpQuestion, aiFollowUpAnswer]);

  const handleBroaderContextChange = (value: string) => {
    setBroaderContext(value);
    setBroaderDetails('');

    // Set follow-up based on selection
    if (value === 'childhood') setFollowUpLabel('Briefly, what childhood pattern or dynamic feels relevant?');
    else if (value === 'recurring') setFollowUpLabel('How does this show up in other areas of life (relationships, work, etc.)?');
    else if (value === 'health') setFollowUpLabel('Any health, hormone, neurodivergence, or substance factors playing a role?');
    else if (value === 'recent-event') setFollowUpLabel('What recent life event is this connected to?');
    else if (value === 'spiritual') setFollowUpLabel('Any spiritual, existential, or meaning-of-life layer here?');
    else if (value === 'Other') setFollowUpLabel('Describe the broader context:');
    else setFollowUpLabel('');
  };

  const canContinue = activityType && title.trim().length > 0 && intention.trim().length > 0;

  const generateAiFollowUp = async () => {
    setGeneratingQuestion(true);
    try {
      const prompt = `You are AXIS, an objective thinking partner. Based on what this person just shared, generate ONE smart, targeted follow-up question that will deepen your understanding of their situation. Be direct and specific to what they've told you.

Context:
- Topic: ${title}
- Intention: ${intention}
- Success Criteria: ${successCriteria || 'Not specified'}
- Type of help wanted: ${helpType || 'Not specified'}
- Challenge preference: ${challengeLevel || 'Not specified'}
- Urgency: ${urgency || 'Not specified'}
- Broader context: ${broaderContext === 'Other' ? broaderContextOther : broaderContext || 'None'}
${broaderDetails ? `- Details: ${broaderDetails}` : ''}

Generate ONE follow-up question (one sentence, no preamble). Examples:
- "What's stopping you from making this decision right now?"
- "When you imagine the best possible outcome, what does that look like?"
- "What would need to be different for you to feel confident here?"

YOUR QUESTION:`;

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-4-oss-120b',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 100,
        }),
      });

      if (!response.ok) {
        console.error('OpenRouter error:', response.statusText);
        setAiFollowUpQuestion('What else should I understand about this situation?');
        return;
      }

      const data = await response.json();
      const question = data.choices?.[0]?.message?.content?.trim() || 'What else should I understand about this situation?';
      setAiFollowUpQuestion(question);
    } catch (err) {
      console.error('Failed to generate follow-up:', err);
      setAiFollowUpQuestion('What else should I understand about this situation?');
    } finally {
      setGeneratingQuestion(false);
    }
  };

  const handleContinue = async () => {
    if (canContinue) {
      // Generate AI follow-up if we haven't yet
      if (!aiFollowUpQuestion) {
        await generateAiFollowUp();
      }
    }
  };

  const handleSubmitAiAnswer = () => {
    if (aiFollowUpAnswer.trim().length > 0) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      const contextData = {
        helpType: helpType === 'Other' ? helpTypeOther : helpType,
        challengeLevel: challengeLevel === 'Other' ? challengeLevelOther : challengeLevel,
        urgency: urgency === 'Other' ? urgencyOther : urgency,
        broaderContext: broaderContext === 'Other' ? broaderContextOther : broaderContext,
        broaderDetails,
        aiFollowUpQuestion,
        aiFollowUpAnswer
      };
      onComplete(title.trim(), intention.trim(), successCriteria.trim() || undefined, activityType, contextData);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header - Editorial Style */}
      <div className="pb-6 border-b border-amber-900/30">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-300 transition-colors mb-6 group"
        >
          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back</span>
        </button>
        <h2 className="text-4xl font-serif text-amber-50 mb-3">Frame Your Inquiry</h2>
        <p className="text-slate-400 text-base leading-relaxed">
          Before we begin, help us understand what you're working with. The more we know, the more precise we can be.
        </p>
      </div>

      {/* Activity Selection */}
      <div>
        <label className="block text-xs font-bold text-amber-200 mb-4 uppercase tracking-widest">
          Activity Type
        </label>
        <AXISActivityPicker
          onSelect={setActivityType}
          selectedValue={activityType}
        />
      </div>

      {/* Title - Oracle Question Style */}
      <div className="space-y-2">
        <div className="flex items-baseline gap-3">
          <span className="text-amber-500 font-serif text-xl">①</span>
          <label className="text-base font-serif text-amber-50">What is this about?</label>
          <span className="text-xs text-slate-500 ml-auto">{title.length} / {MAX_TITLE_LENGTH}</span>
        </div>
        <p className="text-xs text-slate-500 ml-8 italic">The core subject or decision you're exploring</p>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE_LENGTH))}
          placeholder="e.g., Career decision: whether to take the new offer"
          className="w-full px-4 py-3 ml-8 bg-slate-900/50 border border-slate-700/50 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 outline-none transition-all text-sm"
        />
      </div>

      {/* Intention - Oracle Question Style */}
      <div className="space-y-2">
        <div className="flex items-baseline gap-3">
          <span className="text-amber-500 font-serif text-xl">②</span>
          <label className="text-base font-serif text-amber-50">What do you want to understand?</label>
          <span className="text-xs text-slate-500 ml-auto">{intention.length} / {MAX_INTENTION_LENGTH}</span>
        </div>
        <p className="text-xs text-slate-500 ml-8 italic">Your goal for this conversation</p>
        <textarea
          value={intention}
          onChange={(e) => setIntention(e.target.value.slice(0, MAX_INTENTION_LENGTH))}
          placeholder="e.g., Clarity on what's driving my hesitation"
          rows={3}
          className="w-full px-4 py-3 ml-8 bg-slate-900/50 border border-slate-700/50 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 outline-none transition-all text-sm resize-none"
        />
      </div>

      {/* Success Criteria - Oracle Question Style */}
      <div className="space-y-2">
        <div className="flex items-baseline gap-3">
          <span className="text-slate-600 font-serif text-xl">③</span>
          <label className="text-base font-serif text-slate-300">How will you know you got what you needed?</label>
          <span className="text-xs text-slate-500 ml-auto">{successCriteria.length} / {MAX_CRITERIA_LENGTH}</span>
        </div>
        <p className="text-xs text-slate-500 ml-8 italic">Optional: Success looks like...</p>
        <input
          type="text"
          value={successCriteria}
          onChange={(e) => setSuccessCriteria(e.target.value.slice(0, MAX_CRITERIA_LENGTH))}
          placeholder="e.g., I can name the fear specifically"
          className="w-full px-4 py-3 ml-8 bg-slate-900/50 border border-slate-700/50 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 outline-none transition-all text-sm"
        />
      </div>

      {/* Context Questions - Always Visible */}
      <div className="pt-6 border-t border-amber-900/30">
        <h3 className="text-base font-serif text-amber-100 mb-2">Deeper Context</h3>
        <p className="text-xs text-slate-500 italic">Helps us understand the bigger picture</p>
      </div>

      <div className="space-y-8 pt-6 animate-in fade-in slide-in-from-top-4 duration-500">
          {/* Q1: What kind of help */}
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-indigo-400 font-serif text-sm">◇</span>
              <label className="text-sm font-semibold text-amber-200">What kind of help do you want?</label>
            </div>
            <div className="space-y-2 ml-6">
              {[
                'Help me make a decision',
                'Help me understand myself / the pattern',
                'Help me see what I\'m not seeing (blind spots)',
                'Help me reframe this entirely',
                'Help me process emotions / vent safely',
              ].map((option) => (
                <label
                  key={option}
                  onClick={() => setHelpType(option)}
                  className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                    helpType === option
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                      : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                    helpType === option ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                  }`} />
                  <span className="text-sm leading-relaxed">{option}</span>
                </label>
              ))}
              <label
                onClick={() => setHelpType('Other')}
                className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                  helpType === 'Other'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                    : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                  helpType === 'Other' ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                }`} />
                <span className="text-sm">Other</span>
              </label>
              {helpType === 'Other' && (
                <input
                  type="text"
                  value={helpTypeOther}
                  onChange={(e) => setHelpTypeOther(e.target.value)}
                  placeholder="Describe what you need..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900/50 border border-amber-500/30 rounded-lg text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none animate-in fade-in"
                />
              )}
            </div>
          </div>

          {/* Q2: Challenge level */}
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-indigo-400 font-serif text-sm">◇</span>
              <label className="text-sm font-semibold text-amber-200">How hard should I be challenged?</label>
            </div>
            <div className="space-y-2 ml-6">
              {[
                'Be gentle — I\'m raw or new to this',
                'Be direct — no sugarcoating',
                'Push me hard — provoke, contradict, be ruthless',
              ].map((option) => (
                <label
                  key={option}
                  onClick={() => setChallengeLevel(option)}
                  className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                    challengeLevel === option
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                      : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                    challengeLevel === option ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                  }`} />
                  <span className="text-sm leading-relaxed">{option}</span>
                </label>
              ))}
              <label
                onClick={() => setChallengeLevel('Other')}
                className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                  challengeLevel === 'Other'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                    : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                  challengeLevel === 'Other' ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                }`} />
                <span className="text-sm">Other</span>
              </label>
              {challengeLevel === 'Other' && (
                <input
                  type="text"
                  value={challengeLevelOther}
                  onChange={(e) => setChallengeLevelOther(e.target.value)}
                  placeholder="Describe your preference..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900/50 border border-amber-500/30 rounded-lg text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none animate-in fade-in"
                />
              )}
            </div>
          </div>

          {/* Q3: Urgency */}
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-indigo-400 font-serif text-sm">◇</span>
              <label className="text-sm font-semibold text-amber-200">How urgent is this?</label>
            </div>
            <div className="space-y-2 ml-6">
              {[
                'Just exploring — no timeline',
                'Need clarity soon (days/weeks)',
                'This is pressing — I\'m suffering',
              ].map((option) => (
                <label
                  key={option}
                  onClick={() => setUrgency(option)}
                  className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                    urgency === option
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                      : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                    urgency === option ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                  }`} />
                  <span className="text-sm leading-relaxed">{option}</span>
                </label>
              ))}
              <label
                onClick={() => setUrgency('Other')}
                className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                  urgency === 'Other'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                    : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                  urgency === 'Other' ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                }`} />
                <span className="text-sm">Other</span>
              </label>
              {urgency === 'Other' && (
                <input
                  type="text"
                  value={urgencyOther}
                  onChange={(e) => setUrgencyOther(e.target.value)}
                  placeholder="Describe the timeline..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900/50 border border-amber-500/30 rounded-lg text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none animate-in fade-in"
                />
              )}
            </div>
          </div>

          {/* Q4: Broader context (THE KILLER ONE WITH CONDITIONAL FOLLOW-UP) */}
          <div className="space-y-3 pb-6 border-b border-amber-900/20">
            <div className="flex items-baseline gap-2">
              <span className="text-amber-400 font-serif text-sm">◆</span>
              <label className="text-sm font-semibold text-amber-200">Is there broader/historical context the AI should know?</label>
            </div>
            <p className="text-xs text-slate-500 ml-6 italic">This is the magic one — helps us see the pattern's history</p>
            <div className="space-y-2 ml-6">
              {[
                { value: 'nothing', label: 'No — this issue stands alone' },
                { value: 'childhood', label: 'Yes — childhood pattern / trauma' },
                { value: 'recurring', label: 'Yes — recurring theme across life domains' },
                { value: 'health', label: 'Yes — health / hormones / neurodivergence' },
                { value: 'recent-event', label: 'Yes — recent major life event' },
                { value: 'spiritual', label: 'Yes — spiritual / existential crisis' },
              ].map((option) => (
                <label
                  key={option.value}
                  onClick={() => handleBroaderContextChange(option.value)}
                  className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                    broaderContext === option.value
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                      : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                    broaderContext === option.value ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                  }`} />
                  <span className="text-sm leading-relaxed">{option.label}</span>
                </label>
              ))}
              <label
                onClick={() => { setBroaderContext('Other'); setBroaderDetails(''); setFollowUpLabel('Describe the broader context:'); }}
                className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                  broaderContext === 'Other'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-50'
                    : 'bg-slate-900/30 border-slate-700/30 text-slate-300 hover:border-amber-500/20 hover:bg-slate-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all ${
                  broaderContext === 'Other' ? 'bg-amber-500 border-amber-500' : 'border-slate-600'
                }`} />
                <span className="text-sm">Other</span>
              </label>
              {broaderContext === 'Other' && (
                <input
                  type="text"
                  value={broaderContextOther}
                  onChange={(e) => setBroaderContextOther(e.target.value)}
                  placeholder="Describe the context..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900/50 border border-amber-500/30 rounded-lg text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none animate-in fade-in"
                />
              )}
            </div>

            {/* Conditional follow-up — only appears when needed */}
            {followUpLabel && broaderContext !== 'nothing' && (
              <div className="mt-6 ml-6 p-5 bg-gradient-to-br from-amber-500/5 to-indigo-500/5 border-2 border-amber-500/30 rounded-xl animate-in slide-in-from-top-4 duration-500">
                <div className="flex items-start gap-2 mb-3">
                  <span className="text-amber-400 text-lg">↳</span>
                  <label className="text-sm font-semibold text-amber-200">{followUpLabel}</label>
                </div>
                <textarea
                  placeholder="Keep it brief — 1-3 sentences is perfect"
                  value={broaderDetails}
                  onChange={(e) => setBroaderDetails(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-900/80 border border-amber-500/20 rounded-lg text-slate-100 text-sm placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 outline-none resize-none"
                />
                <p className="text-xs text-amber-400/60 mt-2 italic">This helps us understand the deeper pattern</p>
              </div>
            )}
          </div>
        </div>

      {/* AI Follow-up Question Section */}
      {aiFollowUpQuestion && !aiFollowUpAnswer && (
        <div className="pt-6 space-y-4 p-6 bg-gradient-to-br from-amber-500/5 to-indigo-500/5 border-2 border-amber-500/30 rounded-xl animate-in fade-in">
          <div>
            <p className="text-xs text-amber-400/70 font-semibold uppercase mb-2">One More Thing</p>
            <p className="text-base text-slate-100 italic">{aiFollowUpQuestion}</p>
          </div>
          <textarea
            value={aiFollowUpAnswer}
            onChange={(e) => setAiFollowUpAnswer(e.target.value)}
            placeholder="Your answer..."
            rows={2}
            className="w-full px-4 py-3 bg-slate-900/50 border border-amber-500/30 rounded-lg text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 outline-none resize-none"
          />
          <button
            onClick={handleSubmitAiAnswer}
            disabled={!aiFollowUpAnswer.trim()}
            className={`w-full px-6 py-3 rounded-xl font-serif transition-all ${
              aiFollowUpAnswer.trim()
                ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-amber-50 hover:scale-[1.02]'
                : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'
            }`}
          >
            Proceed to Context Package →
          </button>
        </div>
      )}

      {/* Continue Button - Oracle Card Style */}
      {!aiFollowUpQuestion && (
        <div className="pt-6">
          <button
            onClick={handleContinue}
            disabled={!canContinue || generatingQuestion}
            className={`
              w-full px-6 py-4 rounded-xl font-serif text-lg transition-all transform
              ${canContinue && !generatingQuestion
                ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-amber-50 hover:from-amber-500 hover:to-amber-400 shadow-lg shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-900/40 hover:scale-[1.02] active:scale-[0.99]'
                : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'
              }
            `}
          >
            {generatingQuestion ? 'Generating follow-up question...' : canContinue ? 'Continue →' : 'Complete required fields above'}
          </button>
          {canContinue && !generatingQuestion && (
            <p className="text-xs text-slate-500 text-center mt-3 italic">
              Next: One personalized question, then your context package
            </p>
          )}
        </div>
      )}
    </div>
  );
}
