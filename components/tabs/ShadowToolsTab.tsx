import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ThreeTwoOneSession, IFSSession, IFSPart, MemoryReconsolidationDraft, MemoryReconsolidationSession, ShadowSessionResult, RelationalBlueprintDraft, AttachmentAssessmentSession, Practice } from '../../types.ts';
import { AttachmentStyle } from '../../data/attachmentMappings.ts';
import AttachmentRecommendations from '../shared/AttachmentRecommendations.tsx';
import AttachmentAssessmentWizard from '../wizards/AttachmentAssessmentWizard.tsx';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import SacredHexagon from '../icons/SacredHexagon.tsx';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';
import { useToast } from '../shared/ToastContext.tsx';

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
  draftRelationalBlueprint?: RelationalBlueprintDraft | null;
  // Attachment props (moved from MindToolsTab)
  attachmentAssessment?: AttachmentAssessmentSession;
  onCompleteAttachmentAssessment?: (session: AttachmentAssessmentSession) => void;
  addToStack?: (practice: Practice) => void;
  practiceStack?: any[];
  userId?: string;
}

const ShadowToolCard = ({ icon, title, description, onStart, onResume, hasDraft, draftLinkedInsightId, ariaLabel, extraPadding, thickBorder }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, onResume: (linkedInsightId?: string) => void, hasDraft: boolean, draftLinkedInsightId?: string, ariaLabel?: string, extraPadding?: boolean, thickBorder?: boolean }) => (
  <div className={`group relative bg-stone-950/80 ${thickBorder ? 'border-purple-500/40' : 'border-purple-500/30'} border rounded-lg ${extraPadding ? 'p-7 sm:p-8' : 'p-6'} flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10`} role="article" aria-label={ariaLabel}>
    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-3">
        {icon}
        <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">{title}</h2>
      </div>
      <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">{description}</p>
      <div className="flex gap-4">
        <button onClick={() => onStart()} className="bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400" aria-label={`Start new ${title} session`}>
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
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(168, 85, 247, 0.06)" strokeWidth="0.5" transform="rotate(0, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(99, 102, 241, 0.05)" strokeWidth="0.5" transform="rotate(45, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(168, 85, 247, 0.04)" strokeWidth="0.5" transform="rotate(90, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(99, 102, 241, 0.03)" strokeWidth="0.5" transform="rotate(135, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(168, 85, 247, 0.04)" strokeWidth="0.5" transform="rotate(180, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(99, 102, 241, 0.03)" strokeWidth="0.5" transform="rotate(225, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(168, 85, 247, 0.04)" strokeWidth="0.5" transform="rotate(270, 100, 100)" />
        <path d="M100 100 Q110 90, 120 100 T140 100 T160 100 T180 100" fill="none" stroke="rgba(99, 102, 241, 0.03)" strokeWidth="0.5" transform="rotate(315, 100, 100)" />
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

/** Simple shadow-styled card for wizards that use setActiveWizard (no draft/resume) */
const SimpleShadowCard = ({ icon, title, description, onClick, badge }: { icon: React.ReactNode, title: string, description: string, onClick: () => void, badge?: string }) => (
  <div
    onClick={onClick}
    className="group relative bg-stone-950/80 border border-purple-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer"
    role="button"
    aria-label={`Open ${title}`}
    tabIndex={0}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-3">
        {icon}
        <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-100">{title}</h2>
        {badge && (
          <span className="ml-auto text-xs bg-purple-500/20 border border-purple-500/40 text-purple-300 px-2 py-1 rounded">{badge}</span>
        )}
      </div>
      <p className="text-xs sm:text-sm text-slate-300 mb-5 flex-grow">{description}</p>
      <button className="bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 min-h-[44px] rounded-md font-medium transition-all duration-200 text-xs sm:text-sm shadow-md hover:shadow-purple-500/25">
        Start New
      </button>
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
  attachmentAssessment,
  onCompleteAttachmentAssessment,
  addToStack,
  practiceStack = [],
  userId = '',
}: ShadowToolsTabProps) {
  const { addToast } = useToast();
  const [showSupportTools, setShowSupportTools] = useState(false);
  const [showAttachmentWizard, setShowAttachmentWizard] = useState(false);
  const [selectedAttachmentStyle, setSelectedAttachmentStyle] = useState<AttachmentStyle>(attachmentAssessment?.style || 'secure');

  return (
    <div className="relative min-h-[100dvh]">
      {/* Background Pattern Layer */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <SpiralWebPattern />
      </div>

      {/* Content */}
      <div className="relative z-10 space-y-6 sm:space-y-8 p-1 pb-32 lg:pb-8">
        <header className="relative">
          <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-purple-400 via-purple-500 to-purple-600 rounded-full" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-purple-300 tracking-tight pl-4">Shadow Tools</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 pl-4">Guided processes to uncover, understand, and integrate unconscious patterns.</p>
        </header>

        <SectionDivider />

        <div className="flex justify-center my-6">
          <img src="https://files.catbox.moe/sjd9bx.gif" alt="Shadow Tools" className="w-full max-w-2xl rounded-lg border border-purple-500/20" />
        </div>

        {/* ═══════════════════════════════════════════════════════
            TIER 1 — Main Protocols (IFS + 3-2-1)
        ═══════════════════════════════════════════════════════ */}
        <p className="text-xs uppercase tracking-widest text-purple-500/60 font-medium mb-4">Main Protocols</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ShadowToolCard
            icon={React.createElement(getIconComponent('WorldEngine') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Internal Family Systems"
            description="Connect with your internal 'parts' with curiosity and compassion to understand their positive intent."
            onStart={() => onStartIFS()}
            onResume={(linkedInsightId) => onResumeIFS(linkedInsightId)}
            hasDraft={!!draftIFSSession}
            draftLinkedInsightId={draftIFSSession?.linkedInsightId}
            ariaLabel="Internal Family Systems (IFS) tool"
            extraPadding
            thickBorder
          />
          <ShadowToolCard
            icon={React.createElement(getIconComponent('UmbraFragment') || 'div', { size: 28, className: 'text-purple-400' })}
            title="3-2-1 Process"
            description="Integrate parts of yourself you've projected onto others by facing them, talking to them, and being them."
            onStart={() => onStart321()}
            onResume={(linkedInsightId) => onResume321(linkedInsightId)}
            hasDraft={!!draft321Session}
            draftLinkedInsightId={draft321Session?.linkedInsightId}
            ariaLabel="3-2-1 Shadow Process tool"
            extraPadding
            thickBorder
          />
        </div>

        {/* ═══════════════════════════════════════════════════════
            TIER 2 — Core Practices
        ═══════════════════════════════════════════════════════ */}
        <p className="text-xs uppercase tracking-widest text-purple-500/60 font-medium mb-4">Core Practices</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

          <SimpleShadowCard
            icon={React.createElement(getIconComponent('SeedOfLife') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Golden Shadow Reclamation"
            description="Reclaim your projected positive qualities from admired figures."
            onClick={() => setActiveWizard('golden-shadow')}
          />

          {/* Schema Detective (moved from Mind) */}
          <SimpleShadowCard
            icon={React.createElement(getIconComponent('EngramArchive') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Schema Detective"
            description="Identify Early Maladaptive Schemas — deep emotional patterns from childhood that dictate your reactions and relationships."
            onClick={() => setActiveWizard('schema-detective')}
          />

          {/* Schema Reflection (moved from Mind) */}
          <SimpleShadowCard
            icon={React.createElement(getIconComponent('FocusAperture') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Schema Reflection"
            description="Explore emotional blueprints through curated schemas. Self-rate resonance and journal about patterns that shape your life."
            onClick={() => setActiveWizard('schema-reflection')}
          />

          <SimpleShadowCard
            icon={React.createElement(getIconComponent('DyadBridge') || getIconComponent('InfiniteBridge') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Attachment Practice"
            description="Rewire relational patterns through targeted attachment style work."
            onClick={() => setActiveWizard('attachment-practice')}
          />

          <SimpleShadowCard
            icon={React.createElement(getIconComponent('PatternMandala') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Relational Field Mapper"
            description="Map your relational web to detect projections, patterns, and growth edges across significant relationships."
            onClick={() => setActiveWizard('relational-field')}
          />

          <SimpleShadowCard
            icon={React.createElement(getIconComponent('TriangleInversion') || getIconComponent('SeedOfLife') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Relational Blueprint"
            description="Triangulate your relational pattern across three relationships to surface the recurring dynamic and discover your unconscious role."
            onClick={() => setActiveWizard('relational-blueprint')}
          />

          <SimpleShadowCard
            icon={React.createElement(getIconComponent('VectorGate') || 'div', { size: 28, className: 'text-purple-400' })}
            title="Cultural Shadow Excavator"
            description="Excavate the collective conditioning your culture installed — inherited beliefs, collective shadow, and worldview."
            onClick={() => setActiveWizard('cultural-shadow')}
          />
        </div>

        {/* ═══════════════════════════════════════════════════════
            Attachment Assessment Section (moved from Mind)
        ═══════════════════════════════════════════════════════ */}
        <section className="bg-stone-950/60 border border-purple-500/30 rounded-2xl p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-slate-100 font-bold font-serif text-lg mb-2">
                <div className="text-purple-400">{React.createElement(getIconComponent('PulseMatrix') || 'div', { size: 20 })}</div>
                <h2>Attachment & Relationships Assessment</h2>
              </div>
              <p className="text-slate-300 text-sm max-w-xl">
                Understand your relational blueprint and heal attachment wounds using secure-functioning practices.
              </p>
            </div>

            {!attachmentAssessment && (
              <button
                onClick={() => setShowAttachmentWizard(true)}
                className="bg-purple-600/80 hover:bg-purple-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-900/20 active:scale-95 flex items-center gap-2"
              >
                {React.createElement(getIconComponent('SynapseNetwork') || 'div', { size: 18 })} Start Assessment
              </button>
            )}
          </div>

          {attachmentAssessment ? (
            <div className="animate-fade-in space-y-6">
              <div className="bg-stone-900/50 rounded-xl p-6 border border-purple-500/20 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Your Style</p>
                  <div className="text-2xl font-bold text-white flex items-center gap-3">
                    {attachmentAssessment.style === 'secure' && <span className="text-green-400">🌱 Secure</span>}
                    {attachmentAssessment.style === 'anxious' && <span className="text-orange-400">🌊 Anxious</span>}
                    {attachmentAssessment.style === 'avoidant' && <span className="text-blue-400">🏔️ Avoidant</span>}
                    {attachmentAssessment.style === 'fearful' && <span className="text-purple-400">⛈️ Fearful-Avoidant</span>}
                  </div>
                </div>
                <button onClick={() => setShowAttachmentWizard(true)} className="text-xs text-slate-500 hover:text-white underline">Retake</button>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {(['secure', 'anxious', 'avoidant', 'fearful'] as AttachmentStyle[]).map(style => (
                    <button
                      key={style}
                      onClick={() => setSelectedAttachmentStyle(style)}
                      className={`px-4 py-2 rounded-full font-medium text-sm transition-all whitespace-nowrap ${selectedAttachmentStyle === style
                        ? 'bg-purple-500/30 text-purple-100 border border-purple-400/40'
                        : 'bg-stone-800 text-slate-300 hover:bg-stone-700'
                        }`}
                    >
                      {style.charAt(0).toUpperCase() + style.slice(1)} Guide
                    </button>
                  ))}
                </div>

                <AttachmentRecommendations
                  attachmentStyle={selectedAttachmentStyle}
                  anxietyScore={attachmentAssessment?.scores.anxiety || 3.5}
                  avoidanceScore={attachmentAssessment?.scores.avoidance || 3.5}
                  practiceStack={practiceStack}
                  onPracticeClick={(practice) => {
                    addToStack?.(practice);
                    addToast(`${practice.name} added to your stack`, 'success');
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-stone-900/30 p-4 rounded-xl border border-dashed border-purple-500/20 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-800/30 flex items-center justify-center text-purple-300 font-bold">1</div>
                <p className="text-sm text-slate-300">Discover your primary attachment style</p>
              </div>
              <div className="bg-stone-900/30 p-4 rounded-xl border border-dashed border-purple-500/20 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-800/30 flex items-center justify-center text-purple-300 font-bold">2</div>
                <p className="text-sm text-slate-300">Unlock personalized healing practices</p>
              </div>
            </div>
          )}
        </section>

        {/* ═══════════════════════════════════════════════════════
            TIER 3 — Support & Exploration (collapsed by default)
        ═══════════════════════════════════════════════════════ */}
        <div className="mt-4">
          <button
            onClick={() => setShowSupportTools(v => !v)}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors duration-200 group"
            aria-expanded={showSupportTools}
          >
            {showSupportTools ? <ChevronUp size={16} className="text-purple-400" /> : <ChevronDown size={16} className="text-purple-400" />}
            <span className="font-mono tracking-wide uppercase text-xs">
              {showSupportTools ? 'Hide support tools' : `Show ${6} support & exploration tools`}
            </span>
          </button>

          {showSupportTools && (
            <div className="space-y-6 mt-4">
              {/* DBT Skills Coach */}
              <SimpleShadowCard
                icon={React.createElement(getIconComponent('PatternMandala') || 'div', { size: 28, className: 'text-purple-400' })}
                title="DBT Skills Coach"
                description="Learn and practice Dialectical Behavior Therapy (DBT) skills for managing emotions, distress tolerance, and interpersonal effectiveness. Privacy-first: all data stays in your browser."
                onClick={() => setActiveWizard('dbt-coach')}
                badge="AI-Powered"
              />

              {/* Psychedelic Journeys */}
              <div
                onClick={onOpenPsychedelicHub}
                className="group relative bg-purple-950/50 border-2 border-purple-500/40 hover:border-purple-400/60 rounded-lg p-6 flex flex-col transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 cursor-pointer"
                role="button"
                aria-label="Open Psychedelic Journeys hub"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenPsychedelicHub(); } }}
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

              {/* Therapy Style Assessment */}
              <SimpleShadowCard
                icon={React.createElement(getIconComponent('AstralCompass') || 'div', { size: 28, className: 'text-purple-400' })}
                title="Therapy Style Assessment"
                description="Discover which psychotherapy approaches align with your situation, goals, and preferences. Personalized recommendations based on 10 modalities: CBT, DBT, ACT, Psychodynamic, EMDR, IFS, Somatic, Narrative, SFBT, and EFT."
                onClick={() => setActiveWizard('therapy-style')}
                badge="Educational"
              />

              {/* AXIS */}
              <div className="group relative bg-rose-950/40 border border-rose-700/40 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-rose-600/60 hover:shadow-lg hover:shadow-rose-700/10 shadow-[0_0_25px_rgba(80,20,40,0.5)]" role="article" aria-label="AXIS AI Prompt Generator tool">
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

              {/* Shadow Journaling */}
              <div className="relative bg-purple-950/50 border-2 border-purple-500/40 rounded-lg p-6 flex flex-col overflow-hidden">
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
                    className="bg-purple-700 hover:bg-purple-600 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-xs sm:text-sm self-start shadow-md hover:shadow-purple-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    aria-label="Start new Shadow Journaling session"
                  >
                    Start Shadow Journaling
                  </button>
                </div>
              </div>

              {/* Relational Pattern Tracker */}
              <div className="relative bg-purple-950/50 border-2 border-purple-500/40 rounded-lg p-6 flex flex-col overflow-hidden">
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
                    className="bg-purple-700 hover:bg-purple-600 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-xs sm:text-sm self-start shadow-md hover:shadow-purple-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                    aria-label="Start Relational Pattern Tracker conversation"
                  >
                    Start Conversation
                  </button>
                </div>
              </div>
            </div>
          )}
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

        <SectionDivider />

        <section className="space-y-4 py-8">
          <img
            src="https://files.catbox.moe/xxid3e.png"
            alt="Shadow Integration Map"
            className="w-full rounded-lg shadow-lg border border-purple-500/20"
          />
        </section>
      </div>

      {/* Modals */}
      {showAttachmentWizard && (
        <AttachmentAssessmentWizard
          onClose={() => setShowAttachmentWizard(false)}
          onComplete={(session) => {
            onCompleteAttachmentAssessment?.(session);
            setSelectedAttachmentStyle(session.style);
            setShowAttachmentWizard(false);
          }}
          userId={userId}
        />
      )}
    </div>
  );
}
