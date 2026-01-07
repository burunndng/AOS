import React from 'react';
import { Home, LayoutDashboard, BrainCircuit, Sparkles, Menu } from 'lucide-react';
import { ActiveTab } from '../../types.ts';

interface BottomNavBarProps {
    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
    onOpenDrawer: () => void;
}

const primaryTabs = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'stack', label: 'Practice', icon: LayoutDashboard },
    { id: 'mind-tools', label: 'Tools', icon: BrainCircuit }, // Goes to Mind Tools (main toolkit), others in drawer
    { id: 'recommendations', label: 'Insights', icon: Sparkles },
    { id: 'more', label: 'More', icon: Menu, isDrawerTrigger: true },
] as const;

export default function BottomNavBar({ activeTab, setActiveTab, onOpenDrawer }: BottomNavBarProps) {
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
            <div className="flex items-center justify-around h-20 px-2">
                {primaryTabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = tab.icon;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => {
                                if (tab.isDrawerTrigger) {
                                    console.log('[BottomNav] Opening drawer for:', tab.label);
                                    onOpenDrawer();
                                } else {
                                    console.log('[BottomNav] Navigating to:', tab.id);
                                    setActiveTab(tab.id as ActiveTab);
                                }
                            }}
                            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-3 py-2 rounded-lg transition-all duration-300 ${isActive && !tab.isDrawerTrigger
                                ? 'text-purple-300'
                                : 'text-neutral-400 hover:text-neutral-200'
                                }`}
                            style={
                                isActive && !tab.isDrawerTrigger
                                    ? {
                                        background: 'radial-gradient(circle at center, rgba(192, 132, 252, 0.15) 0%, transparent 70%)',
                                        boxShadow: '0 0 20px rgba(192, 132, 252, 0.2)',
                                    }
                                    : undefined
                            }
                            aria-label={tab.label}
                            aria-current={isActive && !tab.isDrawerTrigger ? 'page' : undefined}
                        >
                            <Icon
                                size={22}
                                className={`mb-1 transition-transform duration-300 ${isActive && !tab.isDrawerTrigger ? 'scale-110' : 'group-hover:scale-105'
                                    }`}
                                style={
                                    isActive && !tab.isDrawerTrigger
                                        ? { filter: 'drop-shadow(0 0 8px rgba(192, 132, 252, 0.6))' }
                                        : undefined
                                }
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
