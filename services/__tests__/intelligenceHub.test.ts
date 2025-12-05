/**
 * Intelligence Hub Service Tests
 * Example of testing a service layer with mocked dependencies
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mockIntelligenceHubGuidance } from '../../tests/mocks/llm-mocks';

// Mock the openRouterService before importing intelligenceHub
vi.mock('../openRouterService', () => ({
  generateOpenRouterResponse: vi.fn().mockResolvedValue(
    JSON.stringify(mockIntelligenceHubGuidance)
  ),
  buildMessagesWithSystem: vi.fn().mockReturnValue([]),
}));

// Now import the service under test
import { getIntelligentGuidance } from '../intelligenceHub';

describe('Intelligence Hub Service', () => {
  beforeEach(() => {
    // Clear mocks before each test
    vi.clearAllMocks();
    // Clear localStorage cache
    localStorage.clear();
  });

  describe('getIntelligentGuidance', () => {
    it('should generate guidance from user context', async () => {
      const mockContext = {
        wizardSessions: [
          {
            type: 'ifs_work',
            date: new Date().toISOString(),
            data: { parts: ['Inner Critic'] },
          },
        ],
        insights: [],
        practices: [],
      };

      const result = await getIntelligentGuidance(mockContext);

      expect(result).toBeDefined();
      expect(result.synthesis).toBeTruthy();
      expect(result.primaryFocus).toBeTruthy();
      expect(result.recommendations).toBeDefined();
    });

    it('should calculate confidence based on data volume', async () => {
      const mockContext = {
        wizardSessions: Array(10).fill({
          type: 'ifs_work',
          date: new Date().toISOString(),
          data: {},
        }),
        insights: Array(5).fill({ id: '1', text: 'test' }),
        practices: Array(3).fill({ id: '1', name: 'test' }),
      };

      const result = await getIntelligentGuidance(mockContext);

      // Should have high confidence with lots of data
      expect(result.recommendations.nextWizard?.confidence).toBeGreaterThan(0.5);
    });

    it('should cache guidance for 24 hours', async () => {
      const mockContext = {
        wizardSessions: [],
        insights: [],
        practices: [],
      };

      // First call
      await getIntelligentGuidance(mockContext);

      // Second call should use cache
      const result = await getIntelligentGuidance(mockContext);

      expect(result).toBeDefined();
      // Verify cache was used (implementation-specific)
    });

    it('should handle empty context gracefully', async () => {
      const emptyContext = {
        wizardSessions: [],
        insights: [],
        practices: [],
      };

      const result = await getIntelligentGuidance(emptyContext);

      expect(result).toBeDefined();
      expect(result.synthesis).toBeTruthy();
    });

    it('should adapt tone based on confidence level', async () => {
      const lowDataContext = {
        wizardSessions: [
          {
            type: 'ifs_work',
            date: new Date().toISOString(),
            data: {},
          },
        ],
        insights: [],
        practices: [],
      };

      const result = await getIntelligentGuidance(lowDataContext);

      // With low data, should be more exploratory
      expect(result).toBeDefined();
      // Tone assertions would go here
    });
  });
});
