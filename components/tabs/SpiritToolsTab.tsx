import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import {
  SenseMandalaIcon,
  WorldEngineIcon,
  InfiniteBridgeIcon,
  AscensionFlameIcon,
  TwinPillarsIcon,
  MerkabaIcon,
  VoidEclipseIcon,
  AOSClockIcon,
  AOSBrainIcon,
  AOSConfirmIcon,
  AOSArrowIcon
} from '../visualizations/SacredGeometryIcons';

interface SpiritToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  historyBigMind?: any[];
}

// Spring tokens from motion-system.md
const SPRING_STANDARD = { type: "spring" as const, stiffness: 220, damping: 26, mass: 0.9 };
const EASE_QUICK = { duration: 0.18, ease: [0.25, 0.1, 0.25, 1.0] as const };
const NO_MOTION = { duration: 0 };

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: SPRING_STANDARD },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const SpiritToolCard = ({ icon, title, description, onStart, reduceMotion }: { icon: React.ReactNode, title: string, description: string, onStart: () => void, reduceMotion?: boolean }) => (
  <motion.div
    variants={cardVariants}
    whileHover={reduceMotion ? {} : { scale: 1.015, transition: EASE_QUICK }}
    className="group relative bg-slate-900/60 border border-amber-500/30 rounded-xl p-6 flex flex-col hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/10 focus-within:border-amber-400/60"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10 flex flex-col h-full">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 font-serif leading-tight">{title}</h2>
      </div>
      <p className="text-slate-300 mb-6 flex-grow leading-relaxed">{description}</p>
      <button
        type="button"
        onClick={onStart}
        className="group/btn relative overflow-hidden bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-5 py-2.5 rounded-lg font-medium transition-colors duration-200 text-sm self-start shadow-md hover:shadow-amber-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
      >
        <span>Start New Session</span>
        <AOSArrowIcon size={14} className="group-hover/btn:translate-x-1 transition-transform rotate-0" />
      </button>
    </div>
  </motion.div>
);

// Enhanced sacred geometry background — concentric rings + 6-point cross-hair axes
// Draws inspiration from ritual-3d.md (sacred geometry threshold, emissive halation via gradients)
const SacredGeometryBackground = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      {/* Radial glow — top-center ritual threshold feel */}
      <radialGradient id="spirit-radial-glow" cx="50%" cy="20%" r="65%" fx="50%" fy="20%">
        <stop offset="0%" stopColor="rgba(245, 158, 11, 0.09)" />
        <stop offset="45%" stopColor="rgba(249, 115, 22, 0.04)" />
        <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
      </radialGradient>
      {/* Warm bottom-right ember glow */}
      <radialGradient id="spirit-ember-glow" cx="85%" cy="80%" r="40%">
        <stop offset="0%" stopColor="rgba(234, 88, 12, 0.06)" />
        <stop offset="100%" stopColor="rgba(234, 88, 12, 0)" />
      </radialGradient>
      {/* Repeating sacred geometry cell: concentric rings + axis lines */}
      <pattern id="spirit-sacred" x="0" y="0" width="320" height="320" patternUnits="userSpaceOnUse">
        {/* Concentric rings — decreasing opacity outward */}
        <circle cx="160" cy="160" r="28"  fill="none" stroke="rgba(245, 158, 11, 0.07)" strokeWidth="0.6" />
        <circle cx="160" cy="160" r="56"  fill="none" stroke="rgba(249, 115, 22, 0.055)" strokeWidth="0.5" />
        <circle cx="160" cy="160" r="84"  fill="none" stroke="rgba(245, 158, 11, 0.04)" strokeWidth="0.5" />
        <circle cx="160" cy="160" r="112" fill="none" stroke="rgba(249, 115, 22, 0.03)" strokeWidth="0.4" />
        <circle cx="160" cy="160" r="140" fill="none" stroke="rgba(245, 158, 11, 0.02)" strokeWidth="0.4" />
        <circle cx="160" cy="160" r="160" fill="none" stroke="rgba(249, 115, 22, 0.015)" strokeWidth="0.3" />
        {/* Cross-hair axis lines — very subtle, grounds the rings in space */}
        <line x1="160" y1="0"   x2="160" y2="320" stroke="rgba(245, 158, 11, 0.04)" strokeWidth="0.4" />
        <line x1="0"   y1="160" x2="320" y2="160" stroke="rgba(245, 158, 11, 0.04)" strokeWidth="0.4" />
        {/* Diagonal vesica lines at 45° — adds sacred geometry character */}
        <line x1="0"   y1="0"   x2="320" y2="320" stroke="rgba(249, 115, 22, 0.025)" strokeWidth="0.3" />
        <line x1="320" y1="0"   x2="0"   y2="320" stroke="rgba(249, 115, 22, 0.025)" strokeWidth="0.3" />
        {/* Center dot — focal point */}
        <circle cx="160" cy="160" r="1.5" fill="rgba(245, 158, 11, 0.12)" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#spirit-sacred)" />
    <rect width="100%" height="100%" fill="url(#spirit-radial-glow)" />
    <rect width="100%" height="100%" fill="url(#spirit-ember-glow)" />
  </svg>
);

export default function SpiritToolsTab({ setActiveWizard, historyBigMind }: SpiritToolsTabProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const hoverScale = reduceMotion ? {} : { scale: 1.008, transition: EASE_QUICK };
  const hoverTransition = reduceMotion ? NO_MOTION : SPRING_STANDARD;
  return (
    <div className="relative min-h-[100dvh]">
      {/* Background — sacred geometry threshold */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <SacredGeometryBackground />
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10 space-y-6 sm:space-y-8 p-1 pb-32 lg:pb-8"
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
      >
        {/* Header */}
        <motion.header
          className="relative pt-4"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={hoverTransition}
        >
          <motion.div
            className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 rounded-full"
            initial={reduceMotion ? false : { scaleY: 0, originY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ ...hoverTransition, delay: reduceMotion ? 0 : 0.1 }}
          />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-amber-300 tracking-tight pl-4">Spirit Tools.</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 pl-4 max-w-2xl leading-relaxed">Contemplative practices for deepening meditation, concentration, and spiritual insight.</p>
        </motion.header>

        {/* Meditation Practice Finder */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Discover Your Practice</h2>
            <p className="text-sm text-slate-300">Find the meditation practice that matches your goals and personality</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                  <SenseMandalaIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">Meditation Practice Finder</h3>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full border border-amber-500/30 tracking-widest">NEW</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                Not sure which meditation practice is right for you? Take our comprehensive assessment to discover
                personalized recommendations from 12 major meditation traditions. Find your perfect match based on your goals, personality, and lifestyle.
              </p>
              <button
                type="button"
                onClick={() => setActiveWizard('meditation')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Find Your Practice</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* Concentration & Jhana Practice Section */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Concentration & Absorption States</h2>
            <p className="text-sm text-slate-300">Deepen your meditation practice with structured guidance on jhana states</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border border-orange-500/30 rounded-xl p-6 overflow-hidden hover:border-orange-400/40 shadow-lg hover:shadow-orange-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-orange-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-orange-500/10 rounded-lg border border-orange-500/20 text-orange-400">
                  <AscensionFlameIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">Jhana/Samadhi Guide</h3>
                <span className="text-[10px] font-mono uppercase bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full border border-orange-500/30 tracking-widest">Instructional</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                An instructional guide to understanding and working with concentration states and jhana practice.
                Learn about the eight jhanas, the five factors of absorption, and how to stabilize these states.
              </p>
              <button
                type="button"
                onClick={() => setActiveWizard('jhana')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-orange-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Open Jhana Guide</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* Consciousness Maps & Models */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Consciousness Maps & Models</h2>
            <p className="text-sm text-slate-300">Explore frameworks for understanding states, stages, and development</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border border-orange-500/30 rounded-xl p-6 overflow-hidden hover:border-orange-400/40 shadow-lg hover:shadow-orange-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-orange-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-orange-500/10 rounded-lg border border-orange-500/20 text-orange-400">
                  <WorldEngineIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">Interactive Consciousness Graph</h3>
                <span className="text-[10px] font-mono uppercase bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full border border-orange-500/30 tracking-widest">NEW</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                Compare Timothy Leary's 8 Circuits of Consciousness with Ken Wilber's Integral Theory in an interactive,
                visual exploration. Understand the crucial distinction between <strong>states</strong> and <strong>stages</strong>.
              </p>
              <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-4 mb-6">
                <p className="text-sm text-amber-200 leading-relaxed">
                  <strong>Key Insight:</strong> You can access advanced states from any stage of development — but your stage
                  determines how you interpret and integrate what you experience.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveWizard('consciousness-graph')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-orange-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Explore the Graph</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* Big Mind Process */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Inner Voice Work & Integration</h2>
            <p className="text-sm text-slate-300">Explore and integrate the diverse voices within your consciousness</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                  <InfiniteBridgeIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">Big Mind Process</h3>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full border border-amber-500/30 tracking-widest">NEW</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                A transformative dialogue with your inner voices. By shifting to the spacious witness perspective, you'll discover how these voices work together and integrate their wisdom.
              </p>
              <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-4 mb-6">
                <p className="text-sm text-amber-200 leading-relaxed">
                  <strong>Core Practice:</strong> Identify voices → Dialogue deeply → Witness compassionately → Integrate wisdom
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveWizard('big-mind')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Start Big Mind Process</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>

          {/* Big Mind History */}
          <AnimatePresence>
            {historyBigMind && historyBigMind.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto', transition: SPRING_STANDARD }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-amber-500/20 overflow-hidden"
              >
                <h4 className="text-lg font-semibold text-slate-100 mb-4 font-serif">Recent Sessions</h4>
                <motion.div className="space-y-3" variants={staggerContainer} initial="hidden" animate="visible">
                  {historyBigMind.slice().reverse().slice(0, 5).map((session) => (
                    <motion.div
                      key={session.id}
                      variants={cardVariants}
                      className="bg-slate-900/50 border border-amber-500/20 rounded-lg p-4 flex justify-between items-start hover:border-amber-400/40 transition-colors duration-200"
                    >
                      <div className="flex-grow">
                        <div className="text-sm font-semibold text-slate-200">
                          {new Date(session.date).toLocaleDateString()} at{' '}
                          {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {session.summary?.primaryVoices && (
                          <div className="text-xs text-slate-300 mt-1">
                            Voices: {session.summary.primaryVoices.join(', ')}
                          </div>
                        )}
                        {session.summary?.witnessPerspective && (
                          <div className="text-xs text-slate-300 mt-2 italic line-clamp-2">
                            {session.summary.witnessPerspective}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveWizard('big-mind')}
                        className="text-amber-400 hover:text-amber-300 text-sm font-medium ml-4 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded"
                      >
                        Review
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* Tree of Life Coaching */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Kabbalistic Developmental Coaching</h2>
            <p className="text-sm text-slate-300">Archetypal wisdom through the 11 Sephirot of the Tree of Life</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border border-orange-500/30 rounded-xl p-6 overflow-hidden hover:border-orange-400/40 shadow-lg hover:shadow-orange-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-orange-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-orange-500/10 rounded-lg border border-orange-500/20 text-orange-400">
                  <TwinPillarsIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">Tree of Life Coaching</h3>
                <span className="text-[10px] font-mono uppercase bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full border border-orange-500/30 tracking-widest">AI Coach</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                Engage with archetypal coaching through the 11 Sephirot of the Kabbalistic Tree of Life. Choose the Sephira
                that resonates with your current question and receive guided coaching rooted in its symbolic wisdom.
              </p>
              <button
                type="button"
                onClick={() => setActiveWizard('tree-of-life')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-orange-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Begin Tree of Life Coaching</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* Advaita Master Coach */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Non-Dual Philosophy & Self-Inquiry</h2>
            <p className="text-sm text-slate-300">Direct transmission of Advaita Vedanta wisdom</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                  <MerkabaIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">Advaita Master Coach</h3>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full border border-amber-500/30 tracking-widest">AI Guide</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                Engage directly with the teachings of Advaita Vedanta through an AI transmission.
                Explore the nature of the Self, the dissolution of the seeker, and recognition of what you already are.
              </p>
              <button
                type="button"
                onClick={() => setActiveWizard('advaita')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Begin Inquiry</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* Progress of Insight */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Progress of Insight</h2>
            <p className="text-sm text-slate-300">Navigate the 16 stages through an interactive 3D sacred cycle</p>
          </div>
          <motion.div
            whileHover={hoverScale}
            className="group relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                  <VoidEclipseIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">The Insight Ouroboros</h3>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full border border-amber-500/30 tracking-widest">3D Interactive</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                Visualize the 16 ñanas as an ouroboros — the ancient symbol of a snake eating its tail. This 3D interactive visualization
                shows the asymmetric narrative arc of insight meditation.
              </p>
              <button
                type="button"
                onClick={() => setActiveWizard('insight-practice-map')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-colors duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                <span>Open Ouroboros</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </motion.div>
        </motion.section>

        {/* Contemplative Practices */}
        <SectionDivider />

        <motion.section className="space-y-4" variants={cardVariants}>
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Contemplative Practices</h2>
            <p className="text-sm text-slate-300">Guided tools for states work, inquiry, and ultimate questions</p>
          </div>
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            variants={staggerContainer}
          >
            <SpiritToolCard
              icon={<AOSClockIcon size={28} />}
              title="States Training"
              description="Access and stabilize altered states of consciousness through structured practice sequences."
              onStart={() => setActiveWizard('states-training')}
              reduceMotion={reduceMotion ?? false}
            />
            <SpiritToolCard
              icon={<AOSBrainIcon size={28} />}
              title="Contemplative Inquiry"
              description="Explore the deepest questions through sustained open inquiry and phenomenological reporting."
              onStart={() => setActiveWizard('contemplative-inquiry')}
              reduceMotion={reduceMotion ?? false}
            />
            <SpiritToolCard
              icon={<AOSConfirmIcon size={28} />}
              title="Ultimate Concern"
              description="Clarify what you're ultimately committed to and willing to sacrifice for."
              onStart={() => setActiveWizard('ultimate-concern')}
              reduceMotion={reduceMotion ?? false}
            />
            <SpiritToolCard
              icon={<AOSArrowIcon size={28} />}
              title="4-Quadrant Catalyst"
              description="Anchor an abstract insight into the four corners of reality with micro-actions and structural edits."
              onStart={() => setActiveWizard('4-quadrant-catalyst')}
              reduceMotion={reduceMotion ?? false}
            />
          </motion.div>
        </motion.section>

      </motion.div>
    </div>
  );
}
