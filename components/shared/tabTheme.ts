/**
 * Tab Identity System
 * 
 * Provides distinct visual themes and layout presets for Learning/Theory tabs
 * while maintaining overall design coherence.
 */

import { AstralCompassIcon, IcosahedronIcon } from '../visualizations/SacredGeometryIcons';
import { CompassRoseIcon, GrowthSpiralIcon, NetworkNodesIcon, ScrollIcon } from './SacredNavIcons';
import type { SacredIconComponent } from '../../.claude/lib/iconMap';

/**
 * Layout presets define different page structures
 */
export type TabLayoutPreset = 'reading' | 'atlas' | 'lab' | 'canvas';

/**
 * Tab theme configuration
 */
export interface TabTheme {
  /** Display label for the tab */
  label: string;
  
  /** Icon component (sacred geometry — see .claude/lib/iconMap SacredIconComponent) */
  icon: SacredIconComponent;
  
  /** Accent color (Tailwind class) - used for highlights and borders */
  accent: string;
  
  /** Header gradient background (Tailwind gradient classes) */
  headerBg: string;
  
  /** Page background style (Tailwind classes or gradient) */
  pageBg: string;
  
  /** Surface/card background (Tailwind classes) */
  surfaceBg: string;
  
  /** Layout preset for this tab */
  preset: TabLayoutPreset;
  
  /** Optional glow effect for sacred/special tabs */
  glow?: string;
  
  /** Optional texture/pattern for background */
  texture?: string;
}

/**
 * Tab theme registry
 * Maps tab identifiers to their visual themes
 */
export const TAB_THEMES: Record<string, TabTheme> = {
  'aqal-learning': {
    label: 'AQAL Explorer',
    icon: CompassRoseIcon,
    accent: 'purple-400',
    headerBg: 'from-slate-950 via-purple-950/10 to-slate-950',
    pageBg: 'bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950',
    surfaceBg: 'bg-slate-900/30 border-slate-800/40',
    preset: 'canvas',
    glow: '0 0 40px rgba(167, 139, 250, 0.06)', // Subtle purple glow
    texture: 'radial-gradient(circle at 50% 50%, rgba(167, 139, 250, 0.02) 0%, transparent 50%)',
  },
  
  'integral-theory': {
    label: 'Integral Theory',
    icon: IcosahedronIcon,
    accent: 'indigo-400',
    headerBg: 'from-indigo-950/40 via-slate-950 to-slate-950',
    pageBg: 'bg-gradient-to-br from-slate-950 via-indigo-950/15 to-slate-950',
    surfaceBg: 'bg-slate-900/50 border-indigo-800/30',
    preset: 'atlas',
    texture: 'radial-gradient(ellipse 80% 50% at 20% 20%, rgba(99, 102, 241, 0.04) 0%, transparent 50%)',
  },
  
  'integral-history': {
    label: 'Integral History',
    icon: ScrollIcon,
    accent: 'violet-400',
    headerBg: 'from-violet-950/30 via-slate-950 to-slate-950',
    pageBg: 'bg-gradient-to-br from-slate-950 via-violet-950/10 to-slate-950',
    surfaceBg: 'bg-slate-900/40 border-violet-800/25',
    preset: 'reading',
    texture: 'radial-gradient(ellipse 60% 40% at 80% 80%, rgba(139, 92, 246, 0.03) 0%, transparent 50%)',
  },
  
  'metamodern-bridge': {
    label: 'Metamodern Bridge',
    icon: NetworkNodesIcon,
    accent: 'fuchsia-400',
    headerBg: 'from-fuchsia-950/30 via-slate-950 to-slate-950',
    pageBg: 'bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950',
    surfaceBg: 'bg-slate-900/50 border-fuchsia-800/30',
    preset: 'lab',
    texture: 'radial-gradient(ellipse 70% 50% at 30% 30%, rgba(217, 70, 239, 0.04) 0%, transparent 60%)',
  },
  
  'practice-ecology': {
    label: 'Practice Ecology',
    icon: GrowthSpiralIcon,
    accent: 'emerald-400',
    headerBg: 'from-emerald-950/30 via-slate-950 to-slate-950',
    pageBg: 'bg-gradient-to-b from-slate-950 via-emerald-950/10 to-slate-950',
    surfaceBg: 'bg-slate-900/40 border-emerald-800/25',
    preset: 'canvas',
    texture: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(16, 185, 129, 0.03) 0%, transparent 50%)',
  },
  
  'journey': {
    label: 'Journey',
    icon: AstralCompassIcon,
    accent: 'sky-400',
    headerBg: 'from-sky-950/30 via-slate-950 to-slate-950',
    pageBg: 'bg-gradient-to-b from-slate-950 via-sky-950/10 to-slate-950',
    surfaceBg: 'bg-slate-900/40 border-sky-800/25',
    preset: 'canvas',
    texture: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(56, 189, 248, 0.03) 0%, transparent 50%)',
  },
  
  'quiz': {
    label: 'ILP Knowledge',
    icon: CompassRoseIcon,
    accent: 'stone-300',
    headerBg: 'from-stone-950/80 via-stone-950 to-stone-950',
    pageBg: 'bg-stone-950',
    surfaceBg: 'bg-stone-900/40 border-stone-800/25',
    preset: 'reading',
    texture: 'radial-gradient(ellipse 50% 50% at 70% 30%, rgba(167, 139, 250, 0.03) 0%, transparent 50%)',
  },
};

/**
 * Get theme for a specific tab
 */
export const getTabTheme = (tabId: string): TabTheme | undefined => {
  return TAB_THEMES[tabId];
};

/**
 * Get layout-specific wrapper classes
 * These provide subtle structural hints without forcing rigid layouts
 */
export const getLayoutClasses = (preset: TabLayoutPreset): string => {
  switch (preset) {
    case 'reading':
      // Centered, narrower content for comfortable reading
      return 'max-w-5xl mx-auto px-6 sm:px-8';
    
    case 'atlas':
      // Asymmetric layout with space for left sidebar/TOC
      return 'max-w-7xl mx-auto px-6 sm:px-8';
    
    case 'lab':
      // Full-width workspace for dense content/tools
      return 'max-w-full px-6 sm:px-8 lg:px-12';
    
    case 'canvas':
      // Immersive, allow full-width sections
      return 'w-full';
    
    default:
      return 'max-w-6xl mx-auto px-6 sm:px-8';
  }
};
