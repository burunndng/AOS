import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { ThreeTwoOneSession, IFSSession, IFSPart, MemoryReconsolidationDraft, MemoryReconsolidationSession, ShadowSessionResult, RelationalBlueprintDraft, AttachmentAssessmentSession, Practice } from '../../types.ts';
import { AttachmentStyle } from '../../data/attachmentMappings.ts';
import AttachmentRecommendations from '../shared/AttachmentRecommendations.tsx';
import AttachmentAssessmentWizard from '../wizards/AttachmentAssessmentWizard.tsx';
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
  attachmentAssessment?: AttachmentAssessmentSession;
  onCompleteAttachmentAssessment?: (session: AttachmentAssessmentSession) => void;
  addToStack?: (practice: Practice) => void;
  practiceStack?: any[];
  userId?: string;
}

// Brutalist Main Protocol Card
const MainProtocolBlock = ({ title, description, onStart, onResume, hasDraft, draftLinkedInsightId, icon }: { title: string, description: string, onStart: () => void, onResume: (id?: string) => void, hasDraft: boolean, draftLinkedInsightId?: string, icon: React.ReactNode }) => (
  <div className="flex flex-col border-t border-zinc-800 py-10 sm:py-16 group">
    <div className="flex items-center justify-between mb-8">
      <div className="text-zinc-500 group-hover:text-zinc-300 transition-colors duration-500">
        {icon}
      </div>
      {hasDraft && (
        <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 bg-zinc-900 px-3 py-1">
          Draft Available
        </span>
      )}
    </div>
    <h3 className="text-4xl sm:text-5xl font-serif font-light text-zinc-100 tracking-tight mb-6 group-hover:text-white transition-colors">
      {title}
    </h3>
    <p className="text-zinc-400 text-lg max-w-xl font-light leading-relaxed mb-10 flex-grow">
      {description}
    </p>
    <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
      <button
        onClick={() => onStart()}
        className="text-zinc-950 bg-zinc-100 hover:bg-white px-8 py-4 font-mono text-sm uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
      >
        <span>Initialize</span>
        <ArrowRight size={16} />
      </button>
      {hasDraft && (
        <button
          onClick={() => onResume(draftLinkedInsightId)}
          className="text-zinc-100 bg-transparent border border-zinc-700 hover:border-zinc-500 px-8 py-4 font-mono text-sm uppercase tracking-widest transition-colors"
        >
          Resume Draft
        </button>
      )}
    </div>
  </div>
);

// Index List Item for Core Practices
const IndexItem = ({ title, description, onClick }: { title: string, description: string, onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-full group flex flex-col sm:flex-row sm:items-baseline sm:justify-between py-5 border-b border-zinc-900 hover:border-zinc-700 transition-colors text-left"
  >
    <h4 className="text-xl font-serif text-zinc-300 group-hover:text-white transition-colors mb-2 sm:mb-0 sm:w-1/3 pr-4">
      {title}
    </h4>
    <p className="text-sm font-light text-zinc-500 group-hover:text-zinc-400 transition-colors sm:w-2/3">
      {description}
    </p>
  </button>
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
    <div className="relative min-h-[100dvh] bg-black selection:bg-zinc-800">

      {/* Content */}
      <div className="relative z-10 pt-12 pb-32 lg:pb-16 px-4 sm:px-8 md:px-12 max-w-6xl mx-auto">

        {/* Brutalist Header */}
        <header className="mb-24">
          <div className="font-mono text-[10px] tracking-widest text-zinc-600 uppercase mb-8">
            02 // Unconscious Integration
          </div>
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-serif font-light text-zinc-100 tracking-tighter leading-none mb-8">
            Shadow Tools
          </h1>
          <p className="text-zinc-400 text-xl font-light max-w-2xl leading-relaxed">
            Guided processes to uncover, understand, and integrate the unconscious material dictating your reality.
          </p>
        </header>

        {/* ═══════════════════════════════════════════════════════
            TIER 1 — Main Protocols (IFS + 3-2-1)
        ═══════════════════════════════════════════════════════ */}
        <section className="mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            <MainProtocolBlock
              title="Internal Family Systems"
              description="Map and dialogue with your internal multiplicity. Understand the protective intent behind your most destructive behaviors."
              onStart={() => onStartIFS()}
              onResume={(linkedInsightId) => onResumeIFS(linkedInsightId)}
              hasDraft={!!draftIFSSession}
              draftLinkedInsightId={draftIFSSession?.linkedInsightId}
              icon={React.createElement(getIconComponent('WorldEngine') || 'div', { size: 32, strokeWidth: 1 })}
            />
            <MainProtocolBlock
              title="3-2-1 Process"
              description="Integrate the material you have projected onto others. Face them, talk to them, and eventually become them."
              onStart={() => onStart321()}
              onResume={(linkedInsightId) => onResume321(linkedInsightId)}
              hasDraft={!!draft321Session}
              draftLinkedInsightId={draft321Session?.linkedInsightId}
              icon={React.createElement(getIconComponent('UmbraFragment') || 'div', { size: 32, strokeWidth: 1 })}
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            TIER 2 — Core Practices (Index view)
        ═══════════════════════════════════════════════════════ */}
        <section className="mb-24">
          <h3 className="font-mono text-xs tracking-widest text-zinc-500 uppercase mb-12 border-l pl-4 border-zinc-800">
            Core Practices Index
          </h3>
          <div className="border-t border-zinc-900">
            <IndexItem
              title="Memory Reconsolidation"
              description="Unwind implicit beliefs by juxtaposing old truths with lived contradictions."
              onClick={() => setActiveWizard('memory-reconsolidation')} // Uses default active wizard, standardizing
            />
            <IndexItem
              title="Golden Shadow"
              description="Reclaim your projected positive qualities from admired figures."
              onClick={() => setActiveWizard('golden-shadow')}
            />
            <IndexItem
              title="Schema Detective"
              description="Identify Early Maladaptive Schemas dictating your emotional reactions."
              onClick={() => setActiveWizard('schema-detective')}
            />
            <IndexItem
              title="Schema Reflection"
              description="Explore emotional blueprints through curated schemas."
              onClick={() => setActiveWizard('schema-reflection')}
            />
            <IndexItem
              title="Attachment Practice"
              description="Rewire relational patterns through targeted attachment style work."
              onClick={() => setActiveWizard('attachment-practice')}
            />
            <IndexItem
              title="Relational Field Mapper"
              description="Map your relational web to detect projections and growth edges."
              onClick={() => setActiveWizard('relational-field')}
            />
            <IndexItem
              title="Relational Blueprint"
              description="Triangulate patterns across three relationships to surface the recurring dynamic."
              onClick={() => setActiveWizard('relational-blueprint')}
            />
            <IndexItem
              title="Cultural Shadow"
              description="Excavate the collective conditioning your culture installed."
              onClick={() => setActiveWizard('cultural-shadow')}
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            Attachment Assessment Section (Brutalist Typographic)
        ═══════════════════════════════════════════════════════ */}
        <section className="mb-24 border border-zinc-900 p-8 sm:p-12">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-12">
            <div className="md:w-1/2">
              <h3 className="text-3xl font-serif text-zinc-200 mb-6">Relational Blueprint</h3>
              <p className="text-zinc-400 font-light leading-relaxed mb-8">
                Understand your attachment adaptations and heal chronic relational wounds. This is not a personality test; it is an x-ray of your intimacy strategies.
              </p>
              {!attachmentAssessment && (
                <button
                  onClick={() => setShowAttachmentWizard(true)}
                  className="text-zinc-950 bg-zinc-200 hover:bg-white px-6 py-3 font-mono text-xs uppercase tracking-widest transition-colors flex items-center gap-2"
                >
                  Initiate Audit
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

            {attachmentAssessment ? (
              <div className="md:w-1/2 flex flex-col">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-8">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-2">Dominant Adaptation</div>
                    <div className="text-2xl font-serif text-white capitalize">
                      {attachmentAssessment.style}
                    </div>
                  </div>
                  <button onClick={() => setShowAttachmentWizard(true)} className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors uppercase">
                    [ Retake ]
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="flex flex-wrap gap-2">
                    {(['secure', 'anxious', 'avoidant', 'fearful'] as AttachmentStyle[]).map(style => (
                      <button
                        key={style}
                        onClick={() => setSelectedAttachmentStyle(style)}
                        className={`px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${selectedAttachmentStyle === style
                          ? 'bg-zinc-800 text-white'
                          : 'bg-transparent text-zinc-500 hover:text-zinc-300'
                          }`}
                      >
                        {style}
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
              <div className="md:w-1/2 flex flex-col justify-center border-l border-zinc-900 pl-8">
                <div className="space-y-6">
                  <div>
                    <div className="text-zinc-300 font-mono text-sm mb-1">01. Audit</div>
                    <div className="text-zinc-600 text-sm font-light">Determine your primary strategies regarding anxiety and avoidance.</div>
                  </div>
                  <div>
                    <div className="text-zinc-300 font-mono text-sm mb-1">02. Protocol</div>
                    <div className="text-zinc-600 text-sm font-light">Receive targeted interventions to move toward secure functioning.</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            TIER 3 — Support & Exploration 
        ═══════════════════════════════════════════════════════ */}
        <section className="mb-24">
          <div className="border-t border-zinc-900 pt-8">
            <button
              onClick={() => setShowSupportTools(v => !v)}
              className="flex items-center gap-4 text-zinc-500 hover:text-zinc-300 transition-colors group"
              aria-expanded={showSupportTools}
            >
              <div className="w-8 h-8 flex items-center justify-center border border-zinc-800 group-hover:border-zinc-500 transition-colors">
                {showSupportTools ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </div>
              <span className="font-mono tracking-widest uppercase text-xs">
                {showSupportTools ? 'Collapse Ancillary Tools' : 'Expand Ancillary Tools [06]'}
              </span>
            </button>

            {showSupportTools && (
              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16 animate-fade-in border-t border-zinc-900 pt-8">

                {/* Psychedelic Journeys */}
                <div
                  onClick={onOpenPsychedelicHub}
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <h4 className="text-2xl font-serif text-zinc-200 group-hover:text-white transition-colors">Psychedelic Protocol</h4>
                    {draftPsychedelicJourney && (
                      <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-950 bg-zinc-300 px-2 py-1">Active</span>
                    )}
                  </div>
                  <p className="text-zinc-500 font-light leading-relaxed mb-6">
                    Structured preparation, safety framing, and post-journey integration for entheogenic work.
                  </p>
                  <div className="mt-auto text-xs font-mono uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    Access Hub →
                  </div>
                </div>

                {/* AXIS */}
                <div className="group cursor-pointer flex flex-col" onClick={() => setActiveWizard('axis')}>
                  <div className="flex items-center gap-4 mb-4">
                    <h4 className="text-2xl font-serif text-zinc-200 group-hover:text-white transition-colors">AXIS Frame</h4>
                  </div>
                  <p className="text-zinc-500 font-light leading-relaxed mb-6">
                    Configure AI into a focused, unyielding analyst. Frame your session, delve deep, and capture the artifact.
                  </p>
                  <div className="mt-auto text-xs font-mono uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    Initialize →
                  </div>
                </div>

                {/* Shadow Journaling */}
                <div className="group flex flex-col cursor-pointer" onClick={() => onStartShadowJournal()}>
                  <div className="flex items-center gap-4 mb-4">
                    <h4 className="text-2xl font-serif text-zinc-200 group-hover:text-white transition-colors">Shadow Journal</h4>
                  </div>
                  <p className="text-zinc-500 font-light leading-relaxed mb-6">
                    Six structured exercises (Projection Inventory, Shame Archaeology, etc.) with AI reflection.
                  </p>
                  <div className="mt-auto text-xs font-mono uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    Begin Entry →
                  </div>
                </div>

                {/* Relational Pattern Tracker */}
                <div className="group flex flex-col cursor-pointer" onClick={() => setActiveWizard('relational')}>
                  <div className="flex items-center gap-4 mb-4">
                    <h4 className="text-2xl font-serif text-zinc-200 group-hover:text-white transition-colors">Pattern Tracker</h4>
                  </div>
                  <p className="text-zinc-500 font-light leading-relaxed mb-6">
                    Interactive conversational guide identifying reactive cycles across your social matrix.
                  </p>
                  <div className="mt-auto text-xs font-mono uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    Start Dialogue →
                  </div>
                </div>

                {/* DBT Skills Coach */}
                <div className="group flex flex-col cursor-pointer" onClick={() => setActiveWizard('dbt-coach')}>
                  <div className="flex items-center gap-4 mb-4">
                    <h4 className="text-2xl font-serif text-zinc-200 group-hover:text-white transition-colors">DBT Automaton</h4>
                  </div>
                  <p className="text-zinc-500 font-light leading-relaxed mb-6">
                    Learn and practice Dialectical Behavior Therapy skills for distress tolerance. 100% local processing.
                  </p>
                  <div className="mt-auto text-xs font-mono uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    Access System →
                  </div>
                </div>

                {/* Therapy Style Assessment */}
                <div className="group flex flex-col cursor-pointer" onClick={() => setActiveWizard('therapy-style')}>
                  <div className="flex items-center gap-4 mb-4">
                    <h4 className="text-2xl font-serif text-zinc-200 group-hover:text-white transition-colors">Modality Matching</h4>
                  </div>
                  <p className="text-zinc-500 font-light leading-relaxed mb-6">
                    Determine which of 10 psychotherapeutic approaches align with your cognitive wiring and current friction.
                  </p>
                  <div className="mt-auto text-xs font-mono uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    Calculate Match →
                  </div>
                </div>

              </div>
            )}
          </div>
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
