import React from 'react';
import { DailyChallenge } from '../../../lib/dailyChallenge';
import { Flame, Timer, Trophy, Target, Play } from 'lucide-react';

interface DailyChallengeCardProps {
    challenge: DailyChallenge;
    onStart: () => void;
    isCompleted?: boolean;
}

export const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({ challenge, onStart, isCompleted }) => {
    return (
        <div className="relative group cursor-pointer" onClick={onStart}>
            {/* Glow Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-red-600/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-60 group-hover:opacity-100" />

            <div className="relative overflow-hidden bg-slate-900/80 backdrop-blur-xl border border-orange-500/30 rounded-2xl p-6 transition-all duration-300 group-hover:border-orange-400 group-hover:transform group-hover:scale-[1.02]">

                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg shadow-lg shadow-orange-900/50">
                            <Flame className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <div className="text-orange-400 text-xs font-bold tracking-wider uppercase mb-0.5">Daily Challenge</div>
                            <h3 className="text-xl font-display font-bold text-white">{challenge.title}</h3>
                        </div>
                    </div>
                    {isCompleted && (
                        <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-full border border-green-500/30">
                            COMPLETED
                        </span>
                    )}
                </div>

                {/* Description */}
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    {challenge.description}
                </p>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-2.5 border border-slate-700/50">
                        <Target className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm text-slate-300">Target: <span className="font-bold text-emerald-400">{challenge.targetScore}%</span></span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-2.5 border border-slate-700/50">
                        <Trophy className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm text-slate-300">Bonus: <span className="font-bold text-yellow-400">+{challenge.bonusXP} XP</span></span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-2.5 border border-slate-700/50">
                        <div className="text-sm text-slate-300 pl-1">{challenge.questions.length} Questions</div>
                    </div>
                    {challenge.timeLimit && (
                        <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-2.5 border border-slate-700/50">
                            <Timer className="w-4 h-4 text-blue-400" />
                            <span className="text-sm text-slate-300">{Math.floor(challenge.timeLimit / 60)} min limit</span>
                        </div>
                    )}
                </div>

                {/* CTA */}
                <div className="w-full py-3 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-lg shadow-orange-900/40 group-hover:shadow-orange-700/40 transition-all">
                    <Play className="w-4 h-4 fill-current" />
                    {isCompleted ? 'Play Again' : 'Accept Challenge'}
                </div>
            </div>
        </div>
    );
};
