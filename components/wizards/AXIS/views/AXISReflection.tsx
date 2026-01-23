/**
 * AXIS Reflection
 * Capture what stood out, what changed, what remains open
 */

import React, { useState } from 'react';
import type { AXISSession, AXISReflection } from '../../../../types';

interface AXISReflectionProps {
  session: AXISSession;
  onComplete: (reflection: AXISReflection) => void;
  onBack: () => void;
}

export default function AXISReflection({ session, onComplete, onBack }: AXISReflectionProps) {
  const [salience, setSalience] = useState('');
  const [delta, setDelta] = useState('');
  const [residue, setResidue] = useState('');

  const canContinue = salience.trim().length > 0;

  const handleContinue = () => {
    if (canContinue) {
      onComplete({
        salience: salience.trim(),
        delta: delta.trim() || undefined,
        residue: residue.trim() || undefined,
      });
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-serif text-amber-50 mb-1">{session.title}</h2>
        <p className="text-slate-400 text-sm">Capture what mattered</p>
      </div>

      {/* What stood out */}
      <div>
        <label className="block text-sm font-semibold text-amber-200 mb-2 uppercase tracking-wider">
          What stood out? *
        </label>
        <textarea
          value={salience}
          onChange={(e) => setSalience(e.target.value)}
          placeholder="What surprised you? What felt important or true?"
          rows={4}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
        />
      </div>

      {/* What changed */}
      <div>
        <label className="block text-sm font-semibold text-amber-200 mb-2 uppercase tracking-wider">
          What changed, if anything?
        </label>
        <textarea
          value={delta}
          onChange={(e) => setDelta(e.target.value)}
          placeholder="How has your understanding or perspective shifted?"
          rows={3}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
        />
      </div>

      {/* What remains open */}
      <div>
        <label className="block text-sm font-semibold text-amber-200 mb-2 uppercase tracking-wider">
          What remains open?
        </label>
        <textarea
          value={residue}
          onChange={(e) => setResidue(e.target.value)}
          placeholder="What questions or threads are still alive? What might you explore further?"
          rows={3}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-colors resize-none"
        />
      </div>

      {/* Buttons */}
      <div className="space-y-2">
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className="w-full px-4 py-3 bg-amber-600 text-amber-50 rounded-lg hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          Save Reflection
        </button>
        <button
          onClick={onBack}
          className="w-full px-4 py-3 bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors font-medium"
        >
          Back
        </button>
      </div>
    </div>
  );
}
