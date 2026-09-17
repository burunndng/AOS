import type { ReactNode } from 'react';
import { SectionLabel } from './SectionLabel';

interface AiCardProps {
  text: string;
  label?: string;
  className?: string;
}

export function AiCard({ text, label = 'Insight', className = '' }: AiCardProps) {
  return (
    <div className={`bg-gradient-to-br from-amber-950/20 to-stone-900/60 border border-amber-500/15 rounded-xl p-5 ${className}`}>
      <SectionLabel>{label}</SectionLabel>
      <p className="text-sm text-stone-300 leading-relaxed italic">{text}</p>
    </div>
  );
}
