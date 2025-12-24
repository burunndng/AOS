import React, { memo } from 'react';
import { Check, Plus } from 'lucide-react';
import { Practice } from '../../types';

interface PracticeCardProps {
  practice: Practice;
  isInStack: boolean;
  isHighlighted: boolean;
  moduleBorderColor: string;
  onSelect: (practice: Practice) => void;
}

export const PracticeCard = memo(function PracticeCard({ 
  practice, 
  isInStack, 
  isHighlighted, 
  moduleBorderColor, 
  onSelect 
}: PracticeCardProps) {
  return (
    <div
      id={`practice-${practice.id}`}
      className={`card-luminous-hover bg-slate-800/50 border border-slate-800 border-l-4 ${moduleBorderColor} rounded-r-lg p-4 flex flex-col justify-between cursor-pointer ${isHighlighted ? 'ring-2 ring-accent shadow-glow-lg' : ''}`}
      onClick={() => onSelect(practice)}
    >
      <div>
        <h3 className="font-bold font-mono text-slate-200">{practice.name}</h3>
        <p className="text-sm text-slate-400 mt-1">{practice.description}</p>
      </div>
      <div className="mt-3 text-right">
        {isInStack ? (
          <span className="text-xs font-bold text-green-400 flex items-center justify-end gap-1">
            <Check size={14} /> In Stack
          </span>
        ) : (
          <span className="text-xs font-bold text-blue-400 flex items-center justify-end gap-1">
            <Plus size={14} /> Add to Stack
          </span>
        )}
      </div>
    </div>
  );
});
