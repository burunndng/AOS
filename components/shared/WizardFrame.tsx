import React, { ReactNode, useState, useEffect } from 'react';
import { AOSRejectIcon, AOSArrowIcon, AetherBreathIcon } from '../visualizations/SacredGeometryIcons';
import { SacredLockIcon } from './SacredNavIcons';
import { WizardLoadingOverlay } from './WizardLoadingOverlay';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from './ToastContext';
import type { ModuleKey } from '../../types';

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
  accentColor?: 'teal' | 'emerald' | 'amber' | 'rose' | 'purple' | 'blue';
  /** Explicit module for --module-accent token scoping. Derived from accentColor when omitted. */
  module?: ModuleKey;
  children: ReactNode;
  /** Optional content to show below the header (e.g., insight context banners) */
  headerSlot?: ReactNode;
  /** Optional content for the left side of the footer (e.g., "Save Draft & Close" button) */
  leftFooterSlot?: ReactNode;
  /** When true, blurs content and shows a Pro upgrade overlay */
  premiumGated?: boolean;
  /** When true, disables the Next button (in addition to isLoading) */
  nextButtonDisabled?: boolean;
  /** Optional error message to display as an inline banner AND a toast notification */
  errorMessage?: string | null;
  /** Copy for the shared contemplative loading state shown while a step is processing. */
  loadingMessage?: string;
  loadingSubmessage?: string;
}

const colorMap = {
  teal: 'bg-teal-600 hover:bg-teal-700 text-white',
  emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  amber: 'bg-amber-600 hover:bg-amber-700 text-white',
  rose: 'bg-rose-600 hover:bg-rose-700 text-white',
  purple: 'bg-purple-600 hover:bg-purple-700 text-white',
  blue: 'bg-blue-600 hover:bg-blue-700 text-white',
};

const progressColorMap = {
  teal: 'bg-teal-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  purple: 'bg-purple-500',
  blue: 'bg-blue-500',
};

const moduleByAccent: Record<string, ModuleKey> = {
  purple: 'shadow',
  rose: 'shadow',
  blue: 'mind',
  emerald: 'body',
  teal: 'spirit',
  amber: 'mind',
};

async function redirectToCheckout(userId: string, userEmail?: string) {
  const res = await fetch('/api/stripe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'checkout', userId, userEmail }),
  });
  const { url } = await res.json();
  if (url) window.location.href = url;
}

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
  accentColor = 'teal',
  module,
  children,
  headerSlot,
  leftFooterSlot,
  premiumGated = false,
  nextButtonDisabled = false,
  errorMessage,
  loadingMessage = 'Holding this moment…',
  loadingSubmessage = 'Your reflection is being prepared.',
}: WizardFrameProps) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [upgrading, setUpgrading] = useState(false);
  const [gateDismissed, setGateDismissed] = useState(false);
  const [lastToastedError, setLastToastedError] = useState<string | null>(null);
  const progressPercentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));
  const resolvedModule = module ?? moduleByAccent[accentColor];

  // Fire a toast when errorMessage changes (deduplicated)
  useEffect(() => {
    if (errorMessage && errorMessage !== lastToastedError) {
      addToast(errorMessage, 'error', 5000);
      setLastToastedError(errorMessage);
    } else if (!errorMessage) {
      setLastToastedError(null);
    }
  }, [errorMessage, lastToastedError, addToast]);

  return (
    <div data-module={resolvedModule} className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-sm p-0 sm:p-4 overflow-hidden" style={{ height: '100dvh' }}>
      <div data-module={resolvedModule} className="w-full sm:max-w-2xl lg:max-w-4xl h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90dvh] bg-slate-900 border-x border-slate-700 sm:border rounded-none sm:rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header - Truly sticky because it is a direct flex child */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-6 py-3 sm:py-4 border-b border-slate-700 bg-slate-800/90 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
            <h2 className="text-sm sm:text-xl font-bold font-serif text-slate-100 truncate">{title}</h2>
            <span className="text-[10px] sm:text-xs font-mono text-slate-300 bg-slate-800 px-1 sm:px-2 py-0.5 sm:py-1 rounded-full border border-slate-700 shrink-0">
              {currentStep}/{totalSteps}
            </span>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition-colors shrink-0 -mr-1 sm:mr-0"
            aria-label="Close wizard"
          >
            <AOSRejectIcon size={20} />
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


        {/* Inline error banner */}
        {errorMessage && (
          <div role="alert" className="mx-3 sm:mx-6 mt-3 flex items-start gap-2 p-3 rounded-lg bg-purple-900/30 border border-purple-700/50 text-purple-200 text-sm">
            <AOSRejectIcon aria-hidden="true" size={16} className="mt-0.5 flex-shrink-0 text-purple-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Main Content - Improved scrolling for iOS */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 custom-scrollbar relative" style={{ WebkitOverflowScrolling: 'touch' }}>
          <div className={premiumGated && !gateDismissed ? 'blur-sm pointer-events-none select-none' : undefined}>
            {children}
          </div>
          {premiumGated && !gateDismissed && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm z-10">
              <div className="text-center px-6 py-8 bg-slate-900 border border-amber-700/40 rounded-2xl shadow-2xl max-w-sm mx-4">
                <div className="w-14 h-14 rounded-full bg-amber-900/30 border border-amber-600/40 flex items-center justify-center mx-auto mb-4">
                  <SacredLockIcon size={32} className="text-amber-400" />
                </div>
                <h3 className="text-lg font-display text-amber-300 mb-2">Pro Feature</h3>
                <p className="text-sm text-slate-400 mb-5 leading-relaxed">
                  This practice is available on the Pro plan. Upgrade to unlock unlimited access.
                </p>
                <button
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-slate-950 text-sm font-semibold rounded-lg transition-colors disabled:opacity-60"
                  disabled={upgrading}
                  onClick={async () => {
                    if (!user?.id) return;
                    setUpgrading(true);
                    await redirectToCheckout(user.id, user.email ?? undefined);
                    setUpgrading(false);
                  }}
                >
                  <div className="w-3.5 h-3.5 rotate-45 border-2 border-slate-950 shrink-0" /> {upgrading ? 'Redirecting…' : 'Get Pro Access'}
                </button>
                <button
                  className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  onClick={() => setGateDismissed(true)}
                >
                  Maybe Later
                </button>
              </div>
            </div>
          )}
        </main>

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
                className="w-full sm:w-auto flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:ring-purple-500/60"
              >
                <AOSArrowIcon size={14} className="-rotate-90" />
                <span className="hidden sm:inline">Back</span>
              </button>
            ) : (
              <div /> /* Spacer */
            )}
          </div>

          <button
            onClick={onNext}
            disabled={isLoading || nextButtonDisabled}
            aria-label={nextButtonText}
            className={`w-full sm:w-auto flex items-center justify-center gap-1 sm:gap-2 px-4 sm:px-6 py-2 rounded-lg font-medium text-sm transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:ring-white/40 ${colorMap[accentColor]}`}
          >
            {isLoading ? (
              <>
                <AetherBreathIcon size={16} color="currentColor" className="text-current animate-pulse" />
                <span>Holding…</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">{nextButtonText}</span>
                <span className="sm:hidden">→</span>
                <AOSArrowIcon size={16} className="rotate-90 hidden sm:inline" />
              </>
            )}
          </button>
        </div>
      </div>
      <WizardLoadingOverlay
        isLoading={isLoading}
        message={loadingMessage}
        submessage={loadingSubmessage}
        onCancel={onClose}
      />
    </div>
  );
}
