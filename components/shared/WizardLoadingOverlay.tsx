import React, { useState, useEffect } from 'react';
import { AOSClockIcon, AOSRejectIcon, AetherBreathIcon } from '../visualizations/SacredGeometryIcons';

interface WizardLoadingOverlayProps {
  isLoading?: boolean;
  message?: string;
  submessage?: string;
  timeoutSeconds?: number;
  onCancel?: () => void;
}

export function WizardLoadingOverlay({
  isLoading = true,
  message = 'Aura is thinking...',
  submessage = 'Connecting to collective intelligence...',
  timeoutSeconds = 30,
  onCancel
}: WizardLoadingOverlayProps) {
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setShowTimeoutWarning(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowTimeoutWarning(true);
    }, timeoutSeconds * 1000);

    return () => clearTimeout(timer);
  }, [isLoading, timeoutSeconds]);

  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="bg-slate-900 border border-slate-700 p-8 rounded-2xl shadow-2xl max-w-sm w-full flex flex-col items-center text-center">
        
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border border-teal-500/25 flex items-center justify-center animate-pulse">
            <AetherBreathIcon size={34} color="currentColor" className="text-teal-400" />
          </div>
        </div>

        <h3 className="text-xl font-bold text-slate-100 mb-2">{message}</h3>
        <p className="text-sm text-slate-400 mb-6">{submessage}</p>

        {showTimeoutWarning && (
          <div className="mb-6 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-2 text-left">
            <AOSClockIcon size={16} color="currentColor" className="text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-300">
              This is taking longer than usual. Please check your connection or try again.
            </p>
          </div>
        )}

        {onCancel && (
          <button 
            onClick={onCancel}
            className="min-h-[44px] inline-flex items-center gap-2 px-3 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            <AOSRejectIcon size={14} color="currentColor" />
            <span>Cancel and return</span>
          </button>
        )}
      </div>
    </div>
  );
}
