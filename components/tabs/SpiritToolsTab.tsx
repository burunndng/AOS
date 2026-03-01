import React from 'react';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import { ActiveTab } from '../../types.ts';
import { getIconComponent } from '../../.claude/lib/iconMap.ts';

interface SpiritToolsTabProps {
  setActiveWizard: (wizardName: string | null, linkedInsightId?: string) => void;
  historyBigMind?: any[];
}

const SpiritToolCard = ({ icon, title, description, onStart }: { icon: React.ReactNode, title: string, description: string, onStart: () => void }) => (
  <div className="group relative bg-slate-900/60 border border-amber-500/30 rounded-lg p-6 flex flex-col transition-all duration-300 hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/10">
    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <div className="relative z-10">
      <div className="flex items-center gap-4 mb-3">
        {icon}
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">{title}</h2>
      </div>
      <p className="text-slate-300 mb-5 flex-grow">{description}</p>
      <button onClick={onStart} className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-4 py-2 rounded-md font-medium transition-all duration-200 text-sm self-start shadow-md hover:shadow-amber-500/25">
        Start New Session
      </button>
    </div>
  </div>
);

const RadialRingsPattern = () => (
  <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="spirit-radial-glow" cx="50%" cy="30%" r="70%" fx="50%" fy="30%">
        <stop offset="0%" stopColor="rgba(245, 158, 11, 0.08)" />
        <stop offset="50%" stopColor="rgba(249, 115, 22, 0.04)" />
        <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
      </radialGradient>
      <pattern id="spirit-rings" x="0" y="0" width="300" height="300" patternUnits="userSpaceOnUse">
        <circle cx="150" cy="150" r="30" fill="none" stroke="rgba(245, 158, 11, 0.06)" strokeWidth="0.5" />
        <circle cx="150" cy="150" r="60" fill="none" stroke="rgba(249, 115, 22, 0.05)" strokeWidth="0.5" />
        <circle cx="150" cy="150" r="90" fill="none" stroke="rgba(245, 158, 11, 0.04)" strokeWidth="0.5" />
        <circle cx="150" cy="150" r="120" fill="none" stroke="rgba(249, 115, 22, 0.03)" strokeWidth="0.5" />
        <circle cx="150" cy="150" r="150" fill="none" stroke="rgba(245, 158, 11, 0.02)" strokeWidth="0.5" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#spirit-rings)" />
    <rect width="100%" height="100%" fill="url(#spirit-radial-glow)" />
  </svg>
);

export default function SpiritToolsTab({ setActiveWizard, historyBigMind }: SpiritToolsTabProps) {
  return (
    <div className="relative min-h-[100dvh]">
      {/* Background Pattern Layer */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <RadialRingsPattern />
      </div>

      {/* Ambient Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-radial from-amber-500/8 via-orange-500/4 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 space-y-6 sm:space-y-8 p-1 pb-32 lg:pb-8">
        <header className="relative">
          <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 rounded-full" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 bg-clip-text text-transparent tracking-tighter pl-4">Spirit Tools</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 pl-4">Contemplative practices for deepening meditation, concentration, and spiritual insight.</p>
        </header>

        <SectionDivider />

        {/* Meditation Practice Finder */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Discover Your Practice</h2>
            <p className="text-sm text-slate-300">Find the meditation practice that matches your goals and personality</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border-2 border-amber-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-orange-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('SenseMandala') || 'div', { size: 32, className: 'text-amber-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Meditation Practice Finder</h3>
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full font-semibold border border-amber-500/30">NEW</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Not sure which meditation practice is right for you? Take our comprehensive assessment to discover
                personalized recommendations from 12 major meditation traditions. From Samatha to Zen, from MBSR to
                Self-Inquiry - find your perfect match based on your goals, personality, and lifestyle.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">12</div>
                  <div className="text-xs text-slate-300 mt-1">Practices</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">5min</div>
                  <div className="text-xs text-slate-300 mt-1">Assessment</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">✓</div>
                  <div className="text-xs text-slate-300 mt-1">Research-Based</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">∞</div>
                  <div className="text-xs text-slate-300 mt-1">Personalized</div>
                </div>
              </div>
              <button
                onClick={() => setActiveWizard('meditation')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25"
              >
                Find Your Practice
              </button>
            </div>
          </div>
        </section>

        {/* Consciousness Maps & Models */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Consciousness Maps & Models</h2>
            <p className="text-sm text-slate-300">Explore frameworks for understanding states, stages, and development</p>
          </div>
          <div className="relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border-2 border-orange-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-transparent to-amber-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('WorldEngine') || 'div', { size: 32, className: 'text-orange-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Interactive Consciousness Graph</h3>
                <span className="text-xs bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full font-semibold border border-orange-500/30">NEW</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Compare Timothy Leary's 8 Circuits of Consciousness with Ken Wilber's Integral Theory in an interactive,
                visual exploration. Understand the crucial distinction between <strong>states</strong> (temporary experiences)
                and <strong>stages</strong> (developmental levels), and learn how different stages interpret the same mystical
                experiences differently.
              </p>
              <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-4 mb-4">
                <p className="text-sm text-amber-200 mb-2">
                  <strong>Key Insight:</strong> You can access advanced states from any stage of development - but your stage
                  determines how you interpret and integrate what you experience.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">8</div>
                  <div className="text-xs text-slate-300 mt-1">Circuits</div>
                </div>
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">∞</div>
                  <div className="text-xs text-slate-300 mt-1">Stages</div>
                </div>
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">✓</div>
                  <div className="text-xs text-slate-300 mt-1">Interactive</div>
                </div>
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">⚡</div>
                  <div className="text-xs text-slate-300 mt-1">Deep Dive</div>
                </div>
              </div>
              <button
                onClick={() => setActiveWizard('consciousness-graph')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-orange-500/25"
              >
                Explore the Graph
              </button>
            </div>
          </div>
        </section>

        {/* Big Mind Process */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Inner Voice Work & Integration</h2>
            <p className="text-sm text-slate-300">Explore and integrate the diverse voices within your consciousness</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border-2 border-amber-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-orange-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('InfiniteBridge') || 'div', { size: 32, className: 'text-amber-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Big Mind Process</h3>
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full font-semibold border border-amber-500/30">NEW</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                A transformative dialogue with your inner voices. In this guided process, you'll identify the different perspectives
                within you—the Protector, the Critic, the Vulnerable Self, and more—and help them speak freely. By shifting to the
                spacious witness perspective, you'll discover how these voices work together and integrate their wisdom for wholeness.
              </p>
              <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-4 mb-4">
                <p className="text-sm text-amber-200">
                  <strong>Core Practice:</strong> Identify voices → Dialogue deeply → Witness compassionately → Integrate wisdom
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">5</div>
                  <div className="text-xs text-slate-300 mt-1">Stages</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">🎭</div>
                  <div className="text-xs text-slate-300 mt-1">Parts Work</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">↔️</div>
                  <div className="text-xs text-slate-300 mt-1">Dialogue</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">✨</div>
                  <div className="text-xs text-slate-300 mt-1">Integration</div>
                </div>
              </div>
              <button
                onClick={() => setActiveWizard('big-mind')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25"
              >
                Start Big Mind Process
              </button>
            </div>
          </div>

          {/* Big Mind History */}
          {historyBigMind && historyBigMind.length > 0 && (
            <div className="mt-6 pt-6 border-t border-amber-500/20">
              <h4 className="text-lg font-semibold text-slate-100 mb-4">Recent Sessions</h4>
              <div className="space-y-3">
                {historyBigMind.slice().reverse().slice(0, 5).map((session) => (
                  <div
                    key={session.id}
                    className="bg-slate-900/50 border border-amber-500/20 rounded-lg p-4 flex justify-between items-start transition-all duration-300 hover:border-amber-400/40"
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
                      onClick={() => setActiveWizard('big-mind')}
                      className="text-amber-400 hover:text-amber-300 text-sm font-medium ml-4 whitespace-nowrap transition-colors"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Concentration & Jhana Practice Section */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Concentration & Absorption States</h2>
            <p className="text-sm text-slate-300">Deepen your meditation practice with structured guidance on jhana states</p>
          </div>
          <div className="relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border-2 border-orange-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-transparent to-amber-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('AscensionFlame') || 'div', { size: 32, className: 'text-orange-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Jhana/Samadhi Guide</h3>
                <span className="text-xs bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full font-semibold border border-orange-500/30">Instructional</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                An instructional guide to understanding and working with concentration states and jhana practice.
                Learn about the eight jhanas, the five factors of absorption, nimittas (signs), and how to recognize
                and deepen these states in your meditation.
              </p>
              <p className="text-sm text-slate-300 mb-5 italic">
                Based on Theravada jhana maps. Provides detailed explanations of all 8 jhanas, access concentration,
                the five factors, and practical guidance for recognizing and stabilizing these states. Perfect for
                practitioners working with samatha/jhana practice.
              </p>
              <button
                onClick={() => setActiveWizard('jhana')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-orange-500/25"
              >
                Open Jhana Guide
              </button>
            </div>
          </div>
        </section>

        {/* Tree of Life Coaching */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Kabbalistic Developmental Coaching</h2>
            <p className="text-sm text-slate-300">Archetypal wisdom through the 11 Sephirot of the Tree of Life</p>
          </div>
          <div className="relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border-2 border-orange-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-transparent to-amber-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('TwinPillars') || 'div', { size: 32, className: 'text-orange-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Tree of Life Coaching</h3>
                <span className="text-xs bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full font-semibold border border-orange-500/30">AI Coach</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Engage with archetypal coaching through the 11 Sephirot of the Kabbalistic Tree of Life. Each Sephira—from
                Kether (the Crown) to Malkuth (the Kingdom)—offers a unique lens for developmental insight. Choose the Sephira
                that resonates with your current question and receive guided coaching rooted in its symbolic wisdom.
              </p>
              <div className="bg-orange-950/30 border border-orange-500/30 rounded-lg p-4 mb-4">
                <p className="text-sm text-orange-200">
                  <strong>Explore 11 Dimensions:</strong> Kether (Potential), Chokmah (Wisdom), Binah (Understanding),
                  Chesed (Mercy), Gevurah (Severity), Tiferet (Beauty), Netzach (Victory), Hod (Splendor),
                  Yesod (Foundation), Malkuth (Kingdom), and Daat (Knowledge)
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">11</div>
                  <div className="text-xs text-slate-300 mt-1">Sephirot</div>
                </div>
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">∞</div>
                  <div className="text-xs text-slate-300 mt-1">Perspectives</div>
                </div>
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">AI</div>
                  <div className="text-xs text-slate-300 mt-1">Coaching</div>
                </div>
                <div className="bg-slate-950/50 border border-orange-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-400">🌳</div>
                  <div className="text-xs text-slate-300 mt-1">Esoteric</div>
                </div>
              </div>
              <button
                onClick={() => setActiveWizard('tree-of-life')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-orange-500/25"
              >
                Begin Tree of Life Coaching
              </button>
            </div>
          </div>
        </section>

        {/* Advaita Master Coach */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Non-Dual Philosophy & Self-Inquiry</h2>
            <p className="text-sm text-slate-300">Direct transmission of Advaita Vedanta wisdom</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border-2 border-amber-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-orange-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('Merkaba') || 'div', { size: 32, className: 'text-amber-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">Advaita Master Coach</h3>
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full font-semibold border border-amber-500/30">AI Guide</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Engage directly with the teachings of Advaita Vedanta through an AI transmission grounded in non-dual philosophy.
                Through inquiry and direct pointing, explore the nature of the Self, the dissolution of the seeker, and recognition
                of what you already are. Not a practice, not a technique—a transmission of the simple, radical truth of non-duality.
              </p>
              <div className="bg-amber-950/30 border border-amber-500/30 rounded-lg p-4 mb-4">
                <p className="text-sm text-amber-200">
                  <strong>Core Teaching:</strong> Atman is non-dual with Brahman. There is only one consciousness. The search for truth
                  presupposes a seeker—dissolution of this assumption is the gateway.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">∞</div>
                  <div className="text-xs text-slate-300 mt-1">Non-Dual</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">?</div>
                  <div className="text-xs text-slate-300 mt-1">Self-Inquiry</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">→</div>
                  <div className="text-xs text-slate-300 mt-1">Direct Pointing</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">✧</div>
                  <div className="text-xs text-slate-300 mt-1">Recognition</div>
                </div>
              </div>
              <button
                onClick={() => setActiveWizard('advaita')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25"
              >
                Begin Inquiry
              </button>
            </div>
          </div>
        </section>

        {/* Progress of Insight - 3D Ouroboros Visualizer */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Progress of Insight</h2>
            <p className="text-sm text-slate-300">Navigate the 16 stages through an interactive 3D sacred cycle</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border-2 border-amber-500/40 rounded-lg p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-orange-500/5" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('VoidEclipse') || 'div', { size: 32, className: 'text-amber-400' })}
                <h3 className="text-2xl font-bold tracking-tight text-slate-100">The Insight Ouroboros</h3>
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full font-semibold border border-amber-500/30">3D Interactive</span>
              </div>
              <p className="text-slate-300 mb-4 leading-relaxed">
                Visualize the 16 ñanas as an ouroboros—the ancient symbol of a snake eating its tail. This 3D interactive visualization
                shows the asymmetric narrative arc of insight meditation: the sharp descent into the Dark Night stages and the gradual
                ascent through High Equanimity. Click any stage node to explore detailed characteristics in the info panel.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">16</div>
                  <div className="text-xs text-slate-300 mt-1">Ñanas</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">3D</div>
                  <div className="text-xs text-slate-300 mt-1">Interactive</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">🐍</div>
                  <div className="text-xs text-slate-300 mt-1">Sacred Cycle</div>
                </div>
                <div className="bg-slate-950/50 border border-amber-500/20 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-amber-400">✨</div>
                  <div className="text-xs text-slate-300 mt-1">Visual Map</div>
                </div>
              </div>
              <p className="text-sm text-slate-300 mb-5 italic">
                Based on Mahasi Sayadaw's Progress of Insight framework. A stunning 3D visualization with particle flow,
                asymmetric narrative arc, and interactive node selection. Side panel displays stage details: name, phase,
                description, key markers, and duration. Perfect for practitioners exploring the full journey through vipassana meditation.
              </p>
              <button
                onClick={() => setActiveWizard('insight-practice-map')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2 rounded-md font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25"
              >
                Open Ouroboros
              </button>
            </div>
          </div>
        </section>

        {/* Contemplative Practices */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Contemplative Practices</h2>
            <p className="text-sm text-slate-300">Guided tools for states work, inquiry, and ultimate questions</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SpiritToolCard
              icon={React.createElement(getIconComponent('AscensionFlame') || getIconComponent('AetherBreath') || 'div', { size: 28, className: 'text-amber-400' })}
              title="States Training"
              description="Access and stabilize altered states of consciousness through structured practice sequences."
              onStart={() => setActiveWizard('states-training')}
            />
            <SpiritToolCard
              icon={React.createElement(getIconComponent('InquiryVortex') || getIconComponent('VoidBloom') || 'div', { size: 28, className: 'text-amber-400' })}
              title="Contemplative Inquiry"
              description="Explore the deepest questions through sustained open inquiry and phenomenological reporting."
              onStart={() => setActiveWizard('contemplative-inquiry')}
            />
            <SpiritToolCard
              icon={React.createElement(getIconComponent('AstralCompass') || getIconComponent('RosaCrucis') || 'div', { size: 28, className: 'text-amber-400' })}
              title="Ultimate Concern"
              description="Clarify what you're ultimately committed to and willing to sacrifice for."
              onStart={() => setActiveWizard('ultimate-concern')}
            />
            <SpiritToolCard
              icon={React.createElement(getIconComponent('TransformativeArc') || getIconComponent('VoidBloom') || 'div', { size: 28, className: 'text-amber-400' })}
              title="4-Quadrant Catalyst"
              description="Anchor an abstract insight into the four corners of reality with micro-actions and structural edits."
              onStart={() => setActiveWizard('4-quadrant-catalyst')}
            />
          </div>
        </section>

        {/* Coming Soon Section */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1">Coming Soon</h2>
            <p className="text-sm text-slate-300">Future spiritual tools in development</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 opacity-50">
            <div className="bg-slate-900/40 border border-amber-500/20 rounded-lg p-6">
              <div className="flex items-center gap-4 mb-3">
                {React.createElement(getIconComponent('AscensionFlame') || 'div', { size: 28, className: 'text-amber-400' })}
                <h3 className="text-xl font-bold text-slate-100">Energy Work Guide</h3>
              </div>
              <p className="text-slate-300 text-sm">Coming soon...</p>
            </div>
          </div>
        </section>

        <SectionDivider />

        <section className="space-y-4 py-8">
          <img
            src="https://files.catbox.moe/jaue90.png"
            alt="Spirit Integration Map"
            className="w-full rounded-lg shadow-lg border border-amber-500/20"
          />
        </section>
      </div>
    </div>
  );
}
