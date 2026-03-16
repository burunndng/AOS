import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { StorageManager } from '../../.claude/lib/storageManager';
import {
    HyperTesseractIcon,
    ThirdEyeIcon,
    MerkabaIcon,
    TesseractIcon,
    AscensionFlameIcon,
} from '../visualizations/SacredGeometryIcons';
import { CompassRoseIcon } from '../shared/SacredNavIcons';

const DISMISSED_KEY = 'aura-extended-onboarding-dismissed';

const steps = [
    {
        icon: MerkabaIcon,
        color: 'text-amber-400',
        glow: 'from-amber-600/20 to-transparent',
        border: 'border-amber-500/20',
        bg: 'bg-amber-500/8',
        title: 'Pick a module',
        description: 'Mind, Body, Spirit, or Shadow — each domain has tools built for a specific dimension of your development.',
        index: '01',
    },
    {
        icon: TesseractIcon,
        color: 'text-teal-400',
        glow: 'from-teal-600/20 to-transparent',
        border: 'border-teal-500/20',
        bg: 'bg-teal-500/8',
        title: 'Run a wizard',
        description: 'Step-by-step guided sessions that end with an AI-generated insight saved to your practice history.',
        index: '02',
    },
    {
        icon: HyperTesseractIcon,
        color: 'text-purple-400',
        glow: 'from-purple-600/20 to-transparent',
        border: 'border-purple-500/20',
        bg: 'bg-purple-500/8',
        title: 'Your Intelligence Hub',
        description: 'After several sessions, it synthesizes patterns across all your work into one coherent picture.',
        index: '03',
    },
    {
        icon: ThirdEyeIcon,
        color: 'text-rose-400',
        glow: 'from-rose-600/20 to-transparent',
        border: 'border-rose-500/20',
        bg: 'bg-rose-500/8',
        title: 'Start in Learn',
        description: 'New here? Head to Browse → Start Here for a curated path through the most foundational tools.',
        index: '04',
    },
    {
        icon: AscensionFlameIcon,
        color: 'text-emerald-400',
        glow: 'from-emerald-600/20 to-transparent',
        border: 'border-emerald-500/20',
        bg: 'bg-emerald-500/8',
        title: 'Browse All Practices',
        description: 'Tap "Browse" to explore the full library — 47 wizards organized by module and type.',
        index: '05',
    },
];

// Spring tokens per Alchemical Void system
const SPRING_MODAL = { type: 'spring', stiffness: 220, damping: 26, mass: 0.9 } as const;
const EASE_QUICK = { duration: 0.18, ease: [0.25, 0.1, 0.25, 1.0] } as const;

export default function ExtendedOnboarding() {
    const [open, setOpen] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        const val = StorageManager.getUntyped(DISMISSED_KEY);
        if (val) {
            setDismissed(true);
        } else {
            // Small delay so dashboard renders first
            const t = setTimeout(() => setOpen(true), 600);
            return () => clearTimeout(t);
        }
    }, []);

    const handleDismiss = () => {
        StorageManager.setUntyped(DISMISSED_KEY, true);
        setDismissed(true);
        setOpen(false);
    };

    return (
        <>
            {/* Full-screen overlay */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1.0] }}
                        className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-stone-950/92 backdrop-blur-md"
                        role="dialog"
                        aria-modal="true"
                        aria-label="How to use AuraOS"
                    >
                        {/* Ambient radial glow behind card */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-600/5 rounded-full blur-3xl" />
                            <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-3xl" />
                        </div>

                        {/* Modal card */}
                        <motion.div
                            initial={{ opacity: 0, y: 28, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -16, scale: 0.97 }}
                            transition={SPRING_MODAL}
                            className="relative w-full max-w-lg bg-stone-950 border border-stone-700/30 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden"
                        >
                            {/* Top accent line */}
                            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-teal-500/40 to-transparent" />

                            {/* Subtle inner glow */}
                            <div className="absolute inset-0 bg-gradient-to-b from-teal-600/5 via-transparent to-purple-600/5 pointer-events-none" />

                            {/* Header */}
                            <div className="relative flex items-start justify-between px-7 pt-7 pb-0">
                                <div>
                                    <div className="flex items-center gap-2.5 mb-1.5">
                                        <div className="h-px w-6 bg-gradient-to-r from-teal-500/60 to-transparent" />
                                        <span className="text-[10px] font-mono text-teal-400/70 tracking-[0.15em] uppercase">Getting started</span>
                                    </div>
                                    <h2 className="text-xl sm:text-2xl font-serif font-light text-stone-100 tracking-wide leading-snug">
                                        Five things to know
                                    </h2>
                                    <p className="text-sm text-stone-500 mt-1 font-light">
                                        Everything you need to begin your practice.
                                    </p>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.92 }}
                                    transition={EASE_QUICK}
                                    onClick={handleDismiss}
                                    className="p-2 -mr-1 -mt-1 rounded-xl text-stone-600 hover:text-stone-400 hover:bg-stone-800/60 transition-colors"
                                    aria-label="Close"
                                >
                                    <X size={16} />
                                </motion.button>
                            </div>

                            {/* Steps */}
                            <div className="relative px-7 pt-6 pb-3 space-y-3">
                                {steps.map((step, i) => {
                                    const Icon = step.icon;
                                    return (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -12 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.9, delay: 0.08 + i * 0.07 }}
                                            className={`group flex items-start gap-4 rounded-xl border ${step.border} ${step.bg} px-4 py-3.5 transition-all duration-200 hover:border-white/10`}
                                        >
                                            {/* Icon container */}
                                            <div className={`relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${step.color}`}>
                                                <div className={`absolute inset-0 rounded-lg bg-gradient-to-br ${step.glow} opacity-60`} />
                                                <Icon size={22} color="currentColor" />
                                            </div>

                                            {/* Text */}
                                            <div className="flex-1 min-w-0 pt-0.5">
                                                <div className="flex items-baseline gap-2">
                                                    <span className={`text-xs font-mono ${step.color} opacity-50 tabular-nums`}>{step.index}</span>
                                                    <span className="text-sm font-semibold text-stone-200 tracking-tight">{step.title}</span>
                                                </div>
                                                <p className="text-xs text-stone-500 mt-0.5 leading-relaxed font-light">{step.description}</p>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Footer */}
                            <div className="relative px-7 py-5 flex items-center justify-between border-t border-stone-800/60 mt-1">
                                <p className="text-xs text-stone-600 font-light">
                                    You can reopen this from the Dashboard anytime.
                                </p>
                                <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    transition={EASE_QUICK}
                                    onClick={handleDismiss}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600/15 hover:bg-teal-600/25 border border-teal-500/25 hover:border-teal-500/40 text-teal-300 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
                                >
                                    Begin practice
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Inline re-open trigger (shown on dashboard after dismissed) */}
            <AnimatePresence>
                {dismissed && !open && (
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setOpen(true)}
                        className="flex items-center gap-1.5 mx-auto text-[11px] font-mono text-stone-600 hover:text-stone-400 tracking-[0.1em] uppercase transition-colors duration-150"
                    >
                        <span>How to use AuraOS</span>
                        <span className="opacity-50">↓</span>
                    </motion.button>
                )}
            </AnimatePresence>
        </>
    );
}
