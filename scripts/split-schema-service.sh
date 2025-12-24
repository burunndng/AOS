#!/usr/bin/env bash
#
# Script to split schemaTherapyService.ts into modular files
# Run from project root: bash scripts/split-schema-service.sh
#

set -euo pipefail

SOURCE_FILE="services/schemaTherapyService.ts"
TARGET_DIR="services/schema"

echo "Splitting $SOURCE_FILE into modular files..."

# Ensure target directory exists
mkdir -p "$TARGET_DIR"

# ============================================================================
# 1. Extract schemaScoring.ts (lines 505-1154 approximately)
# ============================================================================
echo "Creating schemaScoring.ts..."

cat > "$TARGET_DIR/schemaScoring.ts" << 'SCORING_EOF'
/**
 * Schema Therapy Scoring Logic
 *
 * Deterministic scoring algorithms for:
 * - Early Maladaptive Schemas (EMS) - Likert 1-6, severity bands
 * - Schema Modes - Activation levels (Low to Dominant)
 * - Domain aggregations
 * - Mode profiles with category analysis
 */

import type {
  SchemaName,
  SchemaDomain,
  SchemaMode
} from '../../types';
import { EMS_QUESTIONS, MODE_QUESTIONS } from './schemaTestData';

// ============================================================================
// Scoring Types
// ============================================================================

export interface SchemaScore {
  schema: SchemaName;
  domain: SchemaDomain;
  rawScore: number;
  severity: 'None' | 'Low' | 'Medium' | 'High' | 'Very High';
  isActive: boolean;
  percentile: number;
  interpretation: string;
}

export interface DomainAnalysis {
  domain: SchemaDomain;
  activeSchemas: SchemaName[];
  domainScore: number;
  severity: 'None' | 'Low' | 'Medium' | 'High' | 'Very High';
  interpretation: string;
  coreThemes: string[];
}

export interface ModeScore {
  mode: SchemaMode;
  category: 'child' | 'coping' | 'parent' | 'healthy';
  rawScore: number;
  activationLevel: 'Low' | 'Moderate' | 'High' | 'Dominant';
  percentile: number;
  interpretation: string;
  typicalTriggers: string[];
  typicalBehaviors: string[];
}

export interface ModeProfile {
  scores: ModeScore[];
  dominantMode: SchemaMode | null;
  childModes: {
    scores: ModeScore[];
    dominantChild: SchemaMode | null;
    interpretation: string;
  };
  copingModes: {
    scores: ModeScore[];
    dominantCoping: SchemaMode | null;
    interpretation: string;
  };
  parentModes: {
    scores: ModeScore[];
    dominantParent: SchemaMode | null;
    interpretation: string;
  };
  healthyAdult: {
    score: ModeScore;
    interpretation: string;
    strengthLevel: 'Underdeveloped' | 'Emerging' | 'Moderate' | 'Strong' | 'Well-Developed';
  };
  overallBalance: string;
  developmentalRecommendations: string[];
}

// NOTE: Extract functions from lines 514-1154 of original file:
// - calculateSchemaScore()
// - generateSchemaInterpretation()
// - scoreEMSTest()
// - aggregateDomains()
// - calculateModeScore()
// - generateModeInterpretation()
// - getModeTriggersBehaviors()
// - scoreModeTest()
// - generateModeProfile()
// - generateOverallBalance()
// - generateModeRecommendations()

SCORING_EOF

echo "✓ schemaScoring.ts stub created"
echo "  TODO: Extract lines 514-1154 from original file"

# ============================================================================
# 2. Extract schemaSynthesis.ts (lines 2385-2696)
# ============================================================================
echo "Creating schemaSynthesis.ts..."

cat > "$TARGET_DIR/schemaSynthesis.ts" << 'SYNTHESIS_EOF'
/**
 * Schema Therapy Synthesis & Recommendations
 *
 * Functions for:
 * - Narrative generation (EMS and Mode narratives)
 * - Practice recommendations
 * - Mind tool suggestions
 * - Utility helpers (triggers, emotions, behaviors by domain/mode)
 */

import type {
  SchemaName,
  SchemaDomain,
  SchemaMode
} from '../../types';
import type { SchemaScore, DomainAnalysis, ModeProfile } from './schemaScoring';

// NOTE: Extract functions from lines 2385-2696 of original file:
// - generateEMSNarrative()
// - generateModeNarrative()
// - generateEMSPracticeRecommendations()
// - generateEMSMindToolRecommendations()
// - generateModePracticeRecommendations()
// - generateModeMindToolRecommendations()
// - getDomainTriggers()
// - getDomainEmotions()
// - getDomainBehaviors()
// - getEmotionalSignature()

SYNTHESIS_EOF

echo "✓ schemaSynthesis.ts stub created"
echo "  TODO: Extract lines 2385-2696 from original file"

# ============================================================================
# 3. Extract schemaAnalysis.ts (lines 2070-2383 + 2700-2949)
# ============================================================================
echo "Creating schemaAnalysis.ts..."

cat > "$TARGET_DIR/schemaAnalysis.ts" << 'ANALYSIS_EOF'
/**
 * Schema Therapy LLM Analysis
 *
 * LLM-based functions for:
 * - Individual test response analysis
 * - Unified profile synthesis from multiple tests
 * - Uses Grok 4.1 (primary) with Gemini fallback
 */

import type {
  SchemaTestId,
  SchemaTestResponse,
  SchemaTestResult,
  SchemaUnifiedProfile
} from '../../types';
import { callGrokThenGeminiJson } from '../geminiService';
import { SCHEMA_TESTS } from './schemaTestData';

export interface AnalyzeSchemaTestResponsesOptions {
  testId: SchemaTestId;
  answers: SchemaTestResponse[];
  narrative?: string;
  priorFindings?: any;
  userId?: string | null;
}

export interface SynthesizeSchemaProfileOptions {
  userId?: string | null;
  completedTests: SchemaTestId[];
  testResults: Record<SchemaTestId, SchemaTestResult>;
}

// NOTE: Extract functions from lines 2070-2383 and 2700-2949 of original file:
// - analyzeSchemaTestResponses()
// - analyzeEMSAResponses() (if exists)
// - synthesizeSchemaProfile()

ANALYSIS_EOF

echo "✓ schemaAnalysis.ts stub created"
echo "  TODO: Extract lines 2070-2383 and 2700-2949 from original file"

# ============================================================================
# 4. Create orchestrator that re-exports everything
# ============================================================================
echo "Creating orchestrator schemaTherapyService.ts..."

cat > "${SOURCE_FILE}.new" << 'ORCHESTRATOR_EOF'
/**
 * Schema Therapy Service - Orchestrator
 *
 * Re-exports all functions from modular subfiles.
 * Maintains 100% backward compatibility with existing imports.
 *
 * For tree-shaking benefits, import directly from submodules:
 * - import { EMS_QUESTIONS } from './schema/schemaTestData';
 * - import { scoreEMSTest } from './schema/schemaScoring';
 */

// Export all test data
export {
  EMS_QUESTIONS,
  MODE_QUESTIONS,
  SCHEMA_TESTS,
  getAllEMSQuestions,
  getAllModeQuestions,
  getSchemaTestMetadata,
  getAllSchemaTests,
  getActiveSchemaTests
} from './schema/schemaTestData';

// Export all scoring types and functions
export type {
  SchemaScore,
  DomainAnalysis,
  ModeScore,
  ModeProfile
} from './schema/schemaScoring';

export {
  scoreEMSTest,
  aggregateDomains,
  scoreModeTest,
  generateModeProfile,
  calculateEMSAScores,
  calculateDomainAnalyses
} from './schema/schemaScoring';

// Export synthesis functions
export {
  // Functions to be implemented in schemaSynthesis.ts
} from './schema/schemaSynthesis';

// Export analysis types and functions
export type {
  AnalyzeSchemaTestResponsesOptions,
  SynthesizeSchemaProfileOptions
} from './schema/schemaAnalysis';

export {
  analyzeSchemaTestResponses,
  synthesizeSchemaProfile
} from './schema/schemaAnalysis';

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
echo "1. Extract scoring functions (lines 514-1154):"
echo "   - Open services/schemaTherapyService.ts"
echo "   - Copy functions into services/schema/schemaScoring.ts"
echo "   - Update imports to use relative paths"
echo ""
echo "2. Extract synthesis functions (lines 2385-2696):"
echo "   - Copy narrative/recommendation functions"
echo "   - Into services/schema/schemaSynthesis.ts"
echo ""
echo "3. Extract analysis functions (lines 2070-2383, 2700-2949):"
echo "   - Copy LLM analysis functions"
echo "   - Into services/schema/schemaAnalysis.ts"
echo "   - Update import: callGrokThenGeminiJson from '../geminiService'"
echo ""
echo "4. Replace original file:"
echo "   mv services/schemaTherapyService.ts services/schemaTherapyService.ts.backup"
echo "   mv services/schemaTherapyService.ts.new services/schemaTherapyService.ts"
echo ""
echo "5. Run type-check:"
echo "   npm run type-check"
echo ""
echo "6. Test SchemaDetectiveWizard still works"
echo ""
echo "=================================================="

exit 0
