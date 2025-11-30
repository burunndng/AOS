import React from 'react';
import { X, Zap, Heart, Wind, Groundwork, Volume2 } from 'lucide-react';
import { BioenergeneticsPractice } from '../types.ts';

interface BioenergeneticsMenuProps {
  practices: BioenergeneticsPractice[];
  onSelectPractice: (practice: BioenergeneticsPractice) => void;
  onClose: () => void;
}

const getIconForPractice = (practiceId: string) => {
  const iconMap: Record<string, React.ReactNode> = {
    'standing-meditation': <Groundwork size={32} className="text-teal-400" />,
    'heel-drops': <Zap size={32} className="text-yellow-400" />,
    'forward-bend': <Wind size={32} className="text-blue-400" />,
    'the-bow': <Heart size={32} className="text-red-400" />,
    'pelvic-rocking': <Zap size={32} className="text-orange-400" />,
    'connected-breathing': <Wind size={32} className="text-purple-400" />,
    'extended-exhalation': <Groundwork size={32} className="text-cyan-400" />,
    'sound-movement': <Volume2 size={32} className="text-pink-400" />
  };
  return iconMap[practiceId] || <Heart size={32} className="text-slate-400" />;
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'Beginner':
      return 'bg-green-900/40 text-green-300 border border-green-700';
    case 'Intermediate':
      return 'bg-yellow-900/40 text-yellow-300 border border-yellow-700';
    case 'Advanced':
      return 'bg-red-900/40 text-red-300 border border-red-700';
    default:
      return 'bg-slate-700/40 text-slate-300';
  }
};

export default function BioenergeneticsMenu({
  practices,
  onSelectPractice,
  onClose
}: BioenergeneticsMenuProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto border border-slate-700/80 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-700/80 p-6 sm:p-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-100 font-mono tracking-tighter">
              Bioenergetics & Breathing
            </h1>
            <p className="text-slate-400 mt-2">Select a practice to begin. All sessions are saved.</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition p-2"
            aria-label="Close"
          >
            <X size={28} />
          </button>
        </div>

        {/* Practice Grid */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {practices.map((practice) => (
              <button
                key={practice.id}
                onClick={() => onSelectPractice(practice)}
                className="group bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 rounded-lg p-6 transition-all duration-200 text-left flex flex-col h-full"
              >
                {/* Icon */}
                <div className="mb-4 p-3 bg-slate-700/40 rounded-lg w-fit group-hover:bg-slate-700/60 transition">
                  {getIconForPractice(practice.id)}
                </div>

                {/* Title & Intention */}
                <h3 className="text-xl font-bold text-slate-100 mb-1 group-hover:text-white transition">
                  {practice.name}
                </h3>
                <p className="text-sm text-slate-400 mb-3 flex-grow">{practice.intention}</p>

                {/* Difficulty Badge & Duration */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${getDifficultyColor(
                      practice.difficulty
                    )}`}
                  >
                    {practice.difficulty}
                  </span>
                  <span className="text-xs text-slate-400">
                    {practice.duration.min}-{practice.duration.max}m
                  </span>
                </div>

                {/* Start Button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectPractice(practice);
                  }}
                  className="w-full bg-gradient-to-r from-accent to-accent/80 hover:from-accent hover:to-accent text-slate-900 font-semibold py-2 rounded-lg transition-all duration-200 group-hover:shadow-lg group-hover:shadow-accent/50"
                >
                  Start Practice
                </button>
              </button>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-slate-800/30 border-t border-slate-700/80 p-6 sm:p-8">
          <p className="text-sm text-slate-400 text-center">
            All practices are based on Reichian-Lowenian bioenergetics principles. Start with grounding
            (Beginner) before exploring advanced techniques.
          </p>
        </div>
      </div>
    </div>
  );
}
