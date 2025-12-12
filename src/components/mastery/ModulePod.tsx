import React from 'react';
import { MasteryRing } from './MasteryRing';
import { LucideIcon } from 'lucide-react';

export interface ModuleMastery {
  level: number; // 0-100
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  questionsAttempted: number;
  questionsCorrect: number;
  conceptsMastered?: number;
  totalConcepts?: number;
}

interface ModulePodProps {
  id: string;
  name: string;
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

const getTierLabel = (tier: 'bronze' | 'silver' | 'gold' | 'platinum') => {
  const labels = {
    bronze: 'Bronze',
    silver: 'Silver',
    gold: 'Gold',
    platinum: 'Platinum',
  };
  return labels[tier];
};

export const ModulePod: React.FC<ModulePodProps> = ({
  id,
  name,
  icon: Icon,
  mastery,
  color,
  isSelected,
  onSelect,
}) => {
  const accuracy = mastery.questionsAttempted > 0
    ? Math.round((mastery.questionsCorrect / mastery.questionsAttempted) * 100)
    : 0;

  return (
    <button
      onClick={onSelect}
      className={`
        relative group cursor-pointer
        aspect-square rounded-3xl overflow-hidden
        transition-all duration-500 ease-out
        ${isSelected
          ? 'scale-105 z-10'
          : 'hover:scale-[1.02] hover:-translate-y-2'
        }
      `}
      style={{
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(20px)',
        border: `2px solid ${isSelected ? color.primary : 'rgba(255, 255, 255, 0.1)'}`,
        boxShadow: isSelected
          ? `0 20px 60px ${color.glow}, 0 0 40px ${color.glow}`
          : '0 4px 20px rgba(0, 0, 0, 0.4)',
      }}
    >
      {/* Mastery Ring */}
      <MasteryRing
        progress={mastery.level}
        tier={mastery.tier}
        size="md"
        moduleColor={color.primary}
      />

      {/* Background gradient */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500"
        style={{
          background: `linear-gradient(135deg, ${color.primary}, ${color.dark})`,
        }}
      />

      {/* Animated particles (subtle background effect) */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, ${color.primary} 0%, transparent 50%),
                           radial-gradient(circle at 80% 70%, ${color.light} 0%, transparent 50%)`,
        }}
      />

      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
        {/* Icon */}
        <div
          className={`
            mb-4 p-4 rounded-2xl
            transition-all duration-500
            ${isSelected ? 'scale-110' : 'group-hover:scale-105'}
          `}
          style={{
            background: `linear-gradient(135deg, ${color.primary}, ${color.dark})`,
            boxShadow: `0 8px 24px ${color.glow}`,
          }}
        >
          <Icon size={32} className="text-white" strokeWidth={2} />
        </div>

        {/* Module Name */}
        <h3
          className="text-lg font-bold mb-2 bg-clip-text text-transparent"
          style={{
            backgroundImage: `linear-gradient(135deg, ${color.light}, ${color.primary})`,
          }}
        >
          {name}
        </h3>

        {/* Tier Badge */}
        <div
          className="px-3 py-1 rounded-full text-xs font-semibold mb-3"
          style={{
            background: `${color.primary}20`,
            color: color.light,
            border: `1px solid ${color.primary}40`,
          }}
        >
          {getTierLabel(mastery.tier)} Tier
        </div>

        {/* Stats */}
        <div className="space-y-1 text-xs text-slate-400">
          <div className="flex items-center justify-center gap-2">
            <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${mastery.level}%`,
                  background: `linear-gradient(to right, ${color.primary}, ${color.light})`,
                }}
              />
            </div>
            <span className="font-mono font-semibold" style={{ color: color.primary }}>
              {mastery.level}%
            </span>
          </div>

          <div className="text-[10px] text-slate-500">
            {mastery.questionsAttempted > 0
              ? `${accuracy}% accuracy • ${mastery.questionsAttempted} questions`
              : 'Not started'
            }
          </div>
        </div>

        {/* Hover state indicator */}
        {!isSelected && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">
              Click to select
            </div>
          </div>
        )}

        {/* Selected indicator */}
        {isSelected && (
          <div className="absolute top-3 right-3">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-sm"
              style={{
                background: `linear-gradient(135deg, ${color.primary}, ${color.dark})`,
                boxShadow: `0 4px 12px ${color.glow}`,
              }}
            >
              ✓
            </div>
          </div>
        )}
      </div>

      {/* Glow effect on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, ${color.glow} 0%, transparent 70%)`,
        }}
      />
    </button>
  );
};
