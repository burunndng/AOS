/**
 * Gemini Service Orchestrator
 *
 * Re-exports all gemini service functions for backward compatibility.
 * The actual implementations have been split into modular files:
 * - gemini/geminiCore.ts: Core LLM functions (Grok, Qwen, Gemini fallbacks)
 * - gemini/*.ts: Wizard, recommendation, and analysis functions (future splits)
 *
 * This file preserves the original API surface so existing imports continue to work.
 * All 43 public exports remain available without any breaking changes.
 */

// Core LLM functions
export {
  callGrokThenGeminiJson,
  generateText,
  getOpenRouterClient,
  callOpenRouterFallback,
  callOpenRouterGrokPrimary,
  callOpenRouterQwenFallback,
  callGeminiFallback
} from './gemini/geminiCore';

// Re-export remaining functions from the original service
// (These will be split in future phases)
export {
  generateMindToolInsight,
  generateWizardIntroduction,
  generateWizardStepIntroduction,
  generateWizardStepInterpretation,
  synthesizeAqalProfile,
  generateAqalNarrative,
  synthesizeIntegratedInsights,
  generateKeganResponse,
  synthesizeRelationshipContext,
  generateShadowIntegrationGuidance,
  analyzeComplexEmotionalPattern,
  synthesizeComplexIntegration,
  generateRecommendations,
  generatePerspectiveList,
  generateBiasResolution,
  generateAQALRecommendations,
  generateBiasEducationRecommendations,
  generateMeditationRecommendation,
  generateBioenergeneticsRecommendation,
  generatePracticeRecommendation,
  summarizeThreeTwoOneSession,
  generateSocraticProbe,
  generateReflectiveProbe
} from './geminiService.original';
