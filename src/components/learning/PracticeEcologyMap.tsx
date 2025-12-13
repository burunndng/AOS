import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Grid3x3,
  Layers,
  Sprout,
  TrendingUp,
} from 'lucide-react';

import {
  ecologyQuadrants,
  practiceEcologyPractices,
  practiceEcologyRecipes,
  type EcologyTimeHorizon,
  type PracticeEcologyPractice,
  type QuadrantId,
} from './practiceEcology/practiceEcologyData';
import { PracticeEcologyHeatmap } from './practiceEcology/PracticeEcologyHeatmap';
import { PracticeDetailPanel } from './practiceEcology/PracticeDetailPanel';
import { EcologyLegend } from './practiceEcology/EcologyLegend';

interface CollapsiblePanelProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  title,
  subtitle,
  icon,
  color,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <div
      className={`rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
        isOpen ? `${color} border-opacity-50` : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      <button
        onClick={onToggle}
        className={`w-full px-6 py-5 flex items-center justify-between transition-all duration-300 ${
          isOpen
            ? 'bg-gradient-to-r from-slate-900/60 to-slate-900/40'
            : 'bg-slate-900/40 hover:bg-slate-800/60'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg ${isOpen ? 'bg-white/10' : 'bg-slate-800/50'}`}>{icon}</div>
          <div className="text-left">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
          </div>
        </div>
        <ChevronDown
          size={24}
          className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        className={`transition-all duration-500 ease-in-out ${
          isOpen ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
        }`}
      >
        <div className="p-8 bg-slate-950/50">{children}</div>
      </div>
    </div>
  );
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const getIntensity = (practice: PracticeEcologyPractice, quadrantId: QuadrantId, horizon: EcologyTimeHorizon) => {
  const effect = practice.effects[quadrantId];
  return horizon === 'shortTerm' ? effect.shortTerm : effect.longTerm;
};

const aggregateFootprint = (
  practiceIds: string[],
  practiceById: Record<string, PracticeEcologyPractice>,
  horizon: EcologyTimeHorizon
): Record<QuadrantId, number> => {
  const totals: Record<QuadrantId, number> = { I: 0, WE: 0, IT: 0, ITS: 0 };
  const included = practiceIds.map((id) => practiceById[id]).filter(Boolean);

  if (included.length === 0) return totals;

  for (const practice of included) {
    for (const q of ecologyQuadrants) {
      totals[q.id] += getIntensity(practice, q.id, horizon);
    }
  }

  for (const q of ecologyQuadrants) {
    totals[q.id] = clamp(Math.round(totals[q.id] / included.length), 0, 5);
  }

  return totals;
};

const FootprintMiniMap = ({ footprint }: { footprint: Record<QuadrantId, number> }) => {
  return (
    <div className="grid grid-cols-4 gap-2">
      {ecologyQuadrants.map((q) => {
        const intensity = footprint[q.id];
        const opacity = intensity === 0 ? 0 : 0.12 + (intensity / 5) * 0.78;
        return (
          <div
            key={q.id}
            className="relative rounded-lg border border-slate-800 bg-slate-900/30 overflow-hidden py-3"
            aria-label={`Recipe footprint ${q.label}: ${intensity} of 5`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${q.gradient}`} style={{ opacity }} />
            <div className="relative flex flex-col items-center justify-center">
              <div className="text-[10px] font-black text-slate-200">{q.label}</div>
              <div className="text-xs font-mono text-slate-100/90">{intensity}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default function PracticeEcologyMap() {
  const practiceById = useMemo(
    () =>
      Object.fromEntries(practiceEcologyPractices.map((p) => [p.id, p])) as Record<
        string,
        PracticeEcologyPractice
      >,
    []
  );

  const defaultPractice = practiceEcologyPractices[0];

  const [openPanels, setOpenPanels] = useState<Set<string>>(new Set(['orientation', 'heatmap']));
  const [timeHorizon, setTimeHorizon] = useState<EcologyTimeHorizon>('longTerm');
  const [selectedPracticeId, setSelectedPracticeId] = useState<string>(defaultPractice?.id ?? 'meditation');
  const [selectedQuadrantId, setSelectedQuadrantId] = useState<QuadrantId>(
    defaultPractice?.primaryQuadrant ?? 'I'
  );

  const selectedPractice = practiceById[selectedPracticeId] ?? defaultPractice;

  const togglePanel = (id: string) => {
    setOpenPanels((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectCell = (practiceId: string, quadrantId: QuadrantId) => {
    setSelectedPracticeId(practiceId);
    setSelectedQuadrantId(quadrantId);
  };

  const handleSelectPractice = (practiceId: string, preferredQuadrant?: QuadrantId) => {
    const practice = practiceById[practiceId];
    if (!practice) return;
    setSelectedPracticeId(practiceId);
    setSelectedQuadrantId(preferredQuadrant ?? practice.primaryQuadrant);
    setOpenPanels((prev) => new Set([...prev, 'heatmap']));
  };

  const intensityRanking = useMemo(() => {
    if (!selectedPractice) return [];
    return ecologyQuadrants
      .map((q) => ({
        quadrant: q,
        intensity: getIntensity(selectedPractice, q.id, timeHorizon),
      }))
      .sort((a, b) => b.intensity - a.intensity);
  }, [selectedPractice, timeHorizon]);

  const primary = intensityRanking[0];
  const secondary = intensityRanking.slice(1, 3);

  const sections = [
    {
      id: 'orientation',
      title: 'Practice Ecology',
      subtitle: 'How practices ripple across AQAL quadrants over time',
      icon: <Sprout size={20} className="text-emerald-400" />,
      color: 'border-emerald-500',
      component: (
        <div className="space-y-8">
          <div className="prose prose-invert max-w-none">
            <p className="text-lg text-slate-300 leading-relaxed">
              A practice is never “just” one thing. Strength training changes your body—but also your confidence, your
              relationships, and your capacity to show up inside systems. Meditation changes your inner world—but also how
              you communicate, lead, and recover.
            </p>
            <p className="text-slate-400 leading-relaxed">
              <strong>Practice ecology</strong> treats your stack like an ecosystem: interventions have primary effects,
              secondary effects, and time-delayed propagation. The goal is not perfection. It’s to reduce blind spots and
              build a stack whose benefits compound.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {ecologyQuadrants.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-800 bg-slate-900/30 p-5 overflow-hidden relative"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${q.gradient}`} style={{ opacity: 0.12 }} />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-black text-white">{q.label}</div>
                      <div className="text-xs text-slate-300 font-semibold">{q.name}</div>
                    </div>
                    <div className="text-[11px] text-slate-500">AQAL quadrant</div>
                  </div>
                  <p className="text-sm text-slate-400 mt-3 leading-relaxed">{q.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-900/20 via-slate-900/30 to-fuchsia-900/20 p-6">
            <h3 className="text-lg font-bold text-slate-200">How to use this map</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>• Start with a practice you already do.</li>
              <li>• Inspect its <strong>cross-quadrant</strong> effects (where it helps, where it doesn’t).</li>
              <li>• Add complements from the “missing” quadrants until the footprint feels balanced.</li>
              <li>• Use short-term vs long-term views to predict what will take time to compound.</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'heatmap',
      title: 'Practice × Quadrant Heatmap',
      subtitle: 'Click any cell to explore effects and complements',
      icon: <Grid3x3 size={20} className="text-cyan-400" />,
      color: 'border-cyan-500',
      component: (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Choose horizon</h3>
              <p className="text-sm text-slate-400">
                Short-term shows immediate subjective/behavioral changes. Long-term shows compounding ripple effects.
              </p>
            </div>

            <div
              className="inline-flex rounded-xl border border-slate-800 bg-slate-900/40 p-1"
              role="radiogroup"
              aria-label="Heatmap time horizon"
            >
              {(
                [
                  { id: 'shortTerm', label: 'Short-term' },
                  { id: 'longTerm', label: 'Long-term' },
                ] as const
              ).map((opt) => {
                const active = timeHorizon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTimeHorizon(opt.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/60 ${
                      active
                        ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/40'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <EcologyLegend />

          <div className="grid lg:grid-cols-5 gap-6 items-start">
            <div className="lg:col-span-3">
              <PracticeEcologyHeatmap
                practices={practiceEcologyPractices}
                quadrants={ecologyQuadrants}
                timeHorizon={timeHorizon}
                selectedPracticeId={selectedPracticeId}
                selectedQuadrantId={selectedQuadrantId}
                onSelectCell={handleSelectCell}
              />
            </div>

            <div className="lg:col-span-2">
              {selectedPractice ? (
                <PracticeDetailPanel
                  practice={selectedPractice}
                  quadrants={ecologyQuadrants}
                  selectedQuadrantId={selectedQuadrantId}
                  practiceById={practiceById}
                  onSelectPractice={handleSelectPractice}
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/30 p-6 text-center text-slate-400">
                  Select a practice cell to see details.
                </div>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'dynamics',
      title: 'Cross-Quadrant Dynamics',
      subtitle: 'Direct effects, secondary effects, and propagation pathways',
      icon: <TrendingUp size={20} className="text-violet-400" />,
      color: 'border-violet-500',
      component: (
        <div className="space-y-6">
          {selectedPractice ? (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-6">
                  <h3 className="text-lg font-bold text-white">Strongest quadrants ({timeHorizon === 'shortTerm' ? 'short' : 'long'}-term)</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    For <span className="font-semibold text-slate-200">{selectedPractice.name}</span>, these are the most
                    noticeable leverage points.
                  </p>

                  <div className="mt-4 space-y-3">
                    {primary && (
                      <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                        <div className="text-xs text-slate-500">Primary</div>
                        <div className="flex items-center justify-between mt-1">
                          <div className="font-bold text-white">
                            {primary.quadrant.label} — {primary.quadrant.name}
                          </div>
                          <div className="font-mono text-slate-300">{primary.intensity}/5</div>
                        </div>
                        <div className="text-xs text-slate-400 mt-2">
                          {selectedPractice.effects[primary.quadrant.id].summary}
                        </div>
                      </div>
                    )}

                    {secondary.length > 0 && (
                      <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                        <div className="text-xs text-slate-500">Secondary</div>
                        <div className="mt-2 space-y-2">
                          {secondary.map((entry) => (
                            <div key={entry.quadrant.id} className="flex items-center justify-between">
                              <div className="text-sm text-slate-200">
                                {entry.quadrant.label} — {entry.quadrant.name}
                              </div>
                              <div className="text-xs font-mono text-slate-300">{entry.intensity}/5</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-6">
                  <h3 className="text-lg font-bold text-white">Propagation pathways</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Typical “how it spreads” patterns. (These are heuristics—your context matters.)
                  </p>

                  <div className="mt-4 space-y-3">
                    {selectedPractice.propagation.map((edge) => {
                      const from = ecologyQuadrants.find((q) => q.id === edge.from);
                      const to = ecologyQuadrants.find((q) => q.id === edge.to);
                      return (
                        <div
                          key={`${edge.from}-${edge.to}`}
                          className="rounded-lg border border-slate-800 bg-slate-950/40 p-4"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2 text-sm text-slate-200">
                              <span className="font-black">{from?.label}</span>
                              <ArrowRight size={16} className="text-slate-500" />
                              <span className="font-black">{to?.label}</span>
                            </div>
                            <div className="text-xs font-mono text-slate-400">Strength {edge.strength}/3</div>
                          </div>
                          <div className="mt-2 text-xs text-slate-400 leading-snug">{edge.note}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-900/20 via-slate-900/30 to-rose-900/20 p-6">
                <h3 className="text-lg font-bold text-slate-200">A common ecology pattern</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  <strong>IT → I → WE → ITS</strong> is a classic sequence: regulate the body (IT), which stabilizes your
                  inner world (I), which makes connection and repair easier (WE), which then becomes durable inside teams
                  and systems (ITS). Other practices reverse the flow (e.g., ITS work can force new IT habits).
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-700 p-6 text-slate-400">
              Select a practice to see cross-quadrant dynamics.
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'recipes',
      title: 'Practice Ecology Recipes',
      subtitle: 'Example stacks and their “ecology footprints”',
      icon: <Layers size={20} className="text-amber-400" />,
      color: 'border-amber-500',
      component: (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">Pre-built stacks</h3>
              <p className="text-sm text-slate-400">
                Each recipe is a coherent ecology: practices from different quadrants supporting each other.
              </p>
            </div>
            <div className="text-xs text-slate-500">
              Footprints currently shown as <span className="font-mono">{timeHorizon === 'shortTerm' ? 'shortTerm' : 'longTerm'}</span> averages.
            </div>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {practiceEcologyRecipes.map((recipe) => {
              const footprint = aggregateFootprint(recipe.practiceIds, practiceById, timeHorizon);
              const practices = recipe.practiceIds.map((id) => practiceById[id]).filter(Boolean);

              return (
                <div
                  key={recipe.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/40 p-6 hover:border-slate-700 transition-colors"
                >
                  <h4 className="text-lg font-bold text-white">{recipe.name}</h4>
                  <div className="text-sm text-slate-300 mt-1">{recipe.intention}</div>
                  <p className="text-xs text-slate-500 mt-3 leading-relaxed">{recipe.description}</p>

                  <div className="mt-5">
                    <div className="text-xs font-semibold text-slate-300 mb-2">Footprint</div>
                    <FootprintMiniMap footprint={footprint} />
                  </div>

                  <div className="mt-5">
                    <div className="text-xs font-semibold text-slate-300 mb-2">Included practices</div>
                    <div className="flex flex-wrap gap-2">
                      {practices.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPractice(p.id, p.primaryQuadrant)}
                          className="text-[11px] px-2.5 py-1.5 rounded-full bg-slate-800/70 border border-slate-700/60 text-slate-200 hover:bg-slate-700/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const first = practices[0];
                      if (first) handleSelectPractice(first.id, first.primaryQuadrant);
                    }}
                    className="mt-6 w-full rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 py-2.5 text-sm font-semibold hover:bg-indigo-500/20 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                  >
                    Open in heatmap
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white p-8">
      <div className="max-w-7xl mx-auto space-y-4">
        {sections.map((section) => (
          <CollapsiblePanel
            key={section.id}
            title={section.title}
            subtitle={section.subtitle}
            icon={section.icon}
            color={section.color}
            isOpen={openPanels.has(section.id)}
            onToggle={() => togglePanel(section.id)}
          >
            {section.component}
          </CollapsiblePanel>
        ))}
      </div>
    </div>
  );
}
