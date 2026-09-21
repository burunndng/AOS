import { describe, it, expect } from 'vitest';
import type { IntegratedInsight } from '../types';
import {
  MAX_INSIGHTS_PER_ANALYSIS,
  analyzeContradictions,
  analyzeCrossPracticeConnections,
  analyzeInsightsSync,
  analyzeRecurringThemes,
  extractKeywords,
} from './intelligenceHubAnalysis.pure';

/**
 * Parity locks for the extraction from src/workers/intelligenceHubWorker.ts.
 * Exact-string assertions written against the copied source at extraction time.
 */
function mkInsight(
  detectedPattern: string,
  mindToolType: string,
  mindToolShortSummary = 'short summary'
): IntegratedInsight {
  return {
    id: `insight-${detectedPattern}-${mindToolType}`,
    detectedPattern,
    mindToolShortSummary,
    mindToolType,
  } as unknown as IntegratedInsight;
}

describe('intelligenceHubAnalysis.pure', () => {
  describe('analyzeRecurringThemes', () => {
    it('returns empty for no insights', () => {
      expect(analyzeRecurringThemes([])).toEqual([]);
    });

    it('groups a detectedPattern repeated across 2+ insights (case-insensitive)', () => {
      const themes = analyzeRecurringThemes([
        mkInsight('Avoiding conflict', 'IFS Session'),
        mkInsight('avoiding conflict', 'Somatic Practice'),
      ]);

      expect(themes).toHaveLength(1);
      expect(themes[0]).toContain('Recurring theme across 2 insights: avoiding conflict.');
      expect(themes[0]).toContain('Pattern based on 2 insights from 2 wizard types. Confidence: Moderate.');
    });

    it('does not group single occurrences', () => {
      expect(analyzeRecurringThemes([mkInsight('unique pattern', 'IFS Session')])).toEqual([]);
    });
  });

  describe('analyzeCrossPracticeConnections', () => {
    it('detects 3+ keyword overlap across different wizard types', () => {
      // Each keyword must repeat >=3 times within one insight's text to survive extractKeywords
      const summary = 'control control surrender surrender acceptance acceptance';
      const connections = analyzeCrossPracticeConnections([
        mkInsight('control surrender acceptance', 'IFS Session', summary),
        mkInsight('control surrender acceptance', 'Somatic Practice', summary),
      ]);

      expect(connections).toHaveLength(1);
      expect(connections[0]).toContain('Connection detected');
      expect(connections[0]).toContain('IFS Session');
      expect(connections[0]).toContain('Somatic Practice');
    });

    it('requires at least two distinct wizard types', () => {
      const summary = 'control control surrender surrender acceptance acceptance';
      expect(
        analyzeCrossPracticeConnections([
          mkInsight('control surrender acceptance', 'IFS Session', summary),
          mkInsight('control surrender acceptance', 'IFS Session', summary),
        ])
      ).toEqual([]);
    });
  });

  describe('extractKeywords', () => {
    it('keeps words repeated >=3 times, drops stopwords and short words', () => {
      expect(extractKeywords('the the the control control control a a')).toEqual(['control']);
    });
  });

  describe('analyzeContradictions', () => {
    it('flags control vs surrender held across insights', () => {
      const tensions = analyzeContradictions([
        mkInsight('need to control everything', 'IFS Session'),
        mkInsight('learning to surrender', 'Somatic Practice'),
      ]);

      expect(tensions).toHaveLength(1);
      expect(tensions[0]).toContain('Tension mapped');
      expect(tensions[0]).toContain('Polarity detected');
    });

    it('does not flag aligned insights', () => {
      expect(
        analyzeContradictions([
          mkInsight('need to control everything', 'IFS Session'),
          mkInsight('tight control patterns', 'Somatic Practice'),
        ])
      ).toEqual([]);
    });
  });

  describe('analyzeInsightsSync', () => {
    it('returns all three analyses from one call', () => {
      const result = analyzeInsightsSync([
        mkInsight('avoiding conflict', 'IFS Session', 'control control control'),
        mkInsight('avoiding conflict', 'Somatic Practice', 'surrender surrender surrender'),
      ]);

      expect(result.recurringThemes).toHaveLength(1);
      expect(result.crossPracticeConnections).toEqual([]);
      expect(result.contradictions).toHaveLength(1);
    });

    it(`caps analysis at ${MAX_INSIGHTS_PER_ANALYSIS} insights`, () => {
      const unique = Array.from({ length: MAX_INSIGHTS_PER_ANALYSIS }, (_, i) =>
        mkInsight(`pattern-${i}`, 'IFS Session')
      );

      // The only duplicate sits at index 50 — excluded by the cap, so no theme may appear
      const duplicateBeyondCap = [...unique, mkInsight('pattern-0', 'Somatic Practice')];
      expect(analyzeInsightsSync(duplicateBeyondCap).recurringThemes).toEqual([]);

      // Sanity: the same duplicate inside the cap does produce a theme
      const duplicateWithinCap = [
        ...unique.slice(0, MAX_INSIGHTS_PER_ANALYSIS - 1),
        mkInsight('pattern-0', 'Somatic Practice'),
      ];
      expect(analyzeInsightsSync(duplicateWithinCap).recurringThemes).toHaveLength(1);
    });
  });
});
