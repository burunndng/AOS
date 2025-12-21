import React, { useState } from 'react';
import { FileText, Download, AlertCircle, CheckCircle } from 'lucide-react';
import { ReportState, ReportData } from '../types';

interface PrintReportTabProps {
  userId: string;
}

/**
 * Mock function to simulate API call to Deepseek
 * This function may throw an error to simulate API failures
 */
async function callDeepseekReport(userId: string): Promise<ReportData> {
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
async function redactAndSummarizeData(rawData: ReportData): Promise<ReportData> {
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
   * FIXED: Generate report with proper progress tracking and error handling
   * - Progress always reaches 100% regardless of success or failure
   * - Graceful error recovery with clear user feedback
   * - Enhanced logging for debugging
   * - State properly reflects all outcomes
   */
  const handleGenerateReport = async () => {
    console.log('[PrintReportTab] Starting report generation for userId:', userId);
    
    setState({
      status: 'generating',
      progress: 0,
      data: null,
      error: null
    });

    // Simulate progress with interval (stops at 95% to allow final update)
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
      console.log('[PrintReportTab] Calling Deepseek API...');
      const rawData = await callDeepseekReport(userId);
      console.log('[PrintReportTab] Deepseek API call successful');
      
      // Step 2: Redact and summarize
      console.log('[PrintReportTab] Processing data...');
      const processedData = await redactAndSummarizeData(rawData);
      console.log('[PrintReportTab] Data processing successful');
      
      // FIXED: Clear interval before final state update
      clearInterval(progressInterval);
      
      // Success path - progress reaches 100%
      setState({
        status: 'success',
        progress: 100,
        data: processedData,
        error: null
      });
      
      console.log('[PrintReportTab] Report generation completed successfully');
    } catch (error) {
      // FIXED: Graceful error handling with complete progress
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('[PrintReportTab] Error during report generation:', errorMessage);
      
      // FIXED: Clear interval before error state update
      clearInterval(progressInterval);
      
      // FIXED: Progress reaches 100% even on error, with proper error state
      setState({
        status: 'error',
        progress: 100,
        data: null,
        error: errorMessage
      });
      
      console.log('[PrintReportTab] Report generation failed but progress completed');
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

      <section className="bg-slate-800/50 border border-slate-700/80 rounded-lg p-4 sm:p-6">
        <div className="text-center">
          <FileText size={48} className="mx-auto text-accent mb-4" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100 mb-3">
            Generate Your Practice Report
          </h2>
          <p className="text-sm sm:text-base text-slate-400 mb-6 max-w-2xl mx-auto px-2">
            Create a detailed report including your practice history, insights, and progress analysis
          </p>

          <button
            onClick={handleGenerateReport}
            disabled={state.status === 'generating'}
            className="btn-luminous font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition disabled:cursor-not-allowed disabled:opacity-50 mx-auto touch-target w-full sm:w-auto"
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

          {/* Progress Bar - Enhanced with better completion feedback */}
          {state.status === 'generating' && (
            <div className="mt-6 max-w-md mx-auto px-4 sm:px-0">
              <div className="w-full bg-slate-700 rounded-full h-3">
                <div
                  className="bg-accent h-3 rounded-full transition-all duration-300"
                  style={{ width: `${state.progress}%` }}
                ></div>
              </div>
              <p className="text-sm sm:text-base text-slate-400 mt-2">
                {state.progress}% complete
              </p>
            </div>
          )}

          {/* Error Message - Enhanced with better recovery UX */}
          {state.status === 'error' && (
            <div className="mt-6 max-w-md mx-auto bg-red-900/30 border border-red-500/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-400 mb-2">
                <AlertCircle size={20} className="flex-shrink-0" />
                <span className="font-semibold text-sm sm:text-base">Report Generation Failed</span>
              </div>
              <p className="text-sm text-red-300 mb-3">{state.error}</p>
              <p className="text-xs sm:text-sm text-slate-400 mb-3">
                The operation completed but encountered an issue. You can try again or contact support if the problem persists.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={handleGenerateReport}
                  className="text-sm bg-red-600 hover:bg-red-500 text-white px-4 py-3 rounded transition touch-target w-full sm:w-auto"
                >
                  Try Again
                </button>
                <button
                  onClick={() => setState({ status: 'idle', progress: 0, data: null, error: null })}
                  className="text-sm bg-slate-700 hover:bg-slate-600 text-white px-4 py-3 rounded transition touch-target w-full sm:w-auto"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Success Message */}
          {state.status === 'success' && state.data && (
            <div className="mt-6 max-w-md mx-auto bg-green-900/30 border border-green-500/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-green-400 mb-2">
                <CheckCircle size={20} className="flex-shrink-0" />
                <span className="font-semibold text-sm sm:text-base">Success</span>
              </div>
              <p className="text-sm text-green-300">Report generated successfully!</p>
              <button
                className="mt-3 w-full sm:w-auto bg-green-600 hover:bg-green-500 text-white px-4 py-3 rounded transition touch-target text-sm font-semibold"
                onClick={() => {
                  // Download functionality would go here
                  console.log('Downloading report...', state.data);
                  alert('Report download started');
                }}
              >
                <Download size={16} className="inline mr-2" />
                Download Report
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Report Preview */}
      {state.data && (
        <section className="bg-slate-800/50 border border-slate-800 rounded-lg p-4 sm:p-5">
          <h3 className="text-lg sm:text-xl font-bold text-slate-100 mb-3">Report Preview</h3>
          <div className="text-slate-300 space-y-3 text-sm sm:text-base">
            <div className="break-words">
              <strong className="block sm:inline">User ID:</strong> 
              <span className="block sm:inline sm:ml-2">{state.data.userId}</span>
            </div>
            <div className="break-words">
              <strong className="block sm:inline">Generated:</strong> 
              <span className="block sm:inline sm:ml-2">{new Date(state.data.timestamp).toLocaleString()}</span>
            </div>
            <div className="break-words">
              <strong className="block mb-1">Summary:</strong> 
              <p className="text-slate-400">{state.data.data?.summary}</p>
            </div>
            {state.data.data?.insights && (
              <div className="break-words">
                <strong className="block mb-1">Insights:</strong>
                <ul className="list-disc list-inside ml-2 sm:ml-4 mt-1 space-y-1">
                  {state.data.data.insights.map((insight: string, index: number) => (
                    <li key={index} className="text-slate-400">{insight}</li>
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
