import React from 'react';
import { Leaf, Share2 } from 'lucide-react';

import type {
  EcologyQuadrant,
  PracticeEcologyPractice,
  QuadrantId,
} from './practiceEcologyData';

interface PracticeDetailPanelProps {
  practice: PracticeEcologyPractice;
  quadrants: EcologyQuadrant[];
  selectedQuadrantId: QuadrantId;
  practiceById: Record<string, PracticeEcologyPractice>;
  onSelectPractice: (practiceId: string, preferredQuadrant?: QuadrantId) => void;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const EffectPill = ({
  label,
  value,
  max = 5,
}: {
  label: string;
  value: number;
  max?: number;
}) => {
  const pct = clamp((value / max) * 100, 0, 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] text-emerald-100/70">
        <span>{label}</span>
        <span className="font-mono text-emerald-50/80">{value}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-900/70 border border-emerald-900/40 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const PracticeDetailPanel: React.FC<PracticeDetailPanelProps> = ({
  practice,
  quadrants,
  selectedQuadrantId,
  practiceById,
  onSelectPractice,
}) => {
  const primaryQuadrant = quadrants.find((q) => q.id === practice.primaryQuadrant);

  return (
    <section
      className="relative rounded-[28px] border border-emerald-900/50 bg-gradient-to-b from-slate-950/80 via-emerald-950/35 to-slate-950/70 p-6 shadow-[0_25px_55px_rgba(2,6,23,0.6)]"
      aria-label="Selected practice details"
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px] opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(circle at 10% 20%, rgba(34,197,94,0.15), transparent 50%), radial-gradient(circle at 90% 0%, rgba(16,185,129,0.12), transparent 45%)',
        }}
        aria-hidden
      />
      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.4em] text-emerald-200">
          <Leaf size={14} className="text-emerald-300" />
          Ecology profile
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-semibold text-white">{practice.name}</h3>
            <p className="text-sm text-emerald-100/80 mt-1">
              Track how this practice feeds the canopy, undergrowth, and mycelial network of your ILP stack.
            </p>
          </div>
          {primaryQuadrant && (
            <div className="rounded-full border border-emerald-300/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-100 uppercase tracking-[0.3em]">
              Primary canopy • {primaryQuadrant.label}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {practice.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-3 py-1 rounded-full border border-emerald-900/40 bg-emerald-500/10 text-emerald-50/90"
            >
              {tag}
            </span>
          ))}
        </div>

        <p className="text-sm text-slate-200 leading-relaxed mt-4">{practice.description}</p>

        <div className="mt-6">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-emerald-200/70">
            <span>Quadrant ripple readout</span>
            <span className="text-emerald-100/70">Tap a lane to focus</span>
          </div>

          <div className="mt-3 grid gap-3">
            {quadrants.map((quadrant) => {
              const effect = practice.effects[quadrant.id];
              const isActive = quadrant.id === selectedQuadrantId;
              const opacity = effect.longTerm === 0 ? 0 : 0.12 + (effect.longTerm / 5) * 0.75;

              return (
                <button
                  key={quadrant.id}
                  type="button"
                  className={`relative text-left rounded-2xl border transition-all duration-200 overflow-hidden p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60 ${
                    isActive
                      ? 'border-emerald-300/60 shadow-[0_0_25px_rgba(16,185,129,0.35)] -translate-y-0.5'
                      : 'border-white/10 hover:border-emerald-400/40'
                  }`}
                  onClick={() => onSelectPractice(practice.id, quadrant.id)}
                  aria-label={`Select ${practice.name}, quadrant ${quadrant.label}`}
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${quadrant.gradient}`}
                    style={{ opacity }}
                  />
                  <div className="relative">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-white">{quadrant.label}</div>
                        <div className="text-[11px] text-emerald-50/80">{quadrant.name}</div>
                      </div>
                      <div className="text-[11px] font-mono text-emerald-50/90">
                        {effect.shortTerm}/{effect.longTerm}
                      </div>
                    </div>

                    <p className="text-xs text-emerald-50/90 mt-2 leading-snug">{effect.summary}</p>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <EffectPill label="Short" value={effect.shortTerm} />
                      <EffectPill label="Long" value={effect.longTerm} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
            <h4 className="text-sm font-semibold text-emerald-200">Friction signals</h4>
            <p className="text-xs text-emerald-100/70 mt-1">Common turbulence to watch for as the ecology rebalances.</p>
            <ul className="mt-3 space-y-1 text-xs text-emerald-50/80">
              {practice.typicalSideEffects.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-900/40 bg-emerald-500/5 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-emerald-100 flex items-center gap-2">
                <Share2 size={16} className="text-emerald-300" />
                Companion species
              </h4>
              <span className="text-[11px] uppercase tracking-[0.3em] text-emerald-200/70">Balance</span>
            </div>
            <p className="text-xs text-emerald-100/70 mt-1">
              Layer these practices to create reciprocal support across quadrants.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {practice.recommendedComplements
                .map((id) => practiceById[id])
                .filter(Boolean)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPractice(p.id, p.primaryQuadrant)}
                    className="text-xs px-3 py-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-50 hover:border-emerald-300/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60"
                  >
                    {p.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
