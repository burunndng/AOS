/**
 * Intelligence Hub Worker Client
 * Provides a clean interface for communicating with the Web Worker
 * Handles message passing, promise-based API, and error handling
 */

interface AnalysisRequest {
  integratedInsights: any[];
}

interface AnalysisResult {
  id: string;
  recurringThemes: string[];
  crossPracticeConnections: string[];
  contradictions: string[];
}

interface AnalysisError {
  id: string;
  error: string;
}

type AnalysisResponse = AnalysisResult | AnalysisError;

let worker: Worker | null = null;
const pendingRequests = new Map<string, (result: AnalysisResponse) => void>();

/**
 * Initialize the worker
 */
function initializeWorker(): Worker {
  if (worker) return worker;

  try {
    // Use ?worker import syntax for Vite
    // This is resolved at runtime, not build time
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    const WorkerModule = new URL(
      /* @vite-ignore */ '../workers/intelligenceHubWorker.ts?worker',
      import.meta.url
    );
    worker = new Worker(WorkerModule, { type: 'module' });

    worker.onmessage = (event: MessageEvent<AnalysisResponse>) => {
      const { id } = event.data;
      const resolve = pendingRequests.get(id);
      if (resolve) {
        resolve(event.data);
        pendingRequests.delete(id);
      }
    };

    worker.onerror = (error: ErrorEvent) => {
      console.error('[IntelligenceHubWorker] Worker error:', error);
      // Clear all pending requests on worker error
      for (const [id, resolve] of pendingRequests.entries()) {
        resolve({
          id,
          error: `Worker error: ${error.message}`,
        });
        pendingRequests.delete(id);
      }
    };

    console.log('[IntelligenceHubWorker] Worker initialized');
    return worker;
  } catch (error) {
    console.error('[IntelligenceHubWorker] Failed to initialize worker:', error);
    throw error;
  }
}

/**
 * Perform analysis in the worker
 * Returns a promise that resolves when analysis is complete
 */
export async function analyzeInsights(
  integratedInsights: any[]
): Promise<{
  recurringThemes: string[];
  crossPracticeConnections: string[];
  contradictions: string[];
}> {
  const workerInstance = initializeWorker();

  // Generate unique request ID
  const id = `analysis-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  return new Promise((resolve, reject) => {
    // Set a timeout to prevent hanging requests
    const timeout = setTimeout(() => {
      pendingRequests.delete(id);
      reject(new Error('Analysis request timed out after 30 seconds'));
    }, 30000);

    pendingRequests.set(id, (response: AnalysisResponse) => {
      clearTimeout(timeout);

      if ('error' in response) {
        reject(new Error(response.error));
      } else {
        resolve({
          recurringThemes: response.recurringThemes,
          crossPracticeConnections: response.crossPracticeConnections,
          contradictions: response.contradictions,
        });
      }
    });

    // Send message to worker
    try {
      workerInstance.postMessage({
        id,
        type: 'analyze',
        payload: { integratedInsights },
      });
    } catch (error) {
      clearTimeout(timeout);
      pendingRequests.delete(id);
      reject(error);
    }
  });
}

/**
 * Terminate the worker (useful for cleanup)
 */
export function terminateWorker(): void {
  if (worker) {
    worker.terminate();
    worker = null;
    pendingRequests.clear();
    console.log('[IntelligenceHubWorker] Worker terminated');
  }
}

/**
 * Get worker status (for debugging)
 */
export function getWorkerStatus(): {
  initialized: boolean;
  pendingRequests: number;
} {
  return {
    initialized: worker !== null,
    pendingRequests: pendingRequests.size,
  };
}
