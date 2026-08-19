/**
 * GuidedPracticePlayer
 * Shared modal for running a handed-off practice (yin/yang) from the DELIVERY
 * step of the Integral Body Architect. Renders the practice name, intention,
 * step-by-step instructions, and a timestamp-anchored duration timer.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AOSRejectIcon, AOSArrowIcon, AOSConfirmIcon } from '../visualizations/SacredGeometryIcons';

interface GuidedPracticePlayerProps {
  title: string;
  intention?: string;
  steps: string[];
  durationMin?: number;
  contextLabel?: string;
  onClose: () => void;
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return '0:00';
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, '0')}`;
}

export default function GuidedPracticePlayer({
  title,
  intention,
  steps,
  durationMin,
  contextLabel,
  onClose,
}: GuidedPracticePlayerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startedAtRef = useRef<number | null>(null);
  const baseElapsedRef = useRef(0);
  const completedRef = useRef(false);

  const hasTimer = typeof durationMin === 'number' && durationMin > 0;
  const durationMs = hasTimer ? durationMin! * 60 * 1000 : 0;

  const computeElapsed = useCallback(() => {
    if (startedAtRef.current === null) return baseElapsedRef.current;
    return baseElapsedRef.current + (Date.now() - startedAtRef.current);
  }, []);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      const elapsed = computeElapsed();
      setElapsedMs(elapsed);
      if (hasTimer && elapsed >= durationMs) {
        clearInterval(interval);
        setRunning(false);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [running, computeElapsed, hasTimer, durationMs]);

  const toggleTimer = () => {
    if (running) {
      baseElapsedRef.current = computeElapsed();
      startedAtRef.current = null;
      setRunning(false);
    } else {
      startedAtRef.current = Date.now();
      setRunning(true);
    }
  };

  const resetTimer = () => {
    setRunning(false);
    startedAtRef.current = null;
    baseElapsedRef.current = 0;
    setElapsedMs(0);
  };

  const complete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onClose();
  };

  const progress = hasTimer ? Math.min(1, elapsedMs / durationMs) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(4, 4, 6, 0.92)' }}
      role="dialog"
      aria-modal="true"
      aria-label={`Guided practice: ${title}`}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-emerald-500/20"
        style={{ backgroundColor: 'rgb(10, 10, 14)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-white/5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400/70 mb-1">
              {contextLabel ?? 'Guided Practice'}
            </p>
            <h2 className="font-mono text-lg text-neutral-100 leading-snug">{title}</h2>
            {intention ? (
              <p className="mt-1 text-sm text-neutral-400 leading-relaxed">{intention}</p>
            ) : null}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-300 transition-colors"
            aria-label="Close guided practice"
          >
            <AOSRejectIcon size={20} />
          </button>
        </div>

        {/* Steps */}
        <div className="px-6 py-5">
          <ol className="space-y-3">
            {steps.map((step, idx) => {
              const isCurrent = idx === currentStep;
              const isDone = idx < currentStep;
              return (
                <li key={idx} className="flex gap-3 items-start">
                  <span
                    className={`mt-0.5 flex items-center justify-center w-6 h-6 rounded-full border font-mono text-xs shrink-0 ${
                      isDone
                        ? 'border-emerald-500/40 text-emerald-400'
                        : isCurrent
                          ? 'border-emerald-400/70 text-emerald-300'
                          : 'border-white/10 text-neutral-600'
                    }`}
                    aria-hidden="true"
                  >
                    {isDone ? '✓' : idx + 1}
                  </span>
                  <p
                    className={`text-sm leading-relaxed ${
                      isCurrent ? 'text-neutral-100' : isDone ? 'text-neutral-500' : 'text-neutral-400'
                    }`}
                  >
                    {step}
                  </p>
                </li>
              );
            })}
          </ol>

          {/* Step navigation */}
          {steps.length > 1 ? (
            <div className="mt-5 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                disabled={currentStep === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs font-mono uppercase tracking-wider text-neutral-400 hover:text-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <AOSArrowIcon size={12} className="rotate-180" /> Previous
              </button>
              <span className="font-mono text-xs text-neutral-600">
                {currentStep + 1} / {steps.length}
              </span>
              <button
                onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
                disabled={currentStep === steps.length - 1}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs font-mono uppercase tracking-wider text-neutral-400 hover:text-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Next <AOSArrowIcon size={12} />
              </button>
            </div>
          ) : null}
        </div>

        {/* Timer + complete */}
        <div className="px-6 pb-6 pt-2 border-t border-white/5">
          {hasTimer ? (
            <div className="flex items-center gap-4 mb-4">
              {/* Circular progress */}
              <svg width="56" height="56" viewBox="0 0 56 56" className="shrink-0">
                <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="rgba(16,185,129,0.45)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 24}`}
                  strokeDashoffset={`${2 * Math.PI * 24 * (1 - progress)}`}
                  transform="rotate(-90 28 28)"
                  style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
                <text x="28" y="33" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="12" fontFamily="monospace">
                  {formatRemaining(Math.max(0, durationMs - elapsedMs))}
                </text>
              </svg>
              <div className="flex gap-2">
                <button
                  onClick={toggleTimer}
                  className="px-4 py-2 rounded-lg border border-emerald-500/30 text-xs font-mono uppercase tracking-wider text-emerald-300 hover:bg-emerald-500/10 transition-colors"
                >
                  {running ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Begin'}
                </button>
                <button
                  onClick={resetTimer}
                  className="px-4 py-2 rounded-lg border border-white/10 text-xs font-mono uppercase tracking-wider text-neutral-400 hover:text-neutral-200 transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : null}
          <button
            onClick={complete}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-mono text-sm uppercase tracking-[0.15em] text-emerald-50 transition-colors"
            style={{ backgroundColor: 'oklch(0.45 0.15 160deg)' }}
          >
            <AOSConfirmIcon size={16} /> Complete Practice
          </button>
        </div>
      </div>
    </div>
  );
}
