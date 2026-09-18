import { EnsoTriunityIcon } from '../../visualizations/SacredGeometryIcons';

interface AiThinkingProps {
  label: string;
  className?: string;
}

export function AiThinking({ label, className }: AiThinkingProps) {
  return (
    <div className={`flex items-center gap-3 py-3 ${className}`}>
      <EnsoTriunityIcon size={14} className="text-amber-500/60 animate-pulse shrink-0" />
      <span className="text-xs font-mono font-bold uppercase tracking-widest text-amber-500/60">{label}</span>
    </div>
  );
}
