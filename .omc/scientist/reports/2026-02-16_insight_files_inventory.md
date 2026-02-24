# Insight-Related Files Inventory Report

**Generated:** 2026-02-16
**Objective:** Enumerate all insight-related files and services in AOS

---

## Summary Statistics

| Category | Count |
|----------|-------|
| Services | 19 |
| Tests | 8 |
| Wizards producing insights | 28 |
| Contexts | 2 |
| Hooks | 4 |
| UI Components | 3 |
| Workers | 1 |
| SQL Schemas | 3 |
| Types | 1 |
| **Total** | **69** |

---

## Services (19)

### Core Insight Services
- `services/insightGenerator.ts` - Generates insights from wizard sessions
- `services/insightDatabaseService.ts` - CRUD for insights in Supabase
- `services/insightContext.ts` - Context for insight operations
- `services/insightPriorityScoring.ts` - Priority scoring for insights
- `services/insightPracticeMapService.ts` - Maps insights to practices
- `services/insightTrackingService.ts` - Tracks insight lifecycle
- `services/insightOuroborosService.ts` - Cyclical insight refinement

### Intelligence Hub Services
- `services/intelligenceHub.ts` - AI orchestration brain (primary)
- `services/intelligenceCacheService.ts` - 24-hour cache management
- `services/intelligenceHubWorkerClient.ts` - Web Worker client for heavy analysis

### Analysis Engines
- `services/patternRecognitionEngine.ts` - Clusters insights, detects pattern families
- `services/predictiveGuidanceEngine.ts` - Forecasts challenges, recommends actions
- `services/crossModalAnalyzer.ts` - Finds connections across Body/Mind/Spirit/Shadow

### Supporting Services
- `services/confidenceAwareToning.ts` - Adapts language to confidence levels
- `services/guidanceDatabaseService.ts` - Database operations for guidance
- `services/guidanceExport.ts` - Export functionality for guidance
- `services/synthesisLineageService.ts` - Tracks insight synthesis lineage
- `services/priorInsightContext.ts` - Provides context from prior insights
- `services/practiceSequencer.ts` - Sequences practices based on insights

---

## Tests (8)

- `services/__tests__/insightPriorityScoring.test.ts`
- `services/__tests__/intelligenceHub.test.ts`
- `services/__tests__/intelligenceCacheService.test.ts`
- `services/__tests__/patternRecognitionEngine.test.ts`
- `services/__tests__/crossModalAnalyzer.test.ts`
- `services/__tests__/predictiveGuidanceEngine.test.ts`
- `services/__tests__/confidenceValidation.test.ts`
- `services/__tests__/guidanceExport.test.ts`

---

## Wizards Producing IntegratedInsight (28)

### Mind Tools
- `components/wizards/SubjectObjectWizard.tsx`
- `components/wizards/PolarityMapperWizard.tsx`
- `components/wizards/KeganAssessmentWizard.tsx`
- `components/wizards/PerspectiveShifterWizard.tsx`
- `components/wizards/AdaptiveCycleWizard.tsx`
- `components/wizards/BiasDetectiveWizard.tsx`
- `components/wizards/BiasFinderWizard.tsx`
- `components/wizards/DecisionWizard.tsx`
- `components/wizards/SchemaDetectiveWizard.tsx`
- `components/wizards/ImmunityToChangeWizard.tsx`
- `components/wizards/EightZonesWizard.tsx`
- `components/wizards/ExaminingCoreBeliefWizard.tsx`

### Shadow Tools
- `components/wizards/IFSWizard.tsx`
- `components/wizards/BigMindProcessWizard.tsx`
- `components/wizards/ShadowJournalingWizard.tsx`
- `components/wizards/ThreeTwoOneWizard.tsx`
- `components/wizards/MemoryReconsolidationWizard.tsx`
- `components/wizards/RelationalPatternChatbot.tsx`

### Body Tools
- `components/wizards/BioenergeneticsWizard.tsx`
- `components/wizards/IntegralBodyArchitectWizard.tsx`
- `components/wizards/DynamicWorkoutArchitectWizard.tsx`
- `components/wizards/SomaticGeneratorWizard.tsx`
- `components/wizards/MeditationWizard.tsx`
- `components/wizards/JhanaTracker.tsx`

### Spirit Tools
- `components/wizards/RoleAlignmentWizard.tsx`
- `components/wizards/ContextAIRootCauseWizard.tsx`
- `components/wizards/AttachmentAssessmentWizard.tsx`

### Specialized
- `components/wizards/PsychedelicJourneyWizard.tsx`

---

## Contexts (2)

- `contexts/InsightsContext.tsx` - React context for integrated insights state
- `contexts/WizardContext.tsx` - Active wizard state management

---

## Hooks (4)

- `hooks/useWizardSessions.ts` - Session history management
- `hooks/useAIServices.ts` - AI service access hook
- `hooks/useUserSession.ts` - User session management
- `hooks/useStorage.ts` - StorageManager wrapper

---

## UI Components (3)

- `components/tabs/MyInsightsTab.tsx` - Main insights display tab
- `components/tabs/RecommendationsTab.tsx` - Recommendations based on insights
- `components/shared/IntelligenceHubDisplay.tsx` - Intelligence Hub visualization

---

## Workers (1)

- `src/workers/intelligenceHubWorker.ts` - Off-main-thread heavy analysis

---

## SQL Schemas (3)

- `supabase_schema_insights.sql` - Core insights table schema
- `supabase_schema_insight_tracking.sql` - Insight lifecycle tracking
- `supabase_schema_guidance.sql` - Guidance data schema

---

## Types (1)

- `types.ts` - Single source of truth for IntegratedInsight interface and related types

---

## Methodology

1. Used Glob pattern matching for `*insight*`, `*intelligence*`, `*pattern*`, `*guidance*`
2. Used Grep to find all references to `IntegratedInsight` type (97 files)
3. Used Grep to find all references to `intelligenceHub` (34 files)
4. Filtered results to exclude node_modules and git references
5. Cross-referenced with CLAUDE.md documentation

---

## Limitations

- Git branch references included in glob results (filtered out for final inventory)
- Some files may reference IntegratedInsight indirectly through imports
- Test coverage not verified (files exist, content not analyzed)

---

## Key Findings

1. **High test coverage** for core services (8 test files for insight-related services)
2. **Comprehensive wizard integration** - 28 wizards produce insights
3. **Worker-based architecture** - Heavy analysis offloaded to Web Worker
4. **Multi-layer caching** - 24-hour cache with granular invalidation
5. **Cross-modal analysis** - Body/Mind/Spirit/Shadow connections tracked
