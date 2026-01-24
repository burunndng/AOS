/**
 * AXIS Framing - Premium Oracle Interface
 * Set title, intention, success criteria, and rich contextual info for the session
 *
 * Design: Sophisticated cyan/indigo theme with sacred geometry, elevated visual hierarchy
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, Compass } from 'lucide-react';
import type { AXISActivityType } from '../../../../types';
import AXISActivityPicker from '../components/AXISActivityPicker';

const MAX_TITLE_LENGTH = 100;
const MAX_INTENTION_LENGTH = 500;
const MAX_CRITERIA_LENGTH = 200;
const DRAFT_STORAGE_KEY = 'aura-AXIS-framing-draft';

// Sacred geometry hexagon SVG for AXIS
const SacredHexagon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="absolute top-0 right-0 -translate-y-1 translate-x-2 opacity-80"
  >
    {/* Outer hexagon */}
    <polygon
      points="24,2 42.4,11.2 42.4,29.6 24,38.8 5.6,29.6 5.6,11.2"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
      className="text-cyan-400"
    />
    {/* Inner geometric patterns */}
    <circle cx="24" cy="20" r="4" fill="currentColor" className="text-cyan-400" />
    <line x1="24" y1="8" x2="24" y2="32" stroke="currentColor" strokeWidth="1" className="text-cyan-400 opacity-40" />
    <line x1="10" y1="14" x2="38" y2="26" stroke="currentColor" strokeWidth="1" className="text-cyan-400 opacity-40" />
    <line x1="38" y1="14" x2="10" y2="26" stroke="currentColor" strokeWidth="1" className="text-cyan-400 opacity-40" />
  </svg>
);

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
        urgency, urgencyOther, broaderContext, broaderContextOther, broaderDetails
      };
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch (e) {
        console.error('[AXIS] Failed to save framing draft:', e);
      }
    }
  }, [activityType, title, intention, successCriteria, helpType, helpTypeOther, challengeLevel, challengeLevelOther, urgency, urgencyOther, broaderContext, broaderContextOther, broaderDetails]);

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

  const handleContinue = () => {
    if (canContinue) {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      const contextData = {
        helpType: helpType === 'Other' ? helpTypeOther : helpType,
        challengeLevel: challengeLevel === 'Other' ? challengeLevelOther : challengeLevel,
        urgency: urgency === 'Other' ? urgencyOther : urgency,
        broaderContext: broaderContext === 'Other' ? broaderContextOther : broaderContext,
        broaderDetails
      };
      onComplete(title.trim(), intention.trim(), successCriteria.trim() || undefined, activityType, contextData);
    }
  };

  return (
    <div className="space-y-10 max-w-3xl">
      {/* Header - Sophisticated Editorial Style */}
      <div className="space-y-6 pb-8 border-b border-cyan-400/10 relative">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-cyan-300/70 hover:text-cyan-300 transition-colors duration-300 group"
        >
          <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform duration-300" />
          <span className="text-sm font-medium tracking-wide">Return</span>
        </button>

        <div className="relative">
          <SacredHexagon />
          <h2 className="text-5xl font-serif text-neutral-50 mb-4 leading-tight">
            Frame Your Inquiry
          </h2>
          <p className="text-neutral-300 text-base leading-relaxed max-w-2xl font-light">
            Clarity begins with understanding. The more precise your framing, the more useful our exploration becomes.
          </p>
        </div>
      </div>

      {/* Activity Selection */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-cyan-200 uppercase tracking-widest mb-1">
            Step 1: Activity Type
          </label>
          <p className="text-xs text-neutral-400 font-light">What kind of experience are you documenting?</p>
        </div>
        <AXISActivityPicker
          onSelect={setActivityType}
          selectedValue={activityType}
        />
      </div>

      {/* Title - Enhanced Question Style */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-cyan-400 font-serif text-2xl font-light">I.</span>
          <label className="text-lg font-serif text-neutral-50 font-light">What is this about?</label>
          <span className="text-xs text-neutral-500 ml-auto font-light">{title.length} / {MAX_TITLE_LENGTH}</span>
        </div>
        <p className="text-xs text-neutral-400 font-light">The core subject or decision you're exploring</p>
        <div className="relative group">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE_LENGTH))}
            placeholder="e.g., Career decision: whether to take the new offer"
            className="w-full px-4 py-3.5 bg-neutral-900/40 border border-cyan-400/20 rounded-xl text-neutral-50 placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 outline-none transition-all duration-300 text-base font-light"
          />
          <div className="absolute inset-0 rounded-xl bg-cyan-400/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </div>
      </div>

      {/* Intention - Enhanced Question Style */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-cyan-400 font-serif text-2xl font-light">II.</span>
          <label className="text-lg font-serif text-neutral-50 font-light">What do you want to understand?</label>
          <span className="text-xs text-neutral-500 ml-auto font-light">{intention.length} / {MAX_INTENTION_LENGTH}</span>
        </div>
        <p className="text-xs text-neutral-400 font-light">Your goal for this exploration</p>
        <div className="relative group">
          <textarea
            value={intention}
            onChange={(e) => setIntention(e.target.value.slice(0, MAX_INTENTION_LENGTH))}
            placeholder="e.g., Clarity on what's driving my hesitation, or the truth beneath my resistance"
            rows={4}
            className="w-full px-4 py-3.5 bg-neutral-900/40 border border-cyan-400/20 rounded-xl text-neutral-50 placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 outline-none transition-all duration-300 text-base font-light resize-none"
          />
          <div className="absolute inset-0 rounded-xl bg-cyan-400/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </div>
      </div>

      {/* Success Criteria - Enhanced Question Style */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-cyan-300/60 font-serif text-2xl font-light">III.</span>
          <label className="text-lg font-serif text-neutral-300 font-light">How will you know you got what you needed?</label>
          <span className="text-xs text-neutral-500 ml-auto font-light">{successCriteria.length} / {MAX_CRITERIA_LENGTH}</span>
        </div>
        <p className="text-xs text-neutral-400 font-light">Optional: Success looks like...</p>
        <div className="relative group">
          <input
            type="text"
            value={successCriteria}
            onChange={(e) => setSuccessCriteria(e.target.value.slice(0, MAX_CRITERIA_LENGTH))}
            placeholder="e.g., I can name the fear specifically, or I feel clarity about my next step"
            className="w-full px-4 py-3.5 bg-neutral-900/30 border border-cyan-400/10 rounded-xl text-neutral-100 placeholder-neutral-500 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/15 outline-none transition-all duration-300 text-base font-light"
          />
          <div className="absolute inset-0 rounded-xl bg-cyan-400/3 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </div>
      </div>

      {/* Context Questions Divider */}
      <div className="pt-8 border-t border-cyan-400/10">
        <h3 className="text-base font-serif text-neutral-200 mb-2 font-light">Deeper Context</h3>
        <p className="text-xs text-neutral-400 font-light">These questions help us see the pattern's history and depth</p>
      </div>

      <div className="space-y-10 pt-4 animate-in fade-in slide-in-from-top-4 duration-500">
          {/* Q1: What kind of help */}
          <div className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-cyan-400 font-serif text-sm">◆</span>
              <label className="text-sm font-semibold text-neutral-200">What kind of help do you want?</label>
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
                  className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                    helpType === option
                      ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                      : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                    helpType === option ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                  }`} />
                  <span className="text-sm leading-relaxed font-light">{option}</span>
                </label>
              ))}
              <label
                onClick={() => setHelpType('Other')}
                className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                  helpType === 'Other'
                    ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                    : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                  helpType === 'Other' ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                }`} />
                <span className="text-sm font-light">Other</span>
              </label>
              {helpType === 'Other' && (
                <input
                  type="text"
                  value={helpTypeOther}
                  onChange={(e) => setHelpTypeOther(e.target.value)}
                  placeholder="Describe what you need..."
                  className="w-full px-3 py-2.5 ml-7 bg-neutral-900/40 border border-cyan-400/20 rounded-lg text-neutral-100 text-sm placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 outline-none animate-in fade-in font-light"
                />
              )}
            </div>
          </div>

          {/* Q2: Challenge level */}
          <div className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-cyan-400 font-serif text-sm">◆</span>
              <label className="text-sm font-semibold text-neutral-200">How hard should I be challenged?</label>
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
                  className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                    challengeLevel === option
                      ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                      : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                    challengeLevel === option ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                  }`} />
                  <span className="text-sm leading-relaxed font-light">{option}</span>
                </label>
              ))}
              <label
                onClick={() => setChallengeLevel('Other')}
                className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                  challengeLevel === 'Other'
                    ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                    : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                  challengeLevel === 'Other' ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                }`} />
                <span className="text-sm font-light">Other</span>
              </label>
              {challengeLevel === 'Other' && (
                <input
                  type="text"
                  value={challengeLevelOther}
                  onChange={(e) => setChallengeLevelOther(e.target.value)}
                  placeholder="Describe your preference..."
                  className="w-full px-3 py-2.5 ml-7 bg-neutral-900/40 border border-cyan-400/20 rounded-lg text-neutral-100 text-sm placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 outline-none animate-in fade-in font-light"
                />
              )}
            </div>
          </div>

          {/* Q3: Urgency */}
          <div className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-cyan-400 font-serif text-sm">◆</span>
              <label className="text-sm font-semibold text-neutral-200">How urgent is this?</label>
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
                  className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                    urgency === option
                      ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                      : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                    urgency === option ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                  }`} />
                  <span className="text-sm leading-relaxed font-light">{option}</span>
                </label>
              ))}
              <label
                onClick={() => setUrgency('Other')}
                className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                  urgency === 'Other'
                    ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                    : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                  urgency === 'Other' ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                }`} />
                <span className="text-sm font-light">Other</span>
              </label>
              {urgency === 'Other' && (
                <input
                  type="text"
                  value={urgencyOther}
                  onChange={(e) => setUrgencyOther(e.target.value)}
                  placeholder="Describe the timeline..."
                  className="w-full px-3 py-2.5 ml-7 bg-neutral-900/40 border border-cyan-400/20 rounded-lg text-neutral-100 text-sm placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 outline-none animate-in fade-in font-light"
                />
              )}
            </div>
          </div>

          {/* Q4: Broader context (THE KILLER ONE WITH CONDITIONAL FOLLOW-UP) */}
          <div className="space-y-4 pb-8 border-b border-cyan-400/10">
            <div className="flex items-baseline gap-2">
              <span className="text-cyan-300 font-serif text-sm">◆◆</span>
              <label className="text-sm font-semibold text-neutral-200">Is there broader/historical context the AI should know?</label>
            </div>
            <p className="text-xs text-neutral-400 ml-6 font-light">This is the magic question — helps us see the pattern's history</p>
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
                  className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                    broaderContext === option.value
                      ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                      : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                    broaderContext === option.value ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                  }`} />
                  <span className="text-sm leading-relaxed font-light">{option.label}</span>
                </label>
              ))}
              <label
                onClick={() => { setBroaderContext('Other'); setBroaderDetails(''); setFollowUpLabel('Describe the broader context:'); }}
                className={`flex items-start gap-3 cursor-pointer p-3.5 rounded-lg border-2 transition-all duration-200 ${
                  broaderContext === 'Other'
                    ? 'bg-cyan-400/10 border-cyan-400/40 text-neutral-50 shadow-sm shadow-cyan-400/5'
                    : 'bg-neutral-900/30 border-neutral-700/30 text-neutral-300 hover:border-cyan-400/20 hover:bg-neutral-900/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all duration-200 ${
                  broaderContext === 'Other' ? 'bg-cyan-400 border-cyan-400' : 'border-neutral-600'
                }`} />
                <span className="text-sm font-light">Other</span>
              </label>
              {broaderContext === 'Other' && (
                <input
                  type="text"
                  value={broaderContextOther}
                  onChange={(e) => setBroaderContextOther(e.target.value)}
                  placeholder="Describe the context..."
                  className="w-full px-3 py-2.5 ml-7 bg-neutral-900/40 border border-cyan-400/20 rounded-lg text-neutral-100 text-sm placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 outline-none animate-in fade-in font-light"
                />
              )}
            </div>

            {/* Conditional follow-up — only appears when needed */}
            {followUpLabel && broaderContext !== 'nothing' && (
              <div className="mt-6 ml-6 p-5 bg-gradient-to-br from-cyan-400/5 to-cyan-300/3 border-2 border-cyan-400/20 rounded-xl animate-in slide-in-from-top-4 duration-500">
                <div className="flex items-start gap-2 mb-3">
                  <span className="text-cyan-400 text-lg">↳</span>
                  <label className="text-sm font-semibold text-neutral-200">{followUpLabel}</label>
                </div>
                <textarea
                  placeholder="Keep it brief — 1-3 sentences is perfect"
                  value={broaderDetails}
                  onChange={(e) => setBroaderDetails(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3.5 bg-neutral-900/40 border border-cyan-400/20 rounded-lg text-neutral-100 text-sm placeholder-neutral-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 outline-none resize-none font-light"
                />
                <p className="text-xs text-cyan-300/70 mt-2 font-light">This helps us understand the deeper pattern</p>
              </div>
            )}
          </div>
        </div>

      {/* Continue Button - Premium Style with Micro-interactions */}
      <div className="pt-8">
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`
            w-full px-6 py-4 rounded-xl font-serif text-lg transition-all transform duration-300
            ${canContinue
              ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-neutral-950 hover:from-cyan-400 hover:to-cyan-300 shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-400/30 hover:scale-[1.01] active:scale-[0.98] font-semibold'
              : 'bg-neutral-800/50 text-neutral-500 cursor-not-allowed opacity-40'
            }
          `}
        >
          {canContinue ? 'Begin Inquiry →' : 'Complete required fields above'}
        </button>
      </div>
    </div>
  );
}
