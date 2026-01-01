import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface ModuleMastery {
  level: number;
  tier: 'novice' | 'practitioner' | 'adept' | 'contemplative';
  questionsAttempted: number;
  questionsCorrect: number;
  conceptsMastered?: number;
  totalConcepts?: number;
}

interface ModulePodProps {
  id: string;
  name: string;
  description?: string;
  icon: LucideIcon;
  mastery: ModuleMastery;
  color: {
    primary: string;
    light: string;
    dark: string;
    glow: string;
  };
  isSelected: boolean;
  onSelect: () => void;
}

const getTierLabel = (tier: ModuleMastery['tier']) => {
  const labels = {
    novice: 'Novice',
    practitioner: 'Practitioner',
    adept: 'Adept',
    contemplative: 'Contemplative',
  };
  return labels[tier];
};

export const ModulePod: React.FC<ModulePodProps> = ({
  name,
  description,
  icon: Icon,
  mastery,
  color,
  isSelected,
  onSelect,
}) => {
  const accuracy = mastery.questionsAttempted > 0
    ? Math.round((mastery.questionsCorrect / mastery.questionsAttempted) * 100)
    : 0;

  // Safety check: ensure color object has required properties
  const safeColor = color || { primary: '#8B7355', light: '#A69076', dark: '#6B5344', glow: 'rgba(139, 115, 85, 0.2)' };

  return (
    <button
      onClick={onSelect}
      className={`
        relative group cursor-pointer text-left
        rounded-lg overflow-hidden
        transition-all duration-200
        ${isSelected ? '' : 'hover:bg-stone-800/30'}
      `}
      style={{
        background: isSelected ? 'rgba(41, 37, 36, 0.6)' : 'rgba(28, 25, 23, 0.4)',
        border: `1px solid ${isSelected ? safeColor.primary : 'rgba(68, 64, 60, 0.5)'}`,
        boxShadow: isSelected ? `0 0 0 1px ${safeColor.primary}` : undefined,
      }}
    >
      <div className="p-4 space-y-3">
        {/* Icon and Name */}
        <div className="flex items-start gap-3">
          <div
            className="p-2 rounded-md"
            style={{
              background: `${safeColor.primary}20`,
            }}
          >
            <Icon size={18} style={{ color: safeColor.primary }} strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-stone-200 leading-tight">
              {name}
            </h3>
            {description && (
              <p className="text-xs text-stone-500 mt-0.5 leading-relaxed line-clamp-2">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Progress */}
        {mastery.questionsAttempted > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-500">{getTierLabel(mastery.tier)}</span>
              <span style={{ color: safeColor.primary }}>{mastery.level}%</span>
            </div>
            <div className="h-1 bg-stone-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${mastery.level}%`,
                  background: safeColor.primary,
                }}
              />
            </div>
            <div className="text-[10px] text-stone-600">
              {accuracy}% accuracy · {mastery.questionsAttempted} questions
            </div>
          </div>
        )}

        {mastery.questionsAttempted === 0 && (
          <div className="text-xs text-stone-600">
            Begin your exploration
          </div>
        )}
      </div>

      {/* Selected indicator */}
      {isSelected && (
        <div 
          className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full"
          style={{ background: safeColor.primary }}
        />
      )}
    </button>
  );
};
