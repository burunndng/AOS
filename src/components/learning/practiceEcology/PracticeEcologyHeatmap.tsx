import React, { useMemo, useRef, useState } from 'react';

import type {
  EcologyQuadrant,
  EcologyTimeHorizon,
  PracticeEcologyPractice,
  QuadrantId,
} from './practiceEcologyData';

interface PracticeEcologyHeatmapProps {
  practices: PracticeEcologyPractice[];
  quadrants: EcologyQuadrant[];
  timeHorizon: EcologyTimeHorizon;
  selectedPracticeId: string;
  selectedQuadrantId: QuadrantId;
  onSelectCell: (practiceId: string, quadrantId: QuadrantId) => void;
}

interface TooltipState {
  isVisible: boolean;
  x: number;
  y: number;
  title: string;
  body: string;
}

const MAX_INTENSITY = 5;

const getOpacity = (intensity: number) => {
  if (intensity <= 0) return 0;
  return 0.12 + (intensity / MAX_INTENSITY) * 0.78;
};

export const PracticeEcologyHeatmap: React.FC<PracticeEcologyHeatmapProps> = ({
  practices,
  quadrants,
  timeHorizon,
  selectedPracticeId,
  selectedQuadrantId,
  onSelectCell,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cellRefMap = useRef<Record<string, HTMLButtonElement | null>>({});

  const [tooltip, setTooltip] = useState<TooltipState>({
    isVisible: false,
    x: 0,
    y: 0,
    title: '',
    body: '',
  });

  const gridTemplateColumns = useMemo(() => {
    return 'minmax(180px, 1.4fr) repeat(4, minmax(76px, 1fr))';
  }, []);

  const selectedPracticeIndex = practices.findIndex((p) => p.id === selectedPracticeId);
  const selectedQuadrantIndex = quadrants.findIndex((q) => q.id === selectedQuadrantId);

  const showTooltip = (el: HTMLElement, title: string, body: string) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const x = rect.left - containerRect.left + rect.width / 2;
    const y = rect.top - containerRect.top;

    setTooltip({
      isVisible: true,
      x,
      y,
      title,
      body,
    });
  };

  const hideTooltip = () => {
    setTooltip((prev) => ({ ...prev, isVisible: false }));
  };

  const focusCell = (practiceId: string, quadrantId: QuadrantId) => {
    const key = `${practiceId}:${quadrantId}`;
    requestAnimationFrame(() => {
      cellRefMap.current[key]?.focus();
    });
  };

  const handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    practiceIndex: number,
    quadrantIndex: number
  ) => {
    let nextPracticeIndex = practiceIndex;
    let nextQuadrantIndex = quadrantIndex;

    switch (e.key) {
      case 'ArrowUp':
        nextPracticeIndex = Math.max(0, practiceIndex - 1);
        break;
      case 'ArrowDown':
        nextPracticeIndex = Math.min(practices.length - 1, practiceIndex + 1);
        break;
      case 'ArrowLeft':
        nextQuadrantIndex = Math.max(0, quadrantIndex - 1);
        break;
      case 'ArrowRight':
        nextQuadrantIndex = Math.min(quadrants.length - 1, quadrantIndex + 1);
        break;
      case 'Home':
        nextQuadrantIndex = 0;
        break;
      case 'End':
        nextQuadrantIndex = quadrants.length - 1;
        break;
      case 'Escape':
        hideTooltip();
        return;
      default:
        return;
    }

    e.preventDefault();

    const nextPractice = practices[nextPracticeIndex];
    const nextQuadrant = quadrants[nextQuadrantIndex];
    onSelectCell(nextPractice.id, nextQuadrant.id);
    focusCell(nextPractice.id, nextQuadrant.id);
  };

  return (
    <div
      ref={containerRef}
      className="relative rounded-[28px] border border-emerald-900/50 bg-slate-950/60 shadow-[0_25px_60px_rgba(2,6,23,0.55)]"
      aria-label="Practice ecology heatmap"
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-br from-emerald-950/70 via-slate-950/40 to-cyan-950/30"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px] opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(16,185,129,0.18), transparent 55%), radial-gradient(circle at 80% 10%, rgba(6,182,212,0.2), transparent 50%)',
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px] opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '90px 90px',
        }}
        aria-hidden
      />

      <div className="relative z-10">
        <div className="overflow-x-auto p-4 sm:p-6">
          <div
            role="grid"
            aria-rowcount={practices.length + 1}
            aria-colcount={quadrants.length + 1}
            className="min-w-[560px]"
          >
            {/* Header row */}
            <div role="row" className="grid gap-2 pb-3" style={{ gridTemplateColumns }}>
              <div role="columnheader" className="text-[11px] font-semibold uppercase tracking-[0.35em] text-emerald-200/80 px-3">
                Practice
              </div>
              {quadrants.map((quadrant) => (
                <div key={quadrant.id} role="columnheader" className="text-xs font-semibold text-center px-2">
                  <div className="relative inline-flex w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/5 py-2 shadow-inner shadow-black/30">
                    <div className={`absolute inset-0 bg-gradient-to-br ${quadrant.gradient} opacity-40`} aria-hidden />
                    <span className="relative font-black tracking-[0.35em] text-[11px] text-emerald-50">
                      {quadrant.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Body */}
            <div className="space-y-2">
              {practices.map((practice, practiceIndex) => {
                const isSelectedRow = practice.id === selectedPracticeId;

                return (
                  <div
                    key={practice.id}
                    role="row"
                    className={`grid gap-2 items-stretch rounded-2xl border transition-all duration-300 ${
                      isSelectedRow
                        ? 'border-emerald-400/40 bg-emerald-500/5 shadow-[0_12px_30px_rgba(6,95,70,0.35)]'
                        : 'border-white/5 hover:border-emerald-400/30 hover:bg-white/5'
                    }`}
                    style={{ gridTemplateColumns }}
                  >
                    <div
                      role="rowheader"
                      className={`px-3 py-3 text-sm font-semibold rounded-2xl border transition-colors ${
                        isSelectedRow
                          ? 'border-emerald-300/40 bg-gradient-to-br from-emerald-950/70 to-slate-950/60 text-emerald-50'
                          : 'border-white/10 bg-slate-950/50 text-slate-200'
                      }`}
                    >
                      <div className="leading-snug">{practice.name}</div>
                      <div className="text-[11px] text-emerald-100/70 mt-1">
                        Root quadrant:{' '}
                        <span className="font-mono text-emerald-200/90">{practice.primaryQuadrant}</span>
                      </div>
                    </div>

                    {quadrants.map((quadrant, quadrantIndex) => {
                      const effect = practice.effects[quadrant.id];
                      const intensity = timeHorizon === 'shortTerm' ? effect.shortTerm : effect.longTerm;
                      const isSelectedCell =
                        practice.id === selectedPracticeId && quadrant.id === selectedQuadrantId;
                      const isSelectedColumn = quadrant.id === selectedQuadrantId;

                      const key = `${practice.id}:${quadrant.id}`;

                      return (
                        <button
                          key={quadrant.id}
                          ref={(node) => {
                            cellRefMap.current[key] = node;
                          }}
                          type="button"
                          role="gridcell"
                          aria-selected={isSelectedCell}
                          aria-label={`${practice.name} — ${quadrant.label} — ${
                            timeHorizon === 'shortTerm' ? 'short-term' : 'long-term'
                          } intensity ${intensity} of ${MAX_INTENSITY}`}
                          tabIndex={isSelectedCell ? 0 : -1}
                          onClick={() => onSelectCell(practice.id, quadrant.id)}
                          onKeyDown={(e) => handleCellKeyDown(e, practiceIndex, quadrantIndex)}
                          onMouseEnter={(e) => {
                            showTooltip(
                              e.currentTarget,
                              `${practice.name} • ${quadrant.label}`,
                              `${effect.summary} (Short ${effect.shortTerm}/5 • Long ${effect.longTerm}/5)`
                            );
                          }}
                          onMouseLeave={hideTooltip}
                          onFocus={(e) => {
                            showTooltip(
                              e.currentTarget,
                              `${practice.name} • ${quadrant.label}`,
                              `${effect.summary} (Short ${effect.shortTerm}/5 • Long ${effect.longTerm}/5)`
                            );
                          }}
                          onBlur={hideTooltip}
                          className={`relative rounded-2xl border bg-slate-950/40 px-0 transition-all duration-200 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/60 ${
                            isSelectedCell
                              ? 'border-emerald-300/70 shadow-[0_0_25px_rgba(16,185,129,0.35)] -translate-y-0.5'
                              : isSelectedRow || isSelectedColumn
                                ? 'border-emerald-400/20 bg-emerald-500/5'
                                : 'border-white/10 hover:border-emerald-300/40 hover:-translate-y-0.5'
                          }`}
                        >
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${quadrant.gradient}`}
                            style={{ opacity: getOpacity(intensity) }}
                          />
                          <div className="relative h-full w-full flex items-center justify-center py-3">
                            <span className="text-xs font-mono font-semibold text-emerald-50/90">
                              {intensity}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 pb-4 text-[11px] text-emerald-100/75 flex flex-wrap items-center justify-between gap-2">
          <span>
            Tip: focus a cell with <span className="font-mono">Tab</span>, then use arrow keys to navigate the canopy.
          </span>
          <span className="font-mono text-emerald-200/70">
            {selectedPracticeIndex + 1}/{practices.length} • {selectedQuadrantIndex + 1}/{quadrants.length}
          </span>
        </div>
      </div>

      {tooltip.isVisible && (
        <div
          className="absolute z-30 pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -12px)',
          }}
          role="tooltip"
        >
          <div className="max-w-[320px] rounded-xl border border-emerald-400/40 bg-slate-950/95 px-3 py-2 shadow-[0_20px_45px_rgba(6,95,70,0.5)] backdrop-blur">
            <div className="text-xs font-semibold text-emerald-100">{tooltip.title}</div>
            <div className="text-[11px] text-emerald-100/70 mt-1 leading-snug">{tooltip.body}</div>
          </div>
        </div>
      )}
    </div>
  );
};
