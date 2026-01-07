
import React from 'react';
// FIX: Correct import path for types.
import { ActiveTab } from '../../types.ts';
import { clearAuthData } from '../../utils/auth';
import {
    Download,
    Upload,
    Trash2,
    LogOut,
    LogIn,
    Menu,
    X,
} from 'lucide-react';
import {
    VesicaPiscisIcon,
    LabyrinthIcon,
    OctagramIcon,
    SquaredCircleIcon,
    TriquetraIcon,
    SolarWheelIcon,
    CompassRoseIcon,
    IcosahedronIcon,
    TetrahedronIcon,
    MerkabaNavIcon,
    TorusIcon,
    PentacleIcon,
    QuaternityIcon,
    AnkhIcon,
    EyeOfHorusIcon,
    SealedDocumentIcon,
    EndlessKnotIcon,
    HendecagramIcon,
    MandalaIcon,
    ScrollIcon,
    NetworkNodesIcon,
    GrowthSpiralIcon,
    SeedOfLifeIcon,
    FlowerOfLifeIcon,
} from './SacredNavIcons';
import { MerkabaIcon } from './MerkabaIcon.tsx';
import { useIsMobile } from '../../hooks/useResponsive';

interface NavSidebarProps {
    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
    onSignIn?: () => void;
    onExport: () => void;
    onImport: () => void;
    onReset: () => void;
    onSummonFlabbergaster: () => void;
    hasUnlockedFlabbergaster?: boolean;
    isOpen?: boolean; // External control for mobile drawer
    onToggle?: () => void; // External toggle handler
}

// Map section headers to their hub tab IDs (matching mobile bottom nav structure)
const groupToHubMap: Record<string, ActiveTab> = {
    'Start Here': 'learn-hub', // Start Here fits conceptually with learning
    'Practice': 'practice-hub',
    'Toolkits': 'tools',
    'Insights & Analysis': 'insights-hub',
    'Theory & Knowledge': 'learn-hub',
    'Resources': 'learn-hub', // Resources fit with learning materials
};

const navItems = [
    // 1. Dashboard (Top)
    { id: 'dashboard', label: 'Dashboard', icon: VesicaPiscisIcon },

    // 2. Start Here (Onboarding)
    { id: 'journey', label: 'The Journey', icon: LabyrinthIcon, group: 'Start Here' },
    { id: 'quiz', label: 'ILP Graph Quiz', icon: OctagramIcon, group: 'Start Here' },

    // 3. Practice (Daily Actions)
    { id: 'stack', label: 'My Stack', icon: SquaredCircleIcon, group: 'Practice' },
    { id: 'tracker', label: 'Daily Tracker', icon: TriquetraIcon, group: 'Practice' },
    { id: 'streaks', label: 'Streaks', icon: SolarWheelIcon, group: 'Practice' },
    { id: 'browse', label: 'Browse Practices', icon: CompassRoseIcon, group: 'Practice' },

    // 4. Toolkits (The 4 Modules)
    { id: 'mind-tools', label: 'Mind Tools', icon: IcosahedronIcon, group: 'Toolkits' },
    { id: 'body-tools', label: 'Body Tools', icon: TetrahedronIcon, group: 'Toolkits' },
    { id: 'spirit-tools', label: 'Spirit Tools', icon: MerkabaNavIcon, group: 'Toolkits' },
    { id: 'shadow-tools', label: 'Shadow Tools', icon: TorusIcon, group: 'Toolkits' },
    { id: 'sensemaking-lab', label: 'Sensemaking Lab', icon: PentacleIcon, group: 'Toolkits' },

    // 5. Insights & Analysis
    { id: 'aqal', label: 'AQAL Report', icon: QuaternityIcon, group: 'Insights & Analysis' },
    { id: 'journal', label: 'Insight Journal', icon: AnkhIcon, group: 'Insights & Analysis' },
    { id: 'recommendations', label: 'Recommendations', icon: EyeOfHorusIcon, group: 'Insights & Analysis' },
    { id: 'print-report', label: 'Print Report', icon: SealedDocumentIcon, group: 'Insights & Analysis' },

    // 6. Theory & Knowledge (Reference)
    { id: 'framework-encyclopedia', label: 'Framework Encyclopedia', icon: EndlessKnotIcon, group: 'Theory & Knowledge' },
    { id: 'integral-theory', label: 'Integral Theory', icon: HendecagramIcon, group: 'Theory & Knowledge' },
    { id: 'aqal-learning', label: 'AQAL Explorer', icon: MandalaIcon, group: 'Theory & Knowledge' },
    { id: 'integral-history', label: 'Integral History', icon: ScrollIcon, group: 'Theory & Knowledge' },
    { id: 'metamodern-bridge', label: 'Metamodern Bridge', icon: NetworkNodesIcon, group: 'Theory & Knowledge' },
    { id: 'practice-ecology', label: 'Practice Ecology', icon: GrowthSpiralIcon, group: 'Theory & Knowledge' },

    // 7. Resources (System)
    { id: 'library', label: 'Library', icon: SeedOfLifeIcon, group: 'Resources' },
    { id: 'outro', label: 'Outro', icon: FlowerOfLifeIcon, group: 'Resources' },
];

const NavButton = ({ item, isActive, onClick }: { item: any, isActive: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-500 group relative overflow-hidden touch-target ${isActive
            ? 'bg-gradient-to-r from-purple-500/20 via-purple-600/15 to-purple-500/10 text-purple-300 font-semibold border border-purple-400/40 shadow-lg'
            : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 hover:border hover:border-purple-500/25 hover:shadow-md'
            }`}
        style={isActive ? {
            boxShadow: '0 8px 32px rgba(192, 132, 252, 0.25), 0 0 24px rgba(192, 132, 252, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(16px)'
        } : {
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(8px)'
        }}
    >
        <item.icon size={18} className="group-hover:scale-110 transition-transform duration-500 ease-out" />
        <span className="font-sans">{item.label}</span>
        {/* Shimmer effect on hover */}
        {!isActive && (
            <div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-10 translate-x-[-100%] group-hover:translate-x-[100%] transition-all duration-1000 ease-out"
                style={{ backgroundSize: '200% 100%' }}
            />
        )}
        {/* Glow effect when active */}
        {isActive && (
            <div
                className="absolute inset-0 rounded-lg opacity-50 animate-glow-pulse"
                style={{
                    background: 'radial-gradient(circle at center, rgba(192, 132, 252, 0.1) 0%, transparent 70%)',
                    pointerEvents: 'none'
                }}
            />
        )}
    </button>
);


export default React.memo(function NavSidebar({ activeTab, setActiveTab, onSignIn, onExport, onImport, onReset, onSummonFlabbergaster, hasUnlockedFlabbergaster = false, isOpen, onToggle }: NavSidebarProps) {
    let lastGroup: string | undefined = undefined;
    const [clickCount, setClickCount] = React.useState(0);
    const clickTimerRef = React.useRef<NodeJS.Timeout | null>(null);

    // Mobile responsiveness
    const isMobile = useIsMobile();
    // Use external control if provided, otherwise internal state
    const [internalMenuOpen, setInternalMenuOpen] = React.useState(false);
    const isMobileMenuOpen = isOpen !== undefined ? isOpen : internalMenuOpen;
    const setIsMobileMenuOpen = onToggle || setInternalMenuOpen;

    const handleSparkClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        const newCount = clickCount + 1;
        setClickCount(newCount);
        console.log(`✦ Flabbergaster spark clicked: ${newCount}/3`);

        // Reset click count if threshold time exceeded
        if (clickTimerRef.current) {
            clearTimeout(clickTimerRef.current);
        }

        if (newCount === 3) {
            // Triple-click detected
            console.log('🌑 FLABBERGASTER SUMMONED!');
            onSummonFlabbergaster();
            setClickCount(0);
        } else {
            // Set timer to reset count after 1.5 seconds
            clickTimerRef.current = setTimeout(() => {
                setClickCount(0);
            }, 1500);
        }
    };

    React.useEffect(() => {
        return () => {
            if (clickTimerRef.current) {
                clearTimeout(clickTimerRef.current);
            }
        };
    }, []);

    // Close mobile menu on route change
    React.useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [activeTab]);

    // Prevent body scroll when mobile menu is open
    React.useEffect(() => {
        if (isMobile && isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isMobile, isMobileMenuOpen]);

    // Render hamburger button for mobile
    if (isMobile) {
        return (
            <>
                {/* Mobile Hamburger Button */}
                <button
                    onClick={() => setIsMobileMenuOpen(true)}
                    className="fixed top-4 left-4 z-40 min-h-[44px] min-w-[44px] p-3 rounded-lg touch-target"
                    style={{
                        background: 'linear-gradient(135deg, rgba(38, 38, 38, 0.95), rgba(26, 26, 26, 0.9))',
                        backdropFilter: 'blur(16px)',
                        border: '1px solid rgba(192, 132, 252, 0.3)',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.8), 0 0 16px rgba(192, 132, 252, 0.2)',
                    }}
                    aria-label="Open navigation menu"
                >
                    <Menu size={20} className="text-purple-300" />
                </button>

                {/* Mobile Backdrop */}
                {isMobileMenuOpen && (
                    <div
                        className="fixed inset-0 bg-black/80 z-40 animate-fade-in"
                        onClick={() => setIsMobileMenuOpen(false)}
                        style={{ backdropFilter: 'blur(4px)' }}
                        aria-hidden="true"
                    />
                )}

                {/* Mobile Drawer */}
                <aside
                    className={`fixed top-0 left-0 w-80 max-w-[85vw] h-screen p-4 flex flex-col z-50 transform transition-transform duration-300 ease-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                        }`}
                    style={{
                        background: 'linear-gradient(180deg, rgba(10, 10, 15, 0.98) 0%, rgba(20, 20, 31, 0.95) 50%, rgba(15, 10, 20, 0.98) 100%)',
                        backdropFilter: 'blur(24px)',
                        borderRight: '1px solid rgba(192, 132, 252, 0.15)',
                        boxShadow: '8px 0 48px rgba(0, 0, 0, 0.9), -2px 0 20px rgba(192, 132, 252, 0.1)',
                    }}
                    aria-label="Mobile navigation"
                >
                    {/* Mobile Header with Close Button */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3 px-2">
                            <div className="relative">
                                <MerkabaIcon
                                    className="text-purple-400"
                                    size={28}
                                    style={{
                                        filter: 'drop-shadow(0 0 12px rgba(192, 132, 252, 0.4))',
                                    }}
                                />
                                {/* Flabbergaster Spark - Mystical easter egg (mobile) */}
                                <button
                                    onClick={handleSparkClick}
                                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full opacity-90 hover:opacity-100 transition-all duration-300 cursor-pointer animate-float"
                                    style={{
                                        background: 'linear-gradient(135deg, rgb(192, 132, 252), rgb(250, 204, 21))',
                                        animation: 'float 4s ease-in-out infinite',
                                        boxShadow: '0 0 12px rgba(192, 132, 252, 0.8), 0 0 24px rgba(250, 204, 21, 0.4), inset 0 0 4px rgba(255, 255, 255, 0.6)',
                                        border: '1.5px solid rgba(255, 255, 255, 0.5)'
                                    }}
                                    aria-label="Flabbergaster spark (triple-tap to unlock)"
                                    title={hasUnlockedFlabbergaster ? "🗝️ Flabbergaster Portal" : ""}
                                />
                            </div>
                            <div>
                                <h1 className="font-display text-2xl font-semibold tracking-tight bg-gradient-to-r from-purple-300 via-purple-200 to-yellow-300 bg-clip-text text-transparent">
                                    Aura OS
                                </h1>
                                <p className="text-xs text-neutral-500 mt-0.5 font-sans tracking-wide">Integral Life Practice</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="min-h-[44px] min-w-[44px] p-2 rounded-lg hover:bg-neutral-800/50 transition-colors touch-target"
                            aria-label="Close navigation menu"
                        >
                            <X size={24} className="text-neutral-400" />
                        </button>
                    </div>

                    {/* Mobile Navigation Content */}
                    <nav className="flex flex-col gap-1 flex-grow overflow-y-auto pr-2 -mr-2">
                        {navItems.map(item => {
                            const isGroupStart = item.group && item.group !== lastGroup;
                            lastGroup = item.group;
                            return (
                                <React.Fragment key={item.id}>
                                    {isGroupStart && (
                                        <div className="mt-5 mb-2">
                                            <h2 className="font-mono text-xs font-semibold text-neutral-500 uppercase px-3 tracking-widest opacity-80">
                                                {item.group}
                                            </h2>
                                            <div className="h-px bg-gradient-to-r from-purple-500/30 via-purple-400/20 to-transparent mt-2.5"></div>
                                        </div>
                                    )}
                                    <NavButton
                                        item={item}
                                        isActive={activeTab === item.id}
                                        onClick={() => setActiveTab(item.id as ActiveTab)}
                                    />
                                </React.Fragment>
                            );
                        })}
                    </nav>

                    {/* Mobile App Settings Section */}
                    <div className="flex-shrink-0 pt-3 border-t border-purple-500/20">
                        <h2 className="font-mono text-xs font-semibold text-neutral-500 uppercase mb-2 px-3 tracking-widest opacity-80">
                            App Settings
                        </h2>
                        <div className="space-y-0.5">
                            <button
                                onClick={onExport}
                                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 hover:border hover:border-purple-500/25 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                                style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                            >
                                <Download size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                                <span>Export Data</span>
                            </button>
                            <button
                                onClick={onImport}
                                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 hover:border hover:border-purple-500/25 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                                style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                            >
                                <Upload size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                                <span>Import Data</span>
                            </button>
                            <button
                                onClick={onReset}
                                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-red-400 hover:bg-red-900/30 hover:border hover:border-red-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                                style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                            >
                                <Trash2 size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                                <span>Reset App</span>
                            </button>
                            {onSignIn && (
                                <button
                                    onClick={onSignIn}
                                    className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-cyan-400 hover:bg-cyan-900/30 hover:border hover:border-cyan-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                                    style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                                >
                                    <LogIn size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                                    <span>Sign In</span>
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    clearAuthData();
                                    window.location.href = '/';
                                }}
                                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-orange-400 hover:bg-orange-900/30 hover:border hover:border-orange-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                                style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                            >
                                <LogOut size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </aside>
            </>
        );
    }

    // Desktop Navigation (unchanged from original)
    return (
        <aside
            className="w-64 p-4 flex flex-col sticky top-0 h-screen"
            style={{
                background: 'linear-gradient(180deg, rgba(10, 10, 15, 0.95) 0%, rgba(20, 20, 31, 0.9) 50%, rgba(15, 10, 20, 0.95) 100%)',
                backdropFilter: 'blur(20px)',
                borderRight: '1px solid rgba(192, 132, 252, 0.12)',
                boxShadow: '8px 0 48px rgba(0, 0, 0, 0.6), -2px 0 20px rgba(192, 132, 252, 0.04), inset -1px 0 2px rgba(192, 132, 252, 0.08)'
            }}
        >
            <div className="flex items-center gap-3 px-2 flex-shrink-0 group cursor-pointer relative mb-1">
                <div className="relative">
                    <MerkabaIcon
                        className="text-purple-400 group-hover:text-purple-300 drop-shadow-lg transition-all duration-500 group-hover:animate-float"
                        size={32}
                        style={{
                            filter: 'drop-shadow(0 0 12px rgba(192, 132, 252, 0.4))',
                            transition: 'all 0.5s ease'
                        }}
                    />
                    {/* Flabbergaster Spark - Mystical easter egg */}
                    <button
                        onClick={handleSparkClick}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSparkClick(e as any);
                            }
                        }}
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full opacity-90 hover:opacity-100 transition-all duration-300 cursor-pointer animate-float"
                        style={{
                            background: 'linear-gradient(135deg, rgb(192, 132, 252), rgb(250, 204, 21))',
                            animation: 'float 4s ease-in-out infinite',
                            boxShadow: '0 0 16px rgba(192, 132, 252, 0.8), 0 0 32px rgba(250, 204, 21, 0.4), inset 0 0 6px rgba(255, 255, 255, 0.6)',
                            border: '2px solid rgba(255, 255, 255, 0.5)'
                        }}
                        aria-label="Flabbergaster spark (triple-click to unlock)"
                        title={hasUnlockedFlabbergaster ? "🗝️ Flabbergaster Portal" : ""}
                    />
                </div>
                <div>
                    <h1 className="font-display text-3xl font-semibold tracking-tight bg-gradient-to-r from-purple-300 via-purple-200 to-yellow-300 bg-clip-text text-transparent" style={{ filter: 'drop-shadow(0 0 8px rgba(192, 132, 252, 0.3))' }}>
                        Aura OS
                    </h1>
                    <p className="text-xs text-neutral-500 mt-0.5 font-sans tracking-wide">Integral Life Practice</p>
                </div>
            </div>
            <nav className="flex flex-col gap-1 mt-6 flex-grow overflow-y-auto pr-2 -mr-2">
                {navItems.map(item => {
                    const isGroupStart = item.group && item.group !== lastGroup;
                    lastGroup = item.group;
                    return (
                        <React.Fragment key={item.id}>
                            {isGroupStart && (
                                <div className="mt-5 mb-2">
                                    <button
                                        onClick={() => {
                                            const hubId = groupToHubMap[item.group!];
                                            if (hubId) {
                                                setActiveTab(hubId as ActiveTab);
                                            }
                                        }}
                                        className="w-full text-left font-mono text-xs font-semibold text-neutral-500 hover:text-purple-400 uppercase px-3 tracking-widest opacity-80 hover:opacity-100 transition-all duration-300 rounded py-1.5 hover:bg-purple-500/10 cursor-pointer group"
                                        aria-label={`Navigate to ${item.group} hub`}
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            {item.group}
                                            <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                                        </span>
                                    </button>
                                    <div className="h-px bg-gradient-to-r from-purple-500/30 via-purple-400/20 to-transparent mt-2.5"></div>
                                </div>
                            )}
                            <NavButton
                                item={item}
                                isActive={activeTab === item.id}
                                onClick={() => setActiveTab(item.id as ActiveTab)}
                            />
                        </React.Fragment>
                    );
                })}
            </nav>
            {/* App Settings Section */}
            <div className="flex-shrink-0 pt-3 border-t border-purple-500/20">
                <h2 className="font-mono text-xs font-semibold text-neutral-500 uppercase mb-2 px-3 tracking-widest opacity-80">
                    App Settings
                </h2>
                <div className="space-y-0.5">
                    <button
                        onClick={onExport}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 hover:border hover:border-purple-500/25 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                        style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                    >
                        <Download size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                        <span>Export Data</span>
                    </button>
                    <button
                        onClick={onImport}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 hover:border hover:border-purple-500/25 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                        style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                    >
                        <Upload size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                        <span>Import Data</span>
                    </button>
                    <button
                        onClick={onReset}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-red-400 hover:bg-red-900/30 hover:border hover:border-red-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                        style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                    >
                        <Trash2 size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                        <span>Reset App</span>
                    </button>
                    {onSignIn && (
                        <button
                            onClick={onSignIn}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-cyan-400 hover:bg-cyan-900/30 hover:border hover:border-cyan-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                            style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                        >
                            <LogIn size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                            <span>Sign In</span>
                        </button>
                    )}
                    <button
                        onClick={() => {
                            clearAuthData();
                            window.location.href = '/';
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-orange-400 hover:bg-orange-900/30 hover:border hover:border-orange-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
                        style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(8px)' }}
                    >
                        <LogOut size={16} className="group-hover:scale-110 transition-transform duration-500 flex-shrink-0" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>
        </aside>
    );
});