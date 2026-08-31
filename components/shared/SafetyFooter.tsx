import React from 'react';

export default function SafetyFooter() {
  return (
    <footer
      className="safety-footer fixed bottom-0 left-0 right-0 z-30"
      aria-label="Safety and support"
      style={{
        background: 'linear-gradient(180deg, rgba(10, 10, 15, 0.95) 0%, rgba(10, 10, 15, 0.99) 100%)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(192, 132, 252, 0.1)',
        boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.5)',
        paddingBottom: 'env(safe-area-inset-bottom, 0)',
      }}
    >
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Psychological safety resources available</span>
        </div>
        <a
          href="#"
          className="text-purple-300 hover:text-purple-200 underline underline-offset-2 transition-colors whitespace-nowrap"
          aria-label="Access crisis support"
        >
          Reach support
        </a>
      </div>
    </footer>
  );
}
