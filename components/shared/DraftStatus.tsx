import React, { useEffect, useState } from 'react';
import AOSConfirm from '../visualizations/SacredGeometryIcons/AOSConfirm';

interface DraftStatusProps {
  /** ISO timestamp of the last successful draft write, or null before first save. */
  lastSavedAt: string | null;
}

/**
 * DraftStatus — quiet persistence affordance for text-heavy rituals.
 * Fades in on save, rests, then fades out. Screen-reader polite.
 * Alchemical Void: stone-500 microcopy, emerald confirm at 60% — 1 accent max.
 */
export default function DraftStatus({ lastSavedAt }: DraftStatusProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!lastSavedAt) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2800);
    return () => clearTimeout(t);
  }, [lastSavedAt]);

  if (!lastSavedAt) return null;

  const time = (() => {
    try {
      return new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  })();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center gap-1.5 text-xs text-stone-500 transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <AOSConfirm size={10} color="currentColor" className="text-emerald-400/60" />
      <span>Draft saved{time ? ` · ${time}` : ''}</span>
    </div>
  );
}
