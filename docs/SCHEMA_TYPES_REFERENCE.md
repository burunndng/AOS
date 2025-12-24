# Schema Types Quick Reference

## Table of Contents
- [Test IDs](#test-ids)
- [Core Scoring Types](#core-scoring-types)
- [Session & Progress Types](#session--progress-types)
- [Configuration Types](#configuration-types)
- [Helper Types](#helper-types)
- [Usage Examples](#usage-examples)

---

## Test IDs

```typescript
type SchemaTestId =
  | 'ems'                 // ⭐ NEW: Structured EMS assessment
  | 'schema-modes'        // ⭐ NEW: Structured modes assessment
  | 'coping-style'        // Structured/conversational coping assessment
  | 'core-schema'         // 📦 LEGACY: Conversational EMS
  | 'mode-identification' // 📦 LEGACY: Conversational modes
  | 'trigger-pattern';    // Trigger analysis
```

---

## Core Scoring Types

### SchemaScore
Individual EMS schema scoring result.

```typescript
interface SchemaScore {
  schemaName: SchemaName;           // Which schema
  domain: SchemaDomain;             // Which domain
  rawScore: number;                 // Sum of Likert responses
  normalizedScore: number;          // 0-1 normalized
  severity: SchemaSeverity;         // 'very-low' to 'very-high'
  questionIds: string[];            // Questions used
  responses: Array<{
    questionId: string;
    questionText: string;
    response: number;
  }>;
  averageScore: number;             // Mean response
  description: string;              // Clinical description
  triggers?: string[];              // Common triggers
}
```

**When to use:** Processing EMS test results, displaying schema profiles.

---

### DomainAnalysis
Aggregate analysis of schemas within a domain.

```typescript
interface DomainAnalysis {
  domain: SchemaDomain;
  schemasInDomain: SchemaScore[];
  aggregateScore: number;
  normalizedDomainScore: number;    // 0-1
  dominantSchema: SchemaName;       // Highest in domain
  domainSeverity: SchemaSeverity;
  insights: string[];
  prevalence: number;               // 0-1 (proportion elevated)
}
```

**When to use:** Domain-level reporting, identifying primary domain issues.

---

### ModeScore
Individual schema mode scoring result.

```typescript
interface ModeScore {
  modeName: SchemaMode;
  category: 'child' | 'coping' | 'parent' | 'healthy';
  rawScore: number;
  normalizedScore: number;
  severity: SchemaSeverity;
  questionIds: string[];
  responses: Array<{...}>;
  averageScore: number;
  activationFrequency: 'rare' | 'occasional' | 'frequent' | 'constant';
  description: string;
  typicalTriggers?: string[];
  typicalBehaviors?: string[];
}
```

**When to use:** Processing schema modes test results, mode-specific analysis.

---

### ModeProfile
Complete schema modes profile with transitions and category breakdown.

```typescript
interface ModeProfile {
  modeScores: ModeScore[];
  dominantModes: Array<{
    modeName: SchemaMode;
    score: ModeScore;
    relativeStrength: number;       // vs other modes (0-1)
  }>;
  categoryBreakdown: {
    child: number;
    coping: number;
    parent: number;
    healthy: number;
  };
  modeTransitions?: Array<{
    from: SchemaMode;
    to: SchemaMode;
    trigger: string;
    frequency: 'rare' | 'occasional' | 'frequent' | 'constant';
  }>;
  overallAnalysis: string;
  healthyAdultStrength: number;     // 0-1
  maladaptiveRatio: number;         // Maladaptive/healthy ratio
}
```

**When to use:** Complete modes assessment results, visualizations.

---

## Session & Progress Types

### SchemaTestStatus
```typescript
type SchemaTestStatus = 'not-started' | 'in-progress' | 'completed' | 'abandoned';
```

---

### SchemaTestProgress
Per-test progress tracking.

```typescript
interface SchemaTestProgress {
  testId: SchemaTestId;
  status: SchemaTestStatus;
  currentQuestionIndex?: number;    // For structured tests
  totalQuestions?: number;
  percentComplete: number;          // 0-100
  startedAt?: string;               // ISO timestamp
  lastActivityAt?: string;
}
```

**When to use:** Progress bars, resume functionality, analytics.

---

### SchemaTestResult
Complete test result (major expansion).

```typescript
interface SchemaTestResult {
  testId: SchemaTestId;
  status: SchemaTestStatus;
  startedAt?: string;
  completedAt?: string;
  lastUpdatedAt?: string;
  
  // Answer storage
  responses: SchemaTestResponse[];
  responseCount: number;
  
  // For structured tests
  likertConfig?: LikertScaleConfig;
  
  // ⭐ NEW: EMS scorecard
  schemaScores?: SchemaScore[];
  domainAnalyses?: DomainAnalysis[];
  topSchemas?: Array<{...}>;
  
  // ⭐ NEW: Modes scorecard
  modeProfile?: ModeProfile;
  modeScores?: ModeScore[];
  
  // 📦 LEGACY: Conversational results
  identifiedSchemas?: IdentifiedSchema[];
  identifiedModes?: IdentifiedMode[];
  copingPatterns?: IdentifiedCopingPattern[];
  triggerPatterns?: TriggerPattern[];
  
  // Common fields
  keyInsights: string[];
  narrative: string;
  confidence: number;
  recommendedPractices: Array<{...}>;
  recommendedMindTools: Array<{...}>;
  
  // Metadata
  userId?: string | null;
  linkedInsightId?: string;
  rawAnalysisData?: any;
}
```

**When to use:** Storing/retrieving test results, displaying results.

---

### SchemaSession
Complete session data with progress tracking.

```typescript
interface SchemaSession {
  sessionId: string;
  userId?: string | null;
  createdAt: string;
  lastUpdatedAt: string;
  
  // ⭐ NEW: Current state
  currentTestId?: SchemaTestId;
  testProgress: Record<SchemaTestId, SchemaTestProgress>;
  
  // Test data
  completedTests: SchemaTestId[];
  testResults: Record<SchemaTestId, SchemaTestResult>;
  
  // Synthesis
  unifiedProfile?: SchemaUnifiedProfile;
  
  // Metadata
  userNotes?: string;
  linkedInsightId?: string;
  totalTimeSpent?: number;          // seconds
}
```

**When to use:** Session management, multi-test coordination.

---

## Configuration Types

### LikertScaleConfig
```typescript
interface LikertScaleConfig {
  min: number;                      // e.g., 1
  max: number;                      // e.g., 5
  labels: {
    min: string;                    // "Completely disagree"
    max: string;                    // "Completely agree"
    mid?: string;                   // "Neutral"
  };
  stepLabels?: Record<number, string>; // {1: "...", 2: "...", ...}
}
```

---

### SchemaQuestionBank
```typescript
interface SchemaQuestionBank {
  questions: SchemaTestQuestion[];
  totalQuestions: number;
  questionsPerSchema?: number;
  questionsPerMode?: number;
  randomizeOrder?: boolean;
  allowSkip?: boolean;
}
```

---

### SchemaScoringConfig
```typescript
interface SchemaScoringConfig {
  method: 'sum' | 'average' | 'weighted';
  normalizationMethod: 'minmax' | 'zscore' | 'percentile';
  severityThresholds: {
    veryLow: number;
    low: number;
    medium: number;
    high: number;
    veryHigh: number;
  };
  minimumQuestionsForValidity?: number;
}
```

---

### SchemaTestDefinition
Complete test metadata (major expansion).

```typescript
interface SchemaTestDefinition {
  id: SchemaTestId;
  label: string;
  shortDescription: string;
  longDescription: string;
  testType: 'structured' | 'conversational' | 'hybrid';
  
  // ⭐ NEW: Structured config
  questionBank?: SchemaQuestionBank;
  likertConfig?: LikertScaleConfig;
  scoringConfig?: SchemaScoringConfig;
  
  // Conversational config
  promptFocus?: string;
  exampleQuestions?: string[];
  conversationMinTurns?: number;
  
  // Common
  recommendedOrder: number;         // 1-6
  estimatedDuration: string;
  prerequisites?: SchemaTestId[];
  
  // Analysis
  outputTypes: Array<'schemas' | 'modes' | 'coping' | 'triggers'>;
  requiresLLMAnalysis: boolean;
  supportsRealTimeScoring: boolean;
}
```

---

## Helper Types

### CopingStyleScore
```typescript
interface CopingStyleScore {
  copingStyle: CopingStyle;
  rawScore: number;
  normalizedScore: number;
  prevalence: number;               // 0-1
  description: string;
  manifestations: string[];
  relatedSchemas: SchemaName[];
  whenUsed: string;
}
```

---

### CopingStyleProfile
```typescript
interface CopingStyleProfile {
  copingStyleScores: CopingStyleScore[];
  dominantStyle: CopingStyle;
  secondaryStyle?: CopingStyle;
  flexibility: number;              // 0-1
  overallAnalysis: string;
  recommendations: string[];
}
```

---

### AnswerValidation
```typescript
interface AnswerValidation {
  isValid: boolean;
  errors?: string[];
  warnings?: string[];
}
```

---

### RealTimeScoreUpdate
```typescript
interface RealTimeScoreUpdate {
  questionId: string;
  currentProgress: number;          // 0-100
  preliminaryInsights?: string[];
  flaggedResponses?: Array<{
    questionId: string;
    flag: 'extreme' | 'inconsistent' | 'skip';
    note: string;
  }>;
}
```

---

## Usage Examples

### Example 1: Initialize EMS Test
```typescript
import type { 
  SchemaTestDefinition, 
  LikertScaleConfig,
  SchemaQuestionBank 
} from './types';

const emsTestDefinition: SchemaTestDefinition = {
  id: 'ems',
  label: 'Early Maladaptive Schemas',
  shortDescription: 'Comprehensive EMS assessment',
  longDescription: '90-item questionnaire measuring 18 schemas...',
  testType: 'structured',
  
  likertConfig: {
    min: 1,
    max: 6,
    labels: {
      min: 'Completely untrue of me',
      max: 'Describes me perfectly',
    }
  },
  
  questionBank: {
    questions: [...], // 90 questions
    totalQuestions: 90,
    questionsPerSchema: 5,
    randomizeOrder: false,
    allowSkip: false,
  },
  
  scoringConfig: {
    method: 'average',
    normalizationMethod: 'percentile',
    severityThresholds: {
      veryLow: 0.0,
      low: 0.3,
      medium: 0.5,
      high: 0.7,
      veryHigh: 0.9,
    },
  },
  
  recommendedOrder: 1,
  estimatedDuration: '15-20 minutes',
  outputTypes: ['schemas'],
  requiresLLMAnalysis: true,
  supportsRealTimeScoring: false,
};
```

---

### Example 2: Store Test Result
```typescript
import type { SchemaTestResult, SchemaScore } from './types';

const emsResult: SchemaTestResult = {
  testId: 'ems',
  status: 'completed',
  startedAt: '2025-01-15T10:00:00Z',
  completedAt: '2025-01-15T10:18:00Z',
  lastUpdatedAt: '2025-01-15T10:18:00Z',
  
  responses: [
    { questionId: 'ems-q1', response: 4, timestamp: 1705315200000 },
    { questionId: 'ems-q2', response: 2, timestamp: 1705315205000 },
    // ... 88 more
  ],
  responseCount: 90,
  
  likertConfig: {
    min: 1,
    max: 6,
    labels: { min: 'Completely untrue', max: 'Perfectly true' }
  },
  
  schemaScores: [
    {
      schemaName: 'abandonment',
      domain: 'disconnection-rejection',
      rawScore: 24,
      normalizedScore: 0.80,
      severity: 'high',
      questionIds: ['ems-q1', 'ems-q18', 'ems-q35', 'ems-q52', 'ems-q69'],
      responses: [
        { questionId: 'ems-q1', questionText: '...', response: 5 },
        // ... 4 more
      ],
      averageScore: 4.8,
      description: 'The belief that significant others will not...',
      triggers: ['Partner spending time away', 'Friends canceling plans'],
    },
    // ... 17 more schemas
  ],
  
  domainAnalyses: [
    {
      domain: 'disconnection-rejection',
      schemasInDomain: [/* SchemaScore objects */],
      aggregateScore: 112,
      normalizedDomainScore: 0.75,
      dominantSchema: 'abandonment',
      domainSeverity: 'high',
      insights: [
        'Strong pattern in disconnection domain...',
        'Abandonment and mistrust are both elevated...',
      ],
      prevalence: 0.80, // 4/5 schemas elevated
    },
    // ... 4 more domains
  ],
  
  topSchemas: [
    {
      schemaName: 'abandonment',
      score: /* SchemaScore object */,
      rank: 1,
    },
    // ... top 4 more
  ],
  
  keyInsights: [
    'Primary vulnerability in relationships...',
    'Elevated schemas in 3/5 domains...',
  ],
  
  narrative: 'This assessment reveals a strong pattern...',
  confidence: 0.92,
  
  recommendedPractices: [
    {
      practiceId: 'ifs-session',
      practiceName: 'Internal Family Systems Work',
      rationale: 'Address abandonment schema through parts work...',
    },
  ],
  
  recommendedMindTools: [
    {
      toolName: '3-2-1 Process',
      focus: 'Abandonment triggers',
      reason: 'Transform reactive patterns...',
    },
  ],
  
  userId: null,
  linkedInsightId: 'insight-abc123',
};
```

---

### Example 3: Track Session Progress
```typescript
import type { SchemaSession, SchemaTestProgress } from './types';

const session: SchemaSession = {
  sessionId: 'session-xyz',
  userId: null,
  createdAt: '2025-01-15T10:00:00Z',
  lastUpdatedAt: '2025-01-15T10:18:00Z',
  
  currentTestId: 'ems',
  
  testProgress: {
    'ems': {
      testId: 'ems',
      status: 'completed',
      currentQuestionIndex: 90,
      totalQuestions: 90,
      percentComplete: 100,
      startedAt: '2025-01-15T10:00:00Z',
      lastActivityAt: '2025-01-15T10:18:00Z',
    },
    'schema-modes': {
      testId: 'schema-modes',
      status: 'not-started',
      percentComplete: 0,
    },
  },
  
  completedTests: ['ems'],
  
  testResults: {
    'ems': /* SchemaTestResult from Example 2 */,
  },
  
  linkedInsightId: 'insight-abc123',
  totalTimeSpent: 1080, // 18 minutes
};
```

---

### Example 4: Validate Answers
```typescript
import type { AnswerValidation, SchemaTestResponse } from './types';

function validateResponse(
  response: SchemaTestResponse,
  likertConfig: LikertScaleConfig
): AnswerValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (typeof response.response !== 'number') {
    errors.push('Response must be a number');
  }
  
  if (response.response < likertConfig.min || 
      response.response > likertConfig.max) {
    errors.push(`Response must be between ${likertConfig.min} and ${likertConfig.max}`);
  }
  
  if (response.response === likertConfig.max) {
    warnings.push('Extreme response detected - consider follow-up');
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}
```

---

## Import Paths

All types are exported from:
```typescript
import type {
  SchemaScore,
  DomainAnalysis,
  ModeScore,
  ModeProfile,
  SchemaTestId,
  SchemaTestResult,
  SchemaSession,
  SchemaTestDefinition,
  // ... etc
} from './types';
```

---

## TypeScript Tips

1. **Use discriminated unions on `testId`:**
   ```typescript
   function processResult(result: SchemaTestResult) {
     if (result.testId === 'ems') {
       // TypeScript knows schemaScores is available
       result.schemaScores?.forEach(/* ... */);
     } else if (result.testId === 'schema-modes') {
       // TypeScript knows modeProfile is available
       result.modeProfile?.dominantModes.forEach(/* ... */);
     }
   }
   ```

2. **Optional chaining for optional fields:**
   ```typescript
   const topSchema = result.topSchemas?.[0]?.schemaName;
   ```

3. **Type guards for validation:**
   ```typescript
   function isStructuredTest(def: SchemaTestDefinition): 
     def is SchemaTestDefinition & { questionBank: SchemaQuestionBank } {
     return def.testType === 'structured' && def.questionBank !== undefined;
   }
   ```

---

**Last Updated:** January 2025  
**Version:** 1.0.0  
**Branch:** `feat/types-schema-ems-modes-coping-style`
