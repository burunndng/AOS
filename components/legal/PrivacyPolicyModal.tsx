import React from 'react';
import { X, Shield } from 'lucide-react';

interface PrivacyPolicyModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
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
                    <div className="flex items-center gap-3 text-emerald-400">
                        <Shield size={24} />
                        <h2 className="text-xl font-bold font-serif italic text-white">Privacy Policy</h2>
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
                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">1. Local-First Architecture</h3>
                        <p>
                            AOS (Aura OS) is built with a local-first philosophy. By default, your practice sessions, insights, and preferences are stored exclusively on your device using your browser's local storage. This data never leaves your device unless you explicitly enable cloud sync or use our AI features.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">2. AI Integration & Data Processing</h3>
                        <p>
                            When utilizing AI-powered features (such as the Intelligence Hub or advanced practice wizards), specifically selected text from your session is securely transmitted to our AI partners (e.g., Anthropic, OpenAI, or Google) exclusively for the purpose of generating insights.
                        </p>
                        <p>
                            We act as a proxy to conceal your API keys and rate-limit requests. <b>Your data is not retained by us</b> and our AI partners are strictly prohibited from using your data to train their models pursuant to their enterprise privacy agreements.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">3. Cloud Sync (Optional)</h3>
                        <p>
                            If you choose to create an account to unlock Premium or cross-device capabilities, your data will be securely synced to our encrypted database (hosted via Supabase), protected by Row Level Security (RLS). You retain full ownership of this data and may request total deletion at any time.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-lg font-bold text-white">4. Your GDPR Rights</h3>
                        <p>
                            You maintain the right to:
                            <ul className="list-disc pl-5 mt-2 space-y-1">
                                <li>Access your data (via the "Export Data" functionality located in Settings).</li>
                                <li>Erase your data instantly by clearing your browser's local storage or clicking "Reset All Data".</li>
                            </ul>
                        </p>
                    </section>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-stone-800 bg-stone-900/30 flex justify-end shrink-0">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-stone-800 hover:bg-stone-700 text-white font-medium rounded-xl transition-colors"
                    >
                        Understood
                    </button>
                </div>
            </div>
        </div>
    );
}
