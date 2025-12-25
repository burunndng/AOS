import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';

interface WizardLoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  timeoutSeconds?: number;
  onTimeout?: () => void;
  showTimeoutWarning?: boolean;
}

/**
 * WizardLoadingOverlay - Consistent loading UI for all LLM calls in wizards
 *
 * Features:
 * - Animated spinner with message
 * - Timeout warning after configurable duration
 * - Visual feedback for stuck requests
 * - Non-blocking (rendered within wizard content area)
 */
export const WizardLoadingOverlay: React.FC<WizardLoadingOverlayProps> = ({
  isLoading,
  message = 'Processing...',
  timeoutSeconds = 30,
  onTimeout,
  showTimeoutWarning = true,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  // Timer for timeout detection
  useEffect(() => {
    if (!isLoading) {
      setElapsedSeconds(0);
      setTimedOut(false);
      return;
    }

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= timeoutSeconds && !timedOut) {
          setTimedOut(true);
          onTimeout?.();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoading, timeoutSeconds, timedOut, onTimeout]);

  if (!isLoading) return null;

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-slate-700/30 rounded-lg border border-slate-600/50">
      {/* Spinner */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-slate-600 border-t-slate-300 animate-spin" />
      </div>

      {/* Message */}
      <div className="text-center">
        <p className="text-slate-300 font-medium">{message}</p>
        {showTimeoutWarning && (
          <p className="text-xs text-slate-500 mt-1">
            {elapsedSeconds}s {timedOut ? '(taking longer than expected)' : ''}
          </p>
        )}
      </div>

      {/* Timeout Warning */}
      {timedOut && (
        <div className="flex items-start gap-3 p-3 bg-yellow-900/20 border border-yellow-700/50 rounded-lg w-full">
          <AlertCircle size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-200">
            <p className="font-semibold">This is taking longer than expected.</p>
            <p className="text-xs text-yellow-300 mt-1">
              Your request is still processing. Please wait or try closing and reopening the wizard.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WizardLoadingOverlay;
