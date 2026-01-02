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
  onSelect,
  onAdd
}: PracticeCardProps & { onAdd?: (practice: Practice) => void }) {
  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAdd && !isInStack) {
      onAdd(practice);
    }
  };

  return (
    <div
      id={`practice-${practice.id}`}
      className={`card-glass-interactive border-l-4 ${moduleBorderColor} p-4 flex flex-col justify-between cursor-pointer ${isHighlighted ? 'ring-2 ring-accent shadow-lg shadow-accent/20' : ''}`}
      onClick={() => onSelect(practice)}
    >
      <div>
        <h3 className="font-bold font-mono text-slate-200">{practice.name}</h3>
        <p className="text-sm text-slate-400 mt-1 line-clamp-3">{practice.description}</p>
      </div>
      <div className="mt-4 flex justify-end">
        {isInStack ? (
          <span className="text-xs font-bold text-green-400 flex items-center gap-1 bg-green-400/10 px-2 py-1 rounded-md">
            <Check size={14} /> In Stack
          </span>
        ) : (
          <button
            className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors flex items-center gap-1 px-3 py-1.5 rounded-md shadow-sm"
            onClick={handleAddClick}
          >
            <Plus size={14} /> Add to Stack
          </button>
        )}
      </div>
    </div>
  );
});
