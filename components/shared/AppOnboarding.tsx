import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { StorageManager } from '../../.claude/lib/storageManager';
import {
    MerkabaIcon,
    TesseractIcon,
    ResonatorIcon,
    CelestialRoseIcon,
    ThirdEyeIcon,
    HyperTesseractIcon,
    AscensionFlameIcon,
} from '../visualizations/SacredGeometryIcons';

const ONBOARDING_KEY = 'aura-has-onboarded';

// Gateway wizards for the quadrant entry slide
const quadrantPaths = [
    {
        label: 'Understand Yourself',
        sublabel: 'Mind',
        description: 'Map your thinking patterns and developmental edges',
        color: 'text-teal-400',
        bg: 'bg-teal-500/10 border-teal-500/30 hover:bg-teal-500/20',
        icon: <TesseractIcon size={28} color="currentColor" />,
        wizardId: 'kegan',
    },
    {
        label: 'Meet Your Unconscious',
        sublabel: 'Shadow',
        description: 'Explore the hidden parts driving your reactions',
        color: 'text-purple-400',
        bg: 'bg-purple-500/10 border-purple-500/30 hover:bg-purple-500/20',
        icon: <ResonatorIcon size={28} color="currentColor" />,
        wizardId: 'ifs',
    },
    {
        label: 'Come Home to Your Body',
        sublabel: 'Body',
        description: 'Ground yourself through somatic awareness',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20',
        icon: <CelestialRoseIcon size={28} color="currentColor" />,
        wizardId: 'integral-body-architect',
    },
    {
        label: 'Go Deeper',
        sublabel: 'Spirit',
        description: 'Open to states beyond ordinary awareness',
        color: 'text-amber-400',
        bg: 'bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20',
        icon: <ThirdEyeIcon size={28} color="currentColor" />,
        wizardId: 'contemplative-inquiry',
    },
];

// Module cards for the Four Modules slide
const moduleCards = [
    { label: 'Mind', color: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/30', icon: <TesseractIcon size={28} color="currentColor" /> },
    { label: 'Shadow', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30', icon: <ResonatorIcon size={28} color="currentColor" /> },
    { label: 'Body', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', icon: <CelestialRoseIcon size={28} color="currentColor" /> },
    { label: 'Spirit', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30', icon: <ThirdEyeIcon size={28} color="currentColor" /> },
];

interface AppOnboardingProps {
    onStartWizard?: (wizardId: string) => void;
}

export default function AppOnboarding({ onStartWizard }: AppOnboardingProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState(0);
    const nextButtonRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const hasOnboarded = StorageManager.getUntyped(ONBOARDING_KEY);
        if (!hasOnboarded) {
            setIsOpen(true);
        }
    }, []);

    // Auto-focus next button for keyboard accessibility
    useEffect(() => {
        if (isOpen && nextButtonRef.current) {
            nextButtonRef.current.focus();
        }
    }, [isOpen, step]);

    // Focus trap: keep Tab/Shift+Tab within the modal
    useEffect(() => {
        if (!isOpen) return;
        const handleTab = (e: KeyboardEvent) => {
            if (e.key !== 'Tab' || !dialogRef.current) return;
            const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey) {
                if (document.activeElement === first) { e.preventDefault(); last?.focus(); }
            } else {
                if (document.activeElement === last) { e.preventDefault(); first?.focus(); }
            }
        };
        document.addEventListener('keydown', handleTab);
        return () => document.removeEventListener('keydown', handleTab);
    }, [isOpen]);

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

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            handleComplete();
        }
    };

    const slides = [
        {
            title: "Welcome to Aura OS",
            subtitle: "Your Integral Life Practice Environment",
            description: "A digital architecture for human development, built on the four quadrants of integral theory — Body, Mind, Spirit, and Shadow — woven together into one living practice.",
            icon: (
                <div className="text-amber-400 mb-4">
                    <MerkabaIcon size={72} color="currentColor" />
                </div>
            ),
            accentBorder: 'border-amber-500/30',
            accentDot: 'bg-amber-500',
            subtitleColor: 'text-amber-300',
            gradient: 'from-amber-600/10 via-stone-900 to-stone-950',
            buttonColor: 'bg-amber-600 hover:bg-amber-500 shadow-lg shadow-amber-900/30 focus:ring-amber-400',
        },
        {
            title: "The Four Modules",
            subtitle: "A balanced practice ecosystem",
            description: "Every part of you requires a different kind of attention. Mind for cognitive restructuring, Shadow for hidden integration, Body for somatic grounding, Spirit for non-dual awareness.",
            icon: (
                <div className="grid grid-cols-2 gap-3 mb-4 w-fit mx-auto">
                    {moduleCards.map(m => (
                        <div key={m.label} className={`w-16 h-16 rounded-xl border flex flex-col items-center justify-center gap-1 ${m.bg} ${m.color}`}>
                            {m.icon}
                            <span className="text-[10px] font-semibold tracking-wide opacity-80">{m.label}</span>
                        </div>
                    ))}
                </div>
            ),
            accentBorder: 'border-teal-500/30',
            accentDot: 'bg-teal-500',
            subtitleColor: 'text-teal-300',
            gradient: 'from-teal-600/10 via-stone-900 to-stone-950',
            buttonColor: 'bg-teal-600 hover:bg-teal-500 shadow-lg shadow-teal-900/30 focus:ring-teal-400',
        },
        {
            title: "The Intelligence Hub",
            subtitle: "Pattern recognition across your life",
            description: "As you complete practices, Aura analyzes your sessions locally — connecting dots between physical symptoms, recurring shadow projections, and cognitive biases into one synthesized picture.",
            icon: (
                <div className="text-purple-400 mb-4">
                    <HyperTesseractIcon size={72} color="currentColor" />
                </div>
            ),
            accentBorder: 'border-purple-500/30',
            accentDot: 'bg-purple-500',
            subtitleColor: 'text-purple-300',
            gradient: 'from-purple-600/10 via-stone-900 to-stone-950',
            buttonColor: 'bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-900/30 focus:ring-purple-400',
        },
        {
            title: "Ready to Begin?",
            subtitle: "Your data is entirely under your control",
            description: "Practice freely with local storage, or create an account to unlock cloud sync, cross-device access, and the full Intelligence Hub experience.",
            icon: (
                <div className="text-emerald-400 mb-4">
                    <AscensionFlameIcon size={72} color="currentColor" />
                </div>
            ),
            accentBorder: 'border-emerald-500/30',
            accentDot: 'bg-emerald-500',
            subtitleColor: 'text-emerald-300',
            gradient: 'from-emerald-600/10 via-stone-900 to-stone-950',
            buttonColor: 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-900/30 focus:ring-emerald-400',
        },
        {
            title: "Where do you want to start?",
            subtitle: "Choose your entry point",
            description: "",
            icon: null,
            accentBorder: 'border-slate-600/40',
            accentDot: 'bg-slate-500',
            subtitleColor: 'text-slate-300',
            gradient: 'from-slate-700/10 via-stone-900 to-stone-950',
            isQuadrantSlide: true,
        },
    ];

    const slide = slides[step];
    if (!slide) return null;

    return (
        <div
            ref={dialogRef}
            className="fixed bottom-0 left-0 right-0 z-[100] flex items-end justify-center p-4 sm:p-6 pb-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboarding-title"
            onKeyDown={handleKeyDown}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -16, scale: 0.97 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative w-full max-w-lg bg-stone-950 border ${slide.accentBorder} rounded-2xl shadow-2xl overflow-hidden`}
                >
                    {/* Background gradient */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${slide.gradient} opacity-60 transition-all duration-700`} />

                    {/* Top decorative line */}
                    <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-current to-transparent ${slide.subtitleColor} opacity-40`} />

                    {'isQuadrantSlide' in slide && slide.isQuadrantSlide ? (
                        <div className="relative px-6 pt-8 pb-6 flex flex-col items-center text-center space-y-4">
                            <motion.h1
                                id="onboarding-title"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1, duration: 0.4 }}
                                className="text-2xl font-serif font-bold text-stone-100 tracking-tight"
                            >
                                {slide.title}
                            </motion.h1>
                            <motion.h2
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.15, duration: 0.4 }}
                                className="text-xs font-medium tracking-wide uppercase text-slate-400"
                            >
                                {slide.subtitle}
                            </motion.h2>
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2, duration: 0.4 }}
                                className="grid grid-cols-2 gap-3 w-full mt-2"
                            >
                                {quadrantPaths.map((path) => (
                                    <button
                                        key={path.wizardId}
                                        onClick={() => {
                                            handleComplete();
                                            onStartWizard?.(path.wizardId);
                                        }}
                                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-left transition-all duration-200 ${path.bg} ${path.color}`}
                                    >
                                        {path.icon}
                                        <span className="text-xs font-bold tracking-wide">{path.label}</span>
                                        <span className="text-[10px] text-stone-400 leading-tight">{path.description}</span>
                                    </button>
                                ))}
                            </motion.div>
                            <div className="relative w-full pt-4 border-t border-stone-800/60 flex items-center justify-between">
                                <div className="flex gap-1.5 items-center">
                                    {slides.map((_, idx) => (
                                        <motion.div
                                            key={idx}
                                            animate={{ width: idx === step ? 24 : 6, opacity: idx === step ? 1 : 0.35 }}
                                            transition={{ duration: 0.3 }}
                                            className={`h-1.5 rounded-full ${slide.accentDot}`}
                                        />
                                    ))}
                                </div>
                                <button
                                    onClick={handleComplete}
                                    className="text-xs text-stone-500 hover:text-stone-300 transition-colors"
                                >
                                    Skip for now
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                        <div className="relative px-8 pt-12 pb-8 flex flex-col items-center text-center space-y-5 min-h-[380px] justify-center">
                            {/* Icon */}
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                            >
                                {slide.icon}
                            </motion.div>

                            <motion.h1
                                id="onboarding-title"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15, duration: 0.4 }}
                                className="text-2xl sm:text-3xl font-serif font-bold text-stone-100 tracking-tight"
                            >
                                {slide.title}
                            </motion.h1>

                            <motion.h2
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2, duration: 0.4 }}
                                className={`text-sm font-medium tracking-wide uppercase ${slide.subtitleColor}`}
                            >
                                {slide.subtitle}
                            </motion.h2>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.25, duration: 0.4 }}
                                className="text-stone-400 text-sm sm:text-base leading-relaxed max-w-sm mx-auto"
                            >
                                {slide.description}
                            </motion.p>
                        </div>

                        {/* Footer */}
                        <div className="relative px-8 py-5 bg-stone-950/70 border-t border-stone-800/60 flex items-center justify-between">
                            {/* Progress dots */}
                            <div className="flex gap-1.5 items-center">
                                {slides.map((_, idx) => (
                                    <motion.div
                                        key={idx}
                                        animate={{ width: idx === step ? 24 : 6, opacity: idx === step ? 1 : 0.35 }}
                                        transition={{ duration: 0.3 }}
                                        className={`h-1.5 rounded-full ${slide.accentDot}`}
                                    />
                                ))}
                            </div>

                            <button
                                ref={nextButtonRef}
                                onClick={handleNext}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-950 ${'buttonColor' in slide ? slide.buttonColor : ''}`}
                            >
                                Continue
                                <ChevronRight size={16} />
                            </button>
                        </div>
                        </>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
