/**
 * Intelligence Hub Web Worker
 * Handles expensive synchronous analysis off the main thread
 * Receives: IntelligenceContext → Returns: analysis results (recurring themes, connections, contradictions)
 *
 * This worker processes all O(n²) analysis operations so they don't block the UI
 */

import type { IntegratedInsight } from '../../types';
import { analyzeTrajectoriesForRisk, predictDevelopmentalStage, forecastNextChallenge, recommendProactiveAction } from '../../services/predictiveGuidanceEngine';
import { detectCrossModalPatterns } from '../../services/crossModalAnalyzer.pure';
import { analyzeInsightsSync } from '../../services/intelligenceHubAnalysis.pure';

type WorkerMessage =
  | { id: string; type: 'analyze'; payload: { integratedInsights: IntegratedInsight[] } }
  | { id: string; type: 'analyzeTrajectoriesForRisk'; payload: { insights: IntegratedInsight[]; sessions: any[] } }
  | { id: string; type: 'predictDevelopmentalStage'; payload: { sessions: any[]; insights: IntegratedInsight[] } }
  | { id: string; type: 'forecastNextChallenge'; payload: { patterns: any[]; recentInsights: IntegratedInsight[] } }
  | { id: string; type: 'recommendProactiveAction'; payload: { forecast: any } }
  | { id: string; type: 'detectCrossModalPatterns'; payload: { sessions: any[] } };

// Worker message handler
self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  const { id, type, payload } = event.data;

  if (type === 'analyze') {
    try {
      const { integratedInsights } = payload as { integratedInsights: IntegratedInsight[] };
      self.postMessage({
        id,
        ...analyzeInsightsSync(integratedInsights),
      });
    } catch (error) {
      self.postMessage({
        id,
        error: error instanceof Error ? error.message : 'Unknown error in worker',
      });
    }
  } else if (type === 'analyzeTrajectoriesForRisk') {
    try {
      const p = payload as { insights: IntegratedInsight[]; sessions: any[] };
      const result = analyzeTrajectoriesForRisk(p.insights, p.sessions);
      self.postMessage({ id, result });
    } catch (error) {
      self.postMessage({ id, error: error instanceof Error ? error.message : 'Unknown error in worker' });
    }
  } else if (type === 'predictDevelopmentalStage') {
    try {
      const p = payload as { sessions: any[]; insights: IntegratedInsight[] };
      const result = predictDevelopmentalStage(p.sessions, p.insights);
      self.postMessage({ id, result });
    } catch (error) {
      self.postMessage({ id, error: error instanceof Error ? error.message : 'Unknown error in worker' });
    }
  } else if (type === 'forecastNextChallenge') {
    try {
      const p = payload as { patterns: any[]; recentInsights: IntegratedInsight[] };
      const result = forecastNextChallenge(p.patterns, p.recentInsights);
      self.postMessage({ id, result });
    } catch (error) {
      self.postMessage({ id, error: error instanceof Error ? error.message : 'Unknown error in worker' });
    }
  } else if (type === 'recommendProactiveAction') {
    try {
      const p = payload as { forecast: any };
      const result = recommendProactiveAction(p.forecast);
      self.postMessage({ id, result });
    } catch (error) {
      self.postMessage({ id, error: error instanceof Error ? error.message : 'Unknown error in worker' });
    }
  } else if (type === 'detectCrossModalPatterns') {
    try {
      const p = payload as { sessions: any[] };
      const result = detectCrossModalPatterns(p.sessions);
      self.postMessage({ id, result });
    } catch (error) {
      self.postMessage({ id, error: error instanceof Error ? error.message : 'Unknown error in worker' });
    }
  }
};
