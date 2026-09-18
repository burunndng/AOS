import { SectionLabel } from './SectionLabel';

interface FieldTextareaProps {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  hint?: string;
}

export function FieldTextarea({
  label, value, onChange, placeholder, rows = 3, disabled, hint,
}: FieldTextareaProps) {
  return (
    <div className="space-y-2">
      {label && <SectionLabel>{label}</SectionLabel>}
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-stone-950/80 border border-stone-700/50 rounded-xl px-4 py-3 text-sm text-stone-200 placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-amber-500/30 focus:border-amber-500/30 resize-none transition-all duration-150 disabled:opacity-60 disabled:bg-stone-900/60 disabled:text-stone-400"
      />
      {hint && <div className="text-xs text-stone-600 italic">{hint}</div>}
    </div>
  );
}
