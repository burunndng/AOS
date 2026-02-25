import React from 'react';
import { ActiveTab } from '../../types.ts';
import {
    VesicaPiscisIcon,
    SquaredCircleIcon,
    MetatronsCubeIcon,
    EyeOfHorusIcon,
    TreeOfLifeIcon,
    FlowerOfLifeIcon,
} from './SacredNavIcons';

interface BottomNavBarProps {
    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
}

const primaryTabs = [
    { id: 'dashboard', label: 'Home', Icon: VesicaPiscisIcon },
    { id: 'practice-hub', label: 'Practice', Icon: SquaredCircleIcon },
    { id: 'tools', label: 'Tools', Icon: MetatronsCubeIcon },
    { id: 'insights-hub', label: 'Insights', Icon: EyeOfHorusIcon },
    { id: 'forum', label: 'Community', Icon: FlowerOfLifeIcon },
    { id: 'learn-hub', label: 'Learn', Icon: TreeOfLifeIcon },
] as const;

export default function BottomNavBar({ activeTab, setActiveTab }: BottomNavBarProps) {
    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-40 lg:hidden"
            style={{
                background: 'linear-gradient(180deg, rgba(10, 10, 15, 0.98) 0%, rgba(20, 20, 31, 0.95) 100%)',
                backdropFilter: 'blur(24px)',
                borderTop: '1px solid rgba(192, 132, 252, 0.15)',
                boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.6), 0 -1px 4px rgba(192, 132, 252, 0.1)',
                paddingBottom: 'env(safe-area-inset-bottom, 0)',
            }}
            aria-label="Primary navigation"
        >
            <div className="flex items-center justify-around h-20 px-1">
                {primaryTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = tab.Icon;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as ActiveTab)}
                            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-1 py-2 rounded-lg transition-all duration-300 ${isActive ? 'text-purple-300' : 'text-neutral-400 hover:text-neutral-200'
                                }`}
                            style={
                                isActive
                                    ? {
                                        background: 'radial-gradient(circle at center, rgba(192, 132, 252, 0.15) 0%, transparent 70%)',
                                        boxShadow: '0 0 20px rgba(192, 132, 252, 0.2)',
                                    }
                                    : undefined
                            }
                            aria-label={tab.label}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <Icon
                                size={24}
                                className={`mb-1 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}
                                style={isActive ? { filter: 'drop-shadow(0 0 8px rgba(192, 132, 252, 0.6))' } : undefined}
                            />
                            <span className="text-[10px] font-medium font-sans tracking-wide">
                                {tab.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
