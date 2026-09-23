/**
 * Intelligence Hub — Strict Parsing & Retry Tests
 * Verifies: schema-validated parsing, evidence-ID hallucination guard,
 * and the single bounded retry on schema failure.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StorageManager } from '../../.claude/lib/storageManager';
import * as predictiveEngine from '../predictiveGuidanceEngine';
import * as patternRecognitionEngine from '../patternRecognitionEngine';

// Mock supabase with chainable query builder
vi.mock('../supabaseClient', () => {
  const chain: any = {
    select: () => chain,
    insert: () => chain,
    update: () => chain,
    upsert: () => chain,
    delete: () => chain,
    eq: () => chain,
    neq: () => chain,
    order: () => chain,
    limit: () => chain,
    single: () => Promise.resolve({ data: null, error: null }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
  };
  return { supabase: { from: () => chain, auth: { getUser: () => Promise.resolve({ data: { user: null }, error: null }) } } };
});

// Mock contextAggregator to avoid undefined context errors
vi.mock('../../utils/contextAggregator', () => ({
  hashContext: vi.fn().mockReturnValue('mock-hash-123'),
}));

// Mock OpenRouter before importing the service
vi.mock('../openRouterService', () => ({
  generateOpenRouterResponse: vi.fn(),
  buildMessagesWithSystem: vi.fn((_system: string, messages: unknown[]) => messages),
}));

vi.mock('../predictiveGuidanceEngine', () => ({
  analyzeTrajectoriesForRisk: vi.fn(),
  forecastNextChallenge: vi.fn(),
  recommendProactiveAction: vi.fn(),
  predictDevelopmentalStage: vi.fn(),
}));

vi.mock('../patternRecognitionEngine', () => ({
  clusterInsights: vi.fn(),
  detectPatternFamilies: vi.fn(),
}));

// Import service under test
import { getIntelligentGuidance, clearGuidanceCache } from '../intelligenceHub';
import { generateOpenRouterResponse } from '../openRouterService';

const createInsight = (id: string): any => ({
  id,
  mindToolType: 'IFS Session',
  mindToolSessionId: `session-${id}`,
  mindToolName: 'IFS Session',
  mindToolReport: 'Report',
  mindToolShortSummary: 'Summary',
  detectedPattern: 'pattern',
  suggestedShadowWork: [],
  suggestedNextSteps: [],
  suggestedPractices: [],
  status: 'pending',
  dateCreated: new Date().toISOString(),
});

const buildContext = (overrides: Record<string, unknown> = {}): any => ({
  currentPracticeStack: [],
  practiceNotes: {},
  completionHistory: [],
  wizardSessions: [],
  integratedInsights: [createInsight('ins-1')],
  pendingPatterns: [],
  developmentalStage: undefined,
  attachmentStyle: undefined,
  primaryChallenges: [],
  ...overrides,
});

const validJson = JSON.stringify({
  synthesis: 'Synthesis.',
  primaryFocus: 'Focus.',
  recommendations: {},
  reasoning: {
    whatINoticed: ['Observation A.', 'Observation B.'],
    howItConnects: ['Connection C.'],
  },
  cautions: [],
  evidenceInsightIds: ['ins-1', 'ins-x'],
});

describe('Intelligence Hub — strict parsing & retry', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.mocked(generateOpenRouterResponse).mockReset();
    StorageManager.clearAll();
    await clearGuidanceCache('user-1');
    await clearGuidanceCache('user-2');

    // Setup default mock behaviors
    vi.mocked(predictiveEngine.analyzeTrajectoriesForRisk).mockReturnValue([]);
    vi.mocked(predictiveEngine.forecastNextChallenge).mockReturnValue(null);
    vi.mocked(predictiveEngine.recommendProactiveAction).mockReturnValue({
      action: 'Act now',
      priority: 'high',
      practices: [],
      wizards: [],
      timing: 'soon',
    });
    vi.mocked(predictiveEngine.predictDevelopmentalStage).mockReturnValue('integration');
    vi.mocked(patternRecognitionEngine.clusterInsights).mockResolvedValue([]);
    vi.mocked(patternRecognitionEngine.detectPatternFamilies).mockResolvedValue([]);
  });

  it('parses a valid first response and filters hallucinated evidence IDs', async () => {
    vi.mocked(generateOpenRouterResponse).mockResolvedValueOnce({
      success: true,
      text: validJson,
    });

    const result = await getIntelligentGuidance('user-1', buildContext());

    expect(result.evidenceInsightIds).toEqual(['ins-1']);
    expect(result.reasoning.whatINoticed).toHaveLength(2);
    expect(vi.mocked(generateOpenRouterResponse)).toHaveBeenCalledTimes(1);
  });

  it('retries once on schema failure, then succeeds', async () => {
    vi.mocked(generateOpenRouterResponse)
      .mockResolvedValueOnce({ success: true, text: '{"synthesis": "only"}' })
      .mockResolvedValueOnce({ success: true, text: validJson });

    const result = await getIntelligentGuidance('user-2', buildContext());

    expect(vi.mocked(generateOpenRouterResponse)).toHaveBeenCalledTimes(2);
    expect(result.synthesis).toBe('Synthesis.');
  });
});
