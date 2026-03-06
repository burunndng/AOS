import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Practice } from '../../types.ts';
import SpecialistAgentSwitchboard from '../shared/SpecialistAgentSwitchboard.tsx';
import { useToast } from '../shared/ToastContext.tsx';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';

interface MindToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  addToStack?: (practice: Practice) => void;
  practiceStack?: any[];
}

// Editorial Layout for Deep Analysis (Main Protocols)
const EditorialProtocol = ({ title, description, meta, onStart, align = "left", icon }: { title: string, description: string, meta: string, onStart: () => void, align?: "left" | "right", icon: React.ReactNode }) => (
  <div className={`flex flex-col ${align === 'right' ? 'md:items-end md:text-right' : 'md:items-start'} py-12 border-b border-teal-900/30 group`}>
    <div className="text-teal-500/40 mb-6 group-hover:text-teal-400/60 transition-colors duration-500">
      {icon}
    </div>
    <div className="font-mono text-xs tracking-widest text-teal-600/60 uppercase mb-4">
      {meta}
    </div>
    <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif font-light text-slate-200 mb-6 tracking-tight group-hover:text-white transition-colors">
      {title}
    </h3>
    <p className="text-slate-400 text-lg sm:text-xl max-w-xl font-light leading-relaxed mb-8">
      {description}
    </p>
    <button
      onClick={onStart}
      className="group/btn flex items-center gap-4 text-teal-400 hover:text-teal-300 font-serif text-xl italic transition-colors"
    >
      <span className="border-b border-transparent group-hover/btn:border-teal-400 transition-colors pb-1">Begin Assessment</span>
      <ArrowRight size={24} className="transform group-hover/btn:translate-x-2 transition-transform duration-300" />
    </button>
  </div>
);

// Typographic List Item for Rapid Tools
const TypographicToolItem = ({ title, description, onStart, highlight = false }: { title: string, description: string, onStart: () => void, highlight?: boolean }) => (
  <button
    onClick={onStart}
    className="w-full text-left group flex flex-col sm:flex-row sm:items-center justify-between py-6 border-b border-slate-800/60 hover:border-teal-800/60 transition-colors"
  >
    <div className="flex-1 pr-8">
      <h4 className={`text-lg sm:text-xl font-medium mb-1 transition-colors ${highlight ? 'text-teal-200 group-hover:text-teal-100' : 'text-slate-300 group-hover:text-white'}`}>
        {title}
      </h4>
      <p className="text-sm text-slate-500 group-hover:text-slate-400 transition-colors leading-relaxed">
        {description}
      </p>
    </div>
    <div className="hidden sm:block opacity-0 group-hover:opacity-100 transform -translate-x-4 group-hover:translate-x-0 transition-all duration-300">
      <ArrowRight className={highlight ? "text-teal-400" : "text-slate-400"} />
    </div>
  </button>
);

export default function MindToolsTab({
  setActiveWizard,
  addToStack,
  practiceStack = [],
}: MindToolsTabProps) {
  const { addToast } = useToast();
  const [showAdvancedTools, setShowAdvancedTools] = useState(false);
  const [showCrisisTools, setShowCrisisTools] = useState(false);

  return (
    <div className="relative min-h-[100dvh] bg-slate-950 pb-32 lg:pb-16 selection:bg-teal-900/50">

      {/* Editorial Header */}
      <header className="pt-8 pb-16 px-4 sm:px-8 md:px-12 border-b border-teal-900/20">
        <div className="max-w-4xl mx-auto">
          <div className="font-mono text-xs tracking-widest text-teal-500/50 uppercase mb-8">
            Cognitive Laboratory
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-serif font-light text-slate-100 tracking-tighter mb-6">
            Mind Lab.
          </h1>
          <p className="text-slate-400 text-xl md:text-2xl font-light leading-relaxed max-w-2xl">
            Precision protocols to map your psyche, reveal cognitive blind spots, and accelerate structural development.
          </p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-8 md:px-12">

        {/* Deep Analysis - Editorial Asymmetric Layout */}
        <section className="py-12">
          <div className="font-mono text-xs tracking-widest text-slate-500 uppercase mb-4 border-l pl-4 border-slate-800">
            Deep Analysis Protocols
          </div>

          <EditorialProtocol
            title="Kegan Stage Assessment"
            description="Determine your center of gravity across Kegan's stages of adult development (Socialized, Self-Authoring, Self-Transforming). A robust map of how your meaning-making structure operates."
            meta="20 Mins • Research Validated"
            icon={React.createElement(getIconComponent('Chronolith') || 'div', { size: 48, strokeWidth: 1 })}
            onStart={() => setActiveWizard('kegan')}
            align="left"
          />

          <EditorialProtocol
            title="Immunity to Change"
            description="Uncover the hidden competing commitments that sabotage your articulated goals. Reveal the unconscious 'immune system' protecting you from the very change you seek."
            meta="15 Mins • Kegan & Lahey Protocol"
            icon={React.createElement(getIconComponent('VectorGate') || 'div', { size: 48, strokeWidth: 1 })}
            onStart={() => setActiveWizard('immunity-to-change')}
            align="right"
          />
        </section>

        {/* Rapid Cognitive Tools - Minimalist List */}
        <section className="py-12">
          <div className="font-mono text-xs tracking-widest text-slate-500 uppercase mb-8 border-l pl-4 border-slate-800">
            Rapid Interventions
          </div>

          <div className="flex flex-col border-t border-slate-800/60">
            <TypographicToolItem
              title="Daily Integration Check-in"
              description="Close the insight-to-action loop. What did you notice? What did you enact?"
              highlight={true}
              onStart={() => setActiveWizard('daily-checkin')}
            />
            <TypographicToolItem
              title="Interpretation Lens (CBM-I)"
              description="Condition your mind to favor growth interpretations over habitual threat responses."
              highlight={true}
              onStart={() => setActiveWizard('cbm-interpretation-lens')}
            />
            <TypographicToolItem
              title="Defusion Lab"
              description="Change your relationship with sticky thoughts using ACT-based defusion experiments."
              onStart={() => setActiveWizard('defusion-lab')}
            />
            <TypographicToolItem
              title="Decision Wizard"
              description="Navigate complex life decisions through structured, friction-reducing reflection."
              onStart={() => setActiveWizard('decision-wizard')}
            />
            <TypographicToolItem
              title="Perspective Shifter"
              description="Systematically adopt 1st, 2nd, and 3rd person conceptual views."
              onStart={() => setActiveWizard('ps')}
            />
            <TypographicToolItem
              title="Polarity Mapper"
              description="Map and manage complex 'both/and' tensions effectively."
              onStart={() => setActiveWizard('pm')}
            />
            <TypographicToolItem
              title="Subject-Object Move"
              description="Move unconscious patterns from subject (what you are) to object (what you hold)."
              onStart={() => setActiveWizard('so')}
            />
            <TypographicToolItem
              title="Bias Finder"
              description="AI-guided Socratic inquiry to identify cognitive biases actively distorting your thought."
              onStart={() => setActiveWizard('biasfinder')}
            />
          </div>

          {/* Advanced Tools Toggle */}
          <div className="pt-8 text-center sm:text-left">
            <button
              onClick={() => setShowAdvancedTools(!showAdvancedTools)}
              className="inline-flex items-center gap-3 text-slate-500 hover:text-slate-300 transition-colors font-mono text-xs uppercase tracking-widest"
            >
              <span className="w-8 h-[1px] bg-slate-700"></span>
              {showAdvancedTools ? 'Hide Extended Diagnostics' : 'View Extended Diagnostics (9)'}
              <span className="w-8 h-[1px] bg-slate-700"></span>
            </button>
          </div>

          {showAdvancedTools && (
            <div className="flex flex-col border-t border-slate-800/60 mt-8 animate-fade-in">
              <TypographicToolItem title="Role Alignment" description="Audit and align your functional roles with deeper operative values." onStart={() => setActiveWizard('role-alignment')} />
              <TypographicToolItem title="8 Zones of Knowing" description="Integral methodological pluralism framework application." onStart={() => setActiveWizard('eight-zones')} />
              <TypographicToolItem title="Adaptive Cycle" description="Map your current systemic phase across growth, conservation, release, and reorganization." onStart={() => setActiveWizard('adaptive-cycle')} />
              <TypographicToolItem title="Moral Reasoning" description="Stress-test ethical dilemmas to reveal your moral reasoning structure." onStart={() => setActiveWizard('moral-reasoning')} />
              <TypographicToolItem title="Reality Tunnel Flexibility" description="Hold your epistemic beliefs as models rather than unassailable truths." onStart={() => setActiveWizard('reality-tunnel')} />
              <TypographicToolItem title="Bias Detective" description="Diagnose which specific cognitive biases shaped a recent suboptimal decision." onStart={() => setActiveWizard('bias')} />
              <TypographicToolItem title="Examining Core Belief" description="Deep dive into limiting beliefs using Cognitive Behavioral and Stoic inquiry." onStart={() => setActiveWizard('examining-core-belief')} />
              <TypographicToolItem title="Four Quadrant Catalyst" description="Explore how a persistent challenge manifests across the four primary dimensions of reality." onStart={() => setActiveWizard('4-quadrant-catalyst')} />
              <TypographicToolItem title="CoBi4s Database" description="Interactive referential guide to cognitive biases and logical fallacies." onStart={() => window.open('https://burunndng.github.io/CoBi4s/', '_blank')} />
            </div>
          )}
        </section>

        {/* Structural & Values Systems */}
        <section className="py-12 border-t border-slate-900">
          <div className="font-mono text-xs tracking-widest text-slate-500 uppercase mb-8 border-l pl-4 border-slate-800">
            Systems & Design
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-4 lg:gap-8">
            <div
              className="group cursor-pointer"
              onClick={() => setActiveWizard('integral-practice-designer')}
            >
              <h4 className="text-lg font-serif italic text-slate-200 group-hover:text-teal-300 transition-colors mb-2">Practice Designer</h4>
              <p className="text-sm text-slate-500 leading-relaxed">Architect a cross-quadrant, balanced evolutionary regimen.</p>
            </div>

            <div
              className="group cursor-pointer"
              onClick={() => setActiveWizard('coherence-audit')}
            >
              <h4 className="text-lg font-serif italic text-slate-200 group-hover:text-teal-300 transition-colors mb-2">Coherence Audit</h4>
              <p className="text-sm text-slate-500 leading-relaxed">Stress-test espoused values against operative behaviors.</p>
            </div>

            <div
              className="group cursor-pointer"
              onClick={() => setActiveWizard('life-arch')}
            >
              <h4 className="text-lg font-serif italic text-slate-200 group-hover:text-teal-300 transition-colors mb-2">Life Architecture</h4>
              <p className="text-sm text-slate-500 leading-relaxed">Audit the environmental container that dictates your frequency.</p>
            </div>
          </div>
        </section>

        {/* Crisis Toggle (Minimal) */}
        <section className="pt-8 pb-16">
          <button
            onClick={() => setShowCrisisTools(true)}
            className="text-xs font-mono uppercase tracking-widest text-slate-600 hover:text-red-400/80 transition-colors flex items-center gap-2"
          >
            <span>Emergency Operations Hub</span>
            <ArrowRight size={12} />
          </button>
        </section>

      </div>

      {showCrisisTools && (
        <SpecialistAgentSwitchboard onClose={() => setShowCrisisTools(false)} />
      )}
    </div>
  );
}
