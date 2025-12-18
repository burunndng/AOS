/**
 * Theme Configuration
 * Mystical Editorial - A distinctive design system for Aura ILP
 * Design philosophy: Sophisticated depth with meaningful color personality
 * Each module embodies its domain through color, atmosphere, and character
 */

export const theme = {
  // Background colors - Deep cosmic blacks with subtle depth
  background: {
    base: 'neutral-950',
    elevated: 'neutral-900/60',
    glass: 'neutral-900/30',
    cosmic: 'linear-gradient(135deg, #0a0a0f 0%, #14141f 50%, #0f0a14 100%)',
  },

  // Module-specific color system - Each domain has meaningful character
  modules: {
    mind: {
      // Cool cyans/blues - Clarity, intellect, mental space
      primary: 'cyan-400',
      primaryHex: '#22d3ee',
      secondary: '#0ea5e9',
      glow: 'rgba(34, 211, 238, 0.25)',
      gradient: 'from-cyan-500/20 via-blue-500/15 to-cyan-600/20',
      gradientBg: 'from-cyan-950/40 to-blue-950/30',
      borderColor: 'border-cyan-500/30',
      borderColorHover: 'hover:border-cyan-400/60',
      accentClass: 'accent-cyan',
      shadowColor: '0 8px 32px rgba(34, 211, 238, 0.2)',
      label: 'Mind',
    },
    shadow: {
      // Deep purples/violets - Mystery, depth, unconscious
      primary: 'purple-400',
      primaryHex: '#c084fc',
      secondary: '#a855f7',
      glow: 'rgba(192, 132, 252, 0.25)',
      gradient: 'from-purple-500/20 via-violet-500/15 to-purple-600/20',
      gradientBg: 'from-purple-950/40 to-violet-950/30',
      borderColor: 'border-purple-500/30',
      borderColorHover: 'hover:border-purple-400/60',
      accentClass: 'accent-purple',
      shadowColor: '0 8px 32px rgba(192, 132, 252, 0.2)',
      label: 'Shadow',
    },
    body: {
      // Warm oranges/ambers - Vitality, grounding, physical presence
      primary: 'orange-400',
      primaryHex: '#fb923c',
      secondary: '#f97316',
      glow: 'rgba(251, 146, 60, 0.25)',
      gradient: 'from-orange-500/20 via-amber-500/15 to-orange-600/20',
      gradientBg: 'from-orange-950/40 to-amber-950/30',
      borderColor: 'border-orange-500/30',
      borderColorHover: 'hover:border-orange-400/60',
      accentClass: 'accent-orange',
      shadowColor: '0 8px 32px rgba(251, 146, 60, 0.2)',
      label: 'Body',
    },
    spirit: {
      // Ethereal gold/teal - Illumination, transcendence, connection
      primary: 'yellow-400',
      primaryHex: '#facc15',
      secondary: '#14b8a6',
      glow: 'rgba(250, 204, 21, 0.25)',
      gradient: 'from-yellow-500/20 via-teal-500/15 to-yellow-600/20',
      gradientBg: 'from-yellow-950/40 to-teal-950/30',
      borderColor: 'border-yellow-500/30',
      borderColorHover: 'hover:border-yellow-400/60',
      accentClass: 'accent-yellow',
      shadowColor: '0 8px 32px rgba(250, 204, 21, 0.2)',
      label: 'Spirit',
    },
  },

  // Text colors - High contrast with warmth
  text: {
    primary: 'neutral-50',
    secondary: 'neutral-400',
    accent: 'neutral-200',
    muted: 'neutral-500',
  },

  // Card styles - Atmospheric depth with subtle glow
  card: {
    base: 'bg-neutral-900/50 backdrop-blur-md',
    border: 'border border-neutral-800/50',
    shadow: 'shadow-[0_8px_32px_rgba(0,0,0,0.7)]',
    shadowHover: 'hover:shadow-[0_16px_48px_rgba(0,0,0,0.9)]',
    transition: 'transition-all duration-500 ease-out',
    hover: 'hover:-translate-y-1',
    glow: 'shadow-[0_0_24px_rgba(255,255,255,0.03)]',
  },

  // Button styles - Sophisticated with personality
  button: {
    primary: 'bg-neutral-800/80 hover:bg-neutral-700/90 border border-neutral-600/50 shadow-lg hover:shadow-2xl transform hover:scale-[1.03] backdrop-blur-sm',
    secondary: 'bg-neutral-900/40 hover:bg-neutral-800/60 border border-neutral-700/40 backdrop-blur-sm',
    ghost: 'bg-transparent hover:bg-neutral-800/30 border border-transparent hover:border-neutral-700/40',
  },

  // Animation classes - Enhanced with sophistication
  animation: {
    fadeIn: 'animate-fade-in',
    fadeInUp: 'animate-fade-in-up',
    slideInRight: 'animate-slide-in-right',
    popIn: 'animate-pop-in',
    glow: 'animate-glow-pulse',
    shimmer: 'animate-shimmer',
    float: 'animate-float',
  },
};

// Helper functions for module-specific styling
export const getModuleTheme = (module: 'mind' | 'shadow' | 'body' | 'spirit') => {
  return theme.modules[module];
};

export const getCardClasses = (accentModule?: 'mind' | 'shadow' | 'body' | 'spirit') => {
  const base = `${theme.card.base} ${theme.card.border} ${theme.card.shadow} ${theme.card.shadowHover} ${theme.card.transition} ${theme.card.hover}`;
  if (accentModule) {
    const moduleTheme = theme.modules[accentModule];
    return `${base} ${moduleTheme.borderColor} ${moduleTheme.borderColorHover}`;
  }
  return base;
};

export const getGradientText = (module: 'mind' | 'shadow' | 'body' | 'spirit') => {
  const moduleTheme = theme.modules[module];
  return `bg-gradient-to-r ${moduleTheme.gradient} bg-clip-text text-transparent`;
};

// Spacing utilities - Systematic scale for consistent spacing
export const spacing = {
  // Component spacing
  card: 'p-6',
  cardCompact: 'p-4',
  cardLarge: 'p-8',
  modal: 'p-4 sm:p-6',
  modalHeader: 'p-4 sm:p-6',
  modalFooter: 'p-4 sm:p-6',

  // Layout spacing
  section: 'space-y-6',
  sectionCompact: 'space-y-4',
  sectionLarge: 'space-y-8',
  stack: 'space-y-4',
  stackTight: 'space-y-2',
  stackLoose: 'space-y-6',
  inline: 'space-x-4',
  inlineTight: 'space-x-2',
  inlineLoose: 'space-x-6',

  // Button spacing
  buttonPadding: 'px-4 py-2.5',
  buttonPaddingSmall: 'px-3 py-2',
  buttonPaddingLarge: 'px-6 py-3',
  buttonGap: 'gap-2',

  // Grid spacing
  gridGap: 'gap-4',
  gridGapTight: 'gap-2',
  gridGapLoose: 'gap-6',

  // Container spacing
  container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  containerNarrow: 'max-w-4xl mx-auto px-4 sm:px-6',
  containerWide: 'max-w-full mx-auto px-4 sm:px-6 lg:px-8',
} as const;

// Common shadow and backdrop effects
export const effects = {
  // Box shadows
  shadowSmall: 'shadow-[0_2px_8px_rgba(0,0,0,0.4)]',
  shadowMedium: 'shadow-[0_8px_32px_rgba(0,0,0,0.7)]',
  shadowLarge: 'shadow-[0_16px_48px_rgba(0,0,0,0.9)]',
  shadowGlow: 'shadow-[0_0_24px_rgba(255,255,255,0.03)]',

  // Backdrop effects
  backdropBlur: 'backdrop-blur-md',
  backdropBlurLight: 'backdrop-blur-sm',
  backdropBlurHeavy: 'backdrop-blur-lg',

  // Glass morphism
  glass: 'bg-neutral-900/30 backdrop-blur-md',
  glassCard: 'bg-neutral-900/50 backdrop-blur-md border border-neutral-800/50',
  glassDark: 'bg-neutral-900/60 backdrop-blur-md',

  // Gradient backgrounds
  gradientCosmic: 'bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950',
  gradientSubtle: 'bg-gradient-to-b from-neutral-900 to-neutral-950',
} as const;
