/**
 * Reusable style utilities - Replace inline styles with these
 */

import { colors } from '../design-tokens';

export const cardClasses = {
  base: 'bg-slate-800/50 border border-slate-700/80 rounded-lg p-6',
  hover: 'hover:border-accent/50 hover:shadow-lg transition-all duration-300',
  glass: 'backdrop-blur-sm bg-neutral-900/30',
};

export const buttonClasses = {
  primary: 'bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-md transition-colors font-medium',
  secondary: 'bg-slate-800/50 hover:bg-slate-700/50 text-white px-4 py-2 rounded-md transition-colors font-medium',
  ghost: 'hover:bg-slate-800/30 text-slate-300 hover:text-white px-4 py-2 rounded-md transition-colors font-medium',
};

export const flexCenter = 'flex items-center justify-center';
export const flexBetween = 'flex items-center justify-between';
export const flexColCenter = 'flex flex-col items-center justify-center';

/**
 * Get module-specific CSS classes for colors
 * Usage: className={getModuleClasses('mind')}
 */
export const getModuleClasses = (module: 'mind' | 'shadow' | 'body' | 'spirit') => {
  const colorMap = {
    mind: 'text-blue-400 bg-blue-900/20 border-blue-500/30',
    shadow: 'text-purple-400 bg-purple-900/20 border-purple-500/30',
    body: 'text-emerald-400 bg-emerald-900/20 border-emerald-500/30',
    spirit: 'text-amber-400 bg-amber-900/20 border-amber-500/30',
  };
  return colorMap[module];
};

/**
 * Get module-specific CSS variable styles for inline styling
 * Usage: style={getModuleStyles('mind')}
 */
export const getModuleStyles = (module: 'mind' | 'shadow' | 'body' | 'spirit') => {
  const moduleColor = colors.modules[module];
  return {
    color: moduleColor.text,
    borderColor: moduleColor.border,
    backgroundColor: moduleColor.bg,
  };
};
