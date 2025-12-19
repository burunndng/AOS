import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Loader,
  FileText,
  Sparkles,
  Shield,
  Eye,
  Brain,
  Zap,
  Copy,
  Check,
  Radar,
} from 'lucide-react';
import { StorageManager } from '../../lib/storageManager';
import { redactAndSummarizeData } from '../../services/printReportService';
import { callDeepseekReport } from '../../services/openRouterService';

export default function PrintReportTab() {
  const [reportText, setReportText] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [didCopy, setDidCopy] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const todayLabel = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const handleGenerateReport = async () => {
    setIsLoading(true);
    setError(null);
    setReportText('');
    setDidCopy(false);

    try {
      console.log('[PrintReport] Exporting data...');
      const exportedData = StorageManager.exportAll();
      const redactedSummary = redactAndSummarizeData(exportedData);
      console.log('[PrintReport] Data redacted, sending to Deepseek...');

      const report = await callDeepseekReport(redactedSummary);
      setReportText(report);
      console.log('[PrintReport] Report generated successfully');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate report';
      setError(message);
      console.error('[PrintReport] Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!reportText) return;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aura-report-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = useCallback(async () => {
    if (!reportText) return;
    
    // Clear any existing timeout
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(reportText);
      } else {
        // Fallback for browsers without clipboard API
        const textArea = document.createElement('textarea');
        textArea.value = reportText;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setDidCopy(true);
      copyTimeoutRef.current = setTimeout(() => setDidCopy(false), 1400);
    } catch (e) {
      console.warn('[PrintReport] Copy failed:', e);
    }
  }, [reportText]);

  return (
    <div className="relative min-h-full w-full overflow-y-auto bg-[#040611] text-slate-100">
      {/* Quantum HUD background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Deep vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(1200px_circle_at_50%_20%,rgba(99,102,241,0.12),transparent_55%),radial-gradient(900px_circle_at_15%_70%,rgba(34,211,238,0.12),transparent_55%),radial-gradient(900px_circle_at_85%_75%,rgba(236,72,153,0.10),transparent_55%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/55" />

        {/* Holo grid */}
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,139,250,0.10) 1px, transparent 1px)',
            backgroundSize: '54px 54px',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.10]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.10) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
          }}
        />

        {/* Scan beam */}
        <div className="absolute -left-1/3 top-[-30%] h-[60%] w-[80%] rotate-12 bg-gradient-to-r from-transparent via-cyan-300/10 to-transparent blur-[18px] animate-pulse motion-reduce:animate-none" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        {/* Header */}
        <div className="mb-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-100">
                <Sparkles className="h-4 w-4" />
                QUANTUM PRINT // HUD
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {todayLabel}
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/20 bg-fuchsia-300/10 px-3 py-1 text-xs font-semibold text-fuchsia-100">
                <Shield className="h-4 w-4" />
                Redact-first pipeline
              </div>
            </div>

            <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-violet-200 to-fuchsia-200">
                Print Report
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm font-medium text-slate-300 sm:text-base">
              A deliberately different tab: holographic glass panels, spectral accents, and a "report printout"
              that feels like a sci-fi instrument — not another dashboard card.
            </p>
          </div>

          {/* HUD Panel */}
          <div className="lg:col-span-4">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
              <div className="absolute inset-0 bg-[radial-gradient(600px_circle_at_30%_20%,rgba(34,211,238,0.18),transparent_55%),radial-gradient(600px_circle_at_75%_80%,rgba(236,72,153,0.16),transparent_55%)]" />
              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-black tracking-[0.22em] text-slate-200">
                      SYSTEM STATUS
                    </div>
                    <div className="mt-2 text-sm font-semibold text-slate-300">
                      AI composes an analysis from your redacted summary.
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-2">
                    <Radar className="h-5 w-5 text-cyan-200" />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="text-[11px] font-bold text-slate-200">Model</div>
                    <div className="mt-1 text-[11px] font-semibold text-cyan-200">Deepseek</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="text-[11px] font-bold text-slate-200">Format</div>
                    <div className="mt-1 text-[11px] font-semibold text-violet-200">TXT</div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="text-[11px] font-bold text-slate-200">Privacy</div>
                    <div className="mt-1 text-[11px] font-semibold text-fuchsia-200">Redacted</div>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-3">
                  <Zap className="mt-0.5 h-5 w-5 text-emerald-200" />
                  <div>
                    <div className="text-sm font-bold text-slate-100">Fast pass</div>
                    <div className="text-xs font-medium text-slate-300">
                      Generate → review → export. No clutter, just signal.
                    </div>
                  </div>
                </div>
              </div>

              {/* Neon edge */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mb-10 flex flex-wrap items-center gap-4">
          <button
            onClick={handleGenerateReport}
            disabled={isLoading}
            className={[
              'group relative overflow-hidden rounded-3xl px-6 py-4',
              'border border-white/10 bg-white/5 backdrop-blur-xl',
              'shadow-[0_0_0_1px_rgba(255,255,255,0.06)]',
              'transition-all duration-300',
              'hover:border-cyan-300/30 hover:shadow-[0_0_0_1px_rgba(34,211,238,0.25),0_16px_60px_-35px_rgba(34,211,238,0.8)]',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040611]',
              'disabled:opacity-60 disabled:cursor-not-allowed',
            ].join(' ')}
            aria-disabled={isLoading}
          >
            {/* Spectral sheen */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/15 via-violet-500/10 to-fuchsia-500/15" />
              <div className="absolute -left-1/3 top-0 h-full w-2/3 bg-gradient-to-r from-transparent via-white/12 to-transparent skew-x-[-18deg]" />
            </div>

            <div className="relative flex items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-2">
                {isLoading ? (
                  <Loader className="h-5 w-5 animate-spin text-cyan-200 motion-reduce:animate-none" />
                ) : (
                  <Brain className="h-5 w-5 text-cyan-200" />
                )}
              </div>
              <div className="text-left">
                <div className="text-sm font-black tracking-wide text-white">
                  {isLoading ? 'Generating…' : 'Generate Report'}
                </div>
                <div className="text-xs font-semibold text-slate-300">
                  {isLoading ? 'Synthesizing output' : 'Redact → analyze → print'}
                </div>
              </div>
            </div>

            {/* Neon underline */}
            <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200">
              <FileText className="h-4 w-4 text-slate-200" />
              Output renders below
            </div>

            {reportText && (
              <>
                <button
                  onClick={handleDownload}
                  className={[
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold',
                    'border border-emerald-300/25 bg-emerald-300/10 text-emerald-100',
                    'hover:bg-emerald-300/15 hover:border-emerald-200/45 transition-colors',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040611]',
                  ].join(' ')}
                >
                  <Download className="h-4 w-4" />
                  Download TXT
                </button>

                <button
                  onClick={handleCopy}
                  className={[
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold',
                    'border border-cyan-300/25 bg-cyan-300/10 text-cyan-100',
                    'hover:bg-cyan-300/15 hover:border-cyan-200/45 transition-colors',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040611]',
                  ].join(' ')}
                  aria-label="Copy report text to clipboard"
                >
                  {didCopy ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {didCopy ? 'Copied' : 'Copy'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Error */}
        <div aria-live="polite" aria-atomic="true">
          {error && (
            <div className="mb-10 rounded-3xl border border-red-400/30 bg-red-500/10 p-6 backdrop-blur-xl">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-2">
                  <span className="block text-xl font-black text-red-200">!</span>
                </div>
                <div>
                  <div className="text-lg font-black text-red-100">Generation failed</div>
                  <div className="mt-1 text-sm font-medium text-red-100/80">{error}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div
            className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
            aria-live="polite"
            aria-busy="true"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-fuchsia-500/10" />
            <div className="absolute -left-1/2 top-0 h-full w-1/2 bg-gradient-to-r from-transparent via-white/12 to-transparent skew-x-[-18deg] animate-pulse motion-reduce:animate-none" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <Loader className="h-6 w-6 animate-spin text-cyan-200 motion-reduce:animate-none" />
                <div className="text-xl font-black text-white">Compiling printout</div>
              </div>
              <div className="mt-2 text-sm font-medium text-slate-300">
                Running signal extraction → narrative synthesis → export formatting.
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="h-4 rounded bg-black/25" />
                <div className="h-4 rounded bg-black/25" />
                <div className="h-4 rounded bg-black/25 sm:col-span-2" />
                <div className="h-4 rounded bg-black/25" />
                <div className="h-4 rounded bg-black/25" />
              </div>
            </div>
          </div>
        )}

        {/* Report */}
        {reportText && !isLoading && (
          <div className="relative mt-10">
            {/* HUD corner brackets */}
            <div className="pointer-events-none absolute -top-2 -left-2 h-7 w-7 border-l-2 border-t-2 border-cyan-300/70" />
            <div className="pointer-events-none absolute -top-2 -right-2 h-7 w-7 border-r-2 border-t-2 border-fuchsia-300/70" />
            <div className="pointer-events-none absolute -bottom-2 -left-2 h-7 w-7 border-l-2 border-b-2 border-violet-300/70" />
            <div className="pointer-events-none absolute -bottom-2 -right-2 h-7 w-7 border-r-2 border-b-2 border-cyan-300/70" />

            <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
              {/* Header */}
              <div className="border-b border-white/10 bg-black/25 px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-black tracking-[0.28em] text-cyan-200">
                      AURA // HOLO-PRINTOUT
                    </div>
                    <div className="mt-1 text-2xl font-black text-white">Practice Analysis</div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-cyan-300" />
                        {todayLabel}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="inline-flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Redacted source
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        AI generated
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className={[
                        'inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold',
                        'border border-white/10 bg-white/5 text-slate-100',
                        'hover:bg-white/10 transition-colors',
                        'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040611]',
                      ].join(' ')}
                    >
                      {didCopy ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {didCopy ? 'Copied' : 'Copy'}
                    </button>

                    <button
                      onClick={handleDownload}
                      className={[
                        'inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-black',
                        'border border-emerald-300/25 bg-emerald-300/10 text-emerald-100',
                        'hover:bg-emerald-300/15 hover:border-emerald-200/45 transition-colors',
                        'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040611]',
                      ].join(' ')}
                    >
                      <Download className="h-4 w-4" />
                      Export TXT
                    </button>
                  </div>
                </div>

                {/* Circuit divider */}
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />
                  <div className="h-2 w-2 rounded-full bg-fuchsia-300/70" />
                  <div className="h-2 w-2 rounded-full bg-violet-300/70" />
                  <div className="h-2 w-2 rounded-full bg-cyan-300/70" />
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-fuchsia-300/60 to-transparent" />
                </div>
              </div>

              {/* Body */}
              <div className="bg-gradient-to-b from-white/0 to-white/[0.03] px-6 py-6 sm:px-8 sm:py-8">
                <div className="relative">
                  {/* scanlines */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.08]"
                    style={{
                      backgroundImage:
                        'linear-gradient(to bottom, rgba(255,255,255,0.20) 1px, transparent 1px)',
                      backgroundSize: '100% 10px',
                    }}
                  />
                  {/* glow border */}
                  <div className="pointer-events-none absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-cyan-400/30 via-violet-400/20 to-fuchsia-400/30 blur-[10px] opacity-40" />

                  <div className="relative rounded-3xl border border-white/10 bg-black/25 p-5 sm:p-6">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="text-xs font-black tracking-[0.2em] text-slate-300">REPORT TEXT</div>
                      <div className="text-xs font-semibold text-slate-400">wrapped monospace</div>
                    </div>

                    <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-slate-100">
                      {reportText}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-black/25 px-6 py-4 text-xs">
                <div className="inline-flex items-center gap-2 text-cyan-200 font-semibold">
                  <Sparkles className="h-4 w-4" />
                  Powered by Deepseek AI
                </div>
                <div className="text-slate-400 font-semibold">End of holo-printout</div>
              </div>
            </div>
          </div>
        )}

        {/* Empty */}
        {!reportText && !isLoading && (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-fuchsia-500/10" />
                <div className="relative">
                  <div className="flex items-start gap-4">
                    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                      <FileText className="h-7 w-7 text-cyan-200" />
                    </div>
                    <div>
                      <div className="text-2xl font-black text-white">Awaiting signal</div>
                      <div className="mt-2 text-sm font-medium text-slate-300">
                        Generate a report to render a holographic printout. It's intentionally a different vibe:
                        instrument panel, not dashboard tile.
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-slate-200">
                      <Brain className="h-4 w-4 text-cyan-200" />
                      Pattern detection
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-slate-200">
                      <Eye className="h-4 w-4 text-violet-200" />
                      Trend visibility
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-slate-200">
                      <Shield className="h-4 w-4 text-fuchsia-200" />
                      Privacy preserved
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-slate-200">
                      <Zap className="h-4 w-4 text-emerald-200" />
                      Instant export
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-8">
                <div className="text-sm font-black tracking-wide text-slate-100">Futuristic cues</div>
                <ul className="mt-4 space-y-3 text-sm font-medium text-slate-300">
                  <li className="flex gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-cyan-300" />
                    Spectral accents (cyan/violet/fuchsia) with glass + blur layers
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-fuchsia-300" />
                    HUD corner brackets, circuit dividers, scanlines, and "beam" motion
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-300" />
                    Report reads like a device output: high contrast monospace in a holo-sheet
                  </li>
                </ul>
                <div className="mt-6 text-xs font-semibold text-slate-400">
                  Motion respects <span className="text-slate-300">prefers-reduced-motion</span>.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
