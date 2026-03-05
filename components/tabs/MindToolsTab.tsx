import React, { useState } from 'react';
import { Info, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import { ActiveTab, AttachmentAssessmentSession, Practice } from '../../types.ts';
import { AttachmentStyle } from '../../data/attachmentMappings.ts';
import AttachmentRecommendations from '../shared/AttachmentRecommendations.tsx';
import AttachmentAssessmentWizard from '../wizards/AttachmentAssessmentWizard.tsx';
import SpecialistAgentSwitchboard from '../shared/SpecialistAgentSwitchboard.tsx';
import { useToast } from '../shared/ToastContext.tsx';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';

interface MindToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  attachmentAssessment?: AttachmentAssessmentSession;
  onCompleteAttachmentAssessment?: (session: AttachmentAssessmentSession) => void;
  addToStack?: (practice: Practice) => void;
  practiceStack?: any[];
  userId?: string;
}

// Specialized Card Components for distinct visual identity
const AssessmentCard = ({ icon, title, description, onStart, meta }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, meta: string }) => (
  <div className="group relative bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col transition-all duration-300 hover:border-teal-500/30 hover:shadow-xl hover:-translate-y-1 overflow-hidden">
    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
      {icon}
    </div>
    <div className="relative z-10 flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="bg-teal-500/10 p-3 rounded-xl border border-teal-500/20 text-teal-400 group-hover:text-teal-300 transition-colors duration-200">
          {icon}
        </div>
      </div>

      <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-white transition-colors">{title}</h3>
      <p className="text-sm text-slate-300 mb-6 flex-grow leading-relaxed">{description}</p>

      <div className="mt-auto">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4 font-mono">
          <Info size={12} />
          <span>{meta}</span>
        </div>
        <button
          onClick={onStart}
          className="w-full bg-teal-900/40 hover:bg-teal-700 border border-teal-700/50 text-teal-200 hover:text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200"
        >
          <span>Start Assessment</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  </div>
);

const ToolCard = ({ icon, title, description, onStart, color = "teal" }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, color?: "teal" | "emerald" | "amber" | "purple" }) => {
  const colors = {
    teal: "text-teal-400 bg-teal-500/10 border-teal-500/20 hover:border-teal-500/40",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40",
    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20 hover:border-purple-500/40"
  };

  const btnColors = {
    teal: "hover:bg-teal-600",
    emerald: "hover:bg-emerald-600",
    amber: "hover:bg-amber-600",
    purple: "hover:bg-purple-600"
  };

  return (
    <button
      onClick={onStart}
      className={`group text-left relative bg-slate-800/40 border rounded-xl p-5 transition-colors duration-200 hover:bg-slate-800 hover:shadow-md cursor-pointer ${colors[color].replace('text-', 'border-').split(' ')[2]}`}
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-lg ${colors[color]} transition-colors duration-200`}>
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-100 group-hover:text-white transition-colors flex items-center gap-2">
            {title}
          </h3>
          <p className="text-sm text-slate-300 mt-1 leading-relaxed group-hover:text-slate-300 transition-colors">
            {description}
          </p>
        </div>
      </div>
      <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
        <ArrowRight size={18} className="text-slate-300" />
      </div>
    </button>
  );
};

export default function MindToolsTab({
  setActiveWizard,
  attachmentAssessment,
  onCompleteAttachmentAssessment,
  addToStack,
  practiceStack = [],
  userId = ''
}: MindToolsTabProps) {
  const { addToast } = useToast();
  const [showAttachmentWizard, setShowAttachmentWizard] = useState(false);
  const [selectedAttachmentStyle, setSelectedAttachmentStyle] = useState<AttachmentStyle>(attachmentAssessment?.style || 'secure');
  const [showCrisisTools, setShowCrisisTools] = useState(false);
  const [showAdvancedTools, setShowAdvancedTools] = useState(false);

  return (
    <div className="relative min-h-[100dvh] space-y-12 pb-32 lg:pb-8">

      {/* Header */}
      <header className="relative">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-400">
            {React.createElement(getIconComponent('SynapseNetwork') || 'div', { size: 24 })}
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-light font-serif text-slate-100 tracking-tight">Mind Lab</h1>
        </div>
        <p className="text-slate-300 max-w-2xl text-lg leading-relaxed">
          Advanced protocols to map your psyche, reveal blind spots, and accelerate cognitive development.
        </p>
      </header>

      {/* Deep Analysis Section - Premium Cards */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-slate-100 font-bold font-serif text-lg border-b border-slate-800 pb-2">
          <div className="text-accent">{React.createElement(getIconComponent('Algorithm') || 'div', { size: 20 })}</div>
          <h2>Deep Analysis Protocols</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AssessmentCard
            icon={React.createElement(getIconComponent('Chronolith') || 'div', { size: 32 })}
            title="Kegan Stage Assessment"
            description="Determine your center of gravity across Kegan's stages of adult development (Socialized, Self-Authoring, Self-Transforming)."
            meta="20 mins • Research Validated"
            onStart={() => setActiveWizard('kegan')}
          />

          <AssessmentCard
            icon={React.createElement(getIconComponent('VectorGate') || 'div', { size: 32 })}
            title="Immunity to Change"
            description="Uncover hidden competing commitments that sabotage your goals. Reveal the unconscious 'immune system' protecting you from change."
            meta="15 mins • Kegan & Lahey"
            onStart={() => setActiveWizard('immunity-to-change')}
          />

          <AssessmentCard
            icon={React.createElement(getIconComponent('EngramArchive') || 'div', { size: 32 })}
            title="Schema Detective"
            description="Identify Early Maladaptive Schemas—deep emotional patterns from childhood that dictate your reactions and relationships."
            meta="45 mins • Jeffrey Young"
            onStart={() => setActiveWizard('schema-detective')}
          />

          <AssessmentCard
            icon={React.createElement(getIconComponent('FocusAperture') || 'div', { size: 32 })}
            title="Schema Reflection"
            description="Explore emotional blueprints through curated schemas. Self-rate resonance and journal about patterns that shape your life."
            meta="8-15 mins • Schema Therapy"
            onStart={() => setActiveWizard('schema-reflection')}
          />
        </div>
      </section>

      {/* Attachment Section - Special Layout */}
      <section className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-100 font-bold font-serif text-lg mb-2">
              <div className="text-pink-400">{React.createElement(getIconComponent('PulseMatrix') || 'div', { size: 20 })}</div>
              <h2>Attachment & Relationships</h2>
            </div>
            <p className="text-slate-300 text-sm max-w-xl">
              Understand your relational blueprint and heal attachment wounds using secure-functioning practices.
            </p>
          </div>

          {!attachmentAssessment && (
            <button
              onClick={() => setShowAttachmentWizard(true)}
              className="bg-pink-600/80 hover:bg-pink-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-pink-900/20 active:scale-95 flex items-center gap-2"
            >
              {React.createElement(getIconComponent('SynapseNetwork') || 'div', { size: 18 })} Start Assessment
            </button>
          )}
        </div>

        {attachmentAssessment ? (
          <div className="animate-fade-in space-y-6">
            <div className="bg-slate-950/50 rounded-xl p-6 border border-slate-800 flex items-center justify-between">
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
                      ? 'bg-slate-100 text-slate-900'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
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
            <div className="bg-slate-950/30 p-4 rounded-xl border border-dashed border-slate-800 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold">1</div>
              <p className="text-sm text-slate-300">Discover your primary attachment style</p>
            </div>
            <div className="bg-slate-950/30 p-4 rounded-xl border border-dashed border-slate-800 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold">2</div>
              <p className="text-sm text-slate-300">Unlock personalized healing practices</p>
            </div>
          </div>
        )}
      </section>

      {/* Utility Tools Grid */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-slate-100 font-bold font-serif text-lg border-b border-slate-800 pb-2">
          <div className="text-yellow-400">{React.createElement(getIconComponent('AscensionFlame') || 'div', { size: 20 })}</div>
          <h2>Rapid Cognitive Tools</h2>
        </div>

        {/* Start Here — core 6 tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ToolCard
            icon={React.createElement(getIconComponent('AscensionFlame') || 'div', { size: 20 })}
            title="Daily Integration Check-in"
            description="5-minute daily practice. What did you notice? What did you enact? Close the insight→action loop."
            color="amber"
            onStart={() => setActiveWizard('daily-checkin')}
          />
          <ToolCard
            icon={React.createElement(getIconComponent('VectorGate') || 'div', { size: 20 })}
            title="Decision Wizard"
            description="Navigate complex life decisions through structured reflection."
            color="teal"
            onStart={() => setActiveWizard('decision-wizard')}
          />
          <ToolCard
            icon={React.createElement(getIconComponent('Crucible') || 'div', { size: 20 })}
            title="Perspective Shifter"
            description="Systematically adopt 1st, 2nd, and 3rd person views."
            color="amber"
            onStart={() => setActiveWizard('ps')}
          />
          <ToolCard
            icon={React.createElement(getIconComponent('Crucible') || 'div', { size: 20 })}
            title="Polarity Mapper"
            description="Manage complex 'both/and' tensions effectively."
            color="teal"
            onStart={() => setActiveWizard('pm')}
          />
          <ToolCard
            icon={React.createElement(getIconComponent('EngramArchive') || 'div', { size: 20 })}
            title="Subject-Object"
            description="Move unconscious patterns from subject to object."
            color="purple"
            onStart={() => setActiveWizard('so')}
          />
          <ToolCard
            icon={React.createElement(getIconComponent('Algorithm') || 'div', { size: 20 })}
            title="Bias Finder"
            description="AI-guided Socratic inquiry to identify cognitive biases."
            color="emerald"
            onStart={() => setActiveWizard('biasfinder')}
          />
          <ToolCard
            icon={React.createElement(getIconComponent('Algorithm') || 'div', { size: 20 })}
            title="Interpretation Lens (CBM-I)"
            description="Condition your mind to favor growth and neutral interpretations over habitual threat responses."
            color="emerald"
            onStart={() => setActiveWizard('cbm-interpretation-lens')}
          />
        </div>

        {/* Advanced Tools — collapsed by default */}
        <div className="mt-4">
          <button
            onClick={() => setShowAdvancedTools(v => !v)}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors duration-200 group"
            aria-expanded={showAdvancedTools}
          >
            {showAdvancedTools ? <ChevronUp size={16} className="text-amber-500" /> : <ChevronDown size={16} className="text-amber-500" />}
            <span className="font-mono tracking-wide uppercase text-xs">
              {showAdvancedTools ? 'Hide advanced tools' : `Show ${10} advanced tools`}
            </span>
          </button>

          {showAdvancedTools && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              <ToolCard
                icon={React.createElement(getIconComponent('FocusAperture') || 'div', { size: 20 })}
                title="Role Alignment"
                description="Align your roles with deeper values."
                color="teal"
                onStart={() => setActiveWizard('role-alignment')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('SenseMandala') || 'div', { size: 20 })}
                title="8 Zones of Knowing"
                description="Integral methodological pluralism framework."
                color="emerald"
                onStart={() => setActiveWizard('eight-zones')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('Crucible') || 'div', { size: 20 })}
                title="Adaptive Cycle"
                description="Map your system across growth and renewal."
                color="amber"
                onStart={() => setActiveWizard('adaptive-cycle')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('Algorithm') || 'div', { size: 20 })}
                title="Moral Reasoning Workshop"
                description="Explore ethical dilemmas and discover your moral reasoning structure."
                color="amber"
                onStart={() => setActiveWizard('moral-reasoning')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('FocusAperture') || 'div', { size: 20 })}
                title="Reality Tunnel Flexibility"
                description="Hold your beliefs as models rather than truth. Find room to breathe."
                color="amber"
                onStart={() => setActiveWizard('reality-tunnel')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('Algorithm') || 'div', { size: 20 })}
                title="Bias Detective"
                description="Diagnose which cognitive biases shaped a recent decision."
                color="amber"
                onStart={() => setActiveWizard('bias')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('EngramArchive') || 'div', { size: 20 })}
                title="Examining Core Belief"
                description="Deep dive into limiting beliefs using CBT and Stoic inquiry."
                color="amber"
                onStart={() => setActiveWizard('examining-core-belief')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('SenseMandala') || 'div', { size: 20 })}
                title="AXIS"
                description="Synthesize insight across all four AQAL quadrants and map how understanding moves into action."
                color="teal"
                onStart={() => setActiveWizard('axis')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('HyperTesseract') || 'div', { size: 20 })}
                title="Four Quadrant Catalyst"
                description="Explore how a challenge manifests across interior/exterior and individual/collective dimensions."
                color="purple"
                onStart={() => setActiveWizard('4-quadrant-catalyst')}
              />
              <ToolCard
                icon={React.createElement(getIconComponent('SynapseNetwork') || 'div', { size: 20 })}
                title="CoBi4s – Cognitive Biases Explorer"
                description="Interactive guide to cognitive biases and logical fallacies."
                color="purple"
                onStart={() => window.open('https://burunndng.github.io/CoBi4s/', '_blank')}
              />
            </div>
          )}
        </div>

        {/* Crisis Switchboard */}
        <div className="mt-4">
          <button
            onClick={() => setShowCrisisTools(true)}
            className="group text-left relative bg-red-950/20 border border-red-500/20 rounded-xl p-5 transition-all duration-300 hover:bg-red-900/20 hover:border-red-500/40 hover:shadow-lg w-full"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-red-500/10 text-red-400 transition-colors">
                {React.createElement(getIconComponent('Aegis') || 'div', { size: 20 })}
              </div>
              <div>
                <h3 className="font-bold text-red-100 group-hover:text-red-50 transition-colors">Crisis Switchboard</h3>
                <p className="text-sm text-red-200/50 mt-1">Specialist agents for panic, cravings, and loops.</p>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Integral Practice Designer */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-slate-100 font-bold font-serif text-lg border-b border-slate-800 pb-2">
          <div className="text-amber-400">{React.createElement(getIconComponent('EvolutionaryUnfolding') || 'div', { size: 20 })}</div>
          <h2>Integral Practice Design</h2>
        </div>
        <ToolCard
          icon={React.createElement(getIconComponent('WorldEngine') || 'div', { size: 20 })}
          title="Integral Practice Designer"
          description="Design your personalized Body-Mind-Spirit-Shadow practice stack with AI-guided integral assessment."
          color="amber"
          onStart={() => setActiveWizard('integral-practice-designer')}
        />
      </section>

      {/* Values & Authenticity */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-slate-100 font-bold font-serif text-lg border-b border-slate-800 pb-2">
          <div className="text-amber-400">{React.createElement(getIconComponent('EnsoTriunity') || 'div', { size: 20 })}</div>
          <h2>Values & Authenticity</h2>
        </div>
        <ToolCard
          icon={React.createElement(getIconComponent('SeedOfLife') || 'div', { size: 20 })}
          title="Coherence Audit"
          description="Stress-test espoused vs operative values using your behavioral history. Reframe gaps as misaligned loyalty."
          color="teal"
          onStart={() => setActiveWizard('coherence-audit')}
        />
      </section>

      {/* Structural Alignment (AQAL Its Quadrant) */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-stone-300 font-bold font-serif text-lg border-l-2 border-amber-600/50 pl-3">
          <div className="text-amber-400">{React.createElement(getIconComponent('FlowerOfLife') || 'div', { size: 20 })}</div>
          <h2>Structural Alignment</h2>
        </div>
        <ToolCard
          icon={React.createElement(getIconComponent('WorldEngine') || 'div', { size: 20 })}
          title="Life Architecture Wizard"
          description="Audit the structural conditions — environment, habits, roles, energy — that support or undermine your growth."
          color="amber"
          onStart={() => setActiveWizard('life-arch')}
        />
      </section>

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

      {showCrisisTools && (
        <SpecialistAgentSwitchboard onClose={() => setShowCrisisTools(false)} />
      )}
    </div>
  );
}
