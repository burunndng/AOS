import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Activity, Eye, Compass, ChevronRight, Check } from 'lucide-react';
import { StorageManager } from '../../.claude/lib/storageManager';

const ONBOARDING_KEY = 'aura-has-onboarded';

export default function AppOnboarding() {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState(0);

    useEffect(() => {
        // Check if the user has completed onboarding
        const hasOnboarded = StorageManager.getUntyped(ONBOARDING_KEY);
        if (!hasOnboarded) {
            setIsOpen(true);
        }
    }, []);

    if (!isOpen) return null;

    const handleComplete = () => {
        StorageManager.setUntyped(ONBOARDING_KEY, true);
        setIsOpen(false);
    };

    const handleNext = () => {
        if (step < slides.length - 1) {
            setStep(s => s + 1);
        } else {
            handleComplete();
        }
    };

    const slides = [
        {
            title: "Welcome to Aura OS",
            subtitle: "Your Integral Life Practice Environment",
            description: "A digital architecture for human development, built on the four quadrants of integral theory: Body, Mind, Spirit, and Shadow.",
            icon: <Compass size={48} className="text-indigo-400 mb-6" />,
            gradient: "from-indigo-600/20 to-rose-600/20"
        },
        {
            title: "The Four Modules",
            subtitle: "A balanced practice ecosystem",
            description: "Every part of you requires a different kind of attention. Explore the Body for somatic grounding, the Mind for cognitive restructuring, the Spirit for non-dual awareness, and the Shadow for integrating hidden parts.",
            icon: (
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center"><Activity className="text-rose-400" /></div>
                    <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center"><BrainCircuit className="text-cyan-400" /></div>
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center"><Eye className="text-amber-400" /></div>
                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center"><Compass className="text-purple-400" /></div>
                </div>
            ),
            gradient: "from-rose-600/20 to-cyan-600/20"
        },
        {
            title: "The Intelligence Hub",
            subtitle: "Pattern recognition across your life",
            description: "As you complete practices and wizards, Aura analyzes your sessions securely on-device. It connects the dots between a physical symptom, a recurring shadow projection, and a cognitive bias.",
            icon: <BrainCircuit size={48} className="text-cyan-400 mb-6" />,
            gradient: "from-cyan-600/20 to-purple-600/20"
        },
        {
            title: "Ready to Begin?",
            subtitle: "Your data is entirely under your control",
            description: "Practice freely with local storage, or create an account to unlock cloud sync, cross-device access, and advanced intelligence features.",
            icon: <Check size={48} className="text-emerald-400 mb-6" />,
            gradient: "from-emerald-600/20 to-indigo-600/20"
        }
    ];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
            <AnimatePresence mode="wait">
                <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative w-full max-w-2xl bg-stone-900 border border-indigo-500/30 rounded-2xl shadow-2xl overflow-hidden`}
                >
                    {/* Subtle background glow */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${slides[step].gradient} opacity-50 transition-colors duration-1000`} />

                    <div className="relative p-8 sm:p-12 flex flex-col items-center text-center space-y-6 min-h-[400px] justify-center">
                        {slides[step].icon}

                        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-100 tracking-tight">
                            {slides[step].title}
                        </h1>

                        <h2 className="text-lg text-indigo-300 font-medium">
                            {slides[step].subtitle}
                        </h2>

                        <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-lg mx-auto">
                            {slides[step].description}
                        </p>
                    </div>

                    {/* Footer Controls */}
                    <div className="relative p-6 bg-stone-950/50 border-t border-indigo-500/20 flex items-center justify-between">
                        <div className="flex gap-2">
                            {slides.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${idx === step ? 'w-8 bg-indigo-500' : 'w-2 bg-stone-700'
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            onClick={handleNext}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-indigo-900/20 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-stone-900"
                        >
                            {step === slides.length - 1 ? 'Start Practicing' : 'Continue'}
                            {step < slides.length - 1 && <ChevronRight size={18} />}
                        </button>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
