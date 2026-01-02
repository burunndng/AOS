import React from 'react';
import { X, Zap, Heart, Wind, Mountain, Volume2, ArrowRight, Clock, Activity } from 'lucide-react';
import { BioenergeneticsPractice } from '../../types.ts';

interface BioenergeneticsMenuProps {
  practices: BioenergeneticsPractice[];
  onSelectPractice: (practice: BioenergeneticsPractice) => void;
  onClose: () => void;
}

const getIconForPractice = (practiceId: string) => {
  const iconMap: Record<string, React.ReactNode> = {
    'standing-meditation': <Mountain size={32} className="text-emerald-400" />,
    'heel-drops': <Zap size={32} className="text-amber-400" />,
    'forward-bend': <Wind size={32} className="text-sky-400" />,
    'the-bow': <Heart size={32} className="text-rose-400" />,
    'pelvic-rocking': <Activity size={32} className="text-orange-400" />,
    'connected-breathing': <Wind size={32} className="text-violet-400" />,
    'extended-exhalation': <Wind size={32} className="text-cyan-400" />,
    'sound-movement': <Volume2 size={32} className="text-pink-400" />
  };
  return iconMap[practiceId] || <Heart size={32} className="text-slate-400" />;
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'Beginner':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    case 'Intermediate':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    case 'Advanced':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    default:
      return 'bg-slate-700/40 text-slate-300 border-slate-600';
  }
};

export default function BioenergeneticsMenu({
  practices,
  onSelectPractice,
  onClose
}: BioenergeneticsMenuProps) {
  // Sort practices by difficulty level
  const sortedPractices = [...practices].sort((a, b) => {
    const difficultyOrder = { Beginner: 0, Intermediate: 1, Advanced: 2 };
    return (difficultyOrder[a.difficulty as keyof typeof difficultyOrder] || 0) -
           (difficultyOrder[b.difficulty as keyof typeof difficultyOrder] || 0);
  });

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-slate-900/90 rounded-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex-shrink-0 bg-gradient-to-b from-slate-800/50 to-slate-900/50 border-b border-slate-700/50 p-6 sm:p-8 flex items-start justify-between relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

          <div className="relative z-10">
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2">
              Bioenergetics & Breathing
            </h1>
            <p className="text-slate-400 max-w-2xl text-lg">
              Explore Reichian-Lowenian bodywork practices to release chronic tension,
              increase energy flow, and integrate mind and body.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-800 rounded-full z-10"
            aria-label="Close"
          >
            <X size={28} />
          </button>
        </div>

        {/* Practice Grid */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {sortedPractices.map((practice) => (
              <button
                key={practice.id}
                onClick={() => onSelectPractice(practice)}
                className="group relative flex flex-col text-left bg-slate-800/40 hover:bg-slate-800/60 border border-slate-700/50 hover:border-accent/30 rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-black/20 hover:-translate-y-1"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4 w-full">
                  <div className="p-3 bg-slate-900/50 rounded-xl group-hover:scale-110 transition-transform duration-300 border border-slate-700/30 group-hover:border-slate-600/50 shadow-inner">
                    {getIconForPractice(practice.id)}
                  </div>
                  <div className="flex flex-col gap-2">
                    {practice.id === 'standing-meditation' && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        ⭐ Start Here
                      </span>
                    )}
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${getDifficultyColor(
                        practice.difficulty
                      )}`}
                    >
                      {practice.difficulty}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-accent transition-colors">
                    {practice.name}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3">
                    {practice.intention}
                  </p>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-slate-700/30 flex items-center justify-between text-sm text-slate-400 w-full">
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} />
                    <span>{practice.duration.min}-{practice.duration.max} min</span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-accent font-medium opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                    Begin <ArrowRight size={14} />
                  </div>
                </div>
                
                {/* Active state indicator */}
                <div className="absolute inset-0 border-2 border-accent/0 rounded-xl group-hover:border-accent/20 transition-colors pointer-events-none" />
              </button>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex-shrink-0 bg-slate-900/80 border-t border-slate-700/50 p-4">
          <p className="text-sm text-slate-300 max-w-3xl mx-auto">
            <strong className="text-emerald-400">New to bioenergetics?</strong> Start with Standing Meditation (⭐ Start Here), then explore Heel Drops and Forward Bend to build foundational grounding before trying intermediate or advanced charge/discharge techniques.
          </p>
        </div>
      </div>
    </div>
  );
}
