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

// Responsive Breakpoints - Mobile-first approach
export const breakpoints = {
  xs: 320,  // Extra small phones
  sm: 640,  // Small tablets/large phones
  md: 768,  // Tablets
  lg: 1024, // Laptops/desktops
  xl: 1280, // Large desktops
  '2xl': 1536, // Extra large desktops
} as const;

// Touch Target Utilities - WCAG 2.1 AA compliance (minimum 44x44px)
export const touchTargets = {
  // Minimum touch target size
  minSize: 'min-h-[44px] min-w-[44px]',

  // Button variants with proper touch targets
  buttonBase: 'min-h-[44px] px-4 py-3 touch-target',
  buttonSmall: 'min-h-[44px] px-3 py-2.5 touch-target',
  buttonLarge: 'min-h-[52px] px-6 py-4 touch-target',

  // Icon buttons (square touch targets)
  iconButton: 'min-h-[44px] min-w-[44px] p-2 touch-target',
  iconButtonSmall: 'min-h-[44px] min-w-[44px] p-1.5 touch-target',
  iconButtonLarge: 'min-h-[52px] min-w-[52px] p-3 touch-target',

  // Interactive list items
  listItem: 'min-h-[44px] py-3 touch-target',

  // Tab buttons
  tab: 'min-h-[44px] px-4 py-3 touch-target',
} as const;

// Mobile-specific spacing scale (tighter on mobile, looser on desktop)
export const mobileSpacing = {
  // Container padding - responsive
  containerMobile: 'px-4 py-3',
  containerTablet: 'sm:px-6 sm:py-4',
  containerDesktop: 'lg:px-8 lg:py-6',

  // Card padding - responsive
  cardMobile: 'p-4',
  cardTablet: 'sm:p-5',
  cardDesktop: 'lg:p-6',

  // Section spacing - responsive
  sectionMobile: 'space-y-4',
  sectionTablet: 'sm:space-y-5',
  sectionDesktop: 'lg:space-y-6',

  // Stack spacing - responsive
  stackMobile: 'space-y-3',
  stackTablet: 'sm:space-y-4',
  stackDesktop: 'lg:space-y-5',
} as const;

// Responsive Typography Utilities
export const typography = {
  // Headings - scale down on mobile
  h1: 'text-2xl sm:text-3xl lg:text-4xl font-display font-semibold',
  h2: 'text-xl sm:text-2xl lg:text-3xl font-display font-semibold',
  h3: 'text-lg sm:text-xl lg:text-2xl font-display font-semibold',
  h4: 'text-base sm:text-lg lg:text-xl font-display font-medium',
  h5: 'text-sm sm:text-base lg:text-lg font-display font-medium',
  h6: 'text-xs sm:text-sm lg:text-base font-display font-medium',

  // Body text - comfortable reading size
  body: 'text-sm sm:text-base font-sans',
  bodySmall: 'text-xs sm:text-sm font-sans',
  bodyLarge: 'text-base sm:text-lg font-sans',

  // Labels and UI text
  label: 'text-xs sm:text-sm font-medium font-sans',
  caption: 'text-xs font-sans',

  // Code and mono
  code: 'text-xs sm:text-sm font-mono',
} as const;

// Mobile-friendly button variants
export const mobileButtons = {
  // Primary buttons - full touch target
  primary: `${touchTargets.buttonBase} ${theme.button.primary}`,
  secondary: `${touchTargets.buttonBase} ${theme.button.secondary}`,
  ghost: `${touchTargets.buttonBase} ${theme.button.ghost}`,

  // Icon-only buttons
  icon: `${touchTargets.iconButton} rounded-lg ${theme.button.secondary}`,
  iconGhost: `${touchTargets.iconButton} rounded-lg ${theme.button.ghost}`,

  // Wizard navigation buttons
  wizardNext: `${touchTargets.buttonLarge} rounded-xl ${theme.button.primary} font-semibold`,
  wizardBack: `${touchTargets.buttonBase} rounded-lg ${theme.button.ghost}`,

  // Close/dismiss buttons
  close: `${touchTargets.iconButton} rounded-full ${theme.button.ghost} hover:bg-red-900/30 hover:border-red-500/40`,
} as const;
