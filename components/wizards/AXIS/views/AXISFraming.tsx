/**
 * AXIS Framing
 * Set title, intention, success criteria, and rich contextual info for the session
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronDown } from 'lucide-react';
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
  const [showContextQuestions, setShowContextQuestions] = useState(false);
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
        <h2 className="text-2xl font-serif text-amber-50 mb-2">Frame Your Session</h2>
        <p className="text-slate-400 text-sm">Set your intention before diving in</p>
      </div>

      {/* Activity Selection */}
      <div>
        <label className="block text-sm font-semibold text-amber-200 mb-3 uppercase tracking-wider">
          Activity Type
        </label>
        <AXISActivityPicker
          onSelect={setActivityType}
          selectedValue={activityType}
        />
      </div>

      {/* Title */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-amber-200 uppercase tracking-wider">
            What is this session about? *
          </label>
          <span className="text-xs text-slate-500">{title.length} / {MAX_TITLE_LENGTH}</span>
        </div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE_LENGTH))}
          placeholder="e.g., Career decision: whether to take the new offer"
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
        />
      </div>

      {/* Intention */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-amber-200 uppercase tracking-wider">
            What do you want from this? *
          </label>
          <span className="text-xs text-slate-500">{intention.length} / {MAX_INTENTION_LENGTH}</span>
        </div>
        <textarea
          value={intention}
          onChange={(e) => setIntention(e.target.value.slice(0, MAX_INTENTION_LENGTH))}
          placeholder="e.g., Clarity on what's driving my hesitation"
          rows={3}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
        />
      </div>

      {/* Success Criteria */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-amber-200 uppercase tracking-wider">
            How will you know if this was useful? (optional)
          </label>
          <span className="text-xs text-slate-500">{successCriteria.length} / {MAX_CRITERIA_LENGTH}</span>
        </div>
        <input
          type="text"
          value={successCriteria}
          onChange={(e) => setSuccessCriteria(e.target.value.slice(0, MAX_CRITERIA_LENGTH))}
          placeholder="e.g., I can name the fear specifically"
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors"
        />
      </div>

      {/* Optional Context Questions (Collapsible) */}
      <button
        onClick={() => setShowContextQuestions(!showContextQuestions)}
        className="flex items-center gap-2 text-sm font-semibold text-amber-200 uppercase tracking-wider hover:text-amber-100 transition-colors mt-4"
      >
        <ChevronDown size={16} className={`transition-transform ${showContextQuestions ? 'rotate-180' : ''}`} />
        Add more context for the AI? (optional)
      </button>

      {showContextQuestions && (
        <div className="space-y-6 pt-4 border-t border-slate-800">
          {/* Q1: What kind of help */}
          <div>
            <label className="block text-sm font-semibold text-amber-200 mb-3">What kind of help do you want?</label>
            <div className="space-y-2">
              {[
                'Help me make a decision',
                'Help me understand myself / the pattern',
                'Help me see what I\'m not seeing (blind spots)',
                'Help me reframe this entirely',
                'Help me process emotions / vent safely',
              ].map((option) => (
                <label key={option} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="radio"
                    name="helpType"
                    value={option}
                    checked={helpType === option}
                    onChange={(e) => {
                      setHelpType(e.target.value);
                      setHelpTypeOther('');
                    }}
                    className="w-4 h-4 text-amber-500"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-slate-200">{option}</span>
                </label>
              ))}
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="helpType"
                  value="Other"
                  checked={helpType === 'Other'}
                  onChange={() => setHelpType('Other')}
                  className="w-4 h-4 text-amber-500"
                />
                <span className="text-sm text-slate-300">Other</span>
              </label>
              {helpType === 'Other' && (
                <input
                  type="text"
                  value={helpTypeOther}
                  onChange={(e) => setHelpTypeOther(e.target.value)}
                  placeholder="Describe what you need..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900 border border-slate-700 rounded text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none"
                />
              )}
            </div>
          </div>

          {/* Q2: Challenge level */}
          <div>
            <label className="block text-sm font-semibold text-amber-200 mb-3">How hard should I be challenged?</label>
            <div className="space-y-2">
              {[
                'Be gentle — I\'m raw or new to this',
                'Be direct — no sugarcoating',
                'Push me hard — provoke, contradict, be ruthless',
              ].map((option) => (
                <label key={option} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="radio"
                    name="challengeLevel"
                    value={option}
                    checked={challengeLevel === option}
                    onChange={(e) => {
                      setChallengeLevel(e.target.value);
                      setChallengeLevelOther('');
                    }}
                    className="w-4 h-4 text-amber-500"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-slate-200">{option}</span>
                </label>
              ))}
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="challengeLevel"
                  value="Other"
                  checked={challengeLevel === 'Other'}
                  onChange={() => setChallengeLevel('Other')}
                  className="w-4 h-4 text-amber-500"
                />
                <span className="text-sm text-slate-300">Other</span>
              </label>
              {challengeLevel === 'Other' && (
                <input
                  type="text"
                  value={challengeLevelOther}
                  onChange={(e) => setChallengeLevelOther(e.target.value)}
                  placeholder="Describe your preference..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900 border border-slate-700 rounded text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none"
                />
              )}
            </div>
          </div>

          {/* Q3: Urgency */}
          <div>
            <label className="block text-sm font-semibold text-amber-200 mb-3">How urgent is this?</label>
            <div className="space-y-2">
              {[
                'Just exploring — no timeline',
                'Need clarity soon (days/weeks)',
                'This is pressing — I\'m suffering',
              ].map((option) => (
                <label key={option} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="radio"
                    name="urgency"
                    value={option}
                    checked={urgency === option}
                    onChange={(e) => {
                      setUrgency(e.target.value);
                      setUrgencyOther('');
                    }}
                    className="w-4 h-4 text-amber-500"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-slate-200">{option}</span>
                </label>
              ))}
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="urgency"
                  value="Other"
                  checked={urgency === 'Other'}
                  onChange={() => setUrgency('Other')}
                  className="w-4 h-4 text-amber-500"
                />
                <span className="text-sm text-slate-300">Other</span>
              </label>
              {urgency === 'Other' && (
                <input
                  type="text"
                  value={urgencyOther}
                  onChange={(e) => setUrgencyOther(e.target.value)}
                  placeholder="Describe the timeline..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900 border border-slate-700 rounded text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none"
                />
              )}
            </div>
          </div>

          {/* Q4: Broader context (THE KILLER ONE WITH CONDITIONAL FOLLOW-UP) */}
          <div className="pb-4 border-b border-slate-800">
            <label className="block text-sm font-semibold text-amber-200 mb-3">Is there broader/historical context the AI should know?</label>
            <div className="space-y-2">
              {[
                { value: 'nothing', label: 'No — this issue stands alone' },
                { value: 'childhood', label: 'Yes — childhood pattern / trauma' },
                { value: 'recurring', label: 'Yes — recurring theme across life domains' },
                { value: 'health', label: 'Yes — health / hormones / neurodivergence' },
                { value: 'recent-event', label: 'Yes — recent major life event' },
                { value: 'spiritual', label: 'Yes — spiritual / existential crisis' },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="radio"
                    name="broaderContext"
                    value={option.value}
                    checked={broaderContext === option.value}
                    onChange={() => handleBroaderContextChange(option.value)}
                    className="w-4 h-4 text-amber-500"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-slate-200">{option.label}</span>
                </label>
              ))}
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="broaderContext"
                  value="Other"
                  checked={broaderContext === 'Other'}
                  onChange={() => handleBroaderContextChange('Other')}
                  className="w-4 h-4 text-amber-500"
                />
                <span className="text-sm text-slate-300">Other</span>
              </label>
              {broaderContext === 'Other' && (
                <input
                  type="text"
                  value={broaderContextOther}
                  onChange={(e) => setBroaderContextOther(e.target.value)}
                  placeholder="Describe the context..."
                  className="w-full px-3 py-2 ml-7 bg-slate-900 border border-slate-700 rounded text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none"
                />
              )}
            </div>

            {/* Conditional follow-up — only appears when needed */}
            {followUpLabel && broaderContext !== 'nothing' && (
              <div className="mt-4 p-4 bg-amber-500/5 border border-amber-500/20 rounded-lg animate-in slide-in-from-top-2">
                <label className="block text-sm font-semibold text-amber-300 mb-2">{followUpLabel}</label>
                <textarea
                  placeholder="Keep it brief — 1-3 sentences is perfect"
                  value={broaderDetails}
                  onChange={(e) => setBroaderDetails(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded text-slate-100 text-sm placeholder-slate-600 focus:border-amber-500 outline-none resize-none"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Button */}
      <button
        onClick={handleContinue}
        disabled={!canContinue}
        className="w-full px-4 py-3 bg-amber-600 text-amber-50 rounded-lg hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium mt-4"
      >
        Continue
      </button>
    </div>
  );
}
