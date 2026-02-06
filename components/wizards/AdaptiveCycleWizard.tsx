import React, { useState } from 'react';
import { X, ArrowLeft, ArrowRight, RefreshCw, Loader, TrendingUp, Shield, Zap } from 'lucide-react';
import { AdaptiveCycleSession, AdaptiveCycleDiagnosticAnswers, AdaptiveCycleQuadrantAnalysis, IntegratedInsight } from '../../types.ts';
import { generateFullAdaptiveCycleLandscape } from '../../services/adaptiveCycleService.ts';

type Step = 'ONBOARDING' | 'CONTEXT' | 'SELF_ASSESSMENT' | 'ENERGY_AUDIT' | 'LANDSCAPE' | 'COMPLETE';

interface AdaptiveCycleWizardProps {
  onClose: () => void;
  onSave: (session: AdaptiveCycleSession) => Promise<void> | void;
  insightContext?: IntegratedInsight | null;
  markInsightAsAddressed: (insightId: string, wizardType: string, sessionId: string) => void;
}

export default function AdaptiveCycleWizard({ onClose, onSave, insightContext, markInsightAsAddressed }: AdaptiveCycleWizardProps) {
  const [step, setStep] = useState<Step>('ONBOARDING');
  const [systemToAnalyze, setSystemToAnalyze] = useState('');
  const [userHint, setUserHint] = useState<AdaptiveCycleDiagnosticAnswers>({
    potential: 5,
    connectedness: 5,
    resilience: 5,
  });
  const [cycleMap, setCycleMap] = useState<AdaptiveCycleSession['cycleMap'] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [skipSelfAssessment, setSkipSelfAssessment] = useState(false);
  const [energyDistribution, setEnergyDistribution] = useState({
    r: 25,
    K: 25,
    Ω: 25,
    α: 25,
  });

  const handleNext = async () => {
    switch (step) {
      case 'ONBOARDING':
        setStep('CONTEXT');
        break;
      case 'CONTEXT':
        setStep('SELF_ASSESSMENT');
        break;
      case 'SELF_ASSESSMENT':
        setStep('ENERGY_AUDIT');
        break;
      case 'ENERGY_AUDIT':
        // Generate full landscape
        setIsLoading(true);
        try {
          const landscape = await generateFullAdaptiveCycleLandscape(
            systemToAnalyze,
            skipSelfAssessment ? undefined : userHint
          );
          setCycleMap(landscape);
          setStep('LANDSCAPE');
        } catch (error) {
          console.error('Error generating Adaptive Cycle landscape:', error);
        } finally {
          setIsLoading(false);
        }
        break;
      case 'LANDSCAPE':
        // Save the session
        if (cycleMap) {
          const session: AdaptiveCycleSession = {
            id: `adaptive-cycle-${Date.now()}`,
            date: new Date().toISOString(),
            systemToAnalyze,
            userHint: skipSelfAssessment ? undefined : userHint,
            cycleMap,
          };
          console.log('🔄 [AdaptiveCycle Wizard] Saving session:', session);
          await onSave(session);
          
          // Mark Intelligence Hub insight as addressed
          if (insightContext?.id && markInsightAsAddressed) {
            markInsightAsAddressed(insightContext.id, 'Adaptive Cycle', session.id);
          }
          
          console.log('✅ [AdaptiveCycle Wizard] onSave completed');
        }
        break;
      case 'COMPLETE':
        // This case is never reached (no button on COMPLETE step)
        // Saving happens in LANDSCAPE case now
        onClose();
        break;
    }
  };

  const handleBack = () => {
    switch (step) {
      case 'CONTEXT':
        setStep('ONBOARDING');
        break;
      case 'SELF_ASSESSMENT':
        setStep('CONTEXT');
        break;
      case 'ENERGY_AUDIT':
        setStep('SELF_ASSESSMENT');
        break;
      case 'LANDSCAPE':
        setStep('ENERGY_AUDIT');
        break;
      case 'COMPLETE':
        setStep('LANDSCAPE');
        break;
    }
  };

  const canProceedToNext = () => {
    switch (step) {
      case 'ONBOARDING':
        return true;
      case 'CONTEXT':
        return systemToAnalyze.trim().length > 10;
      case 'SELF_ASSESSMENT':
        return true;
      case 'ENERGY_AUDIT':
        return true;
      case 'LANDSCAPE':
        return !!cycleMap;
      default:
        return true;
    }
  };

  // Determine which quadrant to subtly highlight based on user hint
  const getHighlightedQuadrant = (): 'r' | 'K' | 'Ω' | 'α' | null => {
    if (skipSelfAssessment || !userHint) return null;

    const { potential, connectedness } = userHint;
    const isPotentialHigh = potential > 5.5;
    const isConnectednessHigh = connectedness > 5.5;

    if (isPotentialHigh && !isConnectednessHigh) return 'r';
    if (isPotentialHigh && isConnectednessHigh) return 'K';
    if (!isPotentialHigh && isConnectednessHigh) return 'Ω';
    return 'α';
  };

  const renderQuadrant = (quadrant: AdaptiveCycleQuadrantAnalysis, isHighlighted: boolean) => {
    const colorMap = {
      'r': 'border-green-500/70 bg-green-500/10',
      'K': 'border-blue-500/70 bg-blue-500/10',
      'Ω': 'border-red-500/70 bg-red-500/10',
      'α': 'border-yellow-500/70 bg-yellow-500/10'
    };

    const baseStyle = 'bg-neutral-800/30 border-neutral-700';
    const highlightStyle = colorMap[quadrant.phase];

    return (
      <div className={`p-5 rounded-lg border-2 ${isHighlighted ? highlightStyle : baseStyle} transition-all`}>
        <h4 className="font-bold text-slate-100 mb-3 text-lg">{quadrant.title}</h4>
        <ul className="space-y-2">
          {quadrant.points.map((point, idx) => (
            <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
              <span className="text-cyan-400 mt-1 flex-shrink-0">•</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case 'ONBOARDING':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-mono text-slate-100 flex items-center gap-2">
              <RefreshCw className="text-cyan-400" size={28} />
              The Adaptive Cycle Lens
            </h3>
            <p className="text-slate-300 leading-relaxed">
              The Adaptive Cycle is a powerful mental model from systems ecology that describes how all complex systems
              move through cycles of growth, stability, release, and renewal.
            </p>

            <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-5 space-y-3">
              <p className="font-semibold text-cyan-200">The Four Phases:</p>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-green-400 font-bold mt-0.5">r</span>
                  <span><strong>Growth/Exploitation:</strong> Rapid expansion, experimentation, high energy, low structure</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold mt-0.5">K</span>
                  <span><strong>Conservation:</strong> Stability, efficiency, high structure, but also rigidity</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400 font-bold mt-0.5">Ω</span>
                  <span><strong>Release/Collapse:</strong> Breakdown of old structures, chaos, freeing of resources</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400 font-bold mt-0.5">α</span>
                  <span><strong>Reorganization:</strong> Innovation, renewal, experimentation, seeds of new growth</span>
                </li>
              </ul>
            </div>

            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4">
              <p className="text-sm text-slate-300">
                <strong>What you'll get:</strong> A comprehensive four-quadrant map showing how ALL phases of the Adaptive Cycle
                are present in your situation. This isn't about diagnosing where you are—it's about seeing the whole landscape
                and understanding the full cycle.
              </p>
            </div>
          </div>
        );

      case 'CONTEXT':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold font-mono text-slate-100">Define Your System</h3>
            <p className="text-slate-400">
              What area of your life do you want to map? Be specific. This could be a career, a relationship,
              a creative project, your health journey, or any other complex system.
            </p>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                The system I want to map:
              </label>
              <input
                type="text"
                value={systemToAnalyze}
                onChange={(e) => setSystemToAnalyze(e.target.value)}
                placeholder='e.g., "My career transition" or "My relationship with my partner"'
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
              <div className="text-sm text-slate-500 mt-2">
                Minimum 10 characters • {systemToAnalyze.length}/10
              </div>
            </div>
          </div>
        );

      case 'SELF_ASSESSMENT':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold font-mono text-slate-100">Self-Assessment (Optional)</h3>
            <p className="text-slate-400 text-sm">
              Answer these questions to give the AI a hint about your current state. This is optional—the AI will generate
              a full landscape either way. If you provide answers, one quadrant will be subtly highlighted.
            </p>

            <div className="flex items-center gap-3 mb-4">
              <input
                type="checkbox"
                id="skip-assessment"
                checked={skipSelfAssessment}
                onChange={(e) => setSkipSelfAssessment(e.target.checked)}
                className="w-4 h-4 text-cyan-500 rounded"
              />
              <label htmlFor="skip-assessment" className="text-sm text-slate-300">
                Skip this step and generate a neutral landscape
              </label>
            </div>

            {!skipSelfAssessment && (
              <div className="space-y-6">
                {/* Potential */}
                <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    <TrendingUp size={16} className="inline mr-2 text-green-400" />
                    How much <strong>potential for growth, novelty, and experimentation</strong> exists in this system?
                  </label>
                  <p className="text-xs text-slate-400 mb-3 italic">
                    Low (1) = Stagnant, stuck, no new energy | High (10) = Abundant opportunities, rapid change, high energy
                  </p>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={userHint.potential}
                      onChange={(e) => setUserHint(prev => ({ ...prev, potential: parseInt(e.target.value) }))}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-cyan-400 w-12 text-center">{userHint.potential}</span>
                  </div>
                </div>

                {/* Connectedness */}
                <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    <Zap size={16} className="inline mr-2 text-blue-400" />
                    How <strong>connected, rigid, and predictable</strong> are the structures in this system?
                  </label>
                  <p className="text-xs text-slate-400 mb-3 italic">
                    Low (1) = Loose, fluid, unstructured | High (10) = Highly stable, rigid, tightly interconnected
                  </p>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={userHint.connectedness}
                      onChange={(e) => setUserHint(prev => ({ ...prev, connectedness: parseInt(e.target.value) }))}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-cyan-400 w-12 text-center">{userHint.connectedness}</span>
                  </div>
                </div>

                {/* Resilience */}
                <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    <Shield size={16} className="inline mr-2 text-purple-400" />
                    How <strong>resilient</strong> is this system? Can it absorb shocks and adapt?
                  </label>
                  <p className="text-xs text-slate-400 mb-3 italic">
                    Low (1) = Fragile, brittle, one shock could break it | High (10) = Antifragile, robust, absorbs disruption
                  </p>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={userHint.resilience}
                      onChange={(e) => setUserHint(prev => ({ ...prev, resilience: parseInt(e.target.value) }))}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-cyan-400 w-12 text-center">{userHint.resilience}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'ENERGY_AUDIT':
        const totalEnergy = energyDistribution.r + energyDistribution.K + energyDistribution.Ω + energyDistribution.α;
        const getEnergyInsight = () => {
          const sortedPhases = Object.entries(energyDistribution).sort(([, a], [, b]) => b - a);
          const [dominant, secondDominant] = sortedPhases;

          const phaseNames = {
            r: 'Growth/Expansion',
            K: 'Conservation/Stability',
            Ω: 'Release/Letting Go',
            α: 'Reorganization/Innovation'
          };

          const insights = {
            r: 'You\'re investing heavily in growth and new possibilities. Make sure you\'re building sustainable structures.',
            K: 'You\'re heavily invested in conservation and stability. Consider what might need releasing or transformation.',
            Ω: 'You\'re in a period of significant release and letting go. This creates space for new growth.',
            α: 'You\'re focused on reorganization and innovation. This is the seedbed of future growth.'
          };

          if (dominant[1] > 40) {
            return `Your energy is concentrated in ${phaseNames[dominant[0] as keyof typeof phaseNames]}. ${insights[dominant[0] as keyof typeof insights]}`;
          } else if (dominant[1] > 30 && secondDominant[1] > 25) {
            return `Your energy is balanced between ${phaseNames[dominant[0] as keyof typeof phaseNames]} and ${phaseNames[secondDominant[0] as keyof typeof phaseNames]}. You're navigating a transition between phases.`;
          } else {
            return 'Your energy is well-distributed across all phases. You\'re maintaining balance in the full cycle.';
          }
        };

        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold font-mono text-slate-100">Energy Audit</h3>
            <p className="text-slate-400 text-sm">
              Where is your energy currently invested across the four phases of the Adaptive Cycle?
              Distribute 100 units of energy across the phases. Use the sliders to show where you're directing your attention and resources.
            </p>

            <div className="space-y-4">
              {/* Growth (r) */}
              <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                <label className="block text-sm font-semibold text-emerald-400 mb-3">
                  Growth/Expansion (r) — rapid experimentation, new opportunities
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={energyDistribution.r}
                    onChange={(e) => setEnergyDistribution(prev => ({ ...prev, r: parseInt(e.target.value) }))}
                    className="flex-1"
                    style={{
                      accentColor: '#10b981'
                    }}
                  />
                  <span className="text-2xl font-bold text-emerald-400 w-16 text-center">{energyDistribution.r}</span>
                </div>
              </div>

              {/* Conservation (K) */}
              <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                <label className="block text-sm font-semibold text-amber-400 mb-3">
                  Conservation/Stability (K) — maintaining systems, efficiency, predictability
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={energyDistribution.K}
                    onChange={(e) => setEnergyDistribution(prev => ({ ...prev, K: parseInt(e.target.value) }))}
                    className="flex-1"
                    style={{
                      accentColor: '#f59e0b'
                    }}
                  />
                  <span className="text-2xl font-bold text-amber-400 w-16 text-center">{energyDistribution.K}</span>
                </div>
              </div>

              {/* Release (Ω) */}
              <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                <label className="block text-sm font-semibold text-rose-400 mb-3">
                  Release/Letting Go (Ω) — breaking down old patterns, clearing space
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={energyDistribution.Ω}
                    onChange={(e) => setEnergyDistribution(prev => ({ ...prev, Ω: parseInt(e.target.value) }))}
                    className="flex-1"
                    style={{
                      accentColor: '#f43f5e'
                    }}
                  />
                  <span className="text-2xl font-bold text-rose-400 w-16 text-center">{energyDistribution.Ω}</span>
                </div>
              </div>

              {/* Reorganization (α) */}
              <div className="bg-neutral-800/30 border border-neutral-700 rounded-lg p-4">
                <label className="block text-sm font-semibold text-violet-400 mb-3">
                  Reorganization/Innovation (α) — exploring new possibilities, creative renewal
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={energyDistribution.α}
                    onChange={(e) => setEnergyDistribution(prev => ({ ...prev, α: parseInt(e.target.value) }))}
                    className="flex-1"
                    style={{
                      accentColor: '#8b5cf6'
                    }}
                  />
                  <span className="text-2xl font-bold text-violet-400 w-16 text-center">{energyDistribution.α}</span>
                </div>
              </div>
            </div>

            {/* Radial Visualization */}
            <div className="bg-stone-950 border border-neutral-700 rounded-lg p-6">
              <h4 className="text-sm font-semibold text-slate-300 mb-4 text-center">Energy Distribution Visualization</h4>

              {/* Total Energy Counter */}
              <div className="text-center mb-4">
                <span className="text-xs text-slate-400">Total Energy: </span>
                <span className={`text-lg font-bold ${totalEnergy === 100 ? 'text-cyan-400' : 'text-amber-400'}`}>
                  {totalEnergy}/100
                </span>
              </div>

              {/* CSS-based Radial Chart */}
              <div className="relative w-64 h-64 mx-auto">
                <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
                  {/* Background circle */}
                  <circle cx="100" cy="100" r="80" fill="none" stroke="#1f2937" strokeWidth="40" />

                  {/* Energy segments (drawn as circle arcs) */}
                  {(() => {
                    const radius = 80;
                    const circumference = 2 * Math.PI * radius;
                    let offset = 0;

                    const segments = [
                      { key: 'r', value: energyDistribution.r, color: '#10b981', label: 'r' },
                      { key: 'K', value: energyDistribution.K, color: '#f59e0b', label: 'K' },
                      { key: 'Ω', value: energyDistribution.Ω, color: '#f43f5e', label: 'Ω' },
                      { key: 'α', value: energyDistribution.α, color: '#8b5cf6', label: 'α' },
                    ];

                    return segments.map((segment) => {
                      const segmentLength = (segment.value / 100) * circumference;
                      const currentOffset = offset;
                      offset += segmentLength;

                      return (
                        <circle
                          key={segment.key}
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="none"
                          stroke={segment.color}
                          strokeWidth="40"
                          strokeDasharray={`${segmentLength} ${circumference}`}
                          strokeDashoffset={-currentOffset}
                          style={{ transition: 'stroke-dasharray 0.3s ease, stroke-dashoffset 0.3s ease' }}
                        />
                      );
                    });
                  })()}
                </svg>

                {/* Center label */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-cyan-400">{totalEnergy}</div>
                    <div className="text-xs text-slate-400">total</div>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                  <span className="text-xs text-slate-300">Growth (r): {energyDistribution.r}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                  <span className="text-xs text-slate-300">Conservation (K): {energyDistribution.K}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-rose-500"></div>
                  <span className="text-xs text-slate-300">Release (Ω): {energyDistribution.Ω}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-violet-500"></div>
                  <span className="text-xs text-slate-300">Reorganization (α): {energyDistribution.α}%</span>
                </div>
              </div>
            </div>

            {/* Insight */}
            <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
              <p className="text-sm text-cyan-200">
                <strong>Insight:</strong> {getEnergyInsight()}
              </p>
            </div>
          </div>
        );

      case 'LANDSCAPE':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold font-mono text-slate-100">Your Adaptive Cycle Landscape</h3>

            {isLoading ? (
              <div className="text-center py-12">
                <Loader size={48} className="animate-spin text-cyan-400 mx-auto mb-4" />
                <p className="text-slate-400">Generating your personalized landscape...</p>
              </div>
            ) : cycleMap ? (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-cyan-900/30 to-slate-900/30 border border-cyan-700/50 rounded-lg p-5">
                  <p className="text-sm text-slate-400 mb-2">Your System:</p>
                  <p className="text-lg font-semibold text-slate-100">"{systemToAnalyze}"</p>
                </div>

                {!skipSelfAssessment && (
                  <p className="text-sm text-slate-400 italic text-center">
                    Quadrant highlighted based on your self-assessment scores
                  </p>
                )}

                {/* 2x2 Grid of Quadrants */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Top Left: α (Reorganization) */}
                  {renderQuadrant(cycleMap.α, getHighlightedQuadrant() === 'α')}

                  {/* Top Right: K (Conservation) */}
                  {renderQuadrant(cycleMap.K, getHighlightedQuadrant() === 'K')}

                  {/* Bottom Left: r (Growth) */}
                  {renderQuadrant(cycleMap.r, getHighlightedQuadrant() === 'r')}

                  {/* Bottom Right: Ω (Release) */}
                  {renderQuadrant(cycleMap.Ω, getHighlightedQuadrant() === 'Ω')}
                </div>

                <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
                  <p className="text-sm text-cyan-200">
                    <strong>Remember:</strong> All four phases are present in every system. The cycle is always moving.
                    Use this map to understand the full landscape of possibilities in your situation.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        );

      case 'COMPLETE':
        return (
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="text-white" size={32} />
            </div>
            <h3 className="text-2xl font-bold font-mono text-slate-100">Landscape Complete</h3>
            <p className="text-slate-300">
              Your Adaptive Cycle landscape has been saved. You can review it anytime in your Intelligence Hub.
            </p>
            <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
              <p className="text-sm text-cyan-200">
                <strong>Next Steps:</strong> Reflect on all four quadrants and consider how each phase is showing up
                in your situation. The Adaptive Cycle is always moving—revisit this tool periodically to see how
                the landscape evolves.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in flex justify-center items-center z-50 p-4 animate-fade-in">
      <div className="bg-neutral-800 border border-neutral-700 rounded-lg shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh]">
        <header className="p-6 border-b border-neutral-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold font-mono tracking-tight text-cyan-300">Adaptive Cycle Lens</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <X size={24} />
          </button>
        </header>

        <main className="p-6 flex-grow overflow-y-auto">
          {renderStep()}
        </main>

        <footer className="p-6 border-t border-neutral-700 flex justify-between items-center">
          <button
            onClick={onClose}
            className="text-sm text-slate-400 hover:text-white transition"
          >
            {step === 'COMPLETE' ? 'Close' : 'Cancel'}
          </button>
          <div className="flex gap-4">
            {step !== 'ONBOARDING' && step !== 'COMPLETE' && (
              <button
                onClick={handleBack}
                className="bg-neutral-600 hover:bg-neutral-700 text-white px-4 py-2 rounded-md font-medium flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Back
              </button>
            )}
            {step !== 'COMPLETE' && (
              <button
                onClick={handleNext}
                disabled={!canProceedToNext() || isLoading}
                className="btn-luminous px-4 py-2 rounded-md font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {step === 'ENERGY_AUDIT' ? 'Generate Landscape' : step === 'LANDSCAPE' ? 'Save & Close' : 'Next'}
                {!isLoading && <ArrowRight size={16} />}
                {isLoading && <Loader size={16} className="animate-spin" />}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
