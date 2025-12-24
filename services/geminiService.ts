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

// Re-export ALL remaining functions from the original service
// (These will be split in future phases into modular files)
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
  generateReflectiveProbe,
  generateAqalReport,
  explainPractice,
  explainAttachmentPractices,
  getCoachResponse,
  analyzeKeganStage,
  analyzeProbeResponse,
  analyzeRelationalPatterns,
  analyzeRoleAlignment,
  articulateSubjectTo,
  detectAttachmentStyle,
  detectPatternsAndSuggestShadowWork,
  exploreOrigin,
  extractPartInfo,
  generateAssumptionBoundaryProbe,
  generateContradictionProbe,
  generateIntegralReflection,
  generateIntegrationInsight,
  generatePracticeResearch,
  generatePracticeScript,
  generatePracticeStructure,
  generateProbeIntegratedInsights,
  generateRoleActionSuggestion,
  generateShadowPatternInsights,
  generateShadowWorkInsight,
  generateShadowWorkStructure,
  generateSpeechFromText,
  generateSpiritualContext,
  generateSpiritualPracticeStructure,
  generateSubjectByObjectProbe,
  getDailyReflection,
  getPersonalizedHowTo,
  getRelationalPatternResponse,
  populateCustomPractice,
  refinePractice,
  suggestSubjectObjectExperiments,
  summarizeIFSSession
} from './geminiService.original';
