import React from 'react';
import { BrainCircuit, Hand, Flame, Shield, Lightbulb } from 'lucide-react';
import { ActiveTab } from '../../types.ts';

interface ToolsHubTabProps {
    setActiveTab: (tab: ActiveTab) => void;
}

const toolCategories = [
    {
        id: 'mind-tools',
        label: 'Mind Tools',
        description: 'Cognitive exercises, belief work, perspective shifting',
        icon: BrainCircuit,
        color: 'from-blue-500 to-indigo-600',
        glowColor: 'rgba(99, 102, 241, 0.3)',
    },
    {
        id: 'body-tools',
        label: 'Body Tools',
        description: 'Somatic practices, movement, bodywork',
        icon: Hand,
        color: 'from-emerald-500 to-teal-600',
        glowColor: 'rgba(20, 184, 166, 0.3)',
    },
    {
        id: 'spirit-tools',
        label: 'Spirit Tools',
        description: 'Meditation, contemplation, presence practices',
        icon: Flame,
        color: 'from-amber-500 to-orange-600',
        glowColor: 'rgba(245, 158, 11, 0.3)',
    },
    {
        id: 'shadow-tools',
        label: 'Shadow Tools',
        description: 'IFS, 3-2-1 process, shadow integration',
        icon: Shield,
        color: 'from-purple-500 to-violet-600',
        glowColor: 'rgba(139, 92, 246, 0.3)',
    },
    {
        id: 'sensemaking-lab',
        label: 'Sensemaking Lab',
        description: 'Pattern recognition, synthesis, insight mapping',
        icon: Lightbulb,
        color: 'from-cyan-500 to-sky-600',
        glowColor: 'rgba(14, 165, 233, 0.3)',
    },
];

export default function ToolsHubTab({ setActiveTab }: ToolsHubTabProps) {
    return (
        <div className="max-w-4xl mx-auto pb-48">
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-100 mb-3">
                    Practice Tools
                </h1>
                <p className="text-slate-400 text-lg">
                    Explore the four ILP modules and synthesis lab
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                {toolCategories.map((tool) => {
                    const Icon = tool.icon;
                    return (
                        <button
                            key={tool.id}
                            onClick={() => setActiveTab(tool.id as ActiveTab)}
                            className="group relative p-6 rounded-2xl text-left transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                            style={{
                                background: 'linear-gradient(135deg, rgba(30, 30, 40, 0.9), rgba(20, 20, 30, 0.95))',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                boxShadow: `0 4px 24px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)`,
                            }}
                        >
                            {/* Hover glow effect */}
                            <div
                                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                style={{
                                    background: `radial-gradient(circle at center, ${tool.glowColor} 0%, transparent 70%)`,
                                }}
                            />

                            <div className="relative z-10 flex items-start gap-4">
                                <div
                                    className={`flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
                                >
                                    <Icon size={28} className="text-white" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h3 className="text-xl font-semibold text-slate-100 group-hover:text-white transition-colors mb-1">
                                        {tool.label}
                                    </h3>
                                    <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors line-clamp-2">
                                        {tool.description}
                                    </p>
                                </div>

                                {/* Arrow indicator */}
                                <div className="flex-shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <svg
                                        className="w-5 h-5 text-slate-400"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
