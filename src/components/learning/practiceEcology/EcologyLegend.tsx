import React from 'react';

interface EcologyLegendProps {
  maxIntensity?: number;
}

export const EcologyLegend: React.FC<EcologyLegendProps> = ({ maxIntensity = 5 }) => {
  const levels = Array.from({ length: maxIntensity + 1 }, (_, i) => i);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-200">Legend</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Cell color encodes effect intensity. This map is a teaching tool—use it as a hypothesis generator, not a diagnosis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500">Low</span>
          <div className="flex items-center">
            {levels.map((level) => {
              const opacity = level === 0 ? 0 : 0.12 + (level / maxIntensity) * 0.75;
              return (
                <div
                  key={level}
                  className="w-6 h-6 rounded-md border border-slate-700/60 bg-slate-900 relative overflow-hidden"
                  aria-label={`Intensity ${level} of ${maxIntensity}`}
                >
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-purple-500 to-fuchsia-500"
                    style={{ opacity }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-slate-200">
                    {level}
                  </div>
                </div>
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500">High</span>
        </div>
      </div>

      <div className="mt-3 grid sm:grid-cols-2 gap-3 text-xs text-slate-400">
        <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3">
          <div className="font-semibold text-slate-300 mb-1">Short-term</div>
          <div>What you tend to notice within days–weeks (felt sense, mood, behaviors).</div>
        </div>
        <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3">
          <div className="font-semibold text-slate-300 mb-1">Long-term</div>
          <div>What tends to compound over months (traits, relationships, systems participation).</div>
        </div>
      </div>
    </div>
  );
};
