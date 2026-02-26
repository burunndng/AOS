import React from 'react';
import { ThreeTwoOneSession, IFSSession, IFSPart, MemoryReconsolidationDraft, MemoryReconsolidationSession, ShadowSessionResult } from '../../types.ts';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import SacredHexagon from '../icons/SacredHexagon.tsx';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';

interface ShadowToolsTabProps {
  onStart321: () => void;
  onResume321: (linkedInsightId?: string) => void;
  onStartIFS: () => void;
  onResumeIFS: (linkedInsightId?: string) => void;
  onStartMemoryRecon: () => void;
  onResumeMemoryRecon: (linkedInsightId?: string) => void;
  onStartShadowJournal: () => void;
  onOpenPsychedelicHub: () => void;
  setActiveWizard: (wizardName: string | null) => void;
  sessionHistory321: ThreeTwoOneSession[];
  sessionHistoryIFS: IFSSession[];
  memoryReconHistory: MemoryReconsolidationSession[];
  shadowSessionHistory: ShadowSessionResult[];
  onViewShadowSession: (session: ShadowSessionResult) => void;
  draft321Session: Partial<ThreeTwoOneSession> | null;
  draftIFSSession: IFSSession | null;
  draftMemoryRecon: MemoryReconsolidationDraft | null;
  draftPsychedelicJourney: any | null;
  setDraft321Session: (draft: Partial<ThreeTwoOneSession> | null) => void;
  setDraftIFS: (draft: IFSSession | null) => void;
  partsLibrary: IFSPart[];
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  onOpenEnergyWorkGuide: () => void;
}

const ShadowToolCard = ({ icon, title, description, onStart, onResume, hasDraft, draftLinkedInsightId, ariaLabel }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, onResume: (linkedInsightId?: string) => void, hasDraft: boolean, draftLinkedInsightId?: string, ariaLabel?: string }) => (
  <div className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10" role="region" aria-label={ariaLabel}>
    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-3">
        {icon}
        <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">{title}</h2>
      </div>
      <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">{description}</p>
      <div className="flex gap-4">
        <button onClick={() => onStart()} className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400" aria-label={`Start new ${title} session`}>
          Start New
        </button>
        {hasDraft && (
          <button onClick={() => onResume(draftLinkedInsightId)} className="bg-stone-900 hover:bg-stone-800 border border-purple-500/30 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400" aria-label={`Resume ${title} draft session`}>
            Resume Draft
          </button>
        )}
      </div>
    </div>
  </div>
);

const SpiralWebPattern = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="shadow-spiral" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(168, 85, 247, 0.06)"
          strokeWidth="0.5"
          transform="rotate(0, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(99, 102, 241, 0.05)"
          strokeWidth="0.5"
          transform="rotate(45, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(168, 85, 247, 0.04)"
          strokeWidth="0.5"
          transform="rotate(90, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(99, 102, 241, 0.03)"
          strokeWidth="0.5"
          transform="rotate(135, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(168, 85, 247, 0.04)"
          strokeWidth="0.5"
          transform="rotate(180, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(99, 102, 241, 0.03)"
          strokeWidth="0.5"
          transform="rotate(225, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(168, 85, 247, 0.04)"
          strokeWidth="0.5"
          transform="rotate(270, 100, 100)"
        />
        <path
          d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100"
          fill="none"
          stroke="rgba(99, 102, 241, 0.03)"
          strokeWidth="0.5"
          transform="rotate(315, 100, 100)"
        />
        <circle cx="100" cy="100" r="3" fill="rgba(168, 85, 247, 0.08)" />
      </pattern>
      <radialGradient id="shadow-glow" cx="50%" cy="0%" r="80%" fx="50%" fy="0%">
        <stop offset="0%" stopColor="rgba(168, 85, 247, 0.06)" />
        <stop offset="50%" stopColor="rgba(99, 102, 241, 0.03)" />
        <stop offset="100%" stopColor="rgba(168, 85, 247, 0)" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#shadow-spiral)" />
    <rect width="100%" height="100%" fill="url(#shadow-glow)" />
  </svg>
);

export default function ShadowToolsTab({
  onStart321,
  onResume321,
  onStartIFS,
  onResumeIFS,
  onStartMemoryRecon,
  onResumeMemoryRecon,
  onStartShadowJournal,
  onOpenPsychedelicHub,
  setActiveWizard,
  sessionHistory321,
  sessionHistoryIFS,
  memoryReconHistory,
  shadowSessionHistory,
  onViewShadowSession,
  draft321Session,
  draftIFSSession,
  draftMemoryRecon,
  draftPsychedelicJourney,
  onOpenEnergyWorkGuide,
}: ShadowToolsTabProps) {
  return (
    <div className="relative min-h-[100dvh]">
      {/* Background Pattern Layer */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <SpiralWebPattern />
      </div>

      {/* Ambient Glow Effects */}
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-72 h-72 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 space-y-6 sm:space-y-8 p-1 pb-32 lg:pb-8">
        <header className="relative">
          <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-purple-400 via-purple-500 to-purple-600 rounded-full" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif bg-gradient-to-r from-purple-400 via-purple-300 to-purple-400 bg-clip-text text-transparent tracking-tight pl-4">Shadow Tools</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 pl-4">Guided processes to uncover, understand, and integrate unconscious patterns.</p>
        </header>

        <SectionDivider />

        <div className="flex justify-center my-6">
          <img src="https://files.catbox.moe/sjd9bx.gif" alt="Shadow Tools" className="w-full max-w-2xl rounded-lg border border-purple-500/20" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ShadowToolCard
            icon={React.createElement(getIconComponent('UmbraFragment') || 'div', { size: 28, className: 'text-purple-400' })}
            title="3-2-1 Process"
            description="Integrate parts of yourself you've projected onto others by facing them, talking to them, and being them."
            onStart={() => onStart321()}
            onResume={(linkedInsightId) => onResume321(linkedInsightId)}
            hasDraft={!!draft321Session}
            draftLinkedInsightId={draft321Session?.linkedInsightId}
            ariaLabel="3-2-1 Shadow Process tool"
          />
          <ShadowToolCard
            icon={React.createElement(getIconComponent('WorldEngine') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Internal Family Systems"
            description="Connect with your internal 'parts' with curiosity and compassion to understand their positive intent."
            onStart={() => onStartIFS()}
            onResume={(linkedInsightId) => onResumeIFS(linkedInsightId)}
            hasDraft={!!draftIFSSession}
            draftLinkedInsightId={draftIFSSession?.linkedInsightId}
            ariaLabel="Internal Family Systems (IFS) tool"
          />
          <ShadowToolCard
            icon={React.createElement(getIconComponent('VoidEclipse') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Memory Reconsolidation"
            description="Unwind implicit beliefs by juxtaposing old truths with lived contradictions, then anchor the shift."
            onStart={() => onStartMemoryRecon()}
            onResume={(linkedInsightId) => onResumeMemoryRecon(linkedInsightId)}
            hasDraft={!!draftMemoryRecon}
            draftLinkedInsightId={draftMemoryRecon?.linkedInsightId}
            ariaLabel="Memory Reconsolidation tool"
          />

          {/* Golden Shadow Reclamation */}
          <div
            onClick={() => setActiveWizard('golden-shadow')}
            className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer"
            role="button"
            aria-label="Open Golden Shadow Reclamation"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveWizard('golden-shadow'); } }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('VoidEclipse') || 'div', { size: 28, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Golden Shadow Reclamation</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">Reclaim your projected positive qualities from admired figures.</p>
              <button className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25">
                Start New
              </button>
            </div>
          </div>

          {/* Attachment Practice */}
          <div
            onClick={() => setActiveWizard('attachment-practice')}
            className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer"
            role="button"
            aria-label="Open Attachment Practice"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveWizard('attachment-practice'); } }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('DyadBridge') || getIconComponent('InfiniteBridge') || 'div', { size: 28, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Attachment Practice</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">Rewire relational patterns through targeted attachment style work.</p>
              <button className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25">
                Start New
              </button>
            </div>
          </div>

          {/* Relational Field Mapper */}
          <div
            onClick={() => setActiveWizard('relational-field')}
            className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer"
            role="button"
            aria-label="Open Relational Field Mapper"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveWizard('relational-field'); } }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('DyadBridge') || getIconComponent('InfiniteBridge') || 'div', { size: 28, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Relational Field Mapper</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">Map your relational web to detect projections, patterns, and growth edges across significant relationships.</p>
              <button className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-4 py-2 min-h-[44px] rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25">
                Start New
              </button>
            </div>
          </div>

          {/* Cultural Shadow Excavator */}
          <div
            onClick={() => setActiveWizard('cultural-shadow')}
            className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer"
            role="button"
            aria-label="Open Cultural Shadow Excavator"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveWizard('cultural-shadow'); } }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('UmbraFragment') || 'div', { size: 28, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Cultural Shadow Excavator</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">Excavate the collective conditioning your culture installed — inherited beliefs, collective shadow, and worldview.</p>
              <button className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-4 py-2 min-h-[44px] rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25">
                Start New
              </button>
            </div>
          </div>

          {/* DBT Skills Coach */}
          <div
            onClick={() => setActiveWizard('dbt-coach')}
            className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer lg:col-span-3"
            role="button"
            aria-label="Open DBT Skills Coach"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveWizard('dbt-coach');
              }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('PatternMandala') || 'div', { size: 28, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">DBT Skills Coach</h2>
                <span className="ml-auto text-xs bg-purple-500/20 border border-purple-500/40 text-purple-300 px-2 py-1 rounded">AI-Powered</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5">
                Learn and practice Dialectical Behavior Therapy (DBT) skills for managing emotions, distress tolerance, and interpersonal effectiveness. Privacy-first: all data stays in your browser.
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">Mindfulness</span>
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">Distress Tolerance</span>
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">Emotion Regulation</span>
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">Interpersonal Skills</span>
              </div>
            </div>
          </div>

          {/* Psychedelic Journeys - Unified Entry Point */}
          <div
            onClick={onOpenPsychedelicHub}
            className="group relative bg-gradient-to-br from-purple-950/60 to-purple-950/60 border-2 border-purple-500/40 hover:border-purple-400/60 rounded-lg p-6 flex flex-col transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 cursor-pointer lg:col-span-3"
            role="button"
            aria-label="Open Psychedelic Journeys hub"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenPsychedelicHub();
              }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="flex gap-2">
                  {React.createElement(getIconComponent('Merkaba') || 'div', { size: 28, className: 'text-purple-400' })}
                  {React.createElement(getIconComponent('SeedOfLife') || 'div', { size: 28, className: 'text-purple-400' })}
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Psychedelic Journeys</h2>
                {draftPsychedelicJourney && (
                  <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full font-semibold border border-purple-500/30">
                    In Progress
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">
                Comprehensive support for psychedelic experiences: preparation with intention-setting and safety planning,
                plus integration with narrative processing and meaning-making.
              </p>
              <div className="flex items-center gap-6 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  {React.createElement(getIconComponent('Merkaba') || 'div', { size: 16, className: 'text-purple-400' })}
                  <span className="text-slate-300">Preparation</span>
                </div>
                <div className="flex items-center gap-2">
                  {React.createElement(getIconComponent('SeedOfLife') || 'div', { size: 16, className: 'text-purple-400' })}
                  <span className="text-slate-300">Integration</span>
                </div>
              </div>
            </div>
          </div>

          {/* Psychotherapy Style Assessment */}
          <div
            onClick={() => setActiveWizard('therapy-style')}
            className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer lg:col-span-3"
            role="button"
            aria-label="Open Psychotherapy Style Assessment"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveWizard('therapy-style');
              }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('AstralCompass') || 'div', { size: 28, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Therapy Style Assessment</h2>
                <span className="ml-auto text-xs bg-purple-500/20 border border-purple-500/40 text-purple-300 px-2 py-1 rounded">Educational</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5">
                Discover which psychotherapy approaches align with your situation, goals, and preferences. Personalized recommendations based on 10 modalities: CBT, DBT, ACT, Psychodynamic, EMDR, IFS, Somatic, Narrative, SFBT, and EFT.
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">11-Question Assessment</span>
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">AI-Personalized Narrative</span>
                <span className="bg-purple-900/40 border border-purple-600/30 text-purple-300 px-3 py-1 rounded-full">Privacy-First</span>
              </div>
            </div>
          </div>

          <div className="group relative bg-rose-950/40 border border-rose-700/40 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-rose-600/60 hover:shadow-lg hover:shadow-rose-700/10 shadow-[0_0_25px_rgba(80,20,40,0.5)] lg:col-span-3" role="region" aria-label="AXIS AI Prompt Generator tool">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-600/5 to-red-600/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-2 bg-rose-700/20 rounded-lg">
                  <SacredHexagon size={28} className="text-rose-400" />
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">AXIS</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">Turn AI into a focused analyst. Frame your session, go deep, generate a brief to continue next time.</p>
              <button onClick={() => setActiveWizard('axis')} className="bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400" aria-label="Start new AXIS prompt generation session">
                Start New
              </button>
            </div>
          </div>

          {/* Shadow Journaling - Full Width Card */}
          <div className="relative bg-gradient-to-br from-purple-950/40 to-purple-950/40 border-2 border-purple-500/40 rounded-lg p-6 flex flex-col lg:col-span-3 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-purple-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('EngramArchive') || 'div', { size: 32, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Shadow Journaling</h2>
                <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full font-semibold border border-purple-500/30">Structured Exercises + AI Reflection</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">
                Work with 6 structured shadow journaling exercises (Projection Inventory, Golden Shadow, Trigger Tracking, Shame Archaeology, Letter to Shadow, Integration Statement).
                Complete guided prompts and receive an AI reflection that acknowledges, mirrors, inquires, and returns agency.
              </p>
              <button
                onClick={() => onStartShadowJournal()}
                className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-xs sm:text-sm self-start shadow-md hover:shadow-purple-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                aria-label="Start new Shadow Journaling session"
              >
                Start Shadow Journaling
              </button>
            </div>
          </div>

          {/* Relational Pattern Tracker - Full Width Card */}
          <div className="relative bg-gradient-to-br from-purple-950/40 to-purple-950/40 border-2 border-purple-500/40 rounded-lg p-6 flex flex-col lg:col-span-3 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-purple-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('VectorGate') || 'div', { size: 32, className: 'text-purple-400' })}
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">Relational Pattern Tracker</h2>
                <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full font-semibold border border-purple-500/30">AI Chatbot</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">
                Explore how you show up in different relationships through an interactive conversation.
                Identify reactive patterns across romantic, family, work, and social contexts. Uncover the unconscious
                fears and needs driving your automatic behaviors.
              </p>
              <button
                onClick={() => setActiveWizard('relational')}
                className="bg-gradient-to-r from-purple-700 to-purple-700 hover:from-purple-600 hover:to-purple-600 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-xs sm:text-sm self-start shadow-md hover:shadow-purple-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                aria-label="Start Relational Pattern Tracker conversation"
              >
                Start Conversation
              </button>
            </div>
          </div>
        </div>

        {/* Recent Shadow Sessions */}
        <div className="bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-serif font-semibold text-slate-100 flex items-center gap-2">
              {React.createElement(getIconComponent('VoidEclipse') || 'div', { size: 20, className: 'text-purple-400' })} Recent Shadow Sessions
            </h3>
            <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full font-semibold border border-purple-500/30">
              Local Only
            </span>
          </div>
          {shadowSessionHistory.length === 0 ? (
            <p className="text-xs sm:text-sm text-slate-300">No shadow journaling sessions yet. Your most recent sessions will appear here.</p>
          ) : (
            <div className="space-y-3">
              {shadowSessionHistory.slice(-5).reverse().map(session => (
                <div
                  key={session.id}
                  className="bg-stone-900/50 border border-purple-500/20 rounded-lg p-4 flex flex-col gap-1 transition-all duration-300 hover:border-purple-400/40"
                >
                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                    <span className="capitalize bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full text-xs border border-purple-500/30">{session.exercisePhase}</span>
                  </div>
                  <div className="text-slate-100 font-semibold">{session.exerciseName}</div>
                  {session.crisisLevel !== 'none' && (
                    <div className="text-amber-300 text-xs flex items-center gap-1 mt-1">
                      <span>⚠️</span> Support resources shown
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-3 text-sm">
                    <span className="text-slate-300">
                      {session.wordToCarry ? `Word: ${session.wordToCarry}` : 'View entry & reflection'}
                    </span>
                    <button
                      onClick={() => onViewShadowSession(session)}
                      className="text-purple-400 hover:text-purple-300 font-semibold text-xs transition-colors focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-purple-300"
                      aria-label={`View ${session.exerciseName} session from ${new Date(session.createdAt).toLocaleDateString()}`}
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Memory Reconsolidation History */}
        {memoryReconHistory.length > 0 && (
          <div className="bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-serif font-semibold text-slate-100">Recent Memory Reconsolidation Sessions</h3>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-full font-semibold border border-emerald-500/30">Shift Metrics</span>
            </div>
            <div className="grid gap-3">
              {memoryReconHistory.slice(-3).reverse().map(session => {
                const belief = session.implicitBeliefs?.[0]?.belief || 'Unnamed belief';
                const baseline = session.baselineIntensity || 1;
                const shiftRaw = session.completionSummary?.intensityShift ?? 0;
                const shiftPercent = baseline ? Math.round((shiftRaw / baseline) * 100) : 0;
                const completion = session.completedAt ? new Date(session.completedAt).toLocaleDateString() : new Date(session.date).toLocaleDateString();
                return (
                  <div key={session.id} className="bg-stone-900/50 border border-purple-500/20 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all duration-300 hover:border-purple-400/40">
                    <div>
                      <div className="text-sm text-slate-300 uppercase tracking-wide">{completion}</div>
                      <div className="text-lg font-semibold text-slate-100">{belief}</div>
                      <div className="text-xs text-slate-300 mt-1">
                        Integration: {session.completionSummary?.selectedPractices?.map(p => p.practiceName).join(', ') || '—'}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div>
                        <div className="text-xs text-slate-300">Baseline</div>
                        <div className="text-lg font-semibold text-amber-400">{baseline}/10</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-300">Shift</div>
                        <div className={`text-lg font-semibold ${shiftPercent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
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
        <div className="border-t border-purple-500/20 pt-6 mt-6">
          <button
            onClick={onOpenEnergyWorkGuide}
            className="w-full group"
          >
            <div className="bg-gradient-to-br from-purple-950/30 to-purple-950/30 border border-purple-500/30 hover:border-purple-400/60 rounded-lg p-4 flex flex-col transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10">
              <p className="text-purple-400 font-semibold group-hover:text-purple-300 transition text-left text-sm">Energy Work Guide</p>
              <p className="text-slate-300 text-xs text-left">Coming soon...</p>
            </div>
          </button>
        </div>

        <SectionDivider />

        <section className="space-y-4 py-8">
          <img
            src="https://files.catbox.moe/xxid3e.png"
            alt="Shadow Integration Map"
            className="w-full rounded-lg shadow-lg border border-purple-500/20"
          />
        </section>
      </div>
    </div>
  );
}
