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
  accentGlow?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  title,
  subtitle,
  icon,
  color,
  accentGlow,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <div className="relative group">
      <div
        className={`pointer-events-none absolute inset-0 rounded-[36px] bg-gradient-to-br ${
          accentGlow ?? 'from-emerald-500/30 via-transparent to-transparent'
        } blur-3xl transition-opacity duration-500`}
        style={{ opacity: isOpen ? 0.75 : 0.35 }}
        aria-hidden
      />
      <div
        className={`relative rounded-[36px] border-2 transition-all duration-500 backdrop-blur bg-slate-950/60 ${
          isOpen
            ? `${color} border-opacity-70 shadow-[0_40px_80px_rgba(2,6,23,0.55)]`
            : 'border-white/5 hover:border-white/10'
        }`}
      >
        <button
          onClick={onToggle}
          className={`w-full px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-left transition-colors ${
            isOpen ? 'bg-white/5' : 'bg-transparent hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-5">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-inner shadow-black/30 ${
                isOpen ? 'border-white/15 bg-white/10 text-white' : 'border-white/5 bg-white/5 text-slate-200'
              }`}
            >
              {icon}
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.4em] text-emerald-200/80">{subtitle}</p>
              <h2 className="text-2xl font-semibold text-white mt-1">{title}</h2>
            </div>
          </div>
          <ChevronDown
            size={24}
            className={`text-emerald-100/70 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <div
          className={`transition-all duration-500 ease-in-out ${
            isOpen ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
          }`}
        >
          <div className="p-8 bg-gradient-to-b from-slate-950/50 to-[#04100b]/80">{children}</div>
        </div>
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
  const selectedQuadrant = ecologyQuadrants.find((q) => q.id === selectedQuadrantId);
  const horizonMeta =
    timeHorizon === 'shortTerm'
      ? {
          label: 'Short-term weather',
          note: 'Days to weeks: nervous-system shifts and immediate behaviors.',
        }
      : {
          label: 'Long-term climate',
          note: 'Months to seasons: trait consolidation and systems impact.',
        };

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
      title: 'Practice Ecology Orientation',
      subtitle: 'Living system overview',
      icon: <Sprout size={20} className="text-emerald-300" />,
      color: 'border-emerald-400',
      accentGlow: 'from-emerald-500/30 via-lime-400/15 to-transparent',
      component: (
        <div className="space-y-8">
          <div className="relative overflow-hidden rounded-[36px] border border-emerald-900/50 bg-gradient-to-br from-[#041309] via-[#03140d] to-[#06201a] p-8 shadow-[0_25px_60px_rgba(2,10,6,0.65)]">
            <div
              className="pointer-events-none absolute inset-0 opacity-50"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 15% 15%, rgba(16,185,129,0.25), transparent 60%), radial-gradient(circle at 80% 0%, rgba(45,212,191,0.2), transparent 55%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
                backgroundSize: 'auto, auto, 160px 160px, 160px 160px',
              }}
              aria-hidden
            />
            <div className="relative space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-[11px] uppercase tracking-[0.4em] text-emerald-100">
                Living map briefing
              </div>
              <p className="text-3xl font-semibold text-white leading-snug">
                Practice ecology treats your ILP stack like a watershed—each practice is a species altering the terrain.
              </p>
              <p className="text-emerald-100/80 text-base leading-relaxed">
                Every intervention has a root quadrant, secondary ripples, and propagation delays. The aim is resilience: fewer blind spots and more mutualism between modalities.
              </p>
              <div className="grid gap-4 sm:grid-cols-3 text-sm text-emerald-100/80">
                {[
                  { label: 'Roots', copy: 'Where change germinates first (primary quadrant + short-term score).' },
                  { label: 'Canopy', copy: 'Long-term shade/support that alters relationships and systems.' },
                  { label: 'Mycelium', copy: 'Propagation pathways that transport benefits (or costs) elsewhere.' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.35em] text-emerald-200/80">{item.label}</p>
                    <p className="mt-2 leading-relaxed">{item.copy}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {ecologyQuadrants.map((q) => (
              <div
                key={q.id}
                className="relative overflow-hidden rounded-[28px] border border-emerald-900/40 bg-slate-950/50 p-5 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${q.gradient} opacity-30`} aria-hidden />
                <div className="relative space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.4em] text-emerald-100/70">AQAL quadrant</span>
                    <span className="text-[11px] font-semibold text-emerald-50">{q.name}</span>
                  </div>
                  <div className="text-4xl font-black text-white">{q.label}</div>
                  <p className="text-sm text-emerald-50/85 leading-relaxed">{q.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[28px] border border-emerald-900/40 bg-emerald-500/5 p-6">
            <h3 className="text-lg font-semibold text-white">How to read the terrain</h3>
            <ul className="mt-4 space-y-2 text-sm text-emerald-100/85">
              <li>• Trace a practice you already tend and notice its dominant quadrant (your root system).</li>
              <li>• Scan for dry riverbeds—quadrants with low scores—and invite complement practices from there.</li>
              <li>• Toggle weather vs climate to see what shifts quickly versus what requires seasons of tending.</li>
              <li>• Follow propagation arrows to anticipate ripple routes before they hit relationships or systems.</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'heatmap',
      title: 'Ecology Heat Grid',
      subtitle: 'Heat grid & ripple tracing',
      icon: <Grid3x3 size={20} className="text-cyan-300" />,
      color: 'border-cyan-400',
      accentGlow: 'from-cyan-400/30 via-emerald-400/15 to-transparent',
      component: (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-white">Choose horizon</h3>
              <p className="text-sm text-emerald-100/75">
                Weather (short-term) shows immediate sensations; climate (long-term) shows structural change.
              </p>
            </div>

            <div
              className="inline-flex rounded-2xl border border-emerald-900/40 bg-slate-950/40 p-1"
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
                    className={`px-3 py-2 rounded-xl border text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60 ${
                      active
                        ? 'border-emerald-300/40 bg-emerald-500/20 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                        : 'border-transparent text-emerald-100/70 hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <EcologyLegend />
            <div className="relative rounded-[28px] border border-emerald-900/40 bg-gradient-to-br from-emerald-950/70 via-emerald-900/20 to-cyan-950/30 p-5 overflow-hidden">
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 0%, rgba(6,182,212,0.25), transparent 55%), radial-gradient(circle at 80% 30%, rgba(16,185,129,0.2), transparent 55%)',
                }}
                aria-hidden
              />
              <div className="relative space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.35em] text-emerald-200/80">Current trace</p>
                    <h4 className="text-xl font-semibold text-white">{selectedPractice?.name ?? 'Select a practice'}</h4>
                  </div>
                  <div className="text-right text-xs text-emerald-100/80">
                    <p>
                      Primary root:{' '}
                      <span className="font-mono text-emerald-50">{selectedPractice?.primaryQuadrant ?? '—'}</span>
                    </p>
                    <p>
                      Focus lane:{' '}
                      <span className="font-semibold">{selectedQuadrant?.label ?? '—'}</span>
                    </p>
                  </div>
                </div>
                <p className="text-sm text-emerald-100/80">
                  {selectedPractice && selectedQuadrant
                    ? `Watching how ${selectedPractice.name} propagates from ${selectedQuadrant.label} into the rest of the stack.`
                    : 'Select a practice cell to see how it ripples across the grid.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-emerald-300/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                    {horizonMeta.label}
                  </span>
                  {selectedQuadrant && (
                    <span className="rounded-full border border-emerald-300/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                      {selectedQuadrant.name}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-emerald-100/70">{horizonMeta.note}</p>
              </div>
            </div>
          </div>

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
                <div className="rounded-[28px] border border-dashed border-emerald-900/40 bg-slate-950/40 p-6 text-center text-emerald-100/70">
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
      subtitle: 'Propagation patterns & leverage arcs',
      icon: <TrendingUp size={20} className="text-violet-300" />,
      color: 'border-violet-400',
      accentGlow: 'from-violet-500/30 via-teal-500/10 to-transparent',
      component: (
        <div className="space-y-6">
          {selectedPractice ? (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-[28px] border border-emerald-900/40 bg-slate-950/50 p-6">
                  <h3 className="text-lg font-semibold text-white">
                    Strongest quadrants ({timeHorizon === 'shortTerm' ? 'short' : 'long'}-term)
                  </h3>
                  <p className="text-sm text-emerald-100/75 mt-1">
                    {selectedPractice.name} expresses most powerfully here. Use it like a keystone species.
                  </p>

                  <div className="mt-4 space-y-3">
                    {primary && (
                      <div className="rounded-2xl border border-emerald-900/40 bg-slate-950/70 p-4">
                        <div className="text-xs uppercase tracking-[0.35em] text-emerald-200/70">Primary</div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="font-bold text-white">
                            {primary.quadrant.label} — {primary.quadrant.name}
                          </div>
                          <div className="font-mono text-emerald-100/80">{primary.intensity}/5</div>
                        </div>
                        <div className="text-xs text-emerald-100/70 mt-2">
                          {selectedPractice.effects[primary.quadrant.id].summary}
                        </div>
                      </div>
                    )}

                    {secondary.length > 0 && (
                      <div className="rounded-2xl border border-emerald-900/40 bg-slate-950/70 p-4">
                        <div className="text-xs uppercase tracking-[0.35em] text-emerald-200/70">Secondary</div>
                        <div className="mt-3 space-y-2">
                          {secondary.map((entry) => (
                            <div key={entry.quadrant.id} className="flex items-center justify-between">
                              <div className="text-sm text-emerald-100">
                                {entry.quadrant.label} — {entry.quadrant.name}
                              </div>
                              <div className="text-xs font-mono text-emerald-200/80">{entry.intensity}/5</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-[28px] border border-emerald-900/40 bg-slate-950/50 p-6">
                  <h3 className="text-lg font-semibold text-white">Propagation pathways</h3>
                  <p className="text-sm text-emerald-100/75 mt-1">
                    Heuristics for how the energy tends to migrate. Follow the arrows to anticipate ripple effects.
                  </p>

                  <div className="mt-4 space-y-3">
                    {selectedPractice.propagation.map((edge) => {
                      const from = ecologyQuadrants.find((q) => q.id === edge.from);
                      const to = ecologyQuadrants.find((q) => q.id === edge.to);
                      return (
                        <div
                          key={`${edge.from}-${edge.to}`}
                          className="rounded-2xl border border-emerald-900/40 bg-gradient-to-r from-slate-950/70 to-slate-950/40 p-4"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2 text-sm text-emerald-100">
                              <span className="font-black">{from?.label}</span>
                              <ArrowRight size={16} className="text-emerald-200/80" />
                              <span className="font-black">{to?.label}</span>
                            </div>
                            <div className="text-xs font-mono text-emerald-200/70">Strength {edge.strength}/3</div>
                          </div>
                          <div className="mt-2 text-xs text-emerald-100/70 leading-snug">{edge.note}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-amber-500/30 bg-gradient-to-r from-amber-900/25 via-[#1b1106] to-rose-900/20 p-6">
                <h3 className="text-lg font-semibold text-amber-100">Common regeneration arc</h3>
                <p className="text-sm text-amber-50/80 mt-2 leading-relaxed">
                  <strong>IT → I → WE → ITS</strong> is a classic succession: regulate the body (IT), which stabilizes the inner world (I), which softens relationships (WE), which then scales into teams and systems (ITS). Some stacks invert it—systems pressure (ITS) can force new IT habits. Use the pattern to plan recovery.
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-[28px] border border-dashed border-emerald-900/40 p-6 text-emerald-100/70">
              Select a practice to see cross-quadrant dynamics.
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'recipes',
      title: 'Practice Ecology Recipes',
      subtitle: 'Example stacks & ecology footprints',
      icon: <Layers size={20} className="text-amber-300" />,
      color: 'border-amber-400',
      accentGlow: 'from-amber-400/35 via-emerald-500/15 to-transparent',
      component: (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">Pre-built stacks</h3>
              <p className="text-sm text-emerald-100/80">
                Each recipe is a tiny ecology: diverse quadrants supporting one intention.
              </p>
            </div>
            <div className="text-xs text-emerald-200/70">
              Footprints shown as <span className="font-mono">{timeHorizon === 'shortTerm' ? 'shortTerm' : 'longTerm'}</span>{' '}
              averages.
            </div>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {practiceEcologyRecipes.map((recipe) => {
              const footprint = aggregateFootprint(recipe.practiceIds, practiceById, timeHorizon);
              const practices = recipe.practiceIds.map((id) => practiceById[id]).filter(Boolean);

              return (
                <div
                  key={recipe.id}
                  className="rounded-[28px] border border-emerald-900/40 bg-slate-950/50 p-6 transition-transform duration-300 hover:-translate-y-1"
                >
                  <h4 className="text-lg font-semibold text-white">{recipe.name}</h4>
                  <div className="text-sm text-emerald-100/80 mt-1">{recipe.intention}</div>
                  <p className="text-xs text-emerald-100/70 mt-3 leading-relaxed">{recipe.description}</p>

                  <div className="mt-5">
                    <div className="text-xs font-semibold text-emerald-100 mb-2">Footprint</div>
                    <FootprintMiniMap footprint={footprint} />
                  </div>

                  <div className="mt-5">
                    <div className="text-xs font-semibold text-emerald-100 mb-2">Included practices</div>
                    <div className="flex flex-wrap gap-2">
                      {practices.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPractice(p.id, p.primaryQuadrant)}
                          className="text-[11px] px-2.5 py-1.5 rounded-full border border-emerald-300/40 bg-emerald-500/10 text-emerald-50 hover:border-emerald-300/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60"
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
                    className="mt-6 w-full rounded-2xl bg-emerald-500/15 border border-emerald-300/40 text-emerald-100 py-2.5 text-sm font-semibold hover:bg-emerald-500/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60"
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
    <div className="relative min-h-screen bg-[#030906] text-white px-4 py-10 sm:px-6 lg:px-10 overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.15),_transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(6,182,212,0.12),_transparent_55%)]" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        aria-hidden
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '140px 140px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        <header className="space-y-3 text-center md:text-left">
          <p className="text-[11px] uppercase tracking-[0.4em] text-emerald-200">Learning • Practice Ecology</p>
          <h1 className="text-4xl font-semibold text-white">Practice Ecology Lab</h1>
          <p className="text-base text-emerald-100/80 max-w-3xl">
            Map the living system behind your stack—trace where each practice roots, how it ripples, and which companions keep the ecosystem resilient.
          </p>
        </header>

        {sections.map((section) => (
          <CollapsiblePanel
            key={section.id}
            title={section.title}
            subtitle={section.subtitle}
            icon={section.icon}
            color={section.color}
            accentGlow={section.accentGlow}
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
