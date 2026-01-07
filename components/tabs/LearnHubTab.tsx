import React from 'react';
import { Map, HelpCircle, Book, BookOpen, History, Network, Sprout, Library, Globe } from 'lucide-react';
import { ActiveTab } from '../../types.ts';

interface LearnHubTabProps {
    setActiveTab: (tab: ActiveTab) => void;
}

const learnItems = [
    // Start Here
    {
        id: 'journey',
        label: 'The Journey',
        description: 'Interactive onboarding experience',
        icon: Map,
        color: 'from-purple-500 to-violet-600',
        glowColor: 'rgba(139, 92, 246, 0.3)',
        category: 'Start Here',
    },
    {
        id: 'quiz',
        label: 'ILP Graph Quiz',
        description: 'Assess your integral understanding',
        icon: HelpCircle,
        color: 'from-pink-500 to-rose-600',
        glowColor: 'rgba(236, 72, 153, 0.3)',
        category: 'Start Here',
    },
    // Theory & Knowledge
    {
        id: 'framework-encyclopedia',
        label: 'Framework Encyclopedia',
        description: 'Comprehensive integral reference',
        icon: Book,
        color: 'from-blue-500 to-indigo-600',
        glowColor: 'rgba(99, 102, 241, 0.3)',
        category: 'Theory',
    },
    {
        id: 'integral-theory',
        label: 'Integral Theory',
        description: 'Core concepts and principles',
        icon: BookOpen,
        color: 'from-cyan-500 to-sky-600',
        glowColor: 'rgba(14, 165, 233, 0.3)',
        category: 'Theory',
    },
    {
        id: 'aqal-learning',
        label: 'AQAL Explorer',
        description: 'Deep dive into AQAL framework',
        icon: BookOpen,
        color: 'from-teal-500 to-emerald-600',
        glowColor: 'rgba(20, 184, 166, 0.3)',
        category: 'Theory',
    },
    {
        id: 'integral-history',
        label: 'Integral History',
        description: 'Evolution of integral thought',
        icon: History,
        color: 'from-amber-500 to-orange-600',
        glowColor: 'rgba(245, 158, 11, 0.3)',
        category: 'Theory',
    },
    {
        id: 'metamodern-bridge',
        label: 'Metamodern Bridge',
        description: 'Connecting integral and metamodern',
        icon: Network,
        color: 'from-violet-500 to-purple-600',
        glowColor: 'rgba(139, 92, 246, 0.3)',
        category: 'Theory',
    },
    {
        id: 'practice-ecology',
        label: 'Practice Ecology',
        description: 'How practices interconnect',
        icon: Sprout,
        color: 'from-green-500 to-emerald-600',
        glowColor: 'rgba(34, 197, 94, 0.3)',
        category: 'Theory',
    },
    // Resources
    {
        id: 'library',
        label: 'Library',
        description: 'Curated resources and readings',
        icon: Library,
        color: 'from-slate-500 to-gray-600',
        glowColor: 'rgba(100, 116, 139, 0.3)',
        category: 'Resources',
    },
    {
        id: 'outro',
        label: 'Outro',
        description: 'Closing thoughts and next steps',
        icon: Globe,
        color: 'from-indigo-500 to-blue-600',
        glowColor: 'rgba(99, 102, 241, 0.3)',
        category: 'Resources',
    },
];

export default function LearnHubTab({ setActiveTab }: LearnHubTabProps) {
    const categories = ['Start Here', 'Theory', 'Resources'];

    return (
        <div className="max-w-4xl mx-auto pb-32">
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-100 mb-3">
                    Learn
                </h1>
                <p className="text-slate-400 text-lg">
                    Explore integral theory and deepen your understanding
                </p>
            </div>

            {categories.map((category) => {
                const categoryItems = learnItems.filter((item) => item.category === category);
                return (
                    <div key={category} className="mb-8">
                        <h2 className="text-lg font-semibold text-slate-300 mb-4 px-1">{category}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {categoryItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id as ActiveTab)}
                                        className="group relative p-5 rounded-xl text-left transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                                        style={{
                                            background: 'linear-gradient(135deg, rgba(30, 30, 40, 0.9), rgba(20, 20, 30, 0.95))',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.4)',
                                        }}
                                    >
                                        <div
                                            className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                            style={{
                                                background: `radial-gradient(circle at center, ${item.glowColor} 0%, transparent 70%)`,
                                            }}
                                        />
                                        <div className="relative z-10 flex items-center gap-4">
                                            <div
                                                className={`flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
                                            >
                                                <Icon size={24} className="text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-lg font-semibold text-slate-100 group-hover:text-white transition-colors">
                                                    {item.label}
                                                </h3>
                                                <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
