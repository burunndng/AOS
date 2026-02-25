import React, { useState } from 'react';
import { useSubscription } from '../../hooks/useSubscription';
import PremiumPaywallModal from './PremiumPaywallModal';

interface PremiumFeatureGateProps {
    children: React.ReactNode;
    featureName: string;
    isPremiumFeature?: boolean;
}

/**
 * A wrapper component that gates premium features.
 * In Phase 4 Dormant Mode, this always allows access.
 */
export default function PremiumFeatureGate({
    children,
    featureName,
    isPremiumFeature = true
}: PremiumFeatureGateProps) {
    const { isProOrAbove } = useSubscription();
    const [showPaywall, setShowPaywall] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    // DORMANT_MODE = true means all premium features are unlocked for everyone.
    // Set to false when ready to launch Freemium.
    const DORMANT_MODE = false;

    const hasAccess = DORMANT_MODE || isProOrAbove || !isPremiumFeature || dismissed;

    if (!hasAccess) {
        return (
            <div className="relative w-full h-full min-h-[200px] flex items-center justify-center rounded-xl border border-stone-800 bg-stone-900/50 overflow-hidden">
                {/* Blurred background version of the content */}
                <div className="absolute inset-0 opacity-20 pointer-events-none blur-sm transition-all select-none">
                    {children}
                </div>

                {/* Upgrade Prompt */}
                <div className="relative z-10 flex flex-col items-center p-6 text-center space-y-4">
                    <p className="text-amber-400 font-medium">Premium Feature</p>
                    <h3 className="text-xl font-bold text-white">{featureName}</h3>

                    <button
                        onClick={() => setShowPaywall(true)}
                        className="mt-2 px-6 py-2.5 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white rounded-xl font-semibold shadow-lg transition-all"
                    >
                        Unlock Now
                    </button>
                </div>

                <PremiumPaywallModal
                    isOpen={showPaywall}
                    onClose={() => { setShowPaywall(false); setDismissed(true); }}
                    featureName={featureName}
                />
            </div>
        );
    }

    return <>{children}</>;
}
