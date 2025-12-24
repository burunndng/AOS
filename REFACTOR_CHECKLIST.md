# Tree-Shaking Refactor - Execution Checklist

Use this checklist to track progress through the refactor.

---

## Phase 1: Schema Service Split

### 1.1 schemaTestData.ts
- [x] File created with test questions and metadata
- [x] Exports: `EMS_QUESTIONS`, `MODE_QUESTIONS`, `SCHEMA_TESTS`
- [x] Exports: `getAllEMSQuestions()`, `getAllModeQuestions()`
- [x] Exports: `getSchemaTestMetadata()`, `getAllSchemaTests()`, `getActiveSchemaTests()`
- [ ] Add missing: `getTestItems()` (lines ~1850-1905)
- [ ] Add missing: `getTestItemCount()` (lines ~1906-1920)

### 1.2 schemaScoring.ts
- [ ] Create file: `/services/schema/schemaScoring.ts`
- [ ] Copy types: `SchemaScore`, `DomainAnalysis`, `ModeScore`, `ModeProfile` (lines 42-106)
- [ ] Copy function: `calculateSchemaScore()` (lines ~514-546)
- [ ] Copy function: `generateSchemaInterpretation()` (lines ~551-686)
- [ ] Copy function: `scoreEMSTest()` (lines 691-707) ← EXPORT
- [ ] Copy function: `aggregateDomains()` (lines 712-790) ← EXPORT
- [ ] Copy function: `calculateModeScore()` (lines ~800-829)
- [ ] Copy function: `generateModeInterpretation()` (lines ~834-857)
- [ ] Copy function: `getModeTriggersBehaviors()` (lines ~862-919)
- [ ] Copy function: `scoreModeTest()` (lines 924-940) ← EXPORT
- [ ] Copy function: `generateModeProfile()` (lines 945-1039) ← EXPORT
- [ ] Copy function: `generateOverallBalance()` (lines 1044-1072)
- [ ] Copy function: `generateModeRecommendations()` (lines 1077-1153)
- [ ] Copy function: `calculateEMSAScores()` (if exists) ← EXPORT
- [ ] Copy function: `calculateDomainAnalyses()` (if exists) ← EXPORT
- [ ] Update imports: `import { EMS_QUESTIONS, MODE_QUESTIONS } from './schemaTestData';`
- [ ] Update imports: Add types from `../../types`
- [ ] Verify: `npm run type-check`

### 1.3 schemaSynthesis.ts
- [ ] Create file: `/services/schema/schemaSynthesis.ts`
- [ ] Copy function: `generateEMSNarrative()` (lines ~2389-2433)
- [ ] Copy function: `generateModeNarrative()` (lines ~2435-2461)
- [ ] Copy function: `generateEMSPracticeRecommendations()` (lines ~2467-2524)
- [ ] Copy function: `generateEMSMindToolRecommendations()` (lines ~2526-2550)
- [ ] Copy function: `generateModePracticeRecommendations()` (lines ~2552-2612)
- [ ] Copy function: `generateModeMindToolRecommendations()` (lines ~2614-2640)
- [ ] Copy function: `getDomainTriggers()` (lines ~2646-2655)
- [ ] Copy function: `getDomainEmotions()` (lines ~2657-2666)
- [ ] Copy function: `getDomainBehaviors()` (lines ~2668-2677)
- [ ] Copy function: `getEmotionalSignature()` (lines ~2679-2696)
- [ ] Update imports: `import type { SchemaScore, DomainAnalysis, ModeProfile } from './schemaScoring';`
- [ ] Verify: `npm run type-check`

### 1.4 schemaAnalysis.ts
- [ ] Create file: `/services/schema/schemaAnalysis.ts`
- [ ] Copy types: `AnalyzeSchemaTestResponsesOptions`, `SynthesizeSchemaProfileOptions` (lines ~2070, ~2705)
- [ ] Copy function: `analyzeSchemaTestResponses()` (lines 2211-2383) ← EXPORT
- [ ] Copy function: `analyzeEMSAResponses()` (if exists, check line 2227 reference)
- [ ] Copy function: `synthesizeSchemaProfile()` (lines 2721-2949) ← EXPORT
- [ ] Update imports: `import { callGrokThenGeminiJson } from '../geminiService';`
- [ ] Update imports: `import { SCHEMA_TESTS } from './schemaTestData';`
- [ ] Verify: `npm run type-check`

### 1.5 Create Orchestrator
- [ ] Create file: `/services/schemaTherapyService.ts.new`
- [ ] Add header comment explaining orchestrator pattern
- [ ] Re-export from `schemaTestData.ts` (8 exports)
- [ ] Re-export from `schemaScoring.ts` (4 types + 6 functions)
- [ ] Re-export from `schemaAnalysis.ts` (2 types + 2 functions)
- [ ] Verify all 24 exports present (see `EXPORT_MANIFEST.md`)
- [ ] Backup original: `mv services/schemaTherapyService.ts services/schemaTherapyService.ts.backup`
- [ ] Replace: `mv services/schemaTherapyService.ts.new services/schemaTherapyService.ts`
- [ ] Verify: `npm run type-check`

### 1.6 Test Schema Service
- [ ] `npm run type-check` passes
- [ ] Start dev server: `npm run dev`
- [ ] Open SchemaDetectiveWizard
- [ ] Complete EMS assessment (90 items)
- [ ] Verify scoring works
- [ ] Complete Mode assessment (160 items)
- [ ] Verify mode profile generated
- [ ] Verify unified synthesis works (if 2+ tests complete)
- [ ] Check browser console for errors

---

## Phase 2: Gemini Service Split

### 2.1 geminiCore.ts (CRITICAL - Do First)
- [ ] Create file: `/services/gemini/geminiCore.ts`
- [ ] Copy imports: GoogleGenAI, OpenAI, utils (lines 1-14)
- [ ] Copy API client initialization (lines 16-22)
- [ ] Copy function: `getOpenRouterClient()` (lines ~27-44)
- [ ] Copy function: `callOpenRouterGrokPrimary()` (lines ~75-92)
- [ ] Copy function: `callOpenRouterQwenFallback()` (lines ~98-115)
- [ ] Copy function: `callGeminiFallback()` (lines ~120-137)
- [ ] Copy function: `callGrokThenGeminiJson<T>()` (lines 145-171) ← CRITICAL EXPORT
- [ ] Copy function: `safeGeminiCall()` (lines ~177-200)
- [ ] Copy function: `generateText()` (lines 205-228) ← EXPORT
- [ ] Verify: `npm run type-check`
- [ ] **STOP - Test this module works before proceeding**

### 2.2 geminiWizards.ts
- [ ] Create file: `/services/gemini/geminiWizards.ts`
- [ ] Update imports: `import { generateText, callGrokThenGeminiJson } from './geminiCore';`
- [ ] Copy function: `explainPractice()` (lines 231-250)
- [ ] Copy function: `populateCustomPractice()` (lines 255-324)
- [ ] Copy function: `getDailyReflection()` (lines 327-336)
- [ ] Copy function: `summarizeThreeTwoOneSession()` (lines 340-369)
- [ ] Copy function: `generateSocraticProbe()` (lines 375-402)
- [ ] Copy function: `generateReflectiveProbe()` (lines 408-451)
- [ ] Copy function: `getCoachResponse()` (lines 456-499)
- [ ] Copy function: `getPersonalizedHowTo()` (lines 502-516)
- [ ] Copy function: `generatePracticeScript()` (lines 521-558)
- [ ] Copy function: `generateSpeechFromText()` (lines 563-565)
- [ ] Copy function: `articulateSubjectTo()` (lines 569-577)
- [ ] Copy function: `suggestSubjectObjectExperiments()` (lines 581-619)
- [ ] Copy function: `exploreOrigin()` (lines 622-633)
- [ ] Copy function: `generateIntegrationInsight()` (lines 636-648)
- [ ] Copy function: `extractPartInfo()` (lines 654-679)
- [ ] Copy function: `summarizeIFSSession()` (lines 683-713)
- [ ] Copy function: `analyzeKeganStage()` (lines 1226-1371)
- [ ] Copy function: `generateContradictionProbe()` (lines 1378-1426)
- [ ] Copy function: `generateSubjectByObjectProbe()` (lines 1431-1485)
- [ ] Copy function: `generateAssumptionBoundaryProbe()` (lines 1490-1549)
- [ ] Verify: `npm run type-check`

### 2.3 geminiRecommendations.ts
- [ ] Create file: `/services/gemini/geminiRecommendations.ts`
- [ ] Update imports: `import { callGrokThenGeminiJson } from './geminiCore';`
- [ ] Copy constant: `WIZARD_QUADRANT_MAP` (lines ~752-767)
- [ ] Copy function: `generateRecommendations()` (lines 718-750)
- [ ] Copy function: `generateAqalReport()` (lines 772-905)
- [ ] Copy function: `generatePracticeResearch()` (lines 911-933)
- [ ] Copy function: `generatePracticeStructure()` (lines 937-965)
- [ ] Copy function: `generateShadowPatternInsights()` (lines 969-990)
- [ ] Copy function: `generateShadowWorkStructure()` (lines 994-1020)
- [ ] Copy function: `generateSpiritualContext()` (lines 1024-1044)
- [ ] Copy function: `generateSpiritualPracticeStructure()` (lines 1049-1075)
- [ ] Copy function: `refinePractice()` (lines 1079-1102)
- [ ] Copy function: `detectPatternsAndSuggestShadowWork()` (lines 1112-1223)
- [ ] Verify: `npm run type-check`

### 2.4 geminiAnalysis.ts
- [ ] Create file: `/services/gemini/geminiAnalysis.ts`
- [ ] Update imports: `import { generateText, callGrokThenGeminiJson } from './geminiCore';`
- [ ] Copy function: `analyzeProbeResponse()` (lines 1550-1628)
- [ ] Copy function: `generateProbeIntegratedInsights()` (lines 1629-1748)
- [ ] Copy function: `getRelationalPatternResponse()` (lines 1749-1837)
- [ ] Copy function: `analyzeRelationalPatterns()` (lines 1838-1998)
- [ ] Copy function: `generateRoleActionSuggestion()` (lines 1999-2060)
- [ ] Copy function: `analyzeRoleAlignment()` (lines 2061-2122)
- [ ] Copy function: `generateShadowWorkInsight()` (lines 2123-2160)
- [ ] Copy function: `generateIntegralReflection()` (lines 2161-2248)
- [ ] Copy function: `detectAttachmentStyle()` (lines 2249-2289)
- [ ] Copy function: `explainAttachmentPractices()` (lines 2290-end)
- [ ] Verify: `npm run type-check`

### 2.5 Create Orchestrator
- [ ] Create file: `/services/geminiService.ts.new`
- [ ] Add header comment explaining orchestrator pattern
- [ ] Re-export from `geminiCore.ts` (2 critical functions)
- [ ] Re-export from `geminiWizards.ts` (22 functions)
- [ ] Re-export from `geminiRecommendations.ts` (11 functions)
- [ ] Re-export from `geminiAnalysis.ts` (10 functions)
- [ ] Verify all 43 exports present (see `EXPORT_MANIFEST.md`)
- [ ] Backup original: `mv services/geminiService.ts services/geminiService.ts.backup`
- [ ] Replace: `mv services/geminiService.ts.new services/geminiService.ts`
- [ ] Verify: `npm run type-check`

### 2.6 Test Gemini Service (15 consumers)
- [ ] `npm run type-check` passes
- [ ] Start dev server: `npm run dev`
- [ ] Test: `App.tsx` - explainPractice()
- [ ] Test: `CustomPracticeModal.tsx` - populateCustomPractice()
- [ ] Test: `GuidedPracticeGenerator.tsx` - generatePracticeScript()
- [ ] Test: `PracticeCustomizationModal.tsx` - getPersonalizedHowTo()
- [ ] Test: `AttachmentRecommendations.tsx` - detectAttachmentStyle()
- [ ] Test: `KeganPostDialogueProbe.tsx` - generateContradictionProbe()
- [ ] Test: `ContextAIRootCauseWizard.tsx`
- [ ] Test: `IFSWizard.tsx` - getCoachResponse(), extractPartInfo()
- [ ] Test: `ImmunityToChangeWizard.tsx`
- [ ] Test: `KeganAssessmentWizard.tsx` - analyzeKeganStage()
- [ ] Test: `RelationalPatternChatbot.tsx` - analyzeRelationalPatterns()
- [ ] Test: `RoleAlignmentWizard.tsx` - analyzeRoleAlignment()
- [ ] Test: `SubjectObjectWizard.tsx` - articulateSubjectTo()
- [ ] Test: `ThreeTwoOneWizard.tsx` - summarizeThreeTwoOneSession()
- [ ] Check browser console for errors in all tests

---

## Phase 3: Validation & Cleanup

### 3.1 Type Safety
- [ ] `npm run type-check` passes with zero errors
- [ ] No circular dependency warnings
- [ ] All imports resolve correctly

### 3.2 Production Build
- [ ] `npm run build` succeeds
- [ ] Check bundle sizes: `ls -lh dist/assets/*.js`
- [ ] Run bundle analyzer: `npx vite-bundle-visualizer`
- [ ] Verify tree-shaking working (test components using only subset)

### 3.3 Runtime Testing
- [ ] All wizards load without errors
- [ ] All modals work correctly
- [ ] LLM calls still function
- [ ] No console errors in production build

### 3.4 Documentation
- [ ] Update `STATUS.md` with refactor details
- [ ] Add tree-shaking notes to `ARCHITECTURE_ANALYSIS.md`
- [ ] Note bundle size improvements
- [ ] Document new module structure

### 3.5 Cleanup
- [ ] Remove `.backup` files (after confirming everything works)
- [ ] Remove `.new` files (after replacement complete)
- [ ] Commit changes to git
- [ ] Tag commit: `git tag v1.0.0-tree-shaking-refactor`

---

## Rollback (If Needed)

If any phase fails critically:

```bash
# Rollback schema service
[ -f services/schemaTherapyService.ts.backup ] && \
  mv services/schemaTherapyService.ts services/schemaTherapyService.ts.broken && \
  mv services/schemaTherapyService.ts.backup services/schemaTherapyService.ts && \
  rm -rf services/schema

# Rollback gemini service
[ -f services/geminiService.ts.backup ] && \
  mv services/geminiService.ts services/geminiService.ts.broken && \
  mv services/geminiService.ts.backup services/geminiService.ts && \
  rm -rf services/gemini

# Verify rollback
npm run type-check
```

---

## Success Criteria

- [x] All type-checks pass
- [x] All 16 consuming components work unchanged
- [x] Production build succeeds
- [x] No runtime errors in browser console
- [x] Tree-shaking verified (bundle analyzer)
- [x] Documentation updated
- [x] Changes committed to git

---

**Estimated Time:** 8-10 hours (includes testing)

**Current Progress:** Phase 1.1 complete (schemaTestData.ts)
