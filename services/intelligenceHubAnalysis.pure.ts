/**
 * Intelligence Hub Analysis — Pure synchronous functions only
 * Safe to import in a Web Worker and on the main thread
 * (no network calls, no StorageManager, no openRouterService)
 *
 * Contains: analyzeRecurringThemes, analyzeCrossPracticeConnections,
 * extractKeywords, analyzeContradictions, plus analyzeInsightsSync —
 * the single orchestration entry point shared by the worker and the
 * main-thread fallback path in intelligenceHubWorkerClient.
 */

import type { IntegratedInsight } from '../types';

/**
 * Cap insights before O(n²) analysis to avoid worker/main-thread blowup
 * in analyzeCrossPracticeConnections.
 */
export const MAX_INSIGHTS_PER_ANALYSIS = 50;

export interface InsightAnalysisResult {
  recurringThemes: string[];
  crossPracticeConnections: string[];
  contradictions: string[];
}

/**
 * Analyze recurring themes across insights
 * Clusters insights by detectedPattern similarity and identifies patterns that appear 2+ times
 */
export function analyzeRecurringThemes(insights: IntegratedInsight[]): string[] {
  if (insights.length === 0) return [];

  const themes: string[] = [];
  const patternGroups = new Map<string, any[]>();

  // Fast pass: Group by detectedPattern
  for (const insight of insights) {
    const pattern = insight.detectedPattern.toLowerCase().trim();
    if (!patternGroups.has(pattern)) {
      patternGroups.set(pattern, []);
    }
    patternGroups.get(pattern)!.push(insight);
  }

  // Identify recurring patterns (2+ insights)
  for (const [pattern, group] of Array.from(patternGroups.entries())) {
    if (group.length >= 2) {
      const wizardTypesSet = new Set(group.map(i => i.mindToolType));
      const wizardTypes = Array.from(wizardTypesSet);
      const confidence = wizardTypes.length >= 3 ? 'High' : wizardTypes.length >= 2 ? 'Moderate' : 'Low';

      const evidence = group.map(i => `${i.mindToolType} (${i.mindToolShortSummary})`).join('; ');

      themes.push(
        `Recurring theme across ${group.length} insights: ${pattern}. ` +
        `Evidence: ${evidence}. ` +
        `Pattern based on ${group.length} insights from ${wizardTypes.length} wizard types. Confidence: ${confidence}.`
      );
    }
  }

  return themes;
}

/**
 * Analyze cross-practice connections
 * Identifies when patterns overlap across different wizard types and finds developmental links
 */
export function analyzeCrossPracticeConnections(insights: IntegratedInsight[]): string[] {
  if (insights.length < 2) return [];

  const connections: string[] = [];
  const wizardTypeGroups = new Map<string, any[]>();

  // Group by wizard type
  for (const insight of insights) {
    if (!wizardTypeGroups.has(insight.mindToolType)) {
      wizardTypeGroups.set(insight.mindToolType, []);
    }
    wizardTypeGroups.get(insight.mindToolType)!.push(insight);
  }

  // Only analyze if we have multiple wizard types
  if (wizardTypeGroups.size < 2) return [];

  // Deep pass: Look for thematic overlaps by comparing concise pattern labels and summaries
  const allInsights = Array.from(wizardTypeGroups.values()).flat();

  for (let i = 0; i < allInsights.length; i++) {
    for (let j = i + 1; j < allInsights.length; j++) {
      const insightA = allInsights[i];
      const insightB = allInsights[j];

      // Skip if same wizard type
      if (insightA.mindToolType === insightB.mindToolType) continue;

      // Look for keyword overlap in concise pattern labels and summaries (not verbose free-text reports)
      const keywordsA = extractKeywords(insightA.detectedPattern + ' ' + insightA.mindToolShortSummary);
      const keywordsB = extractKeywords(insightB.detectedPattern + ' ' + insightB.mindToolShortSummary);

      const overlap = keywordsA.filter(k => keywordsB.includes(k));

      if (overlap.length >= 3) {
        const wizardTypes = [insightA.mindToolType, insightB.mindToolType];
        connections.push(
          `Connection detected: Your ${insightA.mindToolType} work relates to ${insightB.mindToolType} - ` +
          `both involve ${overlap.slice(0, 3).join(', ')}. ` +
          `Cross-validated across ${wizardTypes.join(' and ')}. Suggests deeper structure.`
        );
      }
    }
  }

  return connections;
}

/**
 * Extract meaningful keywords from text for pattern matching
 */
export function extractKeywords(text: string): string[] {
  const stopwords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'that', 'this', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'my', 'your', 'his', 'her', 'its', 'our', 'their']);

  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopwords.has(w));

  // Count frequency and return most common
  const freq = new Map<string, number>();
  for (const word of words) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  return Array.from(freq.entries())
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);
}

/**
 * Analyze contradictions and tensions
 * Identifies opposing patterns held simultaneously
 */
export function analyzeContradictions(insights: IntegratedInsight[]): string[] {
  if (insights.length < 2) return [];

  const tensions: string[] = [];

  // Define opposing pattern keywords
  const opposingPairs = [
    { a: ['control', 'controlling', 'dominate', 'power'], b: ['surrender', 'let go', 'release', 'accept'] },
    { a: ['withdraw', 'isolate', 'alone', 'distance'], b: ['connect', 'engage', 'close', 'intimate'] },
    { a: ['perfect', 'perfection', 'flawless'], b: ['accept', 'imperfect', 'flaw', 'mistake'] },
    { a: ['rational', 'logic', 'think', 'mind'], b: ['emotional', 'feel', 'heart', 'emotion'] },
    { a: ['independent', 'self-reliant', 'autonomous'], b: ['dependent', 'need', 'support', 'help'] },
    { a: ['active', 'doing', 'action', 'achieve'], b: ['passive', 'being', 'rest', 'receive'] },
    { a: ['express', 'speak', 'voice', 'assert'], b: ['suppress', 'silence', 'hide', 'withhold'] },
  ];

  for (let i = 0; i < insights.length; i++) {
    for (let j = i + 1; j < insights.length; j++) {
      const insightA = insights[i];
      const insightB = insights[j];

      const textA = (insightA.detectedPattern + ' ' + insightA.mindToolShortSummary).toLowerCase();
      const textB = (insightB.detectedPattern + ' ' + insightB.mindToolShortSummary).toLowerCase();

      for (const pair of opposingPairs) {
        const hasA = pair.a.some(keyword => textA.includes(keyword));
        const hasB = pair.b.some(keyword => textB.includes(keyword));

        if (hasA && hasB) {
          tensions.push(
            `Tension mapped: You both ${insightA.detectedPattern} (${insightA.mindToolType}) and ` +
            `${insightB.detectedPattern} (${insightB.mindToolType}). ` +
            `Context: These appear in different wizard contexts. ` +
            `Polarity detected - not contradiction, but different contexts. Sophisticated holding.`
          );
          break;
        }
      }
    }
  }

  return tensions;
}

/**
 * Synchronous orchestration entry point — used by the Web Worker and by the
 * main-thread fallback when the worker is unavailable.
 * Applies the shared insight cap before the O(n²) passes.
 */
export function analyzeInsightsSync(integratedInsights: IntegratedInsight[]): InsightAnalysisResult {
  const insights = integratedInsights.slice(0, MAX_INSIGHTS_PER_ANALYSIS);

  return {
    recurringThemes: analyzeRecurringThemes(insights),
    crossPracticeConnections: analyzeCrossPracticeConnections(insights),
    contradictions: analyzeContradictions(insights),
  };
}
