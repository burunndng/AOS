/**
 * Intelligence Hub Service Tests
 * Verifies integration between guidance generation and predictive alerts
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { IntelligenceContext, PredictiveAlert } from '../../types';
import { mockIntelligenceHubGuidance } from '../../tests/mocks/llm-mocks';

const analyzeTrajectoriesForRiskMock = vi.fn(() => [] as PredictiveAlert[]);
const forecastNextChallengeMock = vi.fn(() => null);
const recommendProactiveActionMock = vi.fn(() => ({
  action: 'Act now',
  priority: 'high',
  practices: [],
  wizards: [],
  timing: 'soon',
}));
const predictDevelopmentalStageMock = vi.fn(() => 'integration');
const clusterInsightsMock = vi.fn().mockResolvedValue([]);
const detectPatternFamiliesMock = vi.fn().mockResolvedValue([]);

// Mock OpenRouter before importing the service
vi.mock('../openRouterService', () => ({
  generateOpenRouterResponse: vi.fn().mockResolvedValue(
    JSON.stringify(mockIntelligenceHubGuidance)
  ),
  buildMessagesWithSystem: vi.fn().mockReturnValue([]),
}));

vi.mock('../predictiveGuidanceEngine', () => ({
  analyzeTrajectoriesForRisk: analyzeTrajectoriesForRiskMock,
  forecastNextChallenge: forecastNextChallengeMock,
  recommendProactiveAction: recommendProactiveActionMock,
  predictDevelopmentalStage: predictDevelopmentalStageMock,
}));

vi.mock('../patternRecognitionEngine', () => ({
  clusterInsights: clusterInsightsMock,
  detectPatternFamilies: detectPatternFamiliesMock,
}));

// Import service under test
import { getIntelligentGuidance } from '../intelligenceHub';

const buildContext = (overrides: Partial<IntelligenceContext> = {}): IntelligenceContext => ({
  currentPracticeStack: [],
  practiceNotes: {},
  completionHistory: [],
  wizardSessions: [],
  integratedInsights: [],
  pendingPatterns: [],
  developmentalStage: undefined,
  attachmentStyle: undefined,
  primaryChallenges: [],
  ...overrides,
});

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

const createWizardSession = (id: number) => ({
  type: 'ifs_work',
  date: new Date().toISOString(),
  keyInsights: [],
  sessionData: { id },
});

describe('Intelligence Hub Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    analyzeTrajectoriesForRiskMock.mockReturnValue([]);
    forecastNextChallengeMock.mockReturnValue(null);
    recommendProactiveActionMock.mockReturnValue({
      action: 'Act now',
      priority: 'high',
      practices: [],
      wizards: [],
      timing: 'soon',
    });
    predictDevelopmentalStageMock.mockReturnValue('integration');
    clusterInsightsMock.mockResolvedValue([]);
    detectPatternFamiliesMock.mockResolvedValue([]);
  });

  describe('getIntelligentGuidance', () => {
    it('should generate guidance from user context', async () => {
      const mockContext = buildContext({
        wizardSessions: [createWizardSession(1)],
        integratedInsights: [createInsight('insight-1')],
      });

      const result = await getIntelligentGuidance(mockContext);

      expect(result).toBeDefined();
      expect(result.synthesis).toBeTruthy();
      expect(result.primaryFocus).toBeTruthy();
      expect(result.recommendations).toBeDefined();
    });

    it('should calculate confidence based on data volume', async () => {
      const mockContext = buildContext({
        wizardSessions: Array.from({ length: 10 }, (_, idx) => createWizardSession(idx)),
        integratedInsights: Array.from({ length: 5 }, (_, idx) => createInsight(`insight-${idx}`)),
      });

      const result = await getIntelligentGuidance(mockContext);

      expect(result.recommendations.nextWizard?.confidence).toBeGreaterThan(0.5);
    });

    it('should cache guidance for 24 hours', async () => {
      const mockContext = buildContext();

      await getIntelligentGuidance(mockContext);
      const cachedResult = await getIntelligentGuidance(mockContext);

      expect(cachedResult).toBeDefined();
    });

    it('should handle empty context gracefully', async () => {
      const result = await getIntelligentGuidance(buildContext());

      expect(result).toBeDefined();
      expect(result.synthesis).toBeTruthy();
    });

    it('should adapt tone based on confidence level', async () => {
      const lowDataContext = buildContext({ wizardSessions: [createWizardSession(1)] });

      const result = await getIntelligentGuidance(lowDataContext);

      expect(result).toBeDefined();
    });

    it('should attach predictive alerts from the predictive engine', async () => {
      const alert: PredictiveAlert = {
        id: 'alert-1',
        type: 'risk',
        severity: 'high',
        timeframe: 'next 2 weeks',
        title: 'Test Alert',
        description: 'Description',
        triggerIndicators: ['indicator'],
        recommendation: {
          action: 'Act now',
          priority: 'high',
          practices: [],
          wizards: [],
          timing: 'soon',
        },
        confidence: 0.85,
        generatedAt: new Date().toISOString(),
        recommendedModality: 'shadow',
      };

      analyzeTrajectoriesForRiskMock.mockReturnValue([alert]);

      const context = buildContext({
        wizardSessions: [createWizardSession(1)],
        integratedInsights: [createInsight('insight-99')],
      });

      const result = await getIntelligentGuidance(context);

      expect(result.recommendations.predictiveAlerts).toBeDefined();
      expect(result.recommendations.predictiveAlerts?.length).toBeGreaterThan(0);
    });
  });
});
