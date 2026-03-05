import React from 'react';
import type { PolyvagalStateValue } from '../../types';
import { STATE_MARKERS } from '../../data/polyvagalInterventions';

interface Props {
  value: PolyvagalStateValue;
  onChange: (state: PolyvagalStateValue) => void;
  disabled?: boolean;
}

const STATES: { key: PolyvagalStateValue; color: string; ring: string; focusRing: string }[] = [
  { key: 'ventral', color: 'bg-emerald-900/60 border-emerald-600', ring: 'ring-emerald-400', focusRing: 'focus:ring-emerald-400' },
  { key: 'sympathetic', color: 'bg-amber-900/60 border-amber-600', ring: 'ring-amber-400', focusRing: 'focus:ring-amber-400' },
  { key: 'dorsal', color: 'bg-slate-800/80 border-slate-500', ring: 'ring-slate-300', focusRing: 'focus:ring-slate-300' },
];

export function AutonomicLadder({ value, onChange, disabled = false }: Props) {
  return (
    <div className="flex flex-col gap-2 w-full max-w-md mx-auto" role="radiogroup" aria-label="Autonomic nervous system state">
      {STATES.map(({ key, color, ring, focusRing }) => {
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
              ${color} border rounded-lg p-3 sm:p-4 text-left transition-all
              ${isActive ? `ring-2 ${ring}` : 'opacity-70 hover:opacity-100'}
              disabled:cursor-not-allowed focus:outline-none focus:ring-2 ${focusRing}
            `}
          >
            <p className="font-serif text-sm sm:text-base text-stone-100 font-semibold">{marker.label}</p>
            <p className="text-xs text-stone-300 mt-1 italic">{marker.somatic}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {marker.body_cues.map(cue => (
                <span key={cue} className="text-xs bg-black/30 rounded px-2 py-0.5 text-stone-400">{cue}</span>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
