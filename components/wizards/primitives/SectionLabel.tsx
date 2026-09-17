import type { ReactNode } from 'react';

interface SectionLabelProps {
  children: ReactNode;
  className?: string;
}

export function SectionLabel({ children, className = '' }: SectionLabelProps) {
  return (
    <div className={`text-[11px] md:text-xs font-mono font-bold uppercase tracking-widest leading-relaxed text-stone-400 mb-2 ${className}`}>
      {children}
    </div>
  );
}
