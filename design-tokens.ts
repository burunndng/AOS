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
