
import React, { useState, useMemo } from 'react';
// FIX: Add file extension to import path.
import { StarterStack, IntegratedInsight, AllPractice, IntelligentGuidance, PersonalizationSummary } from '../../types.ts';
import { Sparkles, CheckCircle, Lightbulb, ArrowRight, Clock, Target, Brain, AlertTriangle, TrendingUp, RefreshCw, Zap } from 'lucide-react';
import { SectionDivider } from '../shared/SectionDivider.tsx';
import { getPendingInsights, getHighImpactPractices } from '../../services/insightContext.ts';
import { detectCrossModalPatterns, findComplementaryPractices } from '../../services/crossModalAnalyzer.ts';
import TransparencyButton from '../shared/TransparencyButton.tsx';
import { useToast } from '../shared/ToastContext.tsx';
import { VirtualizedInsightList } from '../shared/VirtualizedInsightList.tsx';

interface RecommendationsTabProps {
  starterStacks: Record<string, StarterStack>;
  applyStarterStack: (practiceIds: string[]) => void;
  userId: string;
  isLoading: boolean;
  error: string | null;
  intelligentGuidance?: IntelligentGuidance;
  isGuidanceLoading?: boolean;
  guidanceError?: string | null;
  onGenerateGuidance?: () => void;
  onClearGuidanceCache?: () => void;
  integratedInsights: IntegratedInsight[];
  allPractices: AllPractice[];
  addToStack: (practice: AllPractice) => void;
  personalizationSummary?: PersonalizationSummary | null;
}

export default function RecommendationsTab({
  starterStacks,
  applyStarterStack,
  isLoading,
  error,
  intelligentGuidance,
  isGuidanceLoading,
  guidanceError,
  onGenerateGuidance,
  onClearGuidanceCache,
  integratedInsights,
  allPractices,
  addToStack,
  personalizationSummary
}: RecommendationsTabProps) {
  const { addToast } = useToast();
  /**
   * Strip citation markers from AI-generated text (e.g., [Insight-01])
   * These are included by the AI for evidence tracking but shouldn't be shown to users
   */
  const stripCitations = (text: string): string => {
    return text.replace(/\s*\[.*?\]/g, '');
  };

  const pendingInsights = useMemo(() => getPendingInsights(integratedInsights), [integratedInsights]);
  const highImpactPractices = useMemo(() => getHighImpactPractices(integratedInsights, allPractices, 2), [integratedInsights, allPractices]);
  const predictiveAlerts = useMemo(() => intelligentGuidance?.recommendations.predictiveAlerts ?? [], [intelligentGuidance]);
  const showPredictiveAlerts = Array.isArray(intelligentGuidance?.recommendations.predictiveAlerts);

  const getAlertConfidenceLabel = (value?: number) => {
    if (typeof value !== 'number') return 'Unknown';
    if (value >= 0.8) return 'High';
    if (value >= 0.6) return 'Medium';
    return 'Low';
  };

  const getAlertConfidenceClass = (value?: number) => {
    if (typeof value !== 'number') return 'bg-slate-700 text-slate-200';
    if (value >= 0.8) return 'bg-green-500/20 text-green-300';
    if (value >= 0.6) return 'bg-amber-500/20 text-amber-300';
    return 'bg-orange-500/20 text-orange-200';
  };

  const formatModality = (modality?: string) => {
    if (!modality) return 'Multi-Modal';
    return modality
      .split('-')
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(' ');
  };

  const formatPhase = (phase?: string) => {
    if (!phase) return '';
    return phase
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const handleAddPracticeToStack = (practice: AllPractice) => {
    addToStack(practice);
    addToast(`${practice.name} added to your stack`, 'success');
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-bold font-mono text-slate-100 tracking-tighter">Recommendations</h1>
        <p className="text-slate-400 mt-2">Get AI-powered guidance that synthesizes all your wizard sessions, practices, and insights into coherent next steps.</p>
      </header>

      {/* Intelligent Guidance Section - Primary Feature */}
      <section className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-purple-500/50 rounded-lg p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-2 flex items-center gap-3">
              <Brain className="text-purple-400" /> AI Intelligence Hub
            </h2>
            <p className="text-slate-300 text-sm">Comprehensive guidance synthesizing all your developmental work</p>
          </div>
          {intelligentGuidance && onClearGuidanceCache && (
            <button
              onClick={onClearGuidanceCache}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
              title="Clear cache and regenerate fresh guidance"
            >
              <RefreshCw size={14} /> Refresh
            </button>
          )}
        </div>

        {!intelligentGuidance && onGenerateGuidance && (
          <div>
            <p className="text-slate-400 mb-4">
              Get intelligent routing to your next wizard, practice recommendations tailored to your current edge,
              and coherent synthesis of your entire developmental journey.
            </p>
            <button
              onClick={onGenerateGuidance}
              disabled={isGuidanceLoading}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 px-6 rounded-lg flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {isGuidanceLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Analyzing your developmental journey...
                </>
              ) : (
                <>
                  <Brain size={20} /> Generate AI Guidance
                </>
              )}
            </button>
            {guidanceError && <p className="text-red-400 text-sm mt-4">{guidanceError}</p>}
          </div>
        )}

        {intelligentGuidance && (
          <div className="space-y-6">
            {/* Synthesis */}
            <div className="bg-slate-800/60 border border-purple-500/30 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-purple-300 mb-3 flex items-center gap-2">
                <TrendingUp size={18} /> Where You Are
              </h3>
              <p className="text-slate-200 leading-relaxed">{stripCitations(intelligentGuidance.synthesis)}</p>
            </div>

            {/* Primary Focus */}
            <div className="bg-slate-800/60 border border-blue-500/30 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-blue-300 mb-3 flex items-center gap-2">
                <Target size={18} /> Primary Focus
              </h3>
              <p className="text-slate-200 leading-relaxed">{stripCitations(intelligentGuidance.primaryFocus)}</p>
            </div>

            {/* Cross-Modal Patterns Section */}
            <CrossModalPatternsSection
              integratedInsights={integratedInsights}
              allPractices={allPractices}
              onAddPractice={handleAddPracticeToStack}
            />

            {/* Recommendations */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-100">Recommended Next Steps</h3>

              {/* Next Wizard */}
              {intelligentGuidance.recommendations.nextWizard && (
                <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/40 border border-purple-500/50 rounded-lg p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="text-lg font-semibold text-purple-200">{intelligentGuidance.recommendations.nextWizard.name}</h4>
                      <span className="text-xs font-mono bg-purple-500/20 text-purple-300 px-2 py-1 rounded mt-1 inline-block">
                        {intelligentGuidance.recommendations.nextWizard.priority} priority
                      </span>
                    </div>
                    <Sparkles className="text-purple-400" size={24} />
                  </div>
                  <p className="text-slate-300 mb-2"><strong>Why:</strong> {intelligentGuidance.recommendations.nextWizard.reason}</p>
                  <p className="text-slate-300"><strong>Focus on:</strong> {intelligentGuidance.recommendations.nextWizard.focus}</p>
                </div>
              )}

              {/* Practice Changes - Enhanced with Sequencing */}
              {intelligentGuidance.recommendations.practiceChanges?.add && intelligentGuidance.recommendations.practiceChanges.add.length > 0 && (
                <div>
                  <h4 className="text-md font-semibold text-slate-200 mb-3">Recommended Practices to Add</h4>
                  <div className="space-y-3">
                    {intelligentGuidance.recommendations.practiceChanges.add.map((rec, idx) => (
                      <button
                        key={idx}
                        onClick={() => rec.practice && handleAddPracticeToStack(rec.practice)}
                        className="w-full text-left bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 hover:border-purple-500/50 rounded-lg p-4 transition group"
                      >
                        {/* Header with sequence and priority */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-baseline gap-2">
                            {rec.sequenceWeek && (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold">
                                {rec.sequenceWeek}
                              </span>
                            )}
                            <h5 className="font-semibold text-slate-100 group-hover:text-purple-300">
                              {rec.practice?.name || 'Practice'}
                            </h5>
                          </div>
                          <div className="flex items-center gap-2">
                            {rec.practice && (
                              <TransparencyButton
                                recommendationId={`practice-${idx}-${rec.practice.name.toLowerCase().replace(/\s+/g, '-')}`}
                                practiceName={rec.practice.name}
                                variant="inline"
                                size="sm"
                              />
                            )}
                            <span className={`text-xs font-mono px-2 py-1 rounded ${rec.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                              rec.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                                'bg-blue-500/20 text-blue-300'
                              }`}>
                              {rec.priority}
                            </span>
                          </div>
                        </div>

                        {/* Reason */}
                        <p className="text-sm text-slate-300 mb-3">{rec.reason}</p>

                        {/* Details grid */}
                        {(rec.sequenceGuidance || rec.timeCommitment || rec.expectedBenefits) && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                            {rec.sequenceGuidance && (
                              <div className="flex items-start gap-2 text-xs">
                                <Target size={14} className="text-purple-400 mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="text-slate-400">When to Start</p>
                                  <p className="text-slate-200">{rec.sequenceGuidance}</p>
                                </div>
                              </div>
                            )}
                            {rec.timeCommitment && (
                              <div className="flex items-start gap-2 text-xs">
                                <Clock size={14} className="text-purple-400 mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="text-slate-400">Time Commitment</p>
                                  <p className="text-slate-200">{rec.timeCommitment}</p>
                                </div>
                              </div>
                            )}
                            {rec.expectedBenefits && (
                              <div className="flex items-start gap-2 text-xs">
                                <Sparkles size={14} className="text-purple-400 mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="text-slate-400">Expected Benefits</p>
                                  <p className="text-slate-200">{rec.expectedBenefits}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Micro-Habit (High Actionability) */}
                        {rec.microHabit && (
                          <div className="bg-emerald-900/20 border border-emerald-700/30 rounded p-3 mb-3 flex items-start gap-3">
                            <Zap size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-emerald-300 font-semibold mb-1">Micro-Habit (&lt;2 mins):</p>
                              <p className="text-xs text-emerald-100">{rec.microHabit}</p>
                            </div>
                          </div>
                        )}

                        {/* Integration Tips */}
                        {rec.integrationTips && (
                          <div className="bg-slate-700/30 rounded p-3 mb-3">
                            <p className="text-xs text-slate-400 font-semibold mb-1">Integration Tips:</p>
                            <p className="text-xs text-slate-300">{rec.integrationTips}</p>
                          </div>
                        )}

                        {/* Add Button */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">Click to add to your stack</span>
                          <ArrowRight size={16} className="text-slate-400 group-hover:text-purple-400 transition" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Insight Work */}
              {intelligentGuidance.recommendations.insightWork && (
                <div className="bg-slate-800/60 border border-amber-500/30 rounded-lg p-5">
                  <h4 className="text-md font-semibold text-amber-300 mb-2">Pattern to Work With</h4>
                  <p className="text-slate-200 mb-2"><strong>{stripCitations(intelligentGuidance.recommendations.insightWork.pattern)}</strong></p>
                  <p className="text-slate-300 text-sm">{stripCitations(intelligentGuidance.recommendations.insightWork.approachSuggestion)}</p>
                </div>
              )}
            </div>

            {/* Reasoning */}
            <div className="bg-slate-800/40 border border-slate-700 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-slate-200 mb-4">How It All Connects</h3>
              <div className="space-y-3 text-sm">
                {intelligentGuidance.reasoning.whatINoticed.length > 0 && (
                  <div>
                    <p className="text-slate-400 font-medium mb-1">What I Noticed:</p>
                    <ul className="list-disc list-inside text-slate-300 space-y-1">
                      {intelligentGuidance.reasoning.whatINoticed.map((item, idx) => (
                        <li key={idx}>{stripCitations(item)}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {intelligentGuidance.reasoning.howItConnects.length > 0 && (
                  <div>
                    <p className="text-slate-400 font-medium mb-1">Connections:</p>
                    <ul className="list-disc list-inside text-slate-300 space-y-1">
                      {intelligentGuidance.reasoning.howItConnects.map((item, idx) => (
                        <li key={idx}>{stripCitations(item)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Cautions */}
            {intelligentGuidance.cautions && intelligentGuidance.cautions.length > 0 && (
              <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4">
                <h3 className="text-md font-semibold text-amber-300 mb-2 flex items-center gap-2">
                  <AlertTriangle size={18} /> Cautions
                </h3>
                <ul className="list-disc list-inside text-amber-200/90 text-sm space-y-1">
                  {intelligentGuidance.cautions.map((caution, idx) => (
                    <li key={idx}>{stripCitations(caution)}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-xs text-slate-500 text-center">
              Generated {new Date(intelligentGuidance.generatedAt).toLocaleString()} • Cached for 24 hours
            </p>
          </div>
        )}
      </section>

      <SectionDivider />

      {/* Adaptive Body Plan Recommendations Section */}
      {personalizationSummary && personalizationSummary.adjustmentDirectives && personalizationSummary.adjustmentDirectives.length > 0 && (
        <section className="bg-gradient-to-br from-green-900/20 to-teal-900/20 border border-green-700/50 rounded-lg p-6">
          <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-2 flex items-center gap-3">
            <TrendingUp className="text-green-400" /> Adaptive Body Plan Recommendations
          </h2>
          <p className="text-slate-400 mb-6">Based on your plan feedback, here are data-driven adjustments for your next plan:</p>

          <div className="space-y-4">
            {personalizationSummary.adjustmentDirectives.map((directive, idx) => (
              <div
                key={idx}
                className={`bg-slate-800/60 border rounded-lg p-5 ${directive.impact === 'high'
                  ? 'border-red-500/50 bg-red-900/10'
                  : directive.impact === 'medium'
                    ? 'border-amber-500/50 bg-amber-900/10'
                    : 'border-blue-500/50 bg-blue-900/10'
                  }`}
              >
                <div className="flex items-start gap-4">
                  <AlertTriangle
                    className={`mt-1 flex-shrink-0 ${directive.impact === 'high'
                      ? 'text-red-400'
                      : directive.impact === 'medium'
                        ? 'text-amber-400'
                        : 'text-blue-400'
                      }`}
                    size={24}
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-100 mb-2">
                      {directive.description}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed mb-3">
                      {directive.rationale}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-mono px-3 py-1 rounded ${directive.impact === 'high'
                        ? 'bg-red-500/20 text-red-300'
                        : directive.impact === 'medium'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-blue-500/20 text-blue-300'
                        }`}>
                        {directive.impact} impact
                      </span>
                      <span className="text-xs font-mono bg-slate-700/80 text-slate-300 px-3 py-1 rounded">
                        {directive.confidence}% confident
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-slate-800/40 border border-slate-700 rounded-lg p-4">
            <p className="text-sm text-slate-300">
              <strong className="text-slate-200">How it works:</strong> The app analyzes your daily feedback (intensity felt, energy levels, blockers)
              and automatically generates these personalized adjustments. They'll be incorporated into your next plan generation.
            </p>
          </div>
        </section>
      )}

      <SectionDivider />

      {/* Insight-Based Recommendations Section */}
      {pendingInsights.length > 0 && (
        <section className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-700/50 rounded-lg p-6">
          <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-2 flex items-center gap-3">
            <Lightbulb className="text-blue-400" /> Pattern-Based Recommendations
          </h2>
          <p className="text-slate-400 mb-6">Based on patterns detected in your recent sessions:</p>

          <VirtualizedInsightList
            items={pendingInsights}
            renderItem={(insight) => (
              <div key={insight.id} className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-5 mb-6">
                {/* Pattern Header */}
                <div className="mb-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-slate-100">{insight.mindToolName}</h3>
                    <span className="text-xs font-mono bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                      {insight.mindToolType}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 bg-slate-700/30 p-3 rounded border-l-2 border-blue-500">
                    {insight.detectedPattern}
                  </p>
                </div>

                {/* Recommended Practices */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Shadow Work (Reflection) */}
                  {insight.suggestedShadowWork.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase">Reflect (Shadow Work)</h4>
                      <div className="space-y-2">
                        {insight.suggestedShadowWork.map((sw, swIdx) => {
                          const practice = allPractices.find(p => p.id === sw.practiceId);
                          return practice ? (
                            <button
                              key={sw.practiceId}
                              onClick={() => handleAddPracticeToStack(practice)}
                              className="w-full text-left p-3 bg-slate-700/50 hover:bg-slate-700 rounded border border-slate-600/50 hover:border-blue-500/50 transition group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <p className="font-medium text-slate-200 group-hover:text-blue-300">{sw.practiceName}</p>
                                  <p className="text-xs text-slate-400 mt-1">{sw.rationale}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                  <TransparencyButton
                                    recommendationId={`insight-${insight.id}-shadow-${swIdx}`}
                                    practiceName={sw.practiceName}
                                    variant="icon"
                                    size="sm"
                                  />
                                  <ArrowRight size={16} className="text-slate-500 group-hover:text-blue-400" />
                                </div>
                              </div>
                            </button>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  {/* Next Steps (Action) */}
                  {insight.suggestedNextSteps.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase">Act (Next Steps)</h4>
                      <div className="space-y-2">
                        {insight.suggestedNextSteps.map((ns, nsIdx) => {
                          const practice = allPractices.find(p => p.id === ns.practiceId);
                          return practice ? (
                            <button
                              key={ns.practiceId}
                              onClick={() => handleAddPracticeToStack(practice)}
                              className="w-full text-left p-3 bg-slate-700/50 hover:bg-slate-700 rounded border border-slate-600/50 hover:border-green-500/50 transition group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <p className="font-medium text-slate-200 group-hover:text-green-300">{ns.practiceName}</p>
                                  <p className="text-xs text-slate-400 mt-1">{ns.rationale}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                  <TransparencyButton
                                    recommendationId={`insight-${insight.id}-next-${nsIdx}`}
                                    practiceName={ns.practiceName}
                                    variant="icon"
                                    size="sm"
                                  />
                                  <ArrowRight size={16} className="text-slate-500 group-hover:text-green-400" />
                                </div>
                              </div>
                            </button>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          />
        </section>
      )}

      {/* High-Impact Practices */}
      {highImpactPractices.length > 0 && (
        <section className="bg-slate-800/50 border border-slate-700/80 rounded-lg p-6">
          <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-4 flex items-center gap-3">
            <Sparkles className="text-accent" /> High-Impact Practices
          </h2>
          <p className="text-slate-400 mb-6">These practices address multiple patterns from your sessions:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {highImpactPractices.map((practice) => (
              <button
                key={practice.id}
                onClick={() => handleAddPracticeToStack(practice)}
                className="text-left p-4 bg-slate-700/50 hover:bg-slate-700 rounded-lg border border-slate-600/50 hover:border-accent/50 transition group"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-semibold text-slate-100 group-hover:text-accent">{practice.name}</h4>
                  <span className="text-xs font-mono bg-accent/20 text-accent px-2 py-1 rounded whitespace-nowrap">
                    {practice.patternCount} patterns
                  </span>
                </div>
                <p className="text-sm text-slate-400 line-clamp-2">{practice.description}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <SectionDivider />

      {/* Starter Stacks Section */}
      <section>
        <h2 className="text-3xl font-bold tracking-tight text-slate-100 mb-4">Starter Stacks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(starterStacks).map(stack => (
            <div key={stack.name} className="bg-slate-800/50 border border-slate-800 rounded-lg p-5 flex flex-col card-luminous-hover">
              <h3 className="text-xl font-bold font-mono text-slate-100">{stack.name}</h3>
              <p className="text-sm text-slate-400 mt-1">{stack.description}</p>
              <p className="text-xs text-slate-500 mt-2">Difficulty: {stack.difficulty}</p>
              <div className="mt-4 border-t border-slate-700/50 pt-3">
                <p className="text-sm font-semibold text-slate-300 mb-2">Includes:</p>
                <ul className="space-y-1">
                  {stack.practices.map(pId => (
                    <li key={pId} className="text-xs text-slate-400 flex items-center gap-2">
                      <CheckCircle size={14} className="text-green-500" /> {pId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => {
                  applyStarterStack(stack.practices);
                  addToast(`${stack.name} applied to your stack`, 'success');
                }}
                className="mt-5 bg-blue-600/80 hover:bg-blue-600 text-white text-sm font-bold py-2 px-4 rounded-lg transition shadow-lg shadow-blue-900/20"
              >
                Apply this Stack
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Cross-Modal Patterns Section Component
function CrossModalPatternsSection({
  integratedInsights,
  allPractices,
  onAddPractice,
}: {
  integratedInsights: IntegratedInsight[];
  allPractices: AllPractice[];
  onAddPractice: (practice: AllPractice) => void;
}) {
  // Detect cross-modal patterns from integrated insights
  const crossModalPatterns = useMemo(() => {
    if (integratedInsights.length === 0) return [];
    try {
      const sessions = integratedInsights.map((insight) => ({
        id: insight.id,
        date: insight.dateCreated,
        ...insight,
      })) as any[];
      return detectCrossModalPatterns(sessions);
    } catch (error) {
      console.error('[RecommendationsTab] Error detecting cross-modal patterns:', error);
      return [];
    }
  }, [integratedInsights]);

  if (crossModalPatterns.length === 0) {
    return null;
  }

  const modalityConfig = {
    shadow: { label: 'Shadow', color: 'bg-slate-700', textColor: 'text-slate-300' },
    body: { label: 'Body', color: 'bg-red-600', textColor: 'text-red-200' },
    mind: { label: 'Mind', color: 'bg-blue-600', textColor: 'text-blue-200' },
    spirit: { label: 'Spirit', color: 'bg-purple-600', textColor: 'text-purple-200' },
  };

  return (
    <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border border-emerald-500/50 rounded-lg p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Zap className="text-emerald-400" size={20} />
        <h3 className="text-lg font-semibold text-slate-100">Cross-Modal Patterns</h3>
      </div>

      <p className="text-slate-300 text-sm">
        Multi-dimensional patterns showing how shadow themes surface across your practice:
      </p>

      <div className="space-y-3">
        {crossModalPatterns.map((pattern) => {
          const practices = findComplementaryPractices(pattern);
          const modalitiesInvolved: Array<'shadow' | 'body' | 'mind' | 'spirit'> = [];
          if (pattern.shadowTheme) modalitiesInvolved.push('shadow');
          if (pattern.somaticPattern) modalitiesInvolved.push('body');
          if (pattern.mindPattern) modalitiesInvolved.push('mind');
          if (pattern.spiritPattern) modalitiesInvolved.push('spirit');

          return (
            <div
              key={pattern.id}
              className="bg-slate-800/40 border border-emerald-500/30 rounded-lg p-4 hover:border-emerald-400/50 transition-all"
            >
              {/* Pattern Header */}
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-slate-100">
                  {pattern.shadowTheme ? `${pattern.shadowTheme.charAt(0).toUpperCase() + pattern.shadowTheme.slice(1)}` : 'Multi-Dimensional Pattern'}
                </h4>
                <span className="text-xs font-mono px-2 py-1 rounded bg-emerald-500/20 text-emerald-300">
                  {Math.round(pattern.strength * 100)}% strength
                </span>
              </div>

              {/* Pattern Description */}
              <p className="text-sm text-slate-300 mb-3">
                {pattern.shadowTheme && `Shadow: ${pattern.shadowTheme}`}
                {pattern.somaticPattern && ` • Body: ${pattern.somaticPattern}`}
                {pattern.mindPattern && ` • Mind: ${pattern.mindPattern}`}
                {pattern.spiritPattern && ` • Spirit: ${pattern.spiritPattern}`}
              </p>

              {/* Modalities Involved */}
              <div className="flex flex-wrap gap-2 mb-3">
                {modalitiesInvolved.map((modality) => {
                  const config = modalityConfig[modality];
                  return (
                    <span
                      key={modality}
                      className={`text-xs font-medium px-2 py-1 rounded ${config.color} ${config.textColor}`}
                    >
                      {config.label}
                    </span>
                  );
                })}
              </div>

              {/* Recommended Practices */}
              {(practices.shadow.length > 0 || practices.nextSteps.length > 0) && (
                <div className="space-y-2 border-t border-slate-700/50 pt-3">
                  <p className="text-xs text-slate-400 font-semibold">Complementary Practices:</p>
                  <div className="space-y-1">
                    {practices.shadow.map((rec, idx) => {
                      const practice = allPractices.find((p) => p.id === rec.practiceId);
                      return practice ? (
                        <button
                          key={`shadow-${idx}`}
                          onClick={() => onAddPractice(practice)}
                          className="w-full text-left text-xs p-2 bg-slate-700/30 hover:bg-slate-700/50 rounded border border-slate-600/30 hover:border-emerald-500/50 transition"
                        >
                          <span className="font-medium text-slate-200 hover:text-emerald-300">
                            {rec.practiceName}
                          </span>
                          <span className="text-slate-400 ml-1">- {rec.rationale}</span>
                        </button>
                      ) : null;
                    })}
                    {practices.nextSteps.map((rec, idx) => {
                      const practice = allPractices.find((p) => p.id === rec.practiceId);
                      return practice ? (
                        <button
                          key={`next-${idx}`}
                          onClick={() => onAddPractice(practice)}
                          className="w-full text-left text-xs p-2 bg-slate-700/30 hover:bg-slate-700/50 rounded border border-slate-600/30 hover:border-emerald-500/50 transition"
                        >
                          <span className="font-medium text-slate-200 hover:text-emerald-300">
                            {rec.practiceName}
                          </span>
                          <span className="text-slate-400 ml-1">- {rec.rationale}</span>
                        </button>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}