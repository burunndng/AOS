/**
 * Anomalies Log
 * Shows last 5 glitch encounters in a simple list
 * One button to open MIRAGE for explanation
 */

import React from 'react';
import { AlertCircle, ChevronRight } from 'lucide-react';
import { getGlitchEncounters } from '../../lib/promptSafetyValidator';

interface AnomaliesLogProps {
  onOpenMirage?: () => void;
}

export function AnomaliesLog({ onOpenMirage }: AnomaliesLogProps) {
  const encounters = getGlitchEncounters().slice(-5).reverse();

  if (encounters.length === 0) {
    return null; // Don't show if nothing happened
  }

  const handleMirageClick = () => {
    if (onOpenMirage) {
      onOpenMirage();
    } else {
      // Fallback: emit event for parent to handle
      window.dispatchEvent(new CustomEvent('openMirage'));
    }
  };

  return (
    <div className="bg-slate-800/30 border border-amber-600/20 rounded p-4 space-y-3">
      <h3 className="text-sm font-mono font-bold text-amber-200 flex items-center gap-2">
        <AlertCircle size={16} />
        Recent Moments
      </h3>

      <div className="space-y-2">
        {encounters.map((enc, idx) => {
          const time = new Date(enc.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          });

          const tokenPreview = enc.detections[0]?.token || 'Unknown';

          return (
            <div
              key={idx}
              className="text-xs bg-slate-700/30 rounded p-2 flex justify-between items-center"
            >
              <div>
                <div className="text-slate-400">{time}</div>
                <div className="text-amber-300 font-mono">{tokenPreview}</div>
              </div>
              <button
                onClick={handleMirageClick}
                className="text-amber-400 hover:text-amber-200 transition-colors"
                title="Learn why this happened in MIRAGE"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
