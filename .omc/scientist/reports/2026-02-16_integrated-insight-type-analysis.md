# IntegratedInsight Type Analysis Report

**Generated:** 2026-02-16
**Stage:** F2 - Data Structure Analysis

---

## Type Definition

### IntegratedInsight Interface
**File:** `types.ts` (lines 465-556)

```typescript
export interface IntegratedInsight {
  // Core identification
  id: string;                                    // UUID identifier
  mindToolType:                                  // Which wizard generated this
    | '3-2-1 Reflection'
    | 'IFS Session'
    | 'Bias Detective'
    | 'Bias Finder'
    | 'Subject-Object Explorer'
    | 'Perspective-Shifter'
    | 'Polarity Mapper'
    | 'Kegan Assessment'
    | 'Relational Pattern'
    | 'Role Alignment'
    | 'Big Mind Process'
    | 'Memory Reconsolidation'
    | 'Eight Zones'
    | 'Adaptive Cycle Mapper'
    | 'Adaptive Cycle Lens'
    | 'Somatic Practice'
    | 'Jhana Guide'
    | 'Meditation Finder'
    | 'Consciousness Graph'
    | 'Attachment Assessment'
    | 'Integral Body Plan'
    | 'Workout Program'
    | 'Shadow Journaling'
    | 'Cross-Modal'
    | 'Schema Detective'
    | 'Bioenergetics'
    | 'Context AI Root Cause'
    | 'Immunity to Change'
    | 'Schema Reflection'
    | 'AXIS'
    | 'Psychedelic Journey'
    | 'Advaita Master Coach'
    | 'treeOfLife-kether' | 'treeOfLife-chokmah' | 'treeOfLife-binah'
    | 'treeOfLife-chesed' | 'treeOfLife-gevurah' | 'treeOfLife-tiferet'
    | 'treeOfLife-netzach' | 'treeOfLife-hod' | 'treeOfLife-yesod'
    | 'treeOfLife-malkuth' | 'treeOfLife-daat'
    | 'DBT Coach'
    | string;                                     // Flexibility for future types

  mindToolSessionId: string;                     // Reference to wizard session
  mindToolName: string;                          // Human-readable session name
  mindToolReport: string;                        // Full wizard report content
  mindToolShortSummary: string;                  // Brief summary for display

  // AI-generated analysis
  detectedPattern: string;                       // AI-detected behavioral/psychological pattern

  suggestedShadowWork: {                         // Reflection/inquiry practices
    practiceId: string;
    practiceName: string;
    rationale: string;
    microHabit?: string;
  }[];

  suggestedNextSteps: {                          // Action practices
    practiceId: string;
    practiceName: string;
    rationale: string;
    microHabit?: string;
  }[];

  dateCreated: string;                           // ISO timestamp
  status: 'pending' | 'addressed';               // User tracking status

  // Outcome tracking
  shadowWorkSessionsAddressed?: {
    shadowToolType: string;
    shadowSessionId: string;
    dateCompleted: string;
  }[];

  relatedPracticeSessions?: {
    practiceId: string;
    completionDates: string[];
    frequency?: number;
  }[];

  practiceOutcome?: {
    practiceId: string;
    practiceFrequency: number;
    patternImprovement: 'improved' | 'stable' | 'worsened' | 'unknown';
    notes?: string;
  }[];

  patternEvolutionNotes?: string;

  // Transparency & Lineage
  lineageId?: string;                            // Reference to synthesisLineageService
  generatedBy?: 'grok' | 'gemini' | 'qwen' | 'user';
  confidenceScore?: number;                      // 0-1 confidence
}
```

---

## Related Types

### IntelligentGuidance (lines 1839-1871)
AI-generated guidance from Intelligence Hub, cached for 24 hours.

```typescript
export interface IntelligentGuidance {
  synthesis: string;           // Coherent narrative of user state
  primaryFocus: string;        // What matters most right now
  recommendations: {
    nextWizard?: WizardRecommendation;
    practiceChanges?: { add?: []; remove?: []; modify?: [] };
    insightWork?: { pattern: string; approachSuggestion: string };
    stackBalance?: StackBalance;
    predictiveAlerts?: PredictiveAlert[];
  };
  reasoning: {
    whatINoticed: string[];
    whyThisMatters: string[];
    howItConnects: string[];
  };
  cautions: string[];
  generatedAt: string;
  rawMarkdown?: string;
}
```

### CachedGuidance (lines 1873-1877)
24-hour cache wrapper for IntelligentGuidance.

```typescript
export interface CachedGuidance {
  guidance: IntelligentGuidance;
  cachedAt: number;            // timestamp
  contextHash: string;         // hash to detect context changes
}
```

### BaseWizardSession (lines 2843-2850)
Base type all wizard-specific sessions extend.

```typescript
export interface BaseWizardSession {
  id: string;
  wizardType: string;
  date: string;
  linkedInsightId?: string;    // Links back to IntegratedInsight
  aiSummary?: string;
  [key: string]: any;          // Wizard-specific fields
}
```

### InsightTracking (lines 599-606)
User tracking status stored in `insight_tracking` Supabase table.

```typescript
export interface InsightTracking {
  id: string;
  userId: string;
  insightId: string;
  status: 'pending' | 'addressed' | 'archived';
  createdAt: string;
  updatedAt: string;
}
```

### PatternCluster (lines 611-621)
Semantically similar insights grouped by embedding similarity.

```typescript
export interface PatternCluster {
  id: string;
  insights: IntegratedInsight[];
  centroid: number[];          // Average embedding
  similarity_scores: Record<string, number>;
  metadata: {
    theme: string;
    strength: number;          // 0-1
    representative_insight_id: string;
  };
}
```

### PatternFamily (lines 626-638)
Related clusters grouped by theme for pattern evolution tracking.

```typescript
export interface PatternFamily {
  id: string;
  name: string;
  clusters: PatternCluster[];
  evolution_history: PatternEvolution[];
  timestamp: string;
  metadata: {
    total_insights: number;
    primary_theme: string;
    related_themes: string[];
    strength: number;
  };
}
```

### CrossModalInsight (lines 2079-2082)
Extends IntegratedInsight for cross-modal patterns detected across quadrants.

```typescript
export interface CrossModalInsight extends IntegratedInsight {
  mindToolType: 'Cross-Modal';
  crossModalPattern: CrossModalPattern;
  modalitiesInvolved: Array<'shadow' | 'body' | 'mind' | 'spirit'>;
}
```

---

## mindToolType Values

**Total count:** 42 wizard types (plus string flexibility)

### By Module

| Module | Types |
|--------|-------|
| **Shadow** | 3-2-1 Reflection, IFS Session, Big Mind Process, Memory Reconsolidation, Shadow Journaling, Relational Pattern |
| **Mind** | Bias Detective, Bias Finder, Subject-Object Explorer, Perspective-Shifter, Polarity Mapper, Kegan Assessment, Eight Zones, Adaptive Cycle Mapper, Adaptive Cycle Lens, Schema Detective, Immunity to Change |
| **Body** | Somatic Practice, Jhana Guide, Meditation Finder, Integral Body Plan, Workout Program, Bioenergetics |
| **Spirit** | Role Alignment, Consciousness Graph, Context AI Root Cause, treeOfLife-* (11 sephiroth) |
| **Special** | Cross-Modal, AXIS, Psychedelic Journey, Advaita Master Coach, DBT Coach |

---

## Data Flow

### 1. Creation Pipeline

**Service:** `services/insightGenerator.ts`
**Function:** `generateInsightFromSession()`

```
Wizard Session Complete
        |
        v
[Policy Check] --> WIZARD_INSIGHT_POLICY.shouldGenerateInsight()
        |
        v
[Confidence Calculation] --> confidenceValidator.calculateConfidenceFromDataVolume()
        |
        v
[Adaptive Prompt Building] --> tonalShifter.buildToneInstructions()
        |                        + user profile context
        v
[AI Generation] --> Grok 4.1 Fast (primary)
        |              or Qwen 3 30B (fallback)
        v
[Response Parsing] --> parseInsightResponse()
        |                 - Extract pattern
        |                 - Extract shadow work recommendations
        |                 - Extract next steps
        v
[Insight Object Creation] --> UUID generation
        |                      Set timestamps
        |                      Set generatedBy flag
        v
[Lineage Tracking] --> synthesisLineageService.createInsightLineage()
        |
        v
Return IntegratedInsight
```

### 2. Storage Architecture

**Primary:** Supabase PostgreSQL (`integrated_insights` table)
**Secondary:** localStorage (`aura-integratedInsights` key via StorageManager)

**Services:**
- `insightDatabaseService.ts` - Supabase CRUD operations
- `InsightsContext.tsx` - React context with sync logic

**Database Field Mapping (camelCase -> snake_case):**

| TypeScript | PostgreSQL |
|------------|------------|
| mindToolType | mind_tool_type |
| mindToolSessionId | mind_tool_session_id |
| mindToolName | mind_tool_name |
| mindToolReport | mind_tool_report |
| mindToolShortSummary | mind_tool_short_summary |
| detectedPattern | detected_pattern |
| suggestedShadowWork | suggested_shadow_work (JSONB) |
| suggestedNextSteps | suggested_next_steps (JSONB) |
| dateCreated | date_created |
| shadowWorkSessionsAddressed | shadow_work_sessions_addressed (JSONB) |
| relatedPracticeSessions | related_practice_sessions (JSONB) |
| practiceOutcome | practice_outcome (JSONB) |
| patternEvolutionNotes | pattern_evolution_notes |
| lineageId | lineage_id |
| generatedBy | generated_by |
| confidenceScore | confidence_score |

### 3. Sync Logic (InsightsContext.tsx)

```
[Initial Load]
    |
    +--> 1. Load from localStorage (fast cache)
    |
    +--> 2. If userId exists, fetch from Supabase
    |
    +--> 3. Merge: DB is source of truth
    |
    +--> 4. Migrate unsynced local insights to DB
    |
    +--> 5. Update localStorage cache

[On Update]
    |
    +--> 1. Update React state immediately
    |
    +--> 2. Persist to localStorage (sync)
    |
    +--> 3. Persist to Supabase (async, fire-and-forget)
```

### 4. Retrieval Patterns

**Context Hook:** `useInsightsContext()`

**Query Helpers (insightContext.ts):**
- `getInsightsForPractice(practiceId, insights)` - Find insights recommending a practice
- `getInsightsForWizardType(wizardType, insights)` - Filter by wizard type
- `getPatternsThatRecommendPractice(practiceId, insights)` - All patterns for a practice
- `getPendingInsights(insights)` - Unaddressed insights
- `getAddressedInsights(insights)` - Completed work
- `getInsightsWithOutcome(insights)` - Insights with outcome tracking
- `calculatePatternMetrics(insights)` - Progress statistics
- `getPracticeInsightJourney(practiceId, insights)` - Full insight journey for a practice
- `getHighImpactPractices(insights, practices)` - Practices addressing multiple patterns

**Advanced Analysis Services:**
- `crossModalAnalyzer.ts` - Cross-modal pattern detection
- `patternRecognitionEngine.ts` - Clustering and embedding-based analysis

---

## Evidence

**Files Analyzed:**
- `types.ts` (lines 465-556, 599-650, 1839-1900, 2079-2082, 2843-2850)
- `services/insightGenerator.ts` (full file)
- `services/insightDatabaseService.ts` (full file)
- `services/insightContext.ts` (full file)
- `contexts/InsightsContext.tsx` (full file)
- `services/database.types.ts` (integrated_insights table schema)
- `supabase/migrations/20260110_user_authentication.sql` (lines 72-121)
- `.claude/lib/storageSchemas.ts` (STORAGE_KEYS.INTEGRATED_INSIGHTS)

---

## Confidence

**[CONFIDENCE: HIGH]**

- Type definition is complete and well-documented in source code
- Data flow traced through all service layers
- Storage mechanisms verified in both Supabase and localStorage implementations
- 42 distinct wizard types enumerated in union type plus string fallback for extensibility
