
// FIX: Add file content for components/ShadowToolsTab.tsx
import React, { useState } from 'react';
import { ThreeTwoOneSession, IFSSession, IFSPart, MemoryReconsolidationDraft, MemoryReconsolidationSession, ShadowSessionResult } from '../types.ts';
import { ChevronDown, ChevronUp, Shield, GitMerge, Users, MessageCircle, Brain, BookOpen, Eye, X, AlertTriangle } from 'lucide-react';
import { SectionDivider } from './SectionDivider.tsx';
import SpecialistAgentSwitchboard from './SpecialistAgentSwitchboard.tsx';

interface ShadowToolsTabProps {
  onStart321: () => void; // Start new 321 session
  onResume321: (linkedInsightId?: string) => void; // Resume 321 draft
  onStartIFS: () => void; // Start new IFS session
  onResumeIFS: (linkedInsightId?: string) => void; // Resume IFS draft
  onStartMemoryRecon: () => void; // Start new Memory Reconsolidation session
  onResumeMemoryRecon: (linkedInsightId?: string) => void; // Resume Memory Reconsolidation draft
  onStartShadowJournal: () => void; // Start new Shadow Journaling session
  setActiveWizard: (wizardName: string | null) => void;
  sessionHistory321: ThreeTwoOneSession[];
  sessionHistoryIFS: IFSSession[];
  memoryReconHistory: MemoryReconsolidationSession[];
  shadowSessionHistory: ShadowSessionResult[];
  onViewShadowSession: (session: ShadowSessionResult) => void;
  draft321Session: Partial<ThreeTwoOneSession> | null;
  draftIFSSession: IFSSession | null;
  draftMemoryRecon: MemoryReconsolidationDraft | null;
  setDraft321Session: (draft: Partial<ThreeTwoOneSession> | null) => void;
  // FIX: Renamed prop `setDraftIFSSession` to `setDraftIFS` to match the state setter in `App.tsx`.
  setDraftIFS: (draft: IFSSession | null) => void;
  partsLibrary: IFSPart[];
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void; // NEW
  draftMemoryRecon?: MemoryReconsolidationSession | null;
  onOpenEnergyWorkGuide: () => void;
}

const ToolCard = ({ icon, title, description, onStart, onResume, hasDraft, draftLinkedInsightId }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, onResume: (linkedInsightId?: string) => void, hasDraft: boolean, draftLinkedInsightId?: string }) => (
    <div className="bg-slate-800/50 border border-slate-700/80 rounded-lg p-6 flex flex-col">
        <div className="flex items-center gap-4 mb-3">
            {icon}
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">{title}</h2>
        </div>
        <p className="text-slate-400 mb-5 flex-grow">{description}</p>
        <div className="flex gap-4">
          <button onClick={() => onStart()} className="btn-luminous px-4 py-2 rounded-md font-medium transition text-sm">
            Start New
          </button>
          {hasDraft && (
            <button onClick={() => onResume(draftLinkedInsightId)} className="bg-slate-600/80 hover:bg-slate-700 text-white px-4 py-2 rounded-md font-medium transition text-sm">
              Resume Draft
            </button>
          )}
        </div>
    </div>
);

export default function ShadowToolsTab({
  onStart321,
  onResume321,
  onStartIFS,
  onResumeIFS,
  onStartMemoryRecon,
  onResumeMemoryRecon,
  onStartShadowJournal,
  setActiveWizard,
  sessionHistory321,
  sessionHistoryIFS,
  memoryReconHistory,
  shadowSessionHistory,
  onViewShadowSession,
  draft321Session,
  draftIFSSession,
  draftMemoryRecon,
  onOpenEnergyWorkGuide,
}: ShadowToolsTabProps) {
  const [showCrisisTools, setShowCrisisTools] = useState(false);

  return (
    <div className="space-y-6 sm:space-y-8">
       <header>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono text-slate-100 tracking-tighter">Shadow Tools</h1>
        <p className="text-sm sm:text-base text-slate-400 mt-2">Guided processes to uncover, understand, and integrate unconscious patterns.</p>
      </header>

      <SectionDivider />

      <div className="bg-gradient-to-br from-red-900/30 to-orange-900/30 border-2 border-red-500/40 rounded-lg p-6 flex flex-col lg:col-span-3">
        <div className="flex items-center gap-4 mb-3">
          <AlertTriangle size={32} className="text-red-400"/>
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">Crisis Tools</h2>
          <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded-full font-semibold">Addiction Support</span>
        </div>
        <p className="text-slate-300 mb-5 flex-grow">
          Fast, protocol-driven interventions for addiction cravings. 8 specialist agents for physiological panic, 
          cognitive distortions, obsessive thoughts, trigger locations, isolation spirals, shame, and values reconnection.
          Direct, clinical support—not therapy.
        </p>
        <button
          onClick={() => setShowCrisisTools(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-semibold transition text-sm self-start"
        >
          Open Crisis Tools
        </button>
      </div>

      <SectionDivider />

      <div className="flex justify-center my-6">
        <img src="https://files.catbox.moe/sjd9bx.gif" alt="Shadow Tools" className="w-full max-w-2xl rounded-lg" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolCard
          icon={<GitMerge size={28} className="text-amber-400"/>}
          title="3-2-1 Process"
          description="Integrate parts of yourself you've projected onto others by facing them, talking to them, and being them."
          onStart={() => onStart321()}
          onResume={(linkedInsightId) => onResume321(linkedInsightId)}
          hasDraft={!!draft321Session}
          draftLinkedInsightId={draft321Session?.linkedInsightId}
        />
        <ToolCard
          icon={<Users size={28} className="text-cyan-400"/>}
          title="Internal Family Systems"
          description="Connect with your internal 'parts' with curiosity and compassion to understand their positive intent."
          onStart={() => onStartIFS()}
          onResume={(linkedInsightId) => onResumeIFS(linkedInsightId)}
          hasDraft={!!draftIFSSession}
          draftLinkedInsightId={draftIFSSession?.linkedInsightId}
        />
        <ToolCard
          icon={<Brain size={28} className="text-emerald-400"/>}
          title="Memory Reconsolidation"
          description="Unwind implicit beliefs by juxtaposing old truths with lived contradictions, then anchor the shift."
          onStart={() => onStartMemoryRecon()}
          onResume={(linkedInsightId) => onResumeMemoryRecon(linkedInsightId)}
          hasDraft={!!draftMemoryRecon}
          draftLinkedInsightId={draftMemoryRecon?.linkedInsightId}
        />
        <div className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border-2 border-purple-500/40 rounded-lg p-6 flex flex-col lg:col-span-3">
          <div className="flex items-center gap-4 mb-3">
            <BookOpen size={32} className="text-purple-400"/>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">Shadow Journaling</h2>
            <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full font-semibold">Structured Exercises + AI Reflection</span>
          </div>
          <p className="text-slate-300 mb-5 flex-grow">
            Work with 6 structured shadow journaling exercises (Projection Inventory, Golden Shadow, Trigger Tracking, Shame Archaeology, Letter to Shadow, Integration Statement).
            Complete guided prompts and receive an AI reflection that acknowledges, mirrors, inquires, and returns agency.
          </p>
          <button
            onClick={() => onStartShadowJournal()}
            className="btn-luminous px-6 py-2 rounded-md font-semibold transition text-sm self-start"
          >
            Start Shadow Journaling
          </button>
        </div>
        <div className="bg-gradient-to-br from-neutral-900/30 to-neutral-900/30 border-2 border-neutral-500/40 rounded-lg p-6 flex flex-col lg:col-span-3">
          <div className="flex items-center gap-4 mb-3">
            <MessageCircle size={32} className="text-neutral-400"/>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100">Relational Pattern Tracker</h2>
            <span className="text-xs bg-neutral-500/20 text-neutral-300 px-2 py-1 rounded-full font-semibold">AI Chatbot</span>
          </div>
          <p className="text-slate-300 mb-5 flex-grow">
            Explore how you show up in different relationships through an interactive conversation.
            Identify reactive patterns across romantic, family, work, and social contexts. Uncover the unconscious
            fears and needs driving your automatic behaviors.
          </p>
          <button
            onClick={() => setActiveWizard('relational')}
            className="btn-luminous px-6 py-2 rounded-md font-semibold transition text-sm self-start"
          >
            Start Conversation
          </button>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Eye size={20} className="text-purple-300" /> Recent Shadow Sessions
          </h3>
          <span className="text-xs bg-purple-500/20 text-purple-200 px-2 py-1 rounded-full font-semibold">
            Local Only
          </span>
        </div>
        {shadowSessionHistory.length === 0 ? (
          <p className="text-slate-400 text-sm">No shadow journaling sessions yet. Your most recent sessions will appear here.</p>
        ) : (
          <div className="space-y-3">
            {shadowSessionHistory.slice(-5).reverse().map(session => (
              <div
                key={session.id}
                className="bg-slate-800/50 border border-slate-700/80 rounded-lg p-4 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                  <span className="capitalize bg-slate-700/60 text-slate-200 px-2 py-0.5 rounded-full text-xs">{session.exercisePhase}</span>
                </div>
                <div className="text-slate-100 font-semibold">{session.exerciseName}</div>
                {session.crisisLevel !== 'none' && (
                  <div className="text-amber-300 text-xs flex items-center gap-1 mt-1">
                    <span>⚠️</span> Support resources shown
                  </div>
                )}
                <div className="flex items-center justify-between mt-3 text-sm">
                  <span className="text-slate-400">
                    {session.wordToCarry ? `Word: ${session.wordToCarry}` : 'View entry & reflection'}
                  </span>
                  <button
                    onClick={() => onViewShadowSession(session)}
                    className="text-purple-300 hover:text-purple-200 font-semibold text-xs"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {memoryReconHistory.length > 0 && (
        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-slate-100">Recent Memory Reconsolidation Sessions</h3>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-full font-semibold">Shift Metrics</span>
          </div>
          <div className="grid gap-3">
            {memoryReconHistory.slice(-3).reverse().map(session => {
              const belief = session.implicitBeliefs?.[0]?.belief || 'Unnamed belief';
              const baseline = session.baselineIntensity || 1;
              const shiftRaw = session.completionSummary?.intensityShift ?? 0;
              const shiftPercent = baseline ? Math.round((shiftRaw / baseline) * 100) : 0;
              const completion = session.completedAt ? new Date(session.completedAt).toLocaleDateString() : new Date(session.date).toLocaleDateString();
              return (
                <div key={session.id} className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="text-sm text-slate-400 uppercase tracking-wide">{completion}</div>
                    <div className="text-lg font-semibold text-slate-100">{belief}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Integration: {session.completionSummary?.selectedPractices.map(p => p.practiceName).join(', ') || '—'}
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-xs text-slate-400">Baseline</div>
                      <div className="text-lg font-semibold text-amber-300">{baseline}/10</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Shift</div>
                      <div className={`text-lg font-semibold ${shiftPercent >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                        {shiftPercent >= 0 ? `-${shiftPercent}%` : `+${Math.abs(shiftPercent)}%`}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Easter Egg: Energy Work Guide */}
      <div className="border-t border-slate-700 pt-6 mt-6">
        <button
          onClick={onOpenEnergyWorkGuide}
          className="w-full group"
        >
          <div className="bg-gradient-to-br from-purple-900/20 to-indigo-900/20 border border-purple-500/30 hover:border-purple-500/60 rounded-lg p-4 flex flex-col transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20">
            <p className="text-purple-300 font-semibold group-hover:text-purple-200 transition text-left text-sm">Energy Work Guide</p>
            <p className="text-slate-400 text-xs text-left">Coming soon...</p>
          </div>
        </button>
      </div>

      <SectionDivider />

      <section className="space-y-4 py-8">
        <img
          src="https://files.catbox.moe/xxid3e.png"
          alt="Shadow Integration Map"
          className="w-full rounded-lg shadow-lg border border-slate-700/50"
        />
      </section>

      {showCrisisTools && (
        <SpecialistAgentSwitchboard onClose={() => setShowCrisisTools(false)} />
      )}
    </div>
  );
}