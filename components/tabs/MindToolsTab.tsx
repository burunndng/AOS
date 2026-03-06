import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { Practice } from '../../types.ts';
import SpecialistAgentSwitchboard from '../shared/SpecialistAgentSwitchboard.tsx';
import { useToast } from '../shared/ToastContext.tsx';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';

interface MindToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  addToStack?: (practice: Practice) => void;
  practiceStack?: any[];
}

// "Middle Way" Card Component - Delimited but refined
const MindLabCard = ({
  title,
  description,
  meta,
  icon,
  onStart,
  featured = false
}: {
  title: string,
  description: string,
  meta?: string,
  icon: React.ReactNode,
  onStart: () => void,
  featured?: boolean
}) => (
  <div className={`group relative flex flex-col p-6 rounded-xl border transition-all duration-500 overflow-hidden ${
    featured
      ? 'bg-slate-900/80 border-teal-500/40 hover:border-teal-400/60 shadow-lg shadow-teal-500/5'
      : 'bg-slate-900/40 border-slate-800 hover:border-teal-900/50 hover:bg-slate-900/60'
  }`}>
    {/* Subtle Glow Background */}
    <div className={`absolute -top-12 -right-12 w-32 h-32 blur-3xl rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-700 ${
      featured ? 'bg-teal-400' : 'bg-slate-400'
    }`} />

    <div className="relative z-10 flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg border transition-colors duration-300 ${
          featured
            ? 'bg-teal-500/10 border-teal-500/20 text-teal-400'
            : 'bg-slate-800 border-slate-700 text-slate-400 group-hover:text-teal-400 group-hover:border-teal-900/50'
        }`}>
          {icon}
        </div>
        {meta && (
          <div className="font-mono text-[10px] tracking-widest text-slate-500 uppercase mt-1">
            {meta}
          </div>
        )}
      </div>

      <h3 className={`text-xl font-serif mb-2 transition-colors ${
        featured ? 'text-teal-100' : 'text-slate-200 group-hover:text-white'
      }`}>
        {title}
      </h3>

      <p className="text-sm text-slate-400 leading-relaxed mb-6 flex-grow">
        {description}
      </p>

      <button
        onClick={onStart}
        className={`flex items-center gap-2 text-sm font-medium transition-all group/btn ${
          featured
            ? 'text-teal-400 hover:text-teal-300'
            : 'text-slate-400 hover:text-teal-400'
        }`}
      >
        <span>Begin Protocol</span>
        <ArrowRight size={16} className="transform group-hover/btn:translate-x-1 transition-transform" />
      </button>
    </div>
  </div>
);

// Denser Tool Card for Rapid Interventions
const RapidToolCard = ({ title, description, onStart, highlight = false }: { title: string, description: string, onStart: () => void, highlight?: boolean }) => (
  <button
    onClick={onStart}
    className={`group text-left p-5 rounded-lg border transition-all duration-300 ${
      highlight
        ? 'bg-teal-950/20 border-teal-900/40 hover:border-teal-700/60 hover:bg-teal-950/30'
        : 'bg-slate-900/30 border-slate-800/60 hover:border-slate-700 hover:bg-slate-900/50'
    }`}
  >
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <h4 className={`font-medium transition-colors ${highlight ? 'text-teal-300 group-hover:text-teal-200' : 'text-slate-200 group-hover:text-white'}`}>
          {title}
        </h4>
        <ArrowRight size={14} className={`opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0 transition-all ${highlight ? 'text-teal-400' : 'text-slate-500'}`} />
      </div>
      <p className="text-xs text-slate-500 leading-relaxed group-hover:text-slate-400 transition-colors">
        {description}
      </p>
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
    <div className="relative min-h-[100dvh] bg-slate-950 pb-32 lg:pb-16">
      {/* Background Subtle Gradient */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-teal-950/10 to-transparent pointer-events-none" />

      {/* Editorial Header */}
      <header className="pt-12 pb-16 px-4 sm:px-8 md:px-12 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="font-mono text-xs tracking-widest text-teal-500/50 uppercase mb-6 flex items-center gap-4">
            <span className="w-12 h-[1px] bg-teal-900/50"></span>
            Cognitive Laboratory
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-light text-slate-100 tracking-tighter mb-6">
            Mind Lab<span className="text-teal-500">.</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-light leading-relaxed max-w-2xl border-l border-teal-900/30 pl-6">
            Structural diagnostics and cognitive protocols designed to reveal operative meaning-making and accelerate development.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 md:px-12 space-y-20 relative z-10">

        {/* Deep Analysis Protocols */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-500">Core Diagnostic Protocols</h2>
            <div className="flex-grow h-[1px] bg-slate-800/50"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MindLabCard
              title="Kegan Stage Assessment"
              description="A precision map of your developmental center of gravity. Move from Socialized to Self-Authoring and Self-Transforming stages of adult development."
              meta="20 Mins • Clinical Map"
              featured={true}
              icon={React.createElement(getIconComponent('Chronolith') || 'div', { size: 24 })}
              onStart={() => setActiveWizard('kegan')}
            />
            <MindLabCard
              title="Immunity to Change"
              description="Uncover the hidden competing commitments and underlying 'immune system' that actively sabotages your stated goals and intentions."
              meta="15 Mins • Kegan-Lahey"
              featured={true}
              icon={React.createElement(getIconComponent('VectorGate') || 'div', { size: 24 })}
              onStart={() => setActiveWizard('immunity-to-change')}
            />
          </div>
        </section>

        {/* Rapid Cognitive Interventions */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-500">Rapid Interventions</h2>
            <div className="flex-grow h-[1px] bg-slate-800/50"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <RapidToolCard
              title="Daily Integration"
              description="Close the insight-to-action loop. Audit enactments."
              highlight={true}
              onStart={() => setActiveWizard('daily-checkin')}
            />
            <RapidToolCard
              title="Interpretation Lens"
              description="Condition your mind toward growth-oriented interpretations."
              highlight={true}
              onStart={() => setActiveWizard('cbm-interpretation-lens')}
            />
            <RapidToolCard
              title="Defusion Lab"
              description="Change your relationship with sticky, repetitive thoughts."
              onStart={() => setActiveWizard('defusion-lab')}
            />
            <RapidToolCard
              title="Decision Wizard"
              description="Navigate complex life decisions through structured reflection."
              onStart={() => setActiveWizard('decision-wizard')}
            />
            <RapidToolCard
              title="Perspective Shifter"
              description="Adoption of 1st, 2nd, and 3rd person conceptual views."
              onStart={() => setActiveWizard('ps')}
            />
            <RapidToolCard
              title="Polarity Mapper"
              description="Map and manage complex 'both/and' tensions effectively."
              onStart={() => setActiveWizard('pm')}
            />
            <RapidToolCard
              title="Subject-Object Move"
              description="Hold unconscious patterns as objects of awareness."
              onStart={() => setActiveWizard('so')}
            />
            <RapidToolCard
              title="Bias Finder"
              description="Identify cognitive biases actively distorting your thought."
              onStart={() => setActiveWizard('biasfinder')}
            />
          </div>

          {/* Extended Tools Toggle */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setShowAdvancedTools(!showAdvancedTools)}
              className="px-6 py-2 rounded-full border border-slate-800 text-slate-500 hover:text-teal-400 hover:border-teal-900/50 transition-all font-mono text-[10px] uppercase tracking-widest flex items-center gap-2"
            >
              {showAdvancedTools ? 'Hide Diagnostic Archive' : 'Open Diagnostic Archive (9)'}
              {showAdvancedTools ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {showAdvancedTools && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8 animate-fade-in">
              <RapidToolCard title="Role Alignment" description="Audit your functional roles against deeper values." onStart={() => setActiveWizard('role-alignment')} />
              <RapidToolCard title="8 Zones of Knowing" description="Integral methodological pluralism framework application." onStart={() => setActiveWizard('eight-zones')} />
              <RapidToolCard title="Adaptive Cycle" description="Map your current systemic phase of growth or release." onStart={() => setActiveWizard('adaptive-cycle')} />
              <RapidToolCard title="Moral Reasoning" description="Reveal your underlying moral reasoning structure." onStart={() => setActiveWizard('moral-reasoning')} />
              <RapidToolCard title="Reality Tunnel Flexibility" description="Hold epistemic beliefs as models, not truths." onStart={() => setActiveWizard('reality-tunnel')} />
              <RapidToolCard title="Bias Detective" description="Diagnose bias in specific suboptimal decisions." onStart={() => setActiveWizard('bias')} />
              <RapidToolCard title="Examining Core Belief" description="Inquiry into limiting beliefs using CBT/Stoicism." onStart={() => setActiveWizard('examining-core-belief')} />
              <RapidToolCard title="Four Quadrant Catalyst" description="Explore how challenges manifest across dimensions." onStart={() => setActiveWizard('4-quadrant-catalyst')} />
              <RapidToolCard title="CoBi4s Database" description="Interactive referential guide to cognitive biases." onStart={() => window.open('https://burunndng.github.io/CoBi4s/', '_blank')} />
            </div>
          )}
        </section>

        {/* Systems & Design */}
        <section className="pb-20">
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-500">Systemic Architecture</h2>
            <div className="flex-grow h-[1px] bg-slate-800/50"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div
              className="p-6 rounded-xl border border-slate-800 bg-slate-900/20 hover:border-teal-900/50 group cursor-pointer transition-all"
              onClick={() => setActiveWizard('integral-practice-designer')}
            >
              <h4 className="text-lg font-serif italic text-slate-200 group-hover:text-teal-300 transition-colors mb-2">Practice Designer</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Architect a balanced, cross-quadrant evolutionary regimen.</p>
            </div>

            <div
              className="p-6 rounded-xl border border-slate-800 bg-slate-900/20 hover:border-teal-900/50 group cursor-pointer transition-all"
              onClick={() => setActiveWizard('coherence-audit')}
            >
              <h4 className="text-lg font-serif italic text-slate-200 group-hover:text-teal-300 transition-colors mb-2">Coherence Audit</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Stress-test espoused values against operative behaviors.</p>
            </div>

            <div
              className="p-6 rounded-xl border border-slate-800 bg-slate-900/20 hover:border-teal-900/50 group cursor-pointer transition-all"
              onClick={() => setActiveWizard('life-arch')}
            >
              <h4 className="text-lg font-serif italic text-slate-200 group-hover:text-teal-300 transition-colors mb-2">Life Architecture</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Audit the environmental containers dictating your state.</p>
            </div>
          </div>
        </section>

        {/* Crisis Toggle */}
        <section className="pb-16 flex justify-center">
          <button
            onClick={() => setShowCrisisTools(true)}
            className="px-8 py-3 rounded-full border border-red-900/20 bg-red-950/5 text-slate-600 hover:text-red-400 hover:border-red-900/40 hover:bg-red-950/10 transition-all font-mono text-[10px] uppercase tracking-[0.3em] flex items-center gap-3"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-red-900 animate-pulse" />
            Emergency Operations Hub
          </button>
        </section>

      </main>

      {showCrisisTools && (
        <SpecialistAgentSwitchboard onClose={() => setShowCrisisTools(false)} />
      )}
    </div>
  );
}
