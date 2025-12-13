import React from 'react';

interface EcologyLegendProps {
  maxIntensity?: number;
}

export const EcologyLegend: React.FC<EcologyLegendProps> = ({ maxIntensity = 5 }) => {
  const levels = Array.from({ length: maxIntensity + 1 }, (_, i) => i);

  return (
    <div className="relative rounded-[28px] border border-emerald-900/40 bg-slate-950/60 p-5 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px] opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 0%, rgba(16,185,129,0.15), transparent 50%), radial-gradient(circle at 80% 30%, rgba(6,182,212,0.15), transparent 55%)',
        }}
        aria-hidden
      />
      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.4em] text-emerald-200">Ecology legend</p>
            <h4 className="text-sm font-semibold text-white mt-1">Footprint intensity & propagation lag</h4>
            <p className="text-xs text-emerald-100/75 max-w-xl mt-1">
              Color depth shows how strongly a practice ripples into a quadrant. Treat it like a weather radar: it gives
              directionality, not destiny.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-emerald-100/70">Gentle</span>
            <div className="flex items-center gap-1">
              {levels.map((level) => {
                const opacity = level === 0 ? 0 : 0.15 + (level / maxIntensity) * 0.7;
                return (
                  <div
                    key={level}
                    className="w-7 h-7 rounded-2xl border border-emerald-900/40 bg-slate-950 relative overflow-hidden"
                    aria-label={`Intensity ${level} of ${maxIntensity}`}
                  >
                    <div
                      className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400"
                      style={{ opacity }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-emerald-50">
                      {level}
                    </div>
                  </div>
                );
              })}
            </div>
            <span className="text-[11px] text-emerald-100/70">Strong</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs text-emerald-50/80">
          <div className="rounded-2xl bg-emerald-500/5 border border-emerald-900/40 p-4">
            <div className="font-semibold text-emerald-100 mb-1">Short-term flow</div>
            <div>Days to weeks. Felt sense shifts, nervous system changes, behavioral nudges.</div>
          </div>
          <div className="rounded-2xl bg-cyan-500/5 border border-emerald-900/40 p-4">
            <div className="font-semibold text-emerald-100 mb-1">Long-term canopy</div>
            <div>Months to seasons. Trait upgrades, relationship rewiring, culture/system effects.</div>
          </div>
        </div>
      </div>
    </div>
  );
};
