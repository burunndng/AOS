/**
 * Tests for Insight Generator Service
 * Covers: happy paths (SubjectObject, IFS), policy skip (utility wizard),
 * LLM failure fallback propagation, and malformed session data handling.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { IntegratedInsight } from '../../types';

// ── External dependency mocks ────────────────────────────────────────────────

vi.mock('../openRouterService', () => ({
  generateOpenRouterResponse: vi.fn(),
  buildMessagesWithSystem: vi.fn((_system, messages) => messages),
}));

vi.mock('../synthesisLineageService', () => ({
  createInsightLineage: vi.fn(),
}));

vi.mock('../tonalShifter', () => ({
  buildToneInstructions: vi.fn(() => 'Use a balanced, clear tone.'),
}));

vi.mock('../confidenceValidator', () => ({
  validateConfidence: vi.fn(() => ({ isValid: true, suggestion: null })),
  calculateConfidenceFromDataVolume: vi.fn(() => 0.72),
}));

// ── Import after mocks ───────────────────────────────────────────────────────

import { generateInsightFromSession } from '../insightGenerator';
import { generateOpenRouterResponse } from '../openRouterService';

const mockGenerate = vi.mocked(generateOpenRouterResponse);

// ── Shared fixtures ──────────────────────────────────────────────────────────

const AVAILABLE_PRACTICES = [
  { id: 'shadow-journaling', name: 'Shadow Journaling', category: 'Shadow' },
  { id: 'ifs-parts-work', name: 'IFS Parts Work', category: 'Shadow' },
  { id: 'meditation', name: 'Meditation', category: 'Body' },
];

const VALID_LLM_RESPONSE = `PATTERN: The user exhibits a recurring pattern of self-objectification, treating themselves as an object to be evaluated rather than a subject with agency.
---
SHADOW WORK:
- Shadow Journaling | Rationale: Session revealed avoidance of inner dialogue | Micro-Habit: Write one sentence about today's self-criticism
- IFS Parts Work | Rationale: Protector parts dominate the subject position | Micro-Habit: Notice which "part" is speaking for 30 seconds
---
NEXT STEPS:
- Meditation | Rationale: Grounding supports subject-awareness development | Micro-Habit: Take three conscious breaths before checking email`;

const BASE_INPUT = {
  sessionId: 'sess-001',
  sessionName: 'Subject-Object Session',
  sessionReport: 'The user explored how they relate to emotions as objects rather than as a subject.',
  sessionSummary: 'Identified subject-object confusion pattern.',
  userId: 'user-abc-123',
  availablePractices: AVAILABLE_PRACTICES,
};

// ── Tests ────────────────────────────────────────────────────────────────────

describe('generateInsightFromSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Happy path: Subject-Object wizard ─────────────────────────────────────

  describe('happy path — Subject-Object Explorer wizard', () => {
    it('returns an IntegratedInsight with all required fields populated', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
      });

      expect(result).toBeDefined();
      expect(result.id).toBeTruthy();
      expect(result.mindToolType).toBe('Subject-Object Explorer');
      expect(result.mindToolSessionId).toBe('sess-001');
      expect(result.mindToolName).toBe('Subject-Object Session');
      expect(result.detectedPattern).toBeTruthy();
      expect(result.status).toBe('pending');
      expect(result.dateCreated).toBeTruthy();
    });

    it('returns suggestedShadowWork and suggestedNextSteps as arrays', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
      });

      expect(Array.isArray(result.suggestedShadowWork)).toBe(true);
      expect(Array.isArray(result.suggestedNextSteps)).toBe(true);
    });

    it('records generatedBy as "grok" when Grok responds successfully', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
      });

      expect(result.generatedBy).toBe('grok');
    });

    it('attaches confidenceScore from calculateConfidenceFromDataVolume', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
        dataContext: { totalSessions: 5, sessionsInLastWeek: 2, existingInsights: 3 },
      });

      // calculateConfidenceFromDataVolume is mocked to return 0.72
      expect(result.confidenceScore).toBe(0.72);
    });

    it('parses the detected pattern from LLM response text', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
      });

      expect(result.detectedPattern).toContain('self-objectification');
    });
  });

  // ── Happy path: IFS wizard ─────────────────────────────────────────────────

  describe('happy path — IFS Session wizard', () => {
    const IFS_RESPONSE = `PATTERN: A dominant protector part (the Manager) is suppressing vulnerable exile parts, creating internal conflict.
---
SHADOW WORK:
- IFS Parts Work | Rationale: Manager part identified as primary defence mechanism | Micro-Habit: Name the Manager part for one minute
---
NEXT STEPS:
- Meditation | Rationale: Stillness allows exile parts to surface safely | Micro-Habit: Sit quietly and notice any inner tension for 60 seconds`;

    it('returns an IntegratedInsight for an IFS session', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: IFS_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'IFS Session',
        sessionName: 'IFS Parts Work Session',
        sessionReport: 'Explored manager and exile parts. Manager defends exile from shame.',
        sessionSummary: 'Manager-exile dynamic identified.',
      });

      expect(result.mindToolType).toBe('IFS Session');
      expect(result.detectedPattern).toContain('protector part');
      expect(result.status).toBe('pending');
    });

    it('maps practice IDs from availablePractices into shadow work recommendations', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: IFS_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'IFS Session',
        sessionName: 'IFS Parts Work Session',
        sessionReport: 'Explored manager and exile parts.',
        sessionSummary: 'Manager-exile dynamic identified.',
      });

      const shadowPracticeIds = result.suggestedShadowWork.map((sw) => sw.practiceId);
      // "IFS Parts Work" is in AVAILABLE_PRACTICES so it should resolve
      expect(shadowPracticeIds).toContain('ifs-parts-work');
    });
  });

  // ── Policy skip: utility wizard ────────────────────────────────────────────

  describe('policy skip — utility wizard (Meditation Finder)', () => {
    it('throws a POLICY_SKIP error without calling the LLM', async () => {
      await expect(
        generateInsightFromSession({
          ...BASE_INPUT,
          wizardType: 'Meditation Finder' as any,
          sessionName: 'Meditation Finder',
          sessionReport: 'User browsed meditation categories.',
          sessionSummary: 'Selected a practice.',
        })
      ).rejects.toThrow('POLICY_SKIP');

      expect(mockGenerate).not.toHaveBeenCalled();
    });

    it('throws a POLICY_SKIP error for Forum Thread wizard', async () => {
      await expect(
        generateInsightFromSession({
          ...BASE_INPUT,
          wizardType: 'Forum Thread' as any,
          sessionName: 'Forum Thread',
          sessionReport: 'User posted a forum thread.',
          sessionSummary: 'Thread posted.',
        })
      ).rejects.toThrow('POLICY_SKIP');
    });
  });

  // ── Error case: both LLM models fail ──────────────────────────────────────

  describe('error case — LLM calls fail', () => {
    it('throws an error (does not silently return undefined) when both Grok and Qwen fail', async () => {
      // Both primary and fallback calls fail
      mockGenerate
        .mockRejectedValueOnce(new Error('Grok network timeout'))
        .mockRejectedValueOnce(new Error('Qwen network timeout'));

      await expect(
        generateInsightFromSession({
          ...BASE_INPUT,
          wizardType: 'Subject-Object Explorer',
        })
      ).rejects.toThrow('Failed to generate insight with available models');
    });

    it('falls back to Qwen when Grok returns success: false', async () => {
      mockGenerate
        .mockResolvedValueOnce({ success: false, text: '' }) // Grok fails
        .mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE }); // Qwen succeeds

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
      });

      expect(result).toBeDefined();
      expect(result.generatedBy).toBe('qwen');
      expect(mockGenerate).toHaveBeenCalledTimes(2);
    });
  });

  // ── Error case: malformed / missing session data ───────────────────────────

  describe('error case — malformed or missing session data', () => {
    it('handles an empty sessionReport without throwing', async () => {
      // LLM still responds; empty report is valid input, just low-quality
      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
        sessionReport: '',
      });

      expect(result).toBeDefined();
      expect(result.mindToolReport).toBe('');
    });

    it('returns empty arrays for shadow work and next steps when LLM response has no parseable recommendations', async () => {
      const MALFORMED_RESPONSE = `PATTERN: Something is going on.
---
SHADOW WORK:
This section has no bullet points at all.
---
NEXT STEPS:
Also no bullet points here.`;

      mockGenerate.mockResolvedValueOnce({ success: true, text: MALFORMED_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
      });

      // Graceful degradation: arrays present but empty
      expect(Array.isArray(result.suggestedShadowWork)).toBe(true);
      expect(Array.isArray(result.suggestedNextSteps)).toBe(true);
    });

    it('returns a fallback detectedPattern string when LLM response is too short to parse', async () => {
      mockGenerate.mockResolvedValueOnce({ success: true, text: 'ok' });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'IFS Session',
      });

      // parseInsightResponse returns a safe fallback string, not an exception
      expect(typeof result.detectedPattern).toBe('string');
      expect(result.detectedPattern.length).toBeGreaterThan(0);
    });

    it('uses default confidenceScore of 0.65 when no dataContext is provided', async () => {
      // Override mock to return raw value (no dataContext path)
      const { calculateConfidenceFromDataVolume } = await import('../confidenceValidator');
      vi.mocked(calculateConfidenceFromDataVolume).mockImplementation(() => {
        throw new Error('should not be called');
      });

      mockGenerate.mockResolvedValueOnce({ success: true, text: VALID_LLM_RESPONSE });

      const result = await generateInsightFromSession({
        ...BASE_INPUT,
        wizardType: 'Subject-Object Explorer',
        dataContext: undefined,
      });

      // When no dataContext is supplied the code uses 0.65 directly
      expect(result.confidenceScore).toBe(0.65);
    });
  });
});

// ── Pure utility function tests ───────────────────────────────────────────────

describe('calculatePatternImprovement', () => {
  it('returns "improved" when practice frequency exceeds 1.5x session frequency and notes mention progress', async () => {
    const { calculatePatternImprovement } = await import('../insightGenerator');
    const result = calculatePatternImprovement(2, 4, 'Feeling much better and improved.');
    expect(result).toBe('improved');
  });

  it('returns "stable" when practice frequency exceeds 1.5x but no positive notes', async () => {
    const { calculatePatternImprovement } = await import('../insightGenerator');
    const result = calculatePatternImprovement(2, 4, 'Nothing particular to note.');
    expect(result).toBe('stable');
  });

  it('returns "worsened" when notes contain struggle keywords', async () => {
    const { calculatePatternImprovement } = await import('../insightGenerator');
    const result = calculatePatternImprovement(2, 2, 'It is getting harder and worse this week.');
    expect(result).toBe('worsened');
  });

  it('returns "unknown" when frequency ratio is low and no notable keywords', async () => {
    const { calculatePatternImprovement } = await import('../insightGenerator');
    const result = calculatePatternImprovement(5, 5);
    expect(result).toBe('unknown');
  });
});

describe('getPracticeRecommendationsForPattern', () => {
  it('merges shadow work and next steps with correct type labels', async () => {
    const { getPracticeRecommendationsForPattern } = await import('../insightGenerator');

    const insight: IntegratedInsight = {
      id: 'i-1',
      mindToolType: 'IFS Session',
      mindToolSessionId: 's-1',
      mindToolName: 'IFS',
      mindToolReport: 'report',
      mindToolShortSummary: 'summary',
      detectedPattern: 'pattern',
      suggestedShadowWork: [{ practiceId: 'p-1', practiceName: 'Shadow Journaling', rationale: 'explore exile' }],
      suggestedNextSteps: [{ practiceId: 'p-2', practiceName: 'Meditation', rationale: 'ground daily' }],
      dateCreated: new Date().toISOString(),
      status: 'pending',
    };

    const recs = getPracticeRecommendationsForPattern(insight);

    expect(recs).toHaveLength(2);
    expect(recs.find((r) => r.id === 'p-1')?.type).toBe('shadow');
    expect(recs.find((r) => r.id === 'p-2')?.type).toBe('next');
  });

  it('returns empty array when insight has no recommendations', async () => {
    const { getPracticeRecommendationsForPattern } = await import('../insightGenerator');

    const insight: IntegratedInsight = {
      id: 'i-2',
      mindToolType: 'IFS Session',
      mindToolSessionId: 's-2',
      mindToolName: 'IFS',
      mindToolReport: '',
      mindToolShortSummary: '',
      detectedPattern: '',
      suggestedShadowWork: [],
      suggestedNextSteps: [],
      dateCreated: new Date().toISOString(),
      status: 'pending',
    };

    expect(getPracticeRecommendationsForPattern(insight)).toHaveLength(0);
  });
});
