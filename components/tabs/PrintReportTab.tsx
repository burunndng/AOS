import React, { useState } from 'react';
import { Download, Loader } from 'lucide-react';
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
    <div className="flex flex-col h-full w-full max-w-6xl mx-auto p-6 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-100 mb-2">Print Report</h1>
        <p className="text-slate-400">Generate an LLM-powered analysis of your practice data</p>
      </div>

      {/* Controls */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={handleGenerateReport}
          disabled={isLoading}
          className="flex items-center gap-2 px-6 py-3 bg-accent text-slate-900 rounded-lg font-semibold hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? (
            <>
              <Loader size={18} className="animate-spin" />
              Generating...
            </>
          ) : (
            'Generate Report'
          )}
        </button>

        {reportText && (
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-3 bg-slate-700 text-slate-100 rounded-lg font-semibold hover:bg-slate-600 transition-all"
          >
            <Download size={18} />
            Download TXT
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-900/30 border border-red-700 text-red-200 rounded-lg">
          <p className="font-semibold">Error:</p>
          <p>{error}</p>
        </div>
      )}

      {/* Report Display */}
      {reportText && (
        <div className="flex-1 bg-slate-900/50 border border-slate-700 rounded-lg p-6 overflow-y-auto">
          <pre className="text-slate-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">
            {reportText}
          </pre>
        </div>
      )}

      {/* Empty State */}
      {!reportText && !isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-400 mb-4">Click "Generate Report" to create an analysis of your practice data</p>
            <p className="text-slate-500 text-sm">Your data will be redacted before being sent to the LLM for analysis</p>
          </div>
        </div>
      )}
    </div>
  );
}
