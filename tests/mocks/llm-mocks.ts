/**
 * LLM API Mocks
 * Mock responses for Gemini, OpenRouter, and Groq APIs
 */

import { vi } from 'vitest';

/**
 * Mock Gemini API response
 */
export const mockGeminiResponse = (text: string) => ({
  response: {
    text: () => text,
    candidates: [{
      content: {
        parts: [{ text }],
        role: 'model',
      },
      finishReason: 'STOP',
      index: 0,
    }],
  },
});

/**
 * Mock streaming Gemini response
 */
export const mockGeminiStreamResponse = async function* (chunks: string[]) {
  for (const chunk of chunks) {
    yield {
      text: () => chunk,
      candidates: [{
        content: {
          parts: [{ text: chunk }],
          role: 'model',
        },
      }],
    };
  }
};

/**
 * Mock OpenRouter API response
 */
export const mockOpenRouterResponse = (content: string) => ({
  choices: [{
    message: {
      role: 'assistant',
      content,
    },
    finish_reason: 'stop',
    index: 0,
  }],
  usage: {
    prompt_tokens: 100,
    completion_tokens: 50,
    total_tokens: 150,
  },
});

/**
 * Mock Intelligence Hub guidance
 */
export const mockIntelligenceHubGuidance = {
  synthesis: 'Based on your recent work, you are developing stronger awareness.',
  primaryFocus: 'Continue exploring shadow patterns with IFS work.',
  recommendations: {
    nextWizard: {
      type: 'IFSWizard',
      name: 'Internal Family Systems',
      reason: 'Your recent sessions show patterns that would benefit from parts work.',
      focus: 'Explore protective parts',
      priority: 'high' as const,
      confidence: 0.85,
      evidence: ['session-123', 'insight-456'],
      timing: 'this_week' as const,
    },
    practiceChanges: {
      add: [{
        practiceName: 'Morning Meditation',
        reason: 'Build foundational awareness',
        priority: 'medium' as const,
        startTiming: 'now',
        timeCommitment: '10 min/day',
        sequenceWeek: 1,
        sequenceGuidance: 'Start with basic breath awareness',
        expectedBenefits: 'Increased calm and clarity',
        integrationTips: 'Practice at same time daily',
      }],
      remove: [],
      modify: [],
    },
    insightWork: {
      pattern: 'Self-criticism appears when facing challenges',
      approachSuggestion: 'Work with the inner critic using IFS',
    },
    stackBalance: {
      body: '20%',
      mind: '30%',
      spirit: '15%',
      shadow: '35%',
    },
  },
  reasoning: {
    whatINoticed: [
      'Recurring pattern of self-doubt',
      'Strong intellectual understanding',
      'Limited somatic awareness',
    ],
    whyThisMatters: [
      'Self-doubt blocks growth',
      'Need embodied practice',
      'Balance required',
    ],
    howItConnects: [
      'Mind work supports shadow work',
      'Body awareness grounds insights',
      'Spirit practice integrates',
    ],
  },
  cautions: [
    'Go slow with shadow work',
    'Seek support if needed',
    'Balance intensity with rest',
  ],
};

/**
 * Mock local vector search results
 */
export const mockVectorSearchResults = [
  {
    id: 'practice-1',
    score: 0.95,
    metadata: {
      type: 'practice' as const,
      practiceTitle: 'Mindful Breathing',
      category: 'spirit',
      difficulty: 'beginner' as const,
      duration: 10,
    },
  },
  {
    id: 'practice-2',
    score: 0.87,
    metadata: {
      type: 'practice' as const,
      practiceTitle: 'Body Scan',
      category: 'body',
      difficulty: 'beginner' as const,
      duration: 15,
    },
  },
];

/**
 * Create mock LLM service
 */
export const createMockLLMService = () => ({
  generateText: vi.fn().mockResolvedValue('Mock LLM response'),
  generateStream: vi.fn().mockImplementation(mockGeminiStreamResponse(['chunk1', 'chunk2'])),
  healthCheck: vi.fn().mockResolvedValue({ status: 'ok', message: 'Mock LLM healthy' }),
});
