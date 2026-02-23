import React from 'react';
import { X, Scale } from 'lucide-react';

interface TermsOfServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function TermsOfServiceModal({ isOpen, onClose }: TermsOfServiceModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-2xl bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-stone-800 bg-stone-900/50 sticky top-0 z-10">
                    <div className="flex items-center gap-3 text-indigo-400">
                        <Scale size={24} />
                        <h2 className="text-xl font-bold font-serif italic text-white">Terms of Service</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 text-stone-300">
                    <p className="text-sm text-stone-500">Last Updated: {new Date().toLocaleDateString()}</p>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">1. Acceptance of Terms</h3>
                        <p>
                            By accessing and utilizing AOS (Aura OS), you consent to these Terms of Service. If you disagree with any portion of these terms, you may not access the service.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">2. Not Medical Advice</h3>
                        <p>
                            AOS is an educational tool for personal development, integral life practice, and self-reflection. It is <strong>not a substitute for professional mental health counseling, therapy, or medical advice</strong>. By using this application, you acknowledge that you are solely responsible for your psychological and emotional well-being.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">3. Freemium Software</h3>
                        <p>
                            AOS offers both free and premium subscription tiers. Basic access is provided free of charge utilizing your browser's local storage. Premium features (such as unlimited Cloud Sync and advanced Intelligence Hub functionality) require a paid subscription. We reserve the right to modify our service tiers at our discretion.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">4. Limitation of Liability</h3>
                        <p>
                            Because AOS relies heavily on emergent AI responses, we cannot guarantee the accuracy, completeness, or suitability of generated insights. In no event shall we be held liable for any damages arising out of your use or inability to use the platform.
                        </p>
                    </section>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-stone-800 bg-stone-900/30 flex justify-end shrink-0">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-stone-800 hover:bg-stone-700 text-white font-medium rounded-xl transition-colors"
                    >
                        I Agree
                    </button>
                </div>
            </div>
        </div>
    );
}
