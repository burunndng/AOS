#!/usr/bin/env bash
#
# Script to split geminiService.ts into modular files
# Run from project root: bash scripts/split-gemini-service.sh
#

set -euo pipefail

SOURCE_FILE="services/geminiService.ts"
TARGET_DIR="services/gemini"

echo "Splitting $SOURCE_FILE into modular files..."

# Ensure target directory exists
mkdir -p "$TARGET_DIR"

# ============================================================================
# 1. Extract geminiCore.ts (lines 1-200 + helper functions)
# ============================================================================
echo "Creating geminiCore.ts..."

cat > "$TARGET_DIR/geminiCore.ts" << 'CORE_EOF'
/**
 * Gemini Service Core
 *
 * Base LLM call logic, API clients, and core utilities:
 * - GoogleGenAI client initialization
 * - OpenRouter client for Grok 4.1
 * - Primary/fallback architecture
 * - callGrokThenGeminiJson<T>() - main JSON call function
 * - generateText() - simple text generation
 */

import { GoogleGenAI, Type, Modality, Blob, Content } from "@google/genai";
import OpenAI from 'openai';
import { ErrorHandler } from '../lib/errorHandler';
import { safeJsonParse } from '../lib/safeJson';
import { executeWithFallback, getFallbackModel, shouldUseFallback, logFallbackAttempt } from '../utils/modelFallback';

// NOTE: Extract lines 1-200 from original file:
// - API client initialization
// - getOpenRouterClient()
// - callOpenRouterGrokPrimary()
// - callOpenRouterQwenFallback()
// - callGeminiFallback()
// - callGrokThenGeminiJson<T>()
// - safeGeminiCall()
// - generateText()

// CRITICAL: This function is used by ALL other modules
export async function callGrokThenGeminiJson<T>(
  wizardName: string,
  prompt: string,
  geminiModel: string = 'gemini-2.5-pro',
  responseSchema?: any
): Promise<T> {
  // Implementation from lines 145-171
  throw new Error('TODO: Extract from original file');
}

export async function generateText(prompt: string): Promise<string> {
  // Implementation from lines 205-228
  throw new Error('TODO: Extract from original file');
}

CORE_EOF

echo "✓ geminiCore.ts stub created"

# ============================================================================
# 2. Extract geminiWizards.ts (wizard-specific functions)
# ============================================================================
echo "Creating geminiWizards.ts..."

cat > "$TARGET_DIR/geminiWizards.ts" << 'WIZARDS_EOF'
/**
 * Gemini Service - Wizard Functions
 *
 * Wizard-specific prompts and handlers:
 * - Practice explanations and customization
 * - Subject-Object wizard
 * - IFS wizard
 * - 3-2-1 shadow process
 * - Kegan assessment
 */

import type {
  Practice,
  ThreeTwoOneSession,
  KeganResponse,
  KeganAssessmentSession,
  KeganStage,
  KeganDomain
} from '../types';
import { generateText, callGrokThenGeminiJson } from './geminiCore';
import { ErrorHandler } from '../lib/errorHandler';
import { Type } from "@google/genai";

// NOTE: Extract functions from original file:
// - explainPractice() (lines 231-250)
// - populateCustomPractice() (lines 255-324)
// - getDailyReflection() (lines 327-336)
// - summarizeThreeTwoOneSession() (lines 340-369)
// - generateSocraticProbe() (lines 375-402)
// - generateReflectiveProbe() (lines 408-451)
// - getCoachResponse() (lines 456-499)
// - getPersonalizedHowTo() (lines 502-516)
// - generatePracticeScript() (lines 521-558)
// - articulateSubjectTo() (lines 569-577)
// - suggestSubjectObjectExperiments() (lines 581-619)
// - exploreOrigin() (lines 622-633)
// - generateIntegrationInsight() (lines 636-648)
// - extractPartInfo() (lines 654-679)
// - summarizeIFSSession() (lines 683-713)
// - analyzeKeganStage() (lines 1226-1371)
// - generateContradictionProbe() (lines 1378-1426)
// - generateSubjectByObjectProbe() (lines 1431-1485)
// - generateAssumptionBoundaryProbe() (lines 1490+)

WIZARDS_EOF

echo "✓ geminiWizards.ts stub created"

# ============================================================================
# 3. Extract geminiRecommendations.ts (recommendation generation)
# ============================================================================
echo "Creating geminiRecommendations.ts..."

cat > "$TARGET_DIR/geminiRecommendations.ts" << 'RECOMMENDATIONS_EOF'
/**
 * Gemini Service - Recommendations
 *
 * Recommendation generation logic:
 * - Practice recommendations
 * - AQAL quadrant analysis
 * - Custom practice generation (Physical/Shadow/Spiritual)
 * - Pattern detection and shadow work suggestions
 */

import type {
  IntelligenceContext,
  AqalReportData,
  ModuleKey,
  Practice,
  IntegratedInsight
} from '../types';
import { callGrokThenGeminiJson } from './geminiCore';
import { ErrorHandler } from '../lib/errorHandler';
import { Type } from "@google/genai";

// NOTE: Extract functions from original file:
// - generateRecommendations() (lines 718-750)
// - generateAqalReport() (lines 772-905)
// - generatePracticeResearch() (lines 911-933)
// - generatePracticeStructure() (lines 937-965)
// - generateShadowPatternInsights() (lines 969-990)
// - generateShadowWorkStructure() (lines 994-1020)
// - generateSpiritualContext() (lines 1024-1044)
// - generateSpiritualPracticeStructure() (lines 1049-1075)
// - refinePractice() (lines 1079-1102)
// - detectPatternsAndSuggestShadowWork() (lines 1112-1223)

RECOMMENDATIONS_EOF

echo "✓ geminiRecommendations.ts stub created"

# ============================================================================
# 4. Extract geminiAnalysis.ts (analysis and insight generation)
# ============================================================================
echo "Creating geminiAnalysis.ts..."

cat > "$TARGET_DIR/geminiAnalysis.ts" << 'ANALYSIS_EOF'
/**
 * Gemini Service - Analysis & Insights
 *
 * Analysis and insight generation:
 * - Kegan probe analysis
 * - Relational pattern analysis
 * - Role alignment analysis
 * - Shadow work insights
 * - Integral reflections
 * - Attachment style detection
 */

import type {
  KeganAssessmentSession,
  KeganProbeExchange,
  RelationshipContext,
  RelationshipType,
  AttachmentStyle
} from '../types';
import { generateText, callGrokThenGeminiJson } from './geminiCore';
import { Type } from "@google/genai";

// NOTE: Extract functions from original file:
// - analyzeProbeResponse() (lines 1550+)
// - generateProbeIntegratedInsights() (lines 1629+)
// - getRelationalPatternResponse() (lines 1749+)
// - analyzeRelationalPatterns() (lines 1838+)
// - generateRoleActionSuggestion() (lines 1999+)
// - analyzeRoleAlignment() (lines 2061+)
// - generateShadowWorkInsight() (lines 2123+)
// - generateIntegralReflection() (lines 2161+)
// - detectAttachmentStyle() (lines 2249+)
// - explainAttachmentPractices() (lines 2290+)

ANALYSIS_EOF

echo "✓ geminiAnalysis.ts stub created"

# ============================================================================
# 5. Create orchestrator that re-exports everything
# ============================================================================
echo "Creating orchestrator geminiService.ts..."

cat > "${SOURCE_FILE}.new" << 'ORCHESTRATOR_EOF'
/**
 * Gemini Service - Orchestrator
 *
 * Re-exports all functions from modular subfiles.
 * Maintains 100% backward compatibility with existing imports.
 *
 * For tree-shaking benefits, import directly from submodules:
 * - import { callGrokThenGeminiJson } from './gemini/geminiCore';
 * - import { explainPractice } from './gemini/geminiWizards';
 */

// Export core LLM functions (used by other modules)
export {
  callGrokThenGeminiJson,
  generateText
} from './gemini/geminiCore';

// Export wizard functions
export {
  explainPractice,
  populateCustomPractice,
  getDailyReflection,
  summarizeThreeTwoOneSession,
  generateSocraticProbe,
  generateReflectiveProbe,
  getCoachResponse,
  getPersonalizedHowTo,
  generatePracticeScript,
  generateSpeechFromText,
  articulateSubjectTo,
  suggestSubjectObjectExperiments,
  exploreOrigin,
  generateIntegrationInsight,
  extractPartInfo,
  summarizeIFSSession,
  analyzeKeganStage,
  generateContradictionProbe,
  generateSubjectByObjectProbe,
  generateAssumptionBoundaryProbe
} from './gemini/geminiWizards';

// Export recommendation functions
export {
  generateRecommendations,
  generateAqalReport,
  generatePracticeResearch,
  generatePracticeStructure,
  generateShadowPatternInsights,
  generateShadowWorkStructure,
  generateSpiritualContext,
  generateSpiritualPracticeStructure,
  refinePractice,
  detectPatternsAndSuggestShadowWork
} from './gemini/geminiRecommendations';

// Export analysis functions
export {
  analyzeProbeResponse,
  generateProbeIntegratedInsights,
  getRelationalPatternResponse,
  analyzeRelationalPatterns,
  generateRoleActionSuggestion,
  analyzeRoleAlignment,
  generateShadowWorkInsight,
  generateIntegralReflection,
  detectAttachmentStyle,
  explainAttachmentPractices
} from './gemini/geminiAnalysis';

ORCHESTRATOR_EOF

echo "✓ Orchestrator stub created at ${SOURCE_FILE}.new"

# ============================================================================
# Print next steps
# ============================================================================
echo ""
echo "=================================================="
echo "NEXT STEPS (Manual Completion Required)"
echo "=================================================="
echo ""
echo "1. Extract core functions into services/gemini/geminiCore.ts:"
echo "   - Lines 1-200: API clients, helpers"
echo "   - CRITICAL: callGrokThenGeminiJson<T>() used by all modules"
echo ""
echo "2. Extract wizard functions into services/gemini/geminiWizards.ts:"
echo "   - Practice explanations, IFS, 3-2-1, Subject-Object, Kegan"
echo "   - Update imports: use './geminiCore' for shared functions"
echo ""
echo "3. Extract recommendation functions into services/gemini/geminiRecommendations.ts:"
echo "   - AQAL, custom practices, pattern detection"
echo ""
echo "4. Extract analysis functions into services/gemini/geminiAnalysis.ts:"
echo "   - Kegan probes, relational patterns, attachment, insights"
echo ""
echo "5. Replace original file:"
echo "   mv services/geminiService.ts services/geminiService.ts.backup"
echo "   mv services/geminiService.ts.new services/geminiService.ts"
echo ""
echo "6. Update imports in all consuming files (15 files):"
echo "   - App.tsx"
echo "   - components/modals/CustomPracticeModal.tsx"
echo "   - components/modals/GuidedPracticeGenerator.tsx"
echo "   - components/modals/PracticeCustomizationModal.tsx"
echo "   - components/shared/AttachmentRecommendations.tsx"
echo "   - components/shared/KeganPostDialogueProbe.tsx"
echo "   - components/wizards/*.tsx (10 files)"
echo ""
echo "7. Run type-check:"
echo "   npm run type-check"
echo ""
echo "8. Test all wizards and modals"
echo ""
echo "=================================================="

exit 0
