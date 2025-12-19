import React, { useState } from 'react';
import { Download, Loader, FileText, Sparkles, Shield, TrendingUp, Zap, Eye, Brain } from 'lucide-react';
import { StorageManager } from '../../lib/storageManager';
import { redactAndSummarizeData } from '../../services/printReportService';
import { callDeepseekReport } from '../../services/openRouterService';

export default function PrintReportTab() {
  const [reportText, setReportText] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    setIsLoading(true);
    setError(null);
    setReportText('');

    try {
      // Export and redact data
      console.log('[PrintReport] Exporting data...');
      const exportedData = StorageManager.exportAll();
      const redactedSummary = redactAndSummarizeData(exportedData);
      console.log('[PrintReport] Data redacted, sending to Deepseek...');

      // Call Deepseek API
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

  return (
    <div className="relative min-h-full w-full overflow-y-auto bg-gradient-to-br from-[#04070f] via-[#0a1b2c] to-[#061214]">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(52,211,153,0.08),transparent_40%),radial-gradient(circle_at_80%_12%,rgba(56,189,248,0.12),transparent_45%),radial-gradient(circle_at_65%_80%,rgba(99,102,241,0.14),transparent_42%)]" />
        <div className="absolute top-10 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        <div className="absolute bottom-24 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
        <div className="absolute top-24 right-16 w-64 h-64 bg-gradient-to-br from-emerald-400/10 via-cyan-400/5 to-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-28 left-24 w-72 h-72 bg-gradient-to-tr from-lime-400/10 via-emerald-400/5 to-cyan-400/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Asymmetric Hero Header */}
        <div className="mb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <div className="inline-block mb-4 px-4 py-1.5 bg-gradient-to-r from-emerald-400/15 via-cyan-400/15 to-indigo-400/15 border border-emerald-400/30 rounded-full">
              <span className="text-emerald-200 text-sm font-medium tracking-[0.2em]">PRINT LAB / ANALOG AI</span>
            </div>
            <h1 className="text-7xl lg:text-8xl font-black mb-6 leading-none">
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-200 to-white">
                Print-Ready
              </span>
              <span className="block text-white">Practice Atlas</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300">
                Designed for Humans
              </span>
            </h1>
            <p className="text-xl text-slate-200/90 max-w-xl leading-relaxed">
              An editorial-grade dossier that turns your journey into a tactile, printable artifact with bold analog vibes and AI-driven synthesis.
            </p>
          </div>

          {/* Stats sidebar */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-gradient-to-br from-emerald-400/10 via-cyan-400/5 to-transparent border-l-4 border-emerald-400 p-6 transform -rotate-1 shadow-[0_10px_60px_-30px_rgba(16,185,129,0.9)]">
              <div className="text-5xl font-black text-emerald-300 mb-2 tracking-tight">AI</div>
              <div className="text-slate-200">Riso-inspired analysis stack</div>
            </div>
            <div className="bg-gradient-to-br from-indigo-400/10 via-cyan-400/10 to-transparent border-l-4 border-indigo-400 p-6 transform rotate-1 shadow-[0_10px_60px_-30px_rgba(79,70,229,0.8)]">
              <div className="text-5xl font-black text-cyan-200 mb-2">100%</div>
              <div className="text-slate-200">Redaction-forward by default</div>
            </div>
          </div>
        </div>

        {/* Feature Pills - Horizontal Scroll */}
        <div className="mb-12 flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-emerald-400/30">
          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/80 border border-emerald-400/40 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-emerald-300/80 transition-colors">
              <div className="p-2 bg-emerald-400/20 rounded-lg">
                <Brain className="w-6 h-6 text-emerald-300" />
              </div>
              <div>
                <div className="font-bold text-white">Pattern Recognition</div>
                <div className="text-sm text-slate-400">Deep learning insights</div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-indigo-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/80 border border-cyan-400/40 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-cyan-300/80 transition-colors">
              <div className="p-2 bg-cyan-400/20 rounded-lg">
                <Shield className="w-6 h-6 text-cyan-200" />
              </div>
              <div>
                <div className="font-bold text-white">Secure Processing</div>
                <div className="text-sm text-slate-400">Data redacted first</div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-lime-300 to-emerald-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/80 border border-lime-300/40 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-lime-200/80 transition-colors">
              <div className="p-2 bg-lime-300/20 rounded-lg">
                <Eye className="w-6 h-6 text-lime-200" />
              </div>
              <div>
                <div className="font-bold text-white">Progress Tracking</div>
                <div className="text-sm text-slate-400">See your growth</div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-emerald-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/80 border border-indigo-400/40 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-indigo-300/80 transition-colors">
              <div className="p-2 bg-indigo-400/20 rounded-lg">
                <Zap className="w-6 h-6 text-indigo-200" />
              </div>
              <div>
                <div className="font-bold text-white">Print Exports</div>
                <div className="text-sm text-slate-400">TXT & ready-to-copy</div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Buttons - Polaroid Style */}
        <div className="mb-12 flex flex-wrap gap-6">
          <button
            onClick={handleGenerateReport}
            disabled={isLoading}
            className="group relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 rounded-full blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
            <div className="relative bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500 px-10 py-5 rounded-full shadow-2xl shadow-emerald-500/30 transform hover:scale-105 hover:-rotate-1 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:rotate-0">
              <div className="flex items-center gap-3 text-white tracking-tight">
                {isLoading ? (
                  <>
                    <Loader size={24} className="animate-spin" />
                    <span className="text-xl font-black">PRINTING...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={24} className="animate-pulse" />
                    <span className="text-xl font-black">GENERATE RISO REPORT</span>
                  </>
                )}
              </div>
            </div>
          </button>

          {reportText && (
            <button
              onClick={handleDownload}
              className="group relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-lime-300 to-emerald-400 rounded-full blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
              <div className="relative bg-slate-900/90 border-2 border-lime-300/70 px-10 py-5 rounded-full shadow-2xl shadow-lime-300/20 transform hover:scale-105 hover:rotate-1 transition-all duration-300">
                <div className="flex items-center gap-3 text-lime-200">
                  <Download size={24} />
                  <span className="text-xl font-black tracking-tight">EXPORT TXT</span>
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Error Display - Magazine Style */}
        {error && (
          <div className="mb-12 relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-indigo-500 transform -rotate-1" />
            <div className="relative bg-slate-900 border-t-8 border-red-500 p-8">
              <div className="flex items-start gap-4">
                <div className="text-6xl font-black text-red-500">!</div>
                <div>
                  <h3 className="text-3xl font-black text-red-400 mb-2">GENERATION FAILED</h3>
                  <p className="text-slate-300 text-lg">{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State - Kinetic Typography */}
        {isLoading && (
          <div className="flex-1 min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <div className="mb-8 relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 blur-3xl opacity-50 animate-pulse" />
                <Loader className="relative w-24 h-24 text-emerald-300 animate-spin" style={{ animationDuration: '2s' }} />
              </div>
              <h3 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-200 to-indigo-300 mb-4 animate-pulse">
                ANALYZING
              </h3>
              <div className="flex justify-center gap-2 mb-6">
                <div className="w-4 h-4 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-4 h-4 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
                <div className="w-4 h-4 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                <div className="w-4 h-4 bg-lime-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                <div className="w-4 h-4 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '400ms' }} />
              </div>
              <p className="text-slate-400 text-lg max-w-md mx-auto">
                Processing your practice data through our neural analysis engine...
              </p>
            </div>
          </div>
        )}

        {/* Report Display - Editorial Layout */}
        {reportText && !isLoading && (
          <div className="relative">
            {/* Decorative corner elements */}
            <div className="absolute -top-4 -left-4 w-8 h-8 border-t-4 border-l-4 border-emerald-400" />
            <div className="absolute -top-4 -right-4 w-8 h-8 border-t-4 border-r-4 border-cyan-400" />
            <div className="absolute -bottom-4 -left-4 w-8 h-8 border-b-4 border-l-4 border-indigo-400" />
            <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b-4 border-r-4 border-lime-300" />

            <div className="bg-slate-900/50 border-4 border-slate-800 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] opacity-70 pointer-events-none" />
              {/* Magazine-style header */}
              <div className="border-b-4 border-emerald-400 bg-gradient-to-r from-slate-900 to-slate-800/90 p-8 relative">
                <div className="absolute inset-y-0 right-12 w-px bg-gradient-to-b from-transparent via-emerald-400/50 to-transparent" />
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-emerald-300 text-sm font-bold tracking-[0.3em] mb-2">AURA PRINT INTEL</div>
                    <h2 className="text-4xl font-black text-white mb-2">YOUR PRACTICE ANALYSIS</h2>
                    <div className="flex items-center gap-4 text-slate-300">
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                        {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="text-emerald-400">•</span>
                      <span>Blueprint ready</span>
                    </div>
                  </div>
                  <button
                    onClick={handleDownload}
                    className="group flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-full shadow-lg transform hover:scale-105 transition-all"
                  >
                    <Download size={20} />
                    EXPORT TXT
                  </button>
                </div>
              </div>

              {/* Report content with newspaper-style columns */}
              <div className="p-10 bg-gradient-to-br from-slate-900 via-[#0c1f2f] to-slate-950">
                <div className="relative">
                  {/* Decorative quote marks */}
                  <div className="absolute -top-2 -left-2 text-6xl font-serif text-emerald-400/20">"</div>
                  <div className="prose prose-invert prose-lg max-w-none">
                    <pre className="text-slate-200 text-base whitespace-pre-wrap font-mono leading-relaxed bg-transparent border-0 p-0 border-l-4 border-emerald-400/30 pl-8">
                      {reportText}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Footer stamp */}
              <div className="border-t-2 border-slate-800 bg-slate-950 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-300">
                  <Sparkles size={16} />
                  <span className="text-sm font-bold">POWERED BY DEEPSEEK AI</span>
                </div>
                <div className="text-slate-400 text-sm">Press print — analog safe</div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State - Creative Illustration */}
        {!reportText && !isLoading && (
          <div className="min-h-[500px] flex items-center justify-center">
            <div className="max-w-2xl text-center">
              {/* Layered graphic element */}
              <div className="relative inline-block mb-12">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 blur-2xl opacity-30" />
                <div className="relative">
                  <div className="w-48 h-48 bg-gradient-to-br from-emerald-400/15 to-cyan-400/15 border-4 border-emerald-400/50 transform rotate-6 absolute top-0 left-0" />
                  <div className="w-48 h-48 bg-gradient-to-br from-indigo-400/15 to-cyan-400/15 border-4 border-indigo-400/50 transform -rotate-6 absolute top-4 left-4" />
                  <div className="w-48 h-48 bg-slate-900 border-4 border-lime-300 relative flex items-center justify-center">
                    <FileText className="w-20 h-20 text-lime-200" />
                  </div>
                </div>
              </div>

              <h2 className="text-5xl font-black text-white mb-6 leading-tight">
                READY TO<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-200 to-indigo-300">
                  PRINT YOUR INTEL?
                </span>
              </h2>
              <p className="text-xl text-slate-200 mb-10 leading-relaxed">
                Generate a tactile briefing of your practice journey. Think neon blueprint meets analog press—ready to pin, share, or drop into your notebook.
              </p>

              {/* Feature tags */}
              <div className="flex flex-wrap justify-center gap-3">
                <div className="px-5 py-2 bg-emerald-400/10 border-2 border-emerald-400/40 text-emerald-200 font-bold transform -rotate-2">
                  RISO TEXTURE
                </div>
                <div className="px-5 py-2 bg-cyan-400/10 border-2 border-cyan-400/40 text-cyan-200 font-bold transform rotate-1">
                  HUMAN-SAFE REDACTION
                </div>
                <div className="px-5 py-2 bg-indigo-400/10 border-2 border-indigo-400/40 text-indigo-200 font-bold transform -rotate-1">
                  SMART SUMMARIES
                </div>
                <div className="px-5 py-2 bg-lime-300/10 border-2 border-lime-300/40 text-lime-200 font-bold transform rotate-2">
                  BLUEPRINT METRICS
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
