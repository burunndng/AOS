/**
 * AXIS Framing
 * Set title, intention, and success criteria for the session
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import type { AXISActivityType } from '../../../../types';
import AXISActivityPicker from '../components/AXISActivityPicker';

const MAX_TITLE_LENGTH = 100;
const MAX_INTENTION_LENGTH = 500;
const MAX_CRITERIA_LENGTH = 200;
const DRAFT_STORAGE_KEY = 'aura-AXIS-framing-draft';

interface AXISFramingProps {
  onComplete: (title: string, intention: string, successCriteria?: string, activityType?: AXISActivityType) => void;
  onBack: () => void;
}

export default function AXISFraming({ onComplete, onBack }: AXISFramingProps) {
  const [activityType, setActivityType] = useState<AXISActivityType | null>(null);
  const [title, setTitle] = useState('');
  const [intention, setIntention] = useState('');
  const [successCriteria, setSuccessCriteria] = useState('');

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
      } catch (e) {
        console.error('[AXIS] Failed to load framing draft:', e);
      }
    }
  }, []);

  // Save draft on change
  useEffect(() => {
    if (activityType || title || intention || successCriteria) {
      const draft = { activityType, title, intention, successCriteria };
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch (e) {
        console.error('[AXIS] Failed to save framing draft:', e);
      }
    }
  }, [activityType, title, intention, successCriteria]);

  const canContinue = activityType && title.trim().length > 0 && intention.trim().length > 0;

  const handleContinue = () => {
    if (canContinue) {
      // Clear draft on success
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      onComplete(title.trim(), intention.trim(), successCriteria.trim() || undefined, activityType);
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

      {/* Button */}
      <button
        onClick={handleContinue}
        disabled={!canContinue}
        className="w-full px-4 py-3 bg-amber-600 text-amber-50 rounded-lg hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
      >
        Continue
      </button>
    </div>
  );
}
