import React from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';

interface WizardFrameProps {
  title: string;
  currentStep: number;
  totalSteps: number;
  isLoading?: boolean;
  children: React.ReactNode;
  onClose: () => void;
  onBack: () => void;
  onNext: () => void;
  showBackButton?: boolean;
  nextButtonText?: string;
  showProgress?: boolean;
  showSequenceContext?: React.ReactNode;
  maxWidth?: string;
  accentColor?: string; // e.g., 'amber', 'purple', 'blue'
}

/**
 * WizardFrame - Shared component for wizard UI structure
 * Reduces duplication across all 26 wizards by standardizing:
 * - Modal wrapper and styling
 * - Header with title and close button
 * - Progress bar
 * - Main content area
 * - Footer with navigation buttons
 * - Loading state
 */
export const WizardFrame: React.FC<WizardFrameProps> = ({
  title,
  currentStep,
  totalSteps,
  isLoading,
  children,
  onClose,
  onBack,
  onNext,
  showBackButton = true,
  nextButtonText = 'Next',
  showProgress = true,
  showSequenceContext,
  maxWidth = 'max-w-2xl',
  accentColor = 'amber',
}) => {
  const progressPercent = (currentStep / totalSteps) * 100;

  // Accent color styles
  const accentColorMap: Record<string, string> = {
    amber: 'text-amber-300',
    purple: 'text-purple-300',
    blue: 'text-blue-300',
    emerald: 'text-emerald-300',
    rose: 'text-rose-300',
    slate: 'text-slate-300',
  };

  const accentClass = accentColorMap[accentColor] || accentColorMap.amber;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
      <div className={`bg-slate-800 border border-slate-700 rounded-lg shadow-2xl w-full ${maxWidth} flex flex-col max-h-[90vh]`}>
        {/* Header */}
        <header className="p-4 border-b border-slate-700 flex justify-between items-center">
          <h2 className={`text-2xl font-bold font-mono tracking-tight ${accentClass}`}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-300 transition"
            aria-label="Close wizard"
          >
            <X size={24} />
          </button>
        </header>

        {/* Progress Bar */}
        {showProgress && (
          <div className="px-6 pt-4 pb-2">
            <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-slate-400 to-slate-300 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="text-xs text-slate-400 mt-2 text-center">
              Step {currentStep} of {totalSteps}
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="p-6 flex-grow overflow-y-auto space-y-4">
          {/* Sequence Context (optional) */}
          {showSequenceContext && showSequenceContext}

          {/* Step Content */}
          {children}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center gap-3 p-4 bg-slate-700/30 rounded-lg">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-400 border-t-slate-200" />
              <p className="text-slate-400 text-sm">Processing...</p>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="p-4 border-t border-slate-700 flex justify-between items-center bg-slate-800/50">
          <button
            onClick={onClose}
            className="text-sm text-slate-400 hover:text-white transition"
          >
            Save Draft & Close
          </button>
          <div className="flex gap-3">
            {showBackButton && (
              <button
                onClick={onBack}
                disabled={isLoading}
                className="bg-slate-600 hover:bg-slate-700 disabled:bg-slate-700 disabled:opacity-50 text-white px-4 py-2 rounded-md font-medium flex items-center gap-2 transition"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <button
              onClick={onNext}
              disabled={isLoading}
              className="btn-luminous px-4 py-2 rounded-md font-medium flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {nextButtonText} <ArrowRight size={16} />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
