import React from 'react';
import type { PolyvagalStateValue } from '../../types';
import { STATE_MARKERS } from '../../data/polyvagalInterventions';

interface Props {
  value: PolyvagalStateValue;
  onChange: (state: PolyvagalStateValue) => void;
  disabled?: boolean;
}

const STATES: { key: PolyvagalStateValue; color: string; activeColor: string; ring: string; focusRing: string }[] = [
  { key: 'ventral', color: 'bg-emerald-950/40 border-emerald-900/40 hover:border-emerald-700/60 hover:bg-emerald-900/30', activeColor: 'bg-emerald-900/60 border-emerald-500', ring: 'ring-emerald-400/50', focusRing: 'focus:ring-emerald-400/50' },
  { key: 'sympathetic', color: 'bg-amber-950/40 border-amber-900/40 hover:border-amber-700/60 hover:bg-amber-900/30', activeColor: 'bg-amber-900/60 border-amber-500', ring: 'ring-amber-400/50', focusRing: 'focus:ring-amber-400/50' },
  { key: 'dorsal', color: 'bg-slate-950/40 border-slate-800/40 hover:border-slate-600/60 hover:bg-slate-800/50', activeColor: 'bg-slate-800/80 border-slate-500', ring: 'ring-slate-400/50', focusRing: 'focus:ring-slate-400/50' },
];

export function AutonomicLadder({ value, onChange, disabled = false }: Props) {
  return (
    <div className="flex flex-col gap-2 w-full max-w-md mx-auto" role="radiogroup" aria-label="Autonomic nervous system state">
      {STATES.map(({ key, color, activeColor, ring, focusRing }) => {
        const marker = STATE_MARKERS[key];
        const isActive = value === key;
        return (
          <button
            key={key}
            data-state={key}
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange(key)}
            className={`
              ${isActive ? activeColor : color} border rounded-2xl p-4 sm:p-5 text-left transition-all duration-300 ease-out
              ${isActive ? `ring-2 ${ring} shadow-lg shadow-black/20` : 'opacity-80 hover:opacity-100'}
              disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 ${focusRing}
            `}
          >
            <p className="font-serif text-base sm:text-lg text-stone-100 font-semibold">{marker.label}</p>
            <p className="text-sm text-stone-300 mt-1 italic leading-relaxed">{marker.somatic}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {marker.body_cues.map(cue => (
                <span key={cue} className="text-xs bg-stone-950/30 rounded px-2 py-0.5 text-stone-400">{cue}</span>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
