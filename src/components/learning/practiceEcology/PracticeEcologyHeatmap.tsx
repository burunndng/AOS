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
      className="relative rounded-2xl border border-slate-800 bg-slate-950/40 p-4 overflow-x-auto"
      aria-label="Practice ecology heatmap"
    >
      <div
        role="grid"
        aria-rowcount={practices.length + 1}
        aria-colcount={quadrants.length + 1}
        className="min-w-[560px]"
      >
        {/* Header row */}
        <div role="row" className="grid gap-2 pb-2" style={{ gridTemplateColumns }}>
          <div role="columnheader" className="text-xs font-semibold text-slate-400 px-3">
            Practice
          </div>
          {quadrants.map((quadrant) => (
            <div
              key={quadrant.id}
              role="columnheader"
              className="text-xs font-semibold text-slate-200 text-center px-2"
            >
              <div
                className={`inline-flex items-center justify-center w-full rounded-lg border border-slate-800 bg-gradient-to-br ${quadrant.gradient} bg-opacity-10 py-2`}
              >
                <span className="font-black tracking-wide">{quadrant.label}</span>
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
                className={`grid gap-2 items-stretch ${isSelectedRow ? 'rounded-xl bg-slate-900/30' : ''}`}
                style={{ gridTemplateColumns }}
              >
                <div
                  role="rowheader"
                  className={`px-3 py-3 text-sm font-semibold rounded-xl border ${
                    isSelectedRow
                      ? 'border-slate-600/60 text-white'
                      : 'border-slate-800 text-slate-300'
                  } bg-slate-900/30`}
                >
                  <div className="leading-snug">{practice.name}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Primary: <span className="font-mono text-slate-400">{practice.primaryQuadrant}</span>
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
                      className={`relative rounded-xl border transition-all duration-200 overflow-hidden focus:outline-none focus:ring-2 focus:ring-indigo-500/60 ${
                        isSelectedCell
                          ? 'border-indigo-400/70 shadow-lg'
                          : isSelectedRow || isSelectedColumn
                            ? 'border-slate-700'
                            : 'border-slate-800 hover:border-slate-700'
                      } bg-slate-900/30`}
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${quadrant.gradient}`}
                        style={{ opacity: getOpacity(intensity) }}
                      />
                      <div className="relative h-full w-full flex items-center justify-center py-3">
                        <span className="text-xs font-mono font-semibold text-slate-100/90">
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

      {/* Tooltip */}
      {tooltip.isVisible && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -12px)',
          }}
          role="tooltip"
        >
          <div className="max-w-[320px] rounded-lg border border-slate-700 bg-slate-950/95 px-3 py-2 shadow-2xl">
            <div className="text-xs font-semibold text-white">{tooltip.title}</div>
            <div className="text-[11px] text-slate-300 mt-1 leading-snug">{tooltip.body}</div>
          </div>
        </div>
      )}

      {/* Hint */}
      <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between">
        <span>
          Tip: use <span className="font-mono">Tab</span> to focus the selected cell, then arrow keys to navigate.
        </span>
        <span className="font-mono text-slate-600">
          {selectedPracticeIndex + 1}/{practices.length} • {selectedQuadrantIndex + 1}/{quadrants.length}
        </span>
      </div>
    </div>
  );
};
