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
    <div className="relative min-h-full w-full overflow-y-auto bg-gradient-to-br from-slate-950 via-orange-950/20 to-slate-950">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-br from-orange-500/10 to-pink-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 left-20 w-80 h-80 bg-gradient-to-tr from-amber-500/10 to-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-r from-pink-500/5 to-rose-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Asymmetric Hero Header */}
        <div className="mb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <div className="inline-block mb-4 px-4 py-1.5 bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-500/30 rounded-full">
              <span className="text-orange-300 text-sm font-medium tracking-wide">INSIGHTS & ANALYTICS</span>
            </div>
            <h1 className="text-7xl lg:text-8xl font-black mb-6 leading-none">
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-pink-400 to-orange-300">
                Your
              </span>
              <span className="block text-white">Practice</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">
                Report
              </span>
            </h1>
            <p className="text-xl text-slate-300 max-w-xl leading-relaxed">
              Transform your practice data into actionable insights powered by deep AI analysis
            </p>
          </div>

          {/* Stats sidebar */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-gradient-to-br from-orange-500/10 to-transparent border-l-4 border-orange-500 p-6 transform -rotate-1">
              <div className="text-5xl font-black text-orange-400 mb-2">AI</div>
              <div className="text-slate-300">Powered Analysis Engine</div>
            </div>
            <div className="bg-gradient-to-br from-pink-500/10 to-transparent border-l-4 border-pink-500 p-6 transform rotate-1">
              <div className="text-5xl font-black text-pink-400 mb-2">100%</div>
              <div className="text-slate-300">Privacy Protected</div>
            </div>
          </div>
        </div>

        {/* Feature Pills - Horizontal Scroll */}
        <div className="mb-12 flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-orange-500/20">
          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/90 border border-orange-500/30 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-orange-500/60 transition-colors">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Brain className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <div className="font-bold text-white">Pattern Recognition</div>
                <div className="text-sm text-slate-400">Deep learning insights</div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/90 border border-pink-500/30 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-pink-500/60 transition-colors">
              <div className="p-2 bg-pink-500/20 rounded-lg">
                <Shield className="w-6 h-6 text-pink-400" />
              </div>
              <div>
                <div className="font-bold text-white">Secure Processing</div>
                <div className="text-sm text-slate-400">Data redacted first</div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/90 border border-amber-500/30 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-amber-500/60 transition-colors">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <Eye className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="font-bold text-white">Progress Tracking</div>
                <div className="text-sm text-slate-400">See your growth</div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-orange-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative bg-slate-900/90 border border-rose-500/30 rounded-2xl px-6 py-4 flex items-center gap-3 hover:border-rose-500/60 transition-colors">
              <div className="p-2 bg-rose-500/20 rounded-lg">
                <Zap className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <div className="font-bold text-white">Instant Export</div>
                <div className="text-sm text-slate-400">Download as TXT</div>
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
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-none blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
            <div className="relative bg-gradient-to-r from-orange-500 to-pink-500 px-10 py-5 rounded-none shadow-2xl transform hover:scale-105 hover:-rotate-1 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:rotate-0">
              <div className="flex items-center gap-3 text-white">
                {isLoading ? (
                  <>
                    <Loader size={24} className="animate-spin" />
                    <span className="text-xl font-black tracking-tight">GENERATING...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={24} className="animate-pulse" />
                    <span className="text-xl font-black tracking-tight">GENERATE REPORT</span>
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
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-none blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative bg-slate-900 border-4 border-amber-500 px-10 py-5 rounded-none shadow-2xl transform hover:scale-105 hover:rotate-1 transition-all duration-300">
                <div className="flex items-center gap-3 text-amber-400">
                  <Download size={24} />
                  <span className="text-xl font-black tracking-tight">DOWNLOAD</span>
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Error Display - Magazine Style */}
        {error && (
          <div className="mb-12 relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-rose-500 transform -rotate-1" />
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
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 blur-3xl opacity-50 animate-pulse" />
                <Loader className="relative w-24 h-24 text-orange-400 animate-spin" style={{ animationDuration: '2s' }} />
              </div>
              <h3 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400 mb-4 animate-pulse">
                ANALYZING
              </h3>
              <div className="flex justify-center gap-2 mb-6">
                <div className="w-4 h-4 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-4 h-4 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
                <div className="w-4 h-4 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                <div className="w-4 h-4 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                <div className="w-4 h-4 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }} />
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
            <div className="absolute -top-4 -left-4 w-8 h-8 border-t-4 border-l-4 border-orange-500" />
            <div className="absolute -top-4 -right-4 w-8 h-8 border-t-4 border-r-4 border-pink-500" />
            <div className="absolute -bottom-4 -left-4 w-8 h-8 border-b-4 border-l-4 border-pink-500" />
            <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b-4 border-r-4 border-orange-500" />

            <div className="bg-slate-900/50 border-4 border-slate-800 shadow-2xl">
              {/* Magazine-style header */}
              <div className="border-b-4 border-orange-500 bg-gradient-to-r from-slate-900 to-slate-800 p-8">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-orange-500 text-sm font-bold tracking-widest mb-2">AURA INTELLIGENCE REPORT</div>
                    <h2 className="text-4xl font-black text-white mb-2">YOUR PRACTICE ANALYSIS</h2>
                    <div className="flex items-center gap-4 text-slate-400">
                      <span className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-orange-500 rounded-full" />
                        {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="text-orange-500">•</span>
                      <span>AI Generated</span>
                    </div>
                  </div>
                  <button
                    onClick={handleDownload}
                    className="group flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-none shadow-lg transform hover:scale-105 transition-all"
                  >
                    <Download size={20} />
                    EXPORT
                  </button>
                </div>
              </div>

              {/* Report content with newspaper-style columns */}
              <div className="p-10 bg-gradient-to-br from-slate-900 to-slate-950">
                <div className="relative">
                  {/* Decorative quote marks */}
                  <div className="absolute -top-2 -left-2 text-6xl font-serif text-orange-500/20">"</div>
                  <div className="prose prose-invert prose-lg max-w-none">
                    <pre className="text-slate-200 text-base whitespace-pre-wrap font-mono leading-relaxed bg-transparent border-0 p-0 border-l-4 border-orange-500/30 pl-8">
                      {reportText}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Footer stamp */}
              <div className="border-t-2 border-slate-800 bg-slate-950 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-orange-500">
                  <Sparkles size={16} />
                  <span className="text-sm font-bold">POWERED BY DEEPSEEK AI</span>
                </div>
                <div className="text-slate-500 text-sm">End of Report</div>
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
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 blur-2xl opacity-30" />
                <div className="relative">
                  <div className="w-48 h-48 bg-gradient-to-br from-orange-500/20 to-pink-500/20 border-4 border-orange-500/50 transform rotate-6 absolute top-0 left-0" />
                  <div className="w-48 h-48 bg-gradient-to-br from-pink-500/20 to-rose-500/20 border-4 border-pink-500/50 transform -rotate-6 absolute top-4 left-4" />
                  <div className="w-48 h-48 bg-slate-900 border-4 border-amber-500 relative flex items-center justify-center">
                    <FileText className="w-20 h-20 text-amber-500" />
                  </div>
                </div>
              </div>

              <h2 className="text-5xl font-black text-white mb-6 leading-tight">
                READY TO<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400">
                  UNLOCK INSIGHTS?
                </span>
              </h2>
              <p className="text-xl text-slate-300 mb-10 leading-relaxed">
                Hit the big orange button above to generate a comprehensive analysis of your practice journey.
                Our AI will examine patterns, track progress, and surface meaningful insights.
              </p>

              {/* Feature tags */}
              <div className="flex flex-wrap justify-center gap-3">
                <div className="px-5 py-2 bg-orange-500/10 border-2 border-orange-500/30 text-orange-400 font-bold transform -rotate-2">
                  PATTERN DETECTION
                </div>
                <div className="px-5 py-2 bg-pink-500/10 border-2 border-pink-500/30 text-pink-400 font-bold transform rotate-1">
                  TREND ANALYSIS
                </div>
                <div className="px-5 py-2 bg-amber-500/10 border-2 border-amber-500/30 text-amber-400 font-bold transform -rotate-1">
                  SMART SUMMARIES
                </div>
                <div className="px-5 py-2 bg-rose-500/10 border-2 border-rose-500/30 text-rose-400 font-bold transform rotate-2">
                  GROWTH METRICS
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
