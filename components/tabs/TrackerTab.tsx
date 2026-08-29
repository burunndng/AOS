
import React, { useState } from 'react';
import { AllPractice, ModuleKey } from '../../types.ts';
import { modules } from '../../constants.ts';
import { Check, Edit, ChevronDown, ChevronUp } from 'lucide-react';
import SacredHexagon from '../icons/SacredHexagon.tsx';
import type { JourneyDecision } from '../../services/journeyOrchestrator.ts';

interface PracticeTrackerItemProps {
  practice: AllPractice;
  isComplete: boolean;
  onToggle: () => void;
  dailyNote: string;
  onNoteChange: (note: string) => void;
  moduleKey: ModuleKey;
}

const PracticeTrackerItem: React.FC<PracticeTrackerItemProps> = ({ practice, isComplete, onToggle, dailyNote, onNoteChange, moduleKey }) => {
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const moduleInfo = modules[moduleKey];
  const todayKey = new Date().toISOString().split('T')[0];

  return (
    <div className={`relative group bg-gradient-to-r border-l-4 ${moduleInfo.borderColor} rounded-xl overflow-hidden transition-all duration-300 ${isComplete ? 'from-green-900/40 to-emerald-900/20 shadow-lg shadow-green-500/20' : 'from-slate-800/70 to-slate-800/40 hover:from-slate-800/90 hover:to-slate-800/60'}`}>
      {/* Completion celebration glow */}
      {isComplete && (
        <div className="absolute inset-0 -z-10 opacity-50 group-hover:opacity-75 transition-opacity" style={{
          background: 'radial-gradient(circle at center, rgba(34, 197, 233, 0.2), transparent)',
          filter: 'blur(20px)'
        }}></div>
      )}

      <div className="flex items-center p-5 relative z-10">
        <button
          onClick={onToggle}
          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${isComplete ? 'bg-gradient-to-br from-green-500 to-emerald-600 border-green-400 shadow-lg shadow-green-500/50 scale-110' : 'border-slate-500 hover:border-green-500 hover:shadow-md hover:shadow-green-500/30'}`}
        >
          {isComplete && <Check size={20} className="text-white animate-pop-in" />}
        </button>
        <div className="ml-5 flex-grow">
          <h3 className={`font-medium font-mono text-base transition-all ${isComplete ? 'line-through text-slate-300 font-light' : 'text-slate-100'}`}>{practice.name}</h3>
          <p className={`text-sm transition-all ${isComplete ? 'line-through text-slate-500 font-light' : 'text-slate-300 group-hover:text-slate-300'}`}>{practice.description}</p>
        </div>
        <button
          onClick={() => setIsNoteOpen(!isNoteOpen)}
          className="text-slate-300 hover:text-accent p-2 ml-4 transition-colors rounded-lg hover:bg-slate-700/30"
        >
          {isNoteOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>
      {isNoteOpen && (
        <div className="px-5 pb-5 border-t border-slate-700/50 bg-slate-900/30">
          <textarea
            value={dailyNote}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={`Add a note for ${todayKey}...`}
            rows={2}
            className="w-full text-sm bg-slate-800/60 border border-slate-600/50 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-accent/50 resize-y mt-3 placeholder-slate-500 text-slate-100"
          />
        </div>
      )}
    </div>
  );
};

interface TrackerTabProps {
  practiceStack: AllPractice[];
  completedPractices: Record<string, boolean>;
  togglePracticeCompletion: (practiceId: string) => void;
  dailyNotes: Record<string, string>;
  updateDailyNote: (practiceId: string, note: string) => void;
  findModuleKey: (practiceId: string) => ModuleKey;
  todayAction?: JourneyDecision | null;
  actionCompleted?: boolean;
  onBeginAction?: (practiceId: string) => void;
  onCompleteAction?: () => void;
}

interface TodayActionCardProps {
  action: JourneyDecision;
  completed: boolean;
  onBeginAction?: (practiceId: string) => void;
  onCompleteAction?: () => void;
}

const SOURCE_LABEL: Record<JourneyDecision['source'], string> = {
  safety: 'Safety First',
  'unresolved-insight': 'From an Unresolved Pattern',
  balance: 'Weekly Balance',
  completion: 'Untouched Today',
  fallback: 'Guided',
};

const TodayActionCard: React.FC<TodayActionCardProps> = ({ action, completed, onBeginAction, onCompleteAction }) => {
  const moduleInfo = modules[action.module];
  const isRest = action.safetyMode === 'rest' || action.practiceId === null;

  return (
    <div className={`relative bg-gradient-to-br from-slate-800/60 to-slate-900/40 rounded-xl p-6 border border-slate-700/50 overflow-hidden`}>
      {!isRest && (
        <div
          className="absolute inset-0 opacity-30 pointer-events-none transition-opacity"
          style={{
            background: `radial-gradient(circle at 85% 15%, ${action.module === 'shadow' ? 'rgba(168,85,247,0.18)' : action.module === 'mind' ? 'rgba(34,211,238,0.16)' : action.module === 'body' ? 'rgba(16,185,129,0.16)' : 'rgba(250,204,21,0.14)'}, transparent)`,
            filter: 'blur(20px)',
          }}
        ></div>
      )}

      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <SacredHexagon size={28} className={moduleInfo.textColor} />
          <div>
            <h2 className="text-lg font-bold font-mono text-slate-100 tracking-tight">Today&rsquo;s Action</h2>
            <p className="text-xs text-slate-400">
              {isRest ? 'Chosen with care — rest is the practice.' : `Selected for ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
            </p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-full border text-xs font-medium ${moduleInfo.borderColor} ${moduleInfo.textColor}`}>
          {isRest ? 'Rest' : moduleInfo.name}
        </span>
      </div>

      {isRest ? (
        <div className="relative z-10">
          <p className="text-slate-200 font-medium text-base leading-relaxed">{action.reason}</p>
          <div className="mt-4 flex items-center gap-2 text-slate-400 text-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500/80 animate-pulse"></span>
            <span className="font-mono text-xs tracking-wider">GROUNDING MODE ACTIVE</span>
          </div>
        </div>
      ) : (
        <div className="relative z-10">
          <h3 className="text-xl font-semibold font-mono text-slate-100">{action.practiceName}</h3>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">{action.reason}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-xs text-slate-400">
            <span className="font-mono tracking-wider">{SOURCE_LABEL[action.source]}</span>
            {action.timeEstimate && <span>{action.timeEstimate}</span>}
            {action.safetyMode === 'grounding' && (
              <span className="text-emerald-400 font-mono tracking-wider">GENTLER PACE</span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 mt-5">
            <button
              onClick={() => onBeginAction?.(action.practiceId!)}
              className={`px-5 py-2.5 rounded-lg border transition-all duration-300 font-medium text-sm ${moduleInfo.borderColor} ${moduleInfo.textColor} hover:bg-slate-700/40 min-h-[44px]`}
            >
              Begin
            </button>
            {completed ? (
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-green-900/40 to-emerald-900/20 border border-green-500/30 text-green-300 text-sm font-medium">
                <Check size={16} /> Completed
              </div>
            ) : (
              <button
                onClick={onCompleteAction}
                className="px-5 py-2.5 rounded-lg border border-slate-600/60 text-slate-300 hover:border-green-500/50 hover:text-green-300 transition-all duration-300 font-medium text-sm min-h-[44px]"
              >
                Mark Complete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default function TrackerTab({
  practiceStack,
  completedPractices,
  togglePracticeCompletion,
  dailyNotes,
  updateDailyNote,
  findModuleKey,
  todayAction,
  actionCompleted,
  onBeginAction,
  onCompleteAction,
}: TrackerTabProps) {
  const todayKey = new Date().toISOString().split('T')[0];
  const completedCount = Object.values(completedPractices).filter(Boolean).length;
  const totalCount = practiceStack.length;
  const completionRate = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const todayFormatted = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono text-slate-100 tracking-tighter">Daily Tracker</h1>
        <p className="text-slate-300 mt-2">Track your practices for {todayFormatted}.</p>
      </header>

      {todayAction && (
        <TodayActionCard
          action={todayAction}
          completed={!!actionCompleted}
          onBeginAction={onBeginAction}
          onCompleteAction={onCompleteAction}
        />
      )}

      {practiceStack.length > 0 ? (
        <>
          <div className="space-y-4 bg-gradient-to-br from-slate-800/50 to-slate-900/30 rounded-xl p-6 border border-slate-700/50">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-100">Today's Progress</h2>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">{completedCount}</span>
                <span className="text-sm text-slate-300">/ {totalCount}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative w-full h-3 bg-slate-700/50 rounded-full overflow-hidden border border-slate-600/30">
                {/* Milestone markers */}
                {[25, 50, 75].map(milestone => (
                  <div
                    key={milestone}
                    className="absolute top-0 w-0.5 h-full bg-slate-600/40"
                    style={{ left: `${milestone}%` }}
                  />
                ))}
                {/* Progress fill */}
                <div
                  className="h-full bg-gradient-to-r from-green-500 via-emerald-500 to-cyan-400 rounded-full transition-all duration-700 shadow-lg shadow-green-500/50 relative"
                  style={{ width: `${completionRate}%` }}
                >
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse rounded-full"></div>
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-300">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
            {completionRate === 100 && (
              <div className="text-center py-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg border border-green-500/30">
                <p className="text-sm font-semibold text-green-300">🎉 All Practices Completed!</p>
              </div>
            )}
          </div>
          <div className="space-y-3">
            {practiceStack.map(p => (
              <PracticeTrackerItem
                key={p.id}
                practice={p}
                isComplete={!!completedPractices[p.id]}
                onToggle={() => togglePracticeCompletion(p.id)}
                dailyNote={dailyNotes[`${p.id}-${todayKey}`] || ''}
                onNoteChange={(note) => updateDailyNote(p.id, note)}
                moduleKey={findModuleKey(p.id)}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-16 border-2 border-dashed border-slate-700 rounded-lg">
          <h2 className="text-xl font-semibold font-mono text-slate-300">No Practices to Track</h2>
          <p className="text-slate-500 mt-2">Add some practices to your stack from the "Browse" tab to get started.</p>
        </div>
      )}
    </div>
  );
}
