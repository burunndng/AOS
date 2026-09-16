import React from 'react';
import { useReducedMotion } from 'framer-motion';
import type { IconProps } from '../visualizations/SacredGeometryIcons/types';

type AccentColor = 'teal' | 'emerald' | 'amber' | 'purple' | 'stone';

interface EmptyStateProps {
  icon: React.FC<IconProps>;
  title: string;
  description: string;
  action?: React.ReactNode;
  accent?: AccentColor;
}

const accentColorMap: Record<AccentColor, string> = {
  teal:    'text-teal-400',
  emerald: 'text-emerald-400',
  amber:   'text-amber-400',
  purple:  'text-purple-400',
  stone:   'text-stone-400',
};

const accentGlowMap: Record<AccentColor, string> = {
  teal:    'glow-spirit',
  emerald: 'glow-body',
  amber:   'glow-mind',
  purple:  'glow-shadow',
  stone:   '',
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  accent = 'stone',
}: EmptyStateProps) {
  const shouldReduceMotion = useReducedMotion();
  const colorClass = accentColorMap[accent];
  const glowClass = accentGlowMap[accent];

  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl bg-stone-950 p-4 space-y-6"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center justify-center ${glowClass} ${colorClass} ${shouldReduceMotion ? '' : 'animate-pulse-gentle'}`}
        aria-hidden="true"
      >
        <Icon size={48} color="currentColor" />
      </div>
      <div className="flex flex-col items-center gap-4 text-center">
        <h3 className="font-display text-xl font-semibold text-stone-100">
          {title}
        </h3>
        <p className="text-sm text-stone-400 font-sans">
          {description}
        </p>
      </div>
      {action && (
        <div className="flex-shrink-0">
          {action}
        </div>
      )}
      <span className="sr-only">{title}: {description}</span>
    </div>
  );
}
