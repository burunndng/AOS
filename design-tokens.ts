/**
 * Design Tokens - Single source of truth for Aura OS styling
 * Use these in components instead of hardcoded values
 */

export const colors = {
  // Neutrals (grays)
  neutral: {
    950: '#0a0a0a',
    900: '#1a1a1a',
    800: '#2d2d2d',
    700: '#3f3f3f',
    600: '#525252',
    500: '#737373',
    400: '#a3a3a3',
    300: '#d4d4d4',
    100: '#f5f5f5',
  },
  // Accent colors - General purpose semantic colors
  accent: {
    // Blues (Mind, clarity, intellect)
    blue: {
      500: '#3b82f6',
      400: '#60a5fa',
      bg: 'rgba(30, 58, 138, 0.2)',
      border: 'rgba(59, 130, 246, 0.3)',
    },
    cyan: {
      500: '#06b6d4',
      400: '#22d3ee',
      bg: 'rgba(8, 51, 68, 0.2)',
      border: 'rgba(6, 182, 212, 0.3)',
    },
    // Purples (Shadow, mystery, depth)
    purple: {
      500: '#a855f7',
      400: '#c084fc',
      bg: 'rgba(88, 28, 135, 0.2)',
      border: 'rgba(168, 85, 247, 0.3)',
    },
    violet: {
      500: '#8b5cf6',
      400: '#a78bfa',
      bg: 'rgba(76, 29, 149, 0.2)',
      border: 'rgba(139, 92, 246, 0.3)',
    },
    // Greens (Body, vitality, growth)
    emerald: {
      500: '#10b981',
      400: '#34d399',
      bg: 'rgba(5, 46, 22, 0.2)',
      border: 'rgba(16, 185, 129, 0.3)',
    },
    green: {
      500: '#22c55e',
      400: '#4ade80',
      bg: 'rgba(20, 83, 45, 0.2)',
      border: 'rgba(34, 197, 94, 0.3)',
    },
    // Warm colors (Spirit, energy, warmth)
    amber: {
      500: '#f59e0b',
      400: '#fbbf24',
      bg: 'rgba(78, 22, 0, 0.2)',
      border: 'rgba(245, 158, 11, 0.3)',
    },
    orange: {
      500: '#f97316',
      400: '#fb923c',
      bg: 'rgba(124, 45, 18, 0.2)',
      border: 'rgba(249, 115, 22, 0.3)',
    },
    yellow: {
      500: '#eab308',
      400: '#facc15',
      bg: 'rgba(113, 63, 18, 0.2)',
      border: 'rgba(234, 179, 8, 0.3)',
    },
    // Additional accents
    teal: {
      500: '#14b8a6',
      400: '#2dd4bf',
      bg: 'rgba(19, 78, 74, 0.2)',
      border: 'rgba(20, 184, 166, 0.3)',
    },
    indigo: {
      500: '#6366f1',
      400: '#818cf8',
      bg: 'rgba(49, 46, 129, 0.2)',
      border: 'rgba(99, 102, 241, 0.3)',
    },
    fuchsia: {
      500: '#d946ef',
      400: '#e879f9',
      bg: 'rgba(112, 26, 117, 0.2)',
      border: 'rgba(217, 70, 239, 0.3)',
    },
    sky: {
      500: '#0ea5e9',
      400: '#38bdf8',
      bg: 'rgba(12, 74, 110, 0.2)',
      border: 'rgba(14, 165, 233, 0.3)',
    },
  },
  // Module-specific colors
  modules: {
    mind: {
      primary: '#3b82f6',      // blue-400
      bg: 'rgba(30, 58, 138, 0.2)',  // blue-900/20
      border: 'rgba(59, 130, 246, 0.3)', // blue-500/30
      text: '#3b82f6',
    },
    shadow: {
      primary: '#a855f7',      // purple-400
      bg: 'rgba(88, 28, 135, 0.2)',  // purple-900/20
      border: 'rgba(168, 85, 247, 0.3)', // purple-500/30
      text: '#a855f7',
    },
    body: {
      primary: '#10b981',      // emerald-400
      bg: 'rgba(5, 46, 22, 0.2)',  // emerald-900/20
      border: 'rgba(16, 185, 129, 0.3)', // emerald-500/30
      text: '#10b981',
    },
    spirit: {
      primary: '#fbbf24',      // amber-400
      bg: 'rgba(78, 22, 0, 0.2)',  // amber-900/20
      border: 'rgba(245, 158, 11, 0.3)', // amber-500/30
      text: '#fbbf24',
    },
  },
};

export const shadows = {
  sm: '0 4px 12px rgba(0, 0, 0, 0.4)',
  md: '0 4px 24px rgba(0, 0, 0, 0.6)',
  lg: '0 8px 32px rgba(0, 0, 0, 0.8)',
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
};

export const getModuleColor = (module: 'mind' | 'shadow' | 'body' | 'spirit') => {
  return colors.modules[module];
};
