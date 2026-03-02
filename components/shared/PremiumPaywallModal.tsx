import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Check } from 'lucide-react';
import { useSubscription } from '../../hooks/useSubscription';

interface PremiumPaywallModalProps {
    isOpen: boolean;
    onClose: () => void;
    featureName?: string;
}

export default function PremiumPaywallModal({ isOpen, onClose, featureName = 'This feature' }: PremiumPaywallModalProps) {
    const { tier, isProOrAbove: isPremiumActive } = useSubscription();
    // TODO Phase 4: Once Stripe checkout is implemented, update this to use actual loading state
    // from useSubscription or from a Stripe session state hook. For now, hardcoded to false
    // since no async operation is being performed (upgrade button shows alert only).
    const isLoading = false;

    if (!isOpen) return null;

    const handleUpgrade = () => {
        // TODO Phase 4: Implement Stripe checkout session redirection
        console.log('Redirecting to Stripe checkout...');
        alert('Stripe integration coming in Phase 4. Upgrade disabled for now.');
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
            <AnimatePresence mode="wait">
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full max-w-lg bg-stone-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden"
                >
                    {/* Subtle background glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-600/20 to-rose-600/20 opacity-50 transition-colors duration-1000" />

                    <div className="relative p-8 sm:p-10 flex flex-col text-center space-y-6">
                        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center shadow-lg shadow-amber-500/20 mb-2">
                            <Crown className="text-white w-8 h-8" />
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-100 tracking-tight">
                            Aura OS Premium
                        </h2>

                        <p className="text-teal-300 font-medium">
                            {featureName} requires an active subscription
                        </p>

                        <ul className="text-left text-slate-300 space-y-4 mt-6 mb-8 max-w-sm mx-auto w-full">
                            <li className="flex items-start gap-3">
                                <Check className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                                <span>Unlimited Local LLM Intelligence</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Check className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                                <span>All 27 Specialized Practice Wizards</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Check className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                                <span>Cross-Device Cloud Syncing</span>
                            </li>
                        </ul>

                        <button
                            onClick={handleUpgrade}
                            disabled={isLoading || isPremiumActive}
                            className="w-full py-4 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white rounded-xl font-semibold text-lg transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-stone-900 disabled:opacity-50"
                        >
                            {isLoading ? 'Checking status...' : isPremiumActive ? 'Already Premium' : 'Upgrade to Premium'}
                        </button>

                        <button
                            onClick={onClose}
                            className="text-stone-400 hover:text-white transition-colors text-sm mt-4"
                        >
                            Maybe Later
                        </button>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
