import React, { useState } from 'react';
import { FileText, Download, AlertCircle, CheckCircle } from 'lucide-react';

interface PrintReportTabProps {
  userId: string;
}

interface ReportState {
  status: 'idle' | 'generating' | 'success' | 'error';
  progress: number;
  data: any | null;
  error: string | null;
}

/**
 * Mock function to simulate API call to Deepseek
 * This function may throw an error to simulate API failures
 */
async function callDeepseekReport(userId: string): Promise<any> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate random failures (30% chance)
  if (Math.random() < 0.3) {
    throw new Error('Deepseek API temporarily unavailable');
  }
  
  return {
    userId,
    reportType: 'comprehensive',
    timestamp: new Date().toISOString(),
    data: {
      summary: 'User progress analysis complete',
      insights: ['Insight 1', 'Insight 2', 'Insight 3']
    }
  };
}

/**
 * Mock function to redact and summarize data
 * This function may throw an error to simulate processing failures
 */
async function redactAndSummarizeData(rawData: any): Promise<any> {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Simulate random failures (20% chance)
  if (Math.random() < 0.2) {
    throw new Error('Data processing failed');
  }
  
  return {
    ...rawData,
    redacted: true,
    summarized: true,
    processedAt: new Date().toISOString()
  };
}

export default function PrintReportTab({ userId }: PrintReportTabProps) {
  const [state, setState] = useState<ReportState>({
    status: 'idle',
    progress: 0,
    data: null,
    error: null
  });

  /**
   * BUG: This function has progress tracking issues
   * - Progress gets stuck at 95% when errors occur
   * - The finally block clears the interval but doesn't set progress to 100%
   * - Error state doesn't gracefully recover
   */
  const handleGenerateReport = async () => {
    setState({
      status: 'generating',
      progress: 0,
      data: null,
      error: null
    });

    // Simulate progress with interval
    const progressInterval = setInterval(() => {
      setState(prev => {
        if (prev.progress < 95) {
          return { ...prev, progress: prev.progress + 5 };
        }
        return prev;
      });
    }, 200);

    try {
      // Step 1: Call Deepseek API
      const rawData = await callDeepseekReport(userId);
      
      // Step 2: Redact and summarize
      const processedData = await redactAndSummarizeData(rawData);
      
      // Success path
      setState({
        status: 'success',
        progress: 100,
        data: processedData,
        error: null
      });
    } catch (error) {
      // BUG: Progress doesn't reach 100% on error
      // BUG: User flow is halted without clear recovery path
      setState(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        // BUG: progress stays at 95% instead of completing
      }));
    } finally {
      clearInterval(progressInterval);
      // BUG: Should set progress to 100% here regardless of success/failure
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <header>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono text-slate-100 tracking-tighter">
          Print Report
        </h1>
        <p className="text-sm sm:text-base text-slate-400 mt-2">
          Generate and download a comprehensive report of your practice journey
        </p>
      </header>

      <section className="bg-slate-800/50 border border-slate-700/80 rounded-lg p-6">
        <div className="text-center">
          <FileText size={48} className="mx-auto text-accent mb-4" />
          <h2 className="text-2xl font-bold text-slate-100 mb-3">
            Generate Your Practice Report
          </h2>
          <p className="text-slate-400 mb-6 max-w-2xl mx-auto">
            Create a detailed report including your practice history, insights, and progress analysis
          </p>

          <button
            onClick={handleGenerateReport}
            disabled={state.status === 'generating'}
            className="btn-luminous font-bold py-2 px-5 rounded-lg flex items-center gap-2 transition disabled:cursor-not-allowed disabled:opacity-50 mx-auto"
          >
            {state.status === 'generating' ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Generating Report...
              </>
            ) : (
              <>
                <Download size={16} /> Generate Report
              </>
            )}
          </button>

          {/* Progress Bar */}
          {state.status === 'generating' && (
            <div className="mt-6 max-w-md mx-auto">
              <div className="w-full bg-slate-700 rounded-full h-2.5">
                <div
                  className="bg-accent h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${state.progress}%` }}
                ></div>
              </div>
              <p className="text-sm text-slate-400 mt-2">{state.progress}% complete</p>
            </div>
          )}

          {/* Error Message */}
          {state.status === 'error' && (
            <div className="mt-6 max-w-md mx-auto bg-red-900/30 border border-red-500/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-400 mb-2">
                <AlertCircle size={20} />
                <span className="font-semibold">Error</span>
              </div>
              <p className="text-sm text-red-300">{state.error}</p>
              <button
                onClick={handleGenerateReport}
                className="mt-3 text-sm text-red-400 hover:text-red-300 underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Success Message */}
          {state.status === 'success' && state.data && (
            <div className="mt-6 max-w-md mx-auto bg-green-900/30 border border-green-500/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-green-400 mb-2">
                <CheckCircle size={20} />
                <span className="font-semibold">Success</span>
              </div>
              <p className="text-sm text-green-300">Report generated successfully!</p>
              <button
                className="mt-3 text-sm text-green-400 hover:text-green-300 underline"
                onClick={() => {
                  // Download functionality would go here
                  console.log('Downloading report...', state.data);
                  alert('Report download started');
                }}
              >
                Download Report
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Report Preview */}
      {state.data && (
        <section className="bg-slate-800/50 border border-slate-800 rounded-lg p-5">
          <h3 className="text-xl font-bold text-slate-100 mb-3">Report Preview</h3>
          <div className="text-slate-300 space-y-2">
            <p><strong>User ID:</strong> {state.data.userId}</p>
            <p><strong>Generated:</strong> {new Date(state.data.timestamp).toLocaleString()}</p>
            <p><strong>Summary:</strong> {state.data.data?.summary}</p>
            {state.data.data?.insights && (
              <div>
                <strong>Insights:</strong>
                <ul className="list-disc list-inside ml-4 mt-1">
                  {state.data.data.insights.map((insight: string, index: number) => (
                    <li key={index}>{insight}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
