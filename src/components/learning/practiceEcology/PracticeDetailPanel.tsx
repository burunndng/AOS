import React from 'react';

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
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>{label}</span>
        <span className="font-mono text-slate-300">{value}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-900/70 border border-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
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
      className="rounded-2xl border border-slate-800 bg-slate-950/40 p-6"
      aria-label="Selected practice details"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white">{practice.name}</h3>
          <div className="mt-1 flex flex-wrap gap-2">
            {practice.tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2 py-1 rounded-full bg-slate-800/70 border border-slate-700/60 text-slate-300"
              >
                {tag}
              </span>
            ))}
            {primaryQuadrant && (
              <span
                className={`text-[11px] px-2 py-1 rounded-full bg-gradient-to-r ${primaryQuadrant.gradient} bg-opacity-10 border border-white/10 text-slate-200`}
              >
                Primary: {primaryQuadrant.label}
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-300 leading-relaxed mt-4">{practice.description}</p>

      <div className="mt-6 grid gap-3">
        {quadrants.map((quadrant) => {
          const effect = practice.effects[quadrant.id];
          const isActive = quadrant.id === selectedQuadrantId;
          const opacity = effect.longTerm === 0 ? 0 : 0.12 + (effect.longTerm / 5) * 0.75;

          return (
            <button
              key={quadrant.id}
              type="button"
              className={`relative text-left rounded-xl border transition-colors overflow-hidden p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 ${
                isActive
                  ? 'border-indigo-400/60'
                  : 'border-slate-800 hover:border-slate-700'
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
                    <div className="text-[11px] text-slate-200/80">{quadrant.name}</div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-200/90">
                    {effect.shortTerm}/{effect.longTerm}
                  </div>
                </div>

                <p className="text-xs text-slate-200/90 mt-2 leading-snug">{effect.summary}</p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <EffectPill label="Short" value={effect.shortTerm} />
                  <EffectPill label="Long" value={effect.longTerm} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
          <h4 className="text-sm font-semibold text-slate-200">Typical side effects</h4>
          <ul className="mt-2 space-y-1 text-xs text-slate-400">
            {practice.typicalSideEffects.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
          <h4 className="text-sm font-semibold text-slate-200">Recommended complements</h4>
          <p className="text-xs text-slate-500 mt-1">
            Cross-quadrant balance reduces blind spots and makes benefits compound.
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
                  className="text-xs px-3 py-1.5 rounded-full bg-slate-800/70 border border-slate-700/60 text-slate-200 hover:bg-slate-700/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                >
                  {p.name}
                </button>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
};
