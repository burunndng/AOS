import React from 'react';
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

const SpiritToolCard = ({ icon, title, description, onStart }: { icon: React.ReactNode, title: string, description: string, onStart: () => void }) => (
  <div className="group relative bg-slate-900/60 border border-amber-500/30 rounded-xl p-6 flex flex-col transition-all duration-300 hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/10">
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
        onClick={onStart} 
        className="group/btn relative overflow-hidden bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-5 py-2.5 rounded-lg font-medium transition-all duration-200 text-sm self-start shadow-md hover:shadow-amber-500/25 flex items-center gap-2"
      >
        <span>Start New Session</span>
        <AOSArrowIcon size={14} className="group-hover/btn:translate-x-1 transition-transform rotate-0" />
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

      {/* Content */}
      <div className="relative z-10 space-y-6 sm:space-y-8 p-1 pb-32 lg:pb-8">
        <header className="relative pt-4">
          <div className="absolute -left-2 top-0 w-1 h-full bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 rounded-full" />
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-amber-300 tracking-tight pl-4">Spirit Tools.</h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 pl-4 max-w-2xl leading-relaxed">Contemplative practices for deepening meditation, concentration, and spiritual insight.</p>
        </header>

        {/* Meditation Practice Finder */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Discover Your Practice</h2>
            <p className="text-sm text-slate-300">Find the meditation practice that matches your goals and personality</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20">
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
                personalized recommendations from 12 major meditation traditions. find your perfect match based on your goals, personality, and lifestyle.
              </p>
              <button
                onClick={() => setActiveWizard('meditation')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2"
              >
                <span>Find Your Practice</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Consciousness Maps & Models */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Consciousness Maps & Models</h2>
            <p className="text-sm text-slate-300">Explore frameworks for understanding states, stages, and development</p>
          </div>
          <div className="relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border border-orange-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-orange-400/40 shadow-lg hover:shadow-orange-950/20">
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
                <p className="text-sm text-amber-200 mb-2 leading-relaxed">
                  <strong>Key Insight:</strong> You can access advanced states from any stage of development - but your stage
                  determines how you interpret and integrate what you experience.
                </p>
              </div>
              <button
                onClick={() => setActiveWizard('consciousness-graph')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-orange-500/25 flex items-center gap-2"
              >
                <span>Explore the Graph</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Big Mind Process */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Inner Voice Work & Integration</h2>
            <p className="text-sm text-slate-300">Explore and integrate the diverse voices within your consciousness</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20">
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
                onClick={() => setActiveWizard('big-mind')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2"
              >
                <span>Start Big Mind Process</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>

          {/* Big Mind History */}
          {historyBigMind && historyBigMind.length > 0 && (
            <div className="mt-6 pt-6 border-t border-amber-500/20">
              <h4 className="text-lg font-semibold text-slate-100 mb-4 font-serif">Recent Sessions</h4>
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
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Concentration & Absorption States</h2>
            <p className="text-sm text-slate-300">Deepen your meditation practice with structured guidance on jhana states</p>
          </div>
          <div className="relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border border-orange-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-orange-400/40 shadow-lg hover:shadow-orange-950/20">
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
                onClick={() => setActiveWizard('jhana')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-orange-500/25 flex items-center gap-2"
              >
                <span>Open Jhana Guide</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Tree of Life Coaching */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Kabbalistic Developmental Coaching</h2>
            <p className="text-sm text-slate-300">Archetypal wisdom through the 11 Sephirot of the Tree of Life</p>
          </div>
          <div className="relative bg-gradient-to-br from-orange-950/40 to-amber-950/40 border border-orange-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-orange-400/40 shadow-lg hover:shadow-orange-950/20">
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
                onClick={() => setActiveWizard('tree-of-life')}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-orange-500/25 flex items-center gap-2"
              >
                <span>Begin Tree of Life Coaching</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Advaita Master Coach */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Non-Dual Philosophy & Self-Inquiry</h2>
            <p className="text-sm text-slate-300">Direct transmission of Advaita Vedanta wisdom</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20">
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
                onClick={() => setActiveWizard('advaita')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2"
              >
                <span>Begin Inquiry</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Progress of Insight - 3D Ouroboros Visualizer */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Progress of Insight</h2>
            <p className="text-sm text-slate-300">Navigate the 16 stages through an interactive 3D sacred cycle</p>
          </div>
          <div className="relative bg-gradient-to-br from-amber-950/40 to-orange-950/40 border border-amber-500/30 rounded-xl p-6 overflow-hidden transition-all hover:border-amber-400/40 shadow-lg hover:shadow-amber-950/20">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                  <VoidEclipseIcon size={32} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-serif">The Insight Ouroboros</h3>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-1 rounded-full border border-amber-500/30 tracking-widest">3D Interactive</span>
              </div>
              <p className="text-slate-300 mb-6 leading-relaxed max-w-3xl">
                Visualize the 16 ñanas as an ouroboros—the ancient symbol of a snake eating its tail. This 3D interactive visualization
                shows the asymmetric narrative arc of insight meditation.
              </p>
              <button
                onClick={() => setActiveWizard('insight-practice-map')}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-200 text-sm shadow-md hover:shadow-amber-500/25 flex items-center gap-2"
              >
                <span>Open Ouroboros</span>
                <AOSArrowIcon size={14} className="rotate-0" />
              </button>
            </div>
          </div>
        </section>

        {/* Contemplative Practices */}
        <SectionDivider />

        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 mb-1 font-serif">Contemplative Practices</h2>
            <p className="text-sm text-slate-300">Guided tools for states work, inquiry, and ultimate questions</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SpiritToolCard
              icon={<AOSClockIcon size={28} />}
              title="States Training"
              description="Access and stabilize altered states of consciousness through structured practice sequences."
              onStart={() => setActiveWizard('states-training')}
            />
            <SpiritToolCard
              icon={<AOSBrainIcon size={28} />}
              title="Contemplative Inquiry"
              description="Explore the deepest questions through sustained open inquiry and phenomenological reporting."
              onStart={() => setActiveWizard('contemplative-inquiry')}
            />
            <SpiritToolCard
              icon={<AOSConfirmIcon size={28} />}
              title="Ultimate Concern"
              description="Clarify what you're ultimately committed to and willing to sacrifice for."
              onStart={() => setActiveWizard('ultimate-concern')}
            />
            <SpiritToolCard
              icon={<AOSArrowIcon size={28} />}
              title="4-Quadrant Catalyst"
              description="Anchor an abstract insight into the four corners of reality with micro-actions and structural edits."
              onStart={() => setActiveWizard('4-quadrant-catalyst')}
            />
          </div>
        </section>

        <SectionDivider />

        <section className="space-y-4 pb-4">
          <div>
            <h2 className="text-2xl font-bold font-serif text-amber-300 mb-1">The Spirit in Integral Theory</h2>
            <p className="text-sm text-slate-400">How the spiritual dimension maps across the Integral framework — states of consciousness, contemplative stages, and the vertical depth of the AQAL model.</p>
          </div>
          <figure className="relative bg-slate-950/60 border border-amber-500/20 rounded-lg overflow-hidden">
            <img
              src="https://files.catbox.moe/jaue90.png"
              alt="The Spirit in Integral Theory — a map of spiritual dimensions across AQAL quadrants"
              className="w-full"
              loading="lazy"
            />
            <figcaption className="px-4 py-2 text-xs text-slate-500 border-t border-amber-500/10 italic">
              Integral framework map: spiritual dimensions, states of consciousness, and contemplative stages across the four quadrants.
            </figcaption>
          </figure>
        </section>
      </div>
    </div>
  );
}
