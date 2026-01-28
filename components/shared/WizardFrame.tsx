import React, { ReactNode } from 'react';
import { X, ArrowLeft, ArrowRight, Loader } from 'lucide-react';

interface WizardFrameProps {
  title: string;
  currentStep: number;
  totalSteps: number;
  isLoading?: boolean;
  showBackButton?: boolean;
  nextButtonText?: string;
  onClose: () => void;
  onBack: () => void;
  onNext: () => void;
  accentColor?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'purple' | 'blue' | 'cyan';
  children: ReactNode;
  /** Optional content to show below the header (e.g., insight context banners) */
  headerSlot?: ReactNode;
  /** Optional content for the left side of the footer (e.g., "Save Draft & Close" button) */
  leftFooterSlot?: ReactNode;
}

const colorMap = {
  indigo: 'bg-indigo-600 hover:bg-indigo-700 text-white',
  emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  amber: 'bg-amber-600 hover:bg-amber-700 text-white',
  rose: 'bg-rose-600 hover:bg-rose-700 text-white',
  purple: 'bg-purple-600 hover:bg-purple-700 text-white',
  blue: 'bg-blue-600 hover:bg-blue-700 text-white',
  cyan: 'bg-cyan-600 hover:bg-cyan-700 text-white',
};

const progressColorMap = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  purple: 'bg-purple-500',
  blue: 'bg-blue-500',
  cyan: 'bg-cyan-500',
};

export function WizardFrame({
  title,
  currentStep,
  totalSteps,
  isLoading = false,
  showBackButton = true,
  nextButtonText = 'Next',
  onClose,
  onBack,
  onNext,
  accentColor = 'indigo',
  children,
  headerSlot,
  leftFooterSlot
}: WizardFrameProps) {
  const progressPercentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 overflow-hidden" style={{ height: '100dvh' }}>
      <div className="w-full sm:max-w-2xl lg:max-w-4xl h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90dvh] bg-slate-900 border-x border-slate-700 sm:border rounded-none sm:rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header - Truly sticky because it is a direct flex child */}
        <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 border-b border-slate-700 bg-slate-800/90 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-slate-100 truncate">{title}</h2>
            <span className="text-[10px] sm:text-xs font-mono text-slate-400 bg-slate-800 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full border border-slate-700 shrink-0">
              <span className="hidden sm:inline">Step {currentStep}/{totalSteps}</span>
              <span className="sm:hidden">{currentStep}/{totalSteps}</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition-colors shrink-0"
            aria-label="Close wizard"
          >
            <X className="w-4 sm:w-5 h-4 sm:h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-slate-800">
          <div
            className={`h-full transition-all duration-500 ease-out ${progressColorMap[accentColor]}`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Optional Header Slot (e.g., context banners) */}
        {headerSlot && (
          <div className="px-6 pt-4 bg-slate-900 border-b border-slate-800/50 pb-4">
            {headerSlot}
          </div>
        )}


        {/* Main Content - Improved scrolling for iOS */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 custom-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
          {children}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-3 sm:px-6 py-3 sm:py-4 border-t border-slate-700 bg-slate-800/50">
          <div className="w-full sm:w-auto">
            {leftFooterSlot ? (
              leftFooterSlot
            ) : showBackButton ? (
              <button
                onClick={onBack}
                disabled={isLoading}
                aria-label="Back"
                className="w-full sm:w-auto flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3 sm:w-4 h-3 sm:h-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
            ) : (
              <div /> /* Spacer */
            )}
          </div>

          <button
            onClick={onNext}
            disabled={isLoading}
            aria-label={nextButtonText}
            className={`w-full sm:w-auto flex items-center justify-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 rounded-lg font-medium text-sm transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${colorMap[accentColor]}`}
          >
            {isLoading ? (
              <>
                <Loader className="w-3 sm:w-4 h-3 sm:h-4 animate-spin" />
                <span className="hidden sm:inline">Processing...</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">{nextButtonText}</span>
                <span className="sm:hidden">→</span>
                <ArrowRight className="hidden sm:inline w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
