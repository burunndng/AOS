import React, { useState } from 'react';
import { BrainCircuit, GitCompareArrows, Layers, Shuffle, TrendingUp, Sparkles, Target, Heart, SearchCode, Compass, RefreshCw, Shield, Brain, Unlock } from 'lucide-react';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import { ActiveTab, AttachmentAssessmentSession, Practice } from '../../types.ts';
import { AttachmentStyle } from '../../data/attachmentMappings.ts';
import AttachmentRecommendations from '../shared/AttachmentRecommendations.tsx';
import AttachmentAssessmentWizard from '../wizards/AttachmentAssessmentWizard.tsx';
import SpecialistAgentSwitchboard from '../shared/SpecialistAgentSwitchboard.tsx';
import { useToast } from '../shared/ToastContext.tsx';

interface MindToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  attachmentAssessment?: AttachmentAssessmentSession;
  onCompleteAttachmentAssessment?: (session: AttachmentAssessmentSession) => void;
  addToStack?: (practice: Practice) => void;
  practiceStack?: any[];
  userId?: string;
}

const MindToolCard = ({ icon, title, description, onStart, ctaLabel = 'Start New Session' }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, ctaLabel?: string }) => (
  <div className="group relative bg-slate-900/60 border border-blue-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-blue-400/60 hover:shadow-lg hover:shadow-blue-500/10">
    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-3">
        {icon}
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">{title}</h2>
      </div>
      <p className="text-slate-400 mb-5 flex-grow">{description}</p>
      <button onClick={onStart} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-sm self-start shadow-md hover:shadow-blue-500/25">
        {ctaLabel}
      </button>
    </div>
  </div>
);

const NeuralNetworkPattern = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="mind-neural-grid" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
        <circle cx="50" cy="50" r="1.5" fill="rgba(59, 130, 246, 0.15)" />
        <circle cx="0" cy="0" r="1" fill="rgba(99, 102, 241, 0.12)" />
        <circle cx="100" cy="0" r="1" fill="rgba(99, 102, 241, 0.12)" />
        <circle cx="0" cy="100" r="1" fill="rgba(99, 102, 241, 0.12)" />
        <circle cx="100" cy="100" r="1" fill="rgba(99, 102, 241, 0.12)" />
        <line x1="50" y1="50" x2="0" y2="0" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="0.5" />
        <line x1="50" y1="50" x2="100" y2="0" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="0.5" />
        <line x1="50" y1="50" x2="0" y2="100" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="0.5" />
        <line x1="50" y1="50" x2="100" y2="100" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="0.5" />
      </pattern>
      <radialGradient id="mind-glow" cx="50%" cy="0%" r="70%" fx="50%" fy="0%">
        <stop offset="0%" stopColor="rgba(59, 130, 246, 0.08)" />
        <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#mind-neural-grid)" />
    <rect width="100%" height="100%" fill="url(#mind-glow)" />
  </svg>
);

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

  return (
    <div className="relative min-h-screen">
      {/* Background Pattern Layer */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <NeuralNetworkPattern />
      </div>

      {/* Ambient Glow Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 space-y-6 sm:space-y-8 p-1">
        <header className="relative">
          <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-blue-400 via-blue-500 to-indigo-600 rounded-full" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono bg-gradient-to-r from-blue-400 via-blue-300 to-indigo-400 bg-clip-text text-transparent tracking-tighter pl-4">Mind Tools</h1>
          <p className="text-sm sm:text-base text-slate-400 mt-2 pl-4">Wizards to train metacognition, reveal blind spots, and accelerate your cognitive development.</p>
        </header>

        <SectionDivider />

        {/* Developmental Assessment Section */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Developmental Assessment</h2>
            <p className="text-sm text-slate-400">Understand your center of gravity across Kegan's stages of adult development</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="relative bg-gradient-to-br from-blue-950/40 to-indigo-950/40 border-2 border-blue-500/40 rounded-lg p-6 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-indigo-500/5" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-3">
                  <TrendingUp size={32} className="text-blue-400" />
                  <h3 className="text-2xl font-bold tracking-tight text-slate-100">Kegan Stage Assessment</h3>
                </div>
                <p className="text-slate-300 mb-4 leading-relaxed">
                  Explore your developmental stage across the Socialized Mind, Self-Authoring Mind, and Self-Transforming Mind.
                  This research-validated assessment examines your meaning-making structure across relationships, values, identity, and more.
                </p>
                <p className="text-sm text-slate-400 mb-5 italic">
                  Based on Robert Kegan's constructive-developmental theory. Takes 15-20 minutes. Retake every 6-12 months to track growth.
                </p>
                <button
                  onClick={() => setActiveWizard('kegan')}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-blue-500/25"
                >
                  Start Assessment
                </button>
              </div>
            </div>

            <div className="relative bg-gradient-to-br from-cyan-950/40 to-teal-950/40 border-2 border-cyan-500/40 rounded-lg p-6 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-teal-500/5" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-3">
                  <Unlock size={32} className="text-cyan-400" />
                  <h3 className="text-2xl font-bold tracking-tight text-slate-100">Immunity to Change Map</h3>
                </div>
                <p className="text-slate-300 mb-4 leading-relaxed">
                  Uncover hidden competing commitments that block your change efforts. AI reveals the unconscious "immune system" protecting you from transformation through Kegan & Lahey's 4-column framework.
                </p>
                <p className="text-sm text-slate-400 mb-5 italic">
                  Based on "Immunity to Change" by Robert Kegan & Lisa Lahey. Reveals hidden dynamics in 10-15 minutes.
                </p>
                <button
                  onClick={() => setActiveWizard('immunity-to-change')}
                  className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-cyan-500/25"
                >
                  Reveal Immunity
                </button>
              </div>
            </div>
          </div>
        </section>

        <SectionDivider />

        {/* Schema Therapy Section */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Schema Therapy</h2>
            <p className="text-sm text-slate-400">Identify and work with deep emotional patterns from childhood</p>
          </div>
          <div className="relative bg-gradient-to-br from-indigo-950/40 to-blue-950/40 border-2 border-indigo-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-transparent to-blue-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                <Brain size={32} className="text-indigo-400" />
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Schema Detective</h3>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Discover your Early Maladaptive Schemas—deep emotional patterns formed in childhood that influence your reactions, relationships, and life choices.
                Explore schema modes, coping styles, and trigger patterns through 4 guided assessments.
              </p>
              <p className="text-sm text-slate-400 mb-5 italic">
                Based on Jeffrey Young's Schema Therapy framework. Complete all 4 tests for a comprehensive unified profile. Takes 45-60 minutes total.
              </p>
              <button
                onClick={() => setActiveWizard('schema-detective')}
                className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-indigo-500/25"
              >
                Start Schema Detective
              </button>
            </div>
          </div>
        </section>

        <SectionDivider />

        {/* Attachment-Aware Practices Section */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Attachment-Aware Practices</h2>
            <p className="text-sm text-slate-400">Discover practices that heal your attachment patterns and support secure relationships</p>
          </div>

          {!attachmentAssessment ? (
            /* Assessment CTA */
            <div className="relative bg-gradient-to-br from-blue-950/40 to-indigo-950/40 border-2 border-blue-500/40 rounded-lg p-6 text-center space-y-4 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-indigo-500/5" />
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-slate-100">Take the Attachment Assessment</h3>
                <p className="text-slate-300 max-w-md mx-auto">
                  Understand your attachment style in relationships and discover personalized practices to support healing and secure connection.
                </p>
                <button
                  onClick={() => setShowAttachmentWizard(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-blue-500/25"
                >
                  Start Assessment (5 min)
                </button>
              </div>
            </div>
          ) : (
            /* Results and Recommendations */
            <div className="space-y-4">
              {/* Assessment Result Card */}
              <div className="bg-slate-900/60 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-blue-400 uppercase tracking-wide">Your Attachment Style</p>
                    <p className="text-lg font-bold text-slate-100 mt-1">
                      {attachmentAssessment.style === 'secure' && '🌱 Secure Attachment'}
                      {attachmentAssessment.style === 'anxious' && '🌊 Anxious-Preoccupied'}
                      {attachmentAssessment.style === 'avoidant' && '🏔️ Dismissive-Avoidant'}
                      {attachmentAssessment.style === 'fearful' && '⛈️ Fearful-Avoidant'}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAttachmentWizard(true)}
                    className="text-xs text-slate-400 hover:text-slate-200 px-3 py-1 border border-blue-500/30 rounded hover:border-blue-400/50 transition"
                  >
                    Retake
                  </button>
                </div>
              </div>

              {/* Style Selector */}
              <div className="flex flex-wrap gap-2">
                {(['secure', 'anxious', 'avoidant', 'fearful'] as AttachmentStyle[]).map(style => (
                  <button
                    key={style}
                    onClick={() => setSelectedAttachmentStyle(style)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${selectedAttachmentStyle === style
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                        : 'bg-slate-900/60 border border-blue-500/30 text-slate-300 hover:border-blue-400/50'
                      }`}
                  >
                    {style.charAt(0).toUpperCase() + style.slice(1)}
                  </button>
                ))}
              </div>

              {/* Attachment Recommendations Component */}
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
          )}
        </section>

        {/* Attachment Assessment Wizard Modal */}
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

        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Metacognitive Wizards</h2>
            <p className="text-sm text-slate-400">Tools for working with specific patterns and biases</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MindToolCard
              icon={<BrainCircuit size={28} className="text-blue-400" />}
              title="Bias Detective"
              description="Uncover the unconscious cognitive biases that shape your decisions and learn to think with greater clarity."
              onStart={() => setActiveWizard('bias')}
            />
            <MindToolCard
              icon={<SearchCode size={28} className="text-blue-400" />}
              title="Bias Finder"
              description="AI-guided chatbot that systematically analyzes past decisions to identify cognitive biases through Socratic questioning."
              onStart={() => setActiveWizard('biasfinder')}
            />
            <MindToolCard
              icon={<Layers size={28} className="text-blue-400" />}
              title="Subject-Object Explorer"
              description="A guided process to make unconscious patterns visible, moving them from 'subject' (what runs you) to 'object' (what you can see)."
              onStart={() => setActiveWizard('so')}
            />
            <MindToolCard
              icon={<GitCompareArrows size={28} className="text-indigo-400" />}
              title="Perspective Shifter"
              description="Dissolve stuck situations and conflicts by systematically adopting 1st, 2nd, 3rd, and Witness perspectives."
              onStart={() => setActiveWizard('ps')}
            />
            <MindToolCard
              icon={<Shuffle size={28} className="text-indigo-400" />}
              title="Polarity Mapper"
              description="Reframe 'either/or' problems into 'both/and' polarities, developing the capacity to manage complex tensions productively."
              onStart={() => setActiveWizard('pm')}
            />
            <MindToolCard
              icon={<Target size={28} className="text-blue-400" />}
              title="Role Alignment Wizard"
              description="Align your key roles with your deeper values. Score each role, identify misalignments, and discover small shifts to increase harmony."
              onStart={() => setActiveWizard('role-alignment')}
            />
            <MindToolCard
              icon={<Shield size={28} className="text-indigo-400" />}
              title="Crs!sBot Specialist Switchboard"
              description="Access 8 protocol-driven specialist agents for cravings, panic cycles, obsessive loops, and values reconnection. Fast, clinical crisis support."
              onStart={() => setShowCrisisTools(true)}
              ctaLabel="Open Specialist Agents"
            />
          </div>
        </section>

        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Integral Analysis</h2>
            <p className="text-sm text-slate-400">Comprehensive frameworks for understanding complex systems</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MindToolCard
              icon={<Compass size={28} className="text-blue-400" />}
              title="8 Zones of Knowing"
              description="Apply Integral Theory to understand any complex topic through eight interconnected perspectives. Avoid flatland thinking and generate holistic insights."
              onStart={() => setActiveWizard('eight-zones')}
            />
            <MindToolCard
              icon={<RefreshCw size={28} className="text-indigo-400" />}
              title="Adaptive Cycle Lens"
              description="Generate a living map of your system across growth, conservation, release, and renewal to reveal the dynamics shaping your next move."
              onStart={() => setActiveWizard('adaptive-cycle')}
            />
            <MindToolCard
              icon={<Sparkles size={28} className="text-orange-400" />}
              title="Context AI Root Cause Analysis"
              description="2×2 quadrant framework mapping root causes across Individual/Collective and Internal/External axes. AI-powered systemic analysis with actionable insights."
              onStart={() => setActiveWizard('context-ai')}
            />
          </div>
        </section>

        <SectionDivider />

        <section className="space-y-4 py-8">
          <img
            src="https://files.catbox.moe/dlf51f.png"
            alt="Mind Integration Map"
            className="w-full rounded-lg shadow-lg border border-blue-500/20"
          />
        </section>

        {showCrisisTools && (
          <SpecialistAgentSwitchboard onClose={() => setShowCrisisTools(false)} />
        )}
      </div>
    </div>
  );
}
