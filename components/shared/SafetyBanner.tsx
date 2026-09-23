import React from 'react';
import type { CrisisLevel } from '../../types';

interface SafetyBannerProps {
  crisisLevel: CrisisLevel;
  className?: string;
  tone?: 'default' | 'shadow';
}

export default function SafetyBanner({ crisisLevel, className = '', tone = 'default' }: SafetyBannerProps) {
  if (crisisLevel === 'none') return null;

  const isHigh = crisisLevel === 'high';
  const highStyles = tone === 'shadow'
    ? { container: 'bg-purple-950/60 border border-purple-800/50 text-purple-200', dot: 'bg-purple-400', emphasis: 'text-purple-100' }
    : { container: 'bg-red-950/60 border border-red-800/50 text-red-300', dot: 'bg-red-400', emphasis: 'text-red-200' };

  return (
    <div
      role="alert"
      className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs ${
        isHigh
          ? highStyles.container
          : 'bg-stone-900/60 border border-stone-700/40 text-stone-400'
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isHigh ? highStyles.dot : 'bg-amber-600'}`} />
      {isHigh
        ? <>If you need immediate support, call or text <strong className={highStyles.emphasis}>988</strong> (US) or go to your nearest emergency room.</>
        : <>If you need support beyond this session, <strong className="text-stone-300">988</strong> is available 24/7.</>
      }
    </div>
  );
}
