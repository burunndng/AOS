import React from 'react';
import { ActiveTab } from '../../types.ts';
import {
    QuaternityIcon,
    LotusIcon,
    EyeOfHorusIcon,
    SealedDocumentIcon,
} from '../shared/SacredNavIcons';
import PremiumFeatureGate from '../shared/PremiumFeatureGate';

interface InsightsHubTabProps {
    setActiveTab: (tab: ActiveTab) => void;
}

const insightItems = [
    {
        id: 'aqal',
        label: 'AQAL Report',
        description: 'Comprehensive integral analysis',
        Icon: QuaternityIcon,
        color: 'from-purple-950 to-violet-900',
        glowColor: 'rgba(139, 92, 246, 0.3)',
    },
    {
        id: 'my-insights',
        label: 'My Insights',
        description: 'Track detected patterns & address them',
        Icon: LotusIcon,
        color: 'from-rose-950 to-pink-900',
        glowColor: 'rgba(244, 63, 94, 0.3)',
    },
    {
        id: 'recommendations',
        label: 'Recommendations',
        description: 'AI-powered practice suggestions',
        Icon: EyeOfHorusIcon,
        color: 'from-amber-950 to-orange-900',
        glowColor: 'rgba(245, 158, 11, 0.3)',
        isPremium: true,
    },
    {
        id: 'print-report',
        label: 'Print Report',
        description: 'Generate printable progress report',
        Icon: SealedDocumentIcon,
        color: 'from-emerald-950 to-teal-900',
        glowColor: 'rgba(20, 184, 166, 0.3)',
        isPremium: true,
    },
];

export default function InsightsHubTab({ setActiveTab }: InsightsHubTabProps) {
    return (
        <div className="max-w-4xl mx-auto pb-28 lg:pb-32">
            <div className="text-center mb-10 pb-6 border-b border-white/5">
                <div className="w-20 h-20 mx-auto rounded-full bg-stone-900/50 border border-purple-500/20 flex flex-col items-center justify-center mb-6 text-purple-400">
                    <QuaternityIcon size={32} />
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif text-slate-100 mb-4">
                    The Intelligence Hub
                </h1>
                <p className="text-slate-300 text-lg max-w-xl mx-auto font-light leading-relaxed">
                    Complete your first practice to generate cross-practice intelligence. As you engage with the various tools, this hub will automatically analyze your patterns.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                {insightItems.map((item) => {
                    const Icon = item.Icon;

                    const getModuleStyles = (id: string) => {
                        switch (id) {
                            case 'aqal': return 'border-purple-500/30 bg-stone-950 text-purple-400 shadow-purple-900/20';
                            case 'my-insights': return 'border-rose-500/30 bg-stone-950 text-rose-400 shadow-rose-900/20';
                            case 'recommendations': return 'border-amber-500/30 bg-stone-950 text-amber-400 shadow-amber-900/20';
                            case 'print-report': return 'border-emerald-500/30 bg-stone-950 text-emerald-400 shadow-emerald-900/20';
                            default: return 'border-stone-700 bg-stone-950 text-stone-400';
                        }
                    };

                    const moduleStyles = getModuleStyles(item.id);

                    return (
                        <PremiumFeatureGate key={item.id} featureName={item.label} isPremiumFeature={item.isPremium}>
                            <button
                                onClick={() => setActiveTab(item.id as ActiveTab)}
                                className="group relative p-6 rounded-2xl text-left transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] w-full"
                                style={{
                                    background: 'linear-gradient(135deg, rgba(15, 15, 20, 0.95), rgba(5, 5, 10, 0.98))',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.03)',
                                }}
                            >
                                <div
                                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                    style={{
                                        background: `radial-gradient(circle at center, ${item.glowColor} 0%, transparent 70%)`,
                                    }}
                                />
                                <div className="relative z-10 flex items-start gap-4">
                                    <div
                                        className={`flex-shrink-0 w-14 h-14 rounded-xl border flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-110 ${moduleStyles}`}
                                    >
                                        <Icon size={28} className="text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-xl font-semibold text-slate-100 group-hover:text-white transition-colors mb-1 font-serif italic">
                                            {item.label}
                                        </h3>
                                        <p className="text-sm text-slate-300 group-hover:text-slate-300 transition-colors">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        </PremiumFeatureGate>
                    );
                })}
            </div>
        </div>
    );
}
