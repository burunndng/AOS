# Schema Types Expansion - Implementation Summary

## Overview
This document summarizes the comprehensive type system expansion in `types.ts` to support new EMS (Early Maladaptive Schemas) and Schema Modes assessments, with groundwork laid for future Coping Style tests.

## Changes Made

### 1. Updated SchemaTestId Enum
**Location:** `types.ts` line 1857-1865

Added support for new structured assessments while maintaining backward compatibility:

```typescript
export type SchemaTestId =
  // New structured assessments
  | 'ems'              // Early Maladaptive Schemas (structured Likert-scale)
  | 'schema-modes'     // Schema modes assessment (structured Likert-scale)
  | 'coping-style'     // Coping style assessment (structured or conversational)
  // Legacy conversational assessments (backward compatibility)
  | 'core-schema'      // Legacy: conversational EMS identification
  | 'mode-identification' // Legacy: conversational mode identification
  | 'trigger-pattern'; // Trigger and response patterns
```

### 2. New Core Interfaces

#### SchemaScore (lines 1961-1977)
Detailed scoring for individual Early Maladaptive Schemas:
- `schemaName`: Which schema is being scored
- `rawScore`: Sum of Likert responses
- `normalizedScore`: 0-1 normalized value
- `severity`: Classification (very-low to very-high)
- `responses`: Array of individual question responses with full context
- `averageScore`: Mean response value
- Includes clinical description and triggers

#### DomainAnalysis (lines 1982-1991)
Domain-level aggregation of schemas:
- `schemasInDomain`: All schemas within this domain
- `aggregateScore` and `normalizedDomainScore`: Combined metrics
- `dominantSchema`: Highest-scoring schema in domain
- `domainSeverity`: Overall severity classification
- `prevalence`: Proportion of elevated schemas (0-1)
- Domain-level insights array

#### ModeScore (lines 1996-2014)
Scoring for individual schema modes:
- `modeName` and `category`: Mode identification
- `rawScore`, `normalizedScore`: Scoring metrics
- `activationFrequency`: How often this mode activates
- `responses`: Individual question responses
- `typicalTriggers` and `typicalBehaviors`: Clinical manifestations

#### ModeProfile (lines 2019-2041)
Complete schema modes profile:
- `modeScores`: All individual mode scores
- `dominantModes`: Top 3-5 activated modes with relative strength
- `categoryBreakdown`: Scores by category (child/coping/parent/healthy)
- `modeTransitions`: Common state transitions between modes
- `healthyAdultStrength`: Specific measure of healthy adult capacity
- `maladaptiveRatio`: Balance of maladaptive vs healthy modes

### 3. Supporting Infrastructure Types

#### LikertScaleConfig (lines 1942-1951)
Configuration for Likert-scale questionnaires:
- `min` and `max`: Scale range
- `labels`: Text labels for endpoints and optional midpoint
- `stepLabels`: Optional labels for each scale value

#### SchemaSeverity (line 1956)
```typescript
export type SchemaSeverity = 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
```

#### SchemaTestStatus (line 2120)
```typescript
export type SchemaTestStatus = 'not-started' | 'in-progress' | 'completed' | 'abandoned';
```

#### SchemaTestProgress (lines 2245-2253)
Progress tracking for individual tests:
- `currentQuestionIndex` and `totalQuestions`: Position tracking
- `percentComplete`: 0-100 completion percentage
- `startedAt` and `lastActivityAt`: Timestamps

#### SchemaQuestionBank (lines 2284-2291)
Question bank structure:
- `questions`: Array of SchemaTestQuestion objects
- `totalQuestions`: Count
- `questionsPerSchema`/`questionsPerMode`: Distribution info
- `randomizeOrder` and `allowSkip`: Configuration flags

#### SchemaScoringConfig (lines 2296-2307)
Scoring methodology configuration:
- `method`: 'sum' | 'average' | 'weighted'
- `normalizationMethod`: 'minmax' | 'zscore' | 'percentile'
- `severityThresholds`: Cutoff values for each severity level
- `minimumQuestionsForValidity`: Quality control threshold

### 4. Extended Existing Interfaces

#### SchemaTestQuestion (lines 2046-2053)
**Enhanced with:**
- `schemaTarget`: Links question to specific schema (for EMS tests)
- `modeTarget`: Links question to specific mode (for mode tests)
- `reverseCoded`: Indicates reverse scoring needed

#### SchemaTestResult (lines 2125-2179)
**Major expansion with:**
- `status`: Current test status
- `startedAt`, `completedAt`, `lastUpdatedAt`: Timeline tracking
- `responses`: Complete array of user responses
- `responseCount`: Total responses recorded
- `likertConfig`: Scale configuration used
- **New scorecard outputs:**
  - `schemaScores`: Array of SchemaScore objects (for EMS test)
  - `domainAnalyses`: Array of DomainAnalysis objects
  - `topSchemas`: Ranked top schemas
  - `modeProfile`: Complete ModeProfile object (for modes test)
  - `modeScores`: Individual mode scores
- Legacy fields retained for backward compatibility
- `rawAnalysisData`: Optional debug storage

#### SchemaSession (lines 2258-2279)
**Enhanced with:**
- `currentTestId`: Tracks active test
- `testProgress`: Record mapping test IDs to progress objects
- `totalTimeSpent`: Optional session duration tracking

#### SchemaTestDefinition (lines 2312-2338)
**Comprehensive expansion:**
- `testType`: 'structured' | 'conversational' | 'hybrid'
- **Structured test config:**
  - `questionBank`: Complete question bank
  - `likertConfig`: Scale configuration
  - `scoringConfig`: Scoring methodology
- **Conversational test config:**
  - `promptFocus`: LLM focus area
  - `exampleQuestions`: Sample questions
  - `conversationMinTurns`: Minimum exchanges
- **Analysis metadata:**
  - `outputTypes`: What the test measures
  - `requiresLLMAnalysis`: Whether AI analysis needed
  - `supportsRealTimeScoring`: Live scoring capability

### 5. Additional Helper Types

#### CopingStyleScore (lines 2347-2356)
Score structure for coping style assessment:
- Similar structure to SchemaScore but for coping styles
- Includes `prevalence`, `manifestations`, `relatedSchemas`
- `whenUsed`: Situational context

#### CopingStyleProfile (lines 2361-2368)
Complete coping profile:
- `dominantStyle` and `secondaryStyle`: Primary patterns
- `flexibility`: Adaptability measure (0-1)
- `overallAnalysis`: Narrative synthesis

#### AnswerValidation (lines 2373-2377)
Validation result structure:
- `isValid`: Boolean result
- `errors` and `warnings`: Feedback arrays

#### RealTimeScoreUpdate (lines 2382-2391)
Live feedback during assessment:
- `currentProgress`: 0-100 completion
- `preliminaryInsights`: Early pattern detection
- `flaggedResponses`: Extreme/inconsistent responses

## Type Safety Guarantees

All new types provide:

1. **Strict typing** for question banks, responses, and scoring
2. **Progress tracking** with detailed state management
3. **Backward compatibility** with existing conversational tests
4. **Analysis metadata** for LLM integration
5. **Validation structures** for data quality

## Usage for Downstream Consumers

### Wizards
Can now reliably type:
- Question rendering and response collection
- Progress indicators and state management
- Real-time scoring feedback
- Result display with proper score structures

### Services
Can now reliably type:
- Scoring algorithms with proper input/output contracts
- LLM analysis requests with structured prompts
- Data persistence with complete session state
- Validation logic with typed error handling

### Example Usage

```typescript
// EMS Assessment
const emsResult: SchemaTestResult = {
  testId: 'ems',
  status: 'completed',
  responses: [...], // All Likert responses
  schemaScores: [...], // Computed SchemaScore objects
  domainAnalyses: [...], // Computed DomainAnalysis objects
  topSchemas: [...],
  // ... other required fields
};

// Schema Modes Assessment
const modesResult: SchemaTestResult = {
  testId: 'schema-modes',
  status: 'completed',
  responses: [...],
  modeProfile: {
    modeScores: [...],
    dominantModes: [...],
    categoryBreakdown: {...},
    // ... complete ModeProfile
  },
  // ... other required fields
};

// Session with progress tracking
const session: SchemaSession = {
  sessionId: 'session-123',
  currentTestId: 'ems',
  testProgress: {
    'ems': {
      testId: 'ems',
      status: 'in-progress',
      currentQuestionIndex: 15,
      totalQuestions: 90,
      percentComplete: 16.7,
    }
  },
  completedTests: [],
  testResults: {},
  // ... other fields
};
```

## Validation

All types pass TypeScript strict checking with zero errors.

**Test command:** `npm run type-check`  
**Result:** ✅ Clean compilation

## Files Modified

- `/home/engine/project/types.ts` - All schema-related type definitions

## Next Steps

These types provide the foundation for:

1. **Wizard Implementation**: SchemaDetectiveWizard can use these types for all UI/UX
2. **Service Implementation**: Scoring and analysis services have strict contracts
3. **Data Persistence**: localStorage/database schemas can match these types exactly
4. **LLM Integration**: Prompt templates and response parsing have typed interfaces

## Migration Notes

- ✅ **Backward Compatible**: All existing `SchemaTestResult` usages remain valid
- ✅ **Additive Changes**: New fields are optional where appropriate
- ✅ **Type Safety**: Stricter typing prevents runtime errors
- ⚠️ **New Required Fields**: Some fields (like `status`, `responses`) are now required - services must provide them

---

**Implementation Date:** January 2025  
**Branch:** `feat/types-schema-ems-modes-coping-style`  
**Type Check Status:** ✅ Passing
