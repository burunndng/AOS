# Tree-Shaking Refactor: Service File Modularization

## Overview

This document guides the modular split of two large service files (252KB total) into tree-shakeable modules:

- **schemaTherapyService.ts** (2949 lines) → 4 modules
- **geminiService.ts** (2323 lines) → 4 modules

**Goal:** Enable bundlers to eliminate unused code when components only need specific functionality.

**Status:** Partially complete - `schemaTestData.ts` created, rest requires manual extraction.

---

## Files Created

### Schema Service

| File | Status | Size | Purpose |
|------|--------|------|---------|
| `services/schema/schemaTestData.ts` | ✅ Complete | ~600 lines | Test items, questions, metadata |
| `services/schema/schemaScoring.ts` | ⏳ Stub | Target: ~650 lines | Scoring algorithms |
| `services/schema/schemaSynthesis.ts` | ⏳ Stub | Target: ~320 lines | Narratives, recommendations |
| `services/schema/schemaAnalysis.ts` | ⏳ Stub | Target: ~650 lines | LLM analysis |
| `services/schema/README.md` | ✅ Complete | Documentation | Usage guide |

### Gemini Service

| File | Status | Size | Purpose |
|------|--------|------|---------|
| `services/gemini/geminiCore.ts` | ⏳ Stub | Target: ~200 lines | Core LLM calls, API clients |
| `services/gemini/geminiWizards.ts` | ⏳ Stub | Target: ~800 lines | Wizard-specific functions |
| `services/gemini/geminiRecommendations.ts` | ⏳ Stub | Target: ~500 lines | Recommendation generation |
| `services/gemini/geminiAnalysis.ts` | ⏳ Stub | Target: ~800 lines | Analysis/insights |

---

## Extraction Strategy

### Schema Therapy Service Split

**1. schemaTestData.ts** ✅ DONE
- Lines: N/A (manually created)
- Exports: `EMS_QUESTIONS`, `MODE_QUESTIONS`, `SCHEMA_TESTS`, helper functions

**2. schemaScoring.ts** ⏳ TODO
- **Source lines:** 505-1154 (650 lines)
- **Functions to extract:**
  - `calculateSchemaScore()`
  - `generateSchemaInterpretation()`
  - `scoreEMSTest()` ← EXPORTED
  - `aggregateDomains()` ← EXPORTED
  - `calculateModeScore()`
  - `generateModeInterpretation()`
  - `getModeTriggersBehaviors()`
  - `scoreModeTest()` ← EXPORTED
  - `generateModeProfile()` ← EXPORTED
  - `generateOverallBalance()`
  - `generateModeRecommendations()`
- **Imports needed:**
  - `import { EMS_QUESTIONS, MODE_QUESTIONS } from './schemaTestData';`
  - Types from `../../types`

**3. schemaSynthesis.ts** ⏳ TODO
- **Source lines:** 2385-2696 (311 lines)
- **Functions to extract:**
  - `generateEMSNarrative()`
  - `generateModeNarrative()`
  - `generateEMSPracticeRecommendations()`
  - `generateEMSMindToolRecommendations()`
  - `generateModePracticeRecommendations()`
  - `generateModeMindToolRecommendations()`
  - `getDomainTriggers()`
  - `getDomainEmotions()`
  - `getDomainBehaviors()`
  - `getEmotionalSignature()`
- **Imports needed:**
  - `import type { SchemaScore, DomainAnalysis, ModeProfile } from './schemaScoring';`

**4. schemaAnalysis.ts** ⏳ TODO
- **Source lines:** 2070-2383 (313 lines) + 2700-2949 (249 lines) = 562 lines
- **Functions to extract:**
  - `analyzeSchemaTestResponses()` ← EXPORTED
  - `analyzeEMSAResponses()` (if exists, referenced in line 2227)
  - `synthesizeSchemaProfile()` ← EXPORTED
- **Imports needed:**
  - `import { callGrokThenGeminiJson } from '../geminiService';`
  - `import { SCHEMA_TESTS } from './schemaTestData';`

### Gemini Service Split

**1. geminiCore.ts** ⏳ TODO
- **Source lines:** 1-200 (core infrastructure)
- **Critical exports:**
  - `callGrokThenGeminiJson<T>()` ← Used by ALL other modules
  - `generateText()`
  - `getOpenRouterClient()`
  - `callOpenRouterGrokPrimary()`
  - `callOpenRouterQwenFallback()`
  - `callGeminiFallback()`
  - `safeGeminiCall()`
- **Imports needed:**
  - `@google/genai`, `openai`, `../lib/errorHandler`, `../utils/modelFallback`

**2. geminiWizards.ts** ⏳ TODO
- **Source lines:** Multiple ranges
- **Functions to extract:**
  - `explainPractice()` (lines 231-250)
  - `populateCustomPractice()` (lines 255-324)
  - `getDailyReflection()` (lines 327-336)
  - `summarizeThreeTwoOneSession()` (lines 340-369)
  - `generateSocraticProbe()` (lines 375-402)
  - `generateReflectiveProbe()` (lines 408-451)
  - `getCoachResponse()` (lines 456-499)
  - `getPersonalizedHowTo()` (lines 502-516)
  - `generatePracticeScript()` (lines 521-558)
  - `articulateSubjectTo()` (lines 569-577)
  - `suggestSubjectObjectExperiments()` (lines 581-619)
  - `exploreOrigin()` (lines 622-633)
  - `generateIntegrationInsight()` (lines 636-648)
  - `extractPartInfo()` (lines 654-679)
  - `summarizeIFSSession()` (lines 683-713)
  - `analyzeKeganStage()` (lines 1226-1371)
  - `generateContradictionProbe()` (lines 1378-1426)
  - `generateSubjectByObjectProbe()` (lines 1431-1485)
  - `generateAssumptionBoundaryProbe()` (lines 1490+)
- **Imports needed:**
  - `import { generateText, callGrokThenGeminiJson } from './geminiCore';`

**3. geminiRecommendations.ts** ⏳ TODO
- **Source lines:** Multiple ranges
- **Functions to extract:**
  - `generateRecommendations()` (lines 718-750)
  - `generateAqalReport()` (lines 772-905)
  - `generatePracticeResearch()` (lines 911-933)
  - `generatePracticeStructure()` (lines 937-965)
  - `generateShadowPatternInsights()` (lines 969-990)
  - `generateShadowWorkStructure()` (lines 994-1020)
  - `generateSpiritualContext()` (lines 1024-1044)
  - `generateSpiritualPracticeStructure()` (lines 1049-1075)
  - `refinePractice()` (lines 1079-1102)
  - `detectPatternsAndSuggestShadowWork()` (lines 1112-1223)
- **Imports needed:**
  - `import { callGrokThenGeminiJson } from './geminiCore';`

**4. geminiAnalysis.ts** ⏳ TODO
- **Source lines:** Lines 1550+ (remainder of file)
- **Functions to extract:**
  - `analyzeProbeResponse()`
  - `generateProbeIntegratedInsights()`
  - `getRelationalPatternResponse()`
  - `analyzeRelationalPatterns()`
  - `generateRoleActionSuggestion()`
  - `analyzeRoleAlignment()`
  - `generateShadowWorkInsight()`
  - `generateIntegralReflection()`
  - `detectAttachmentStyle()`
  - `explainAttachmentPractices()`
- **Imports needed:**
  - `import { generateText, callGrokThenGeminiJson } from './geminiCore';`

---

## Step-by-Step Execution Plan

### Phase 1: Schema Service (Priority)

**Affects 1 file:** `components/wizards/SchemaDetectiveWizard.tsx`

```bash
# 1. Extract schemaScoring.ts
# Open: services/schemaTherapyService.ts
# Copy lines 505-1154 → services/schema/schemaScoring.ts
# Update imports to use:
#   import { EMS_QUESTIONS, MODE_QUESTIONS } from './schemaTestData';

# 2. Extract schemaSynthesis.ts
# Copy lines 2385-2696 → services/schema/schemaSynthesis.ts
# Update imports to use:
#   import type { SchemaScore, DomainAnalysis, ModeProfile } from './schemaScoring';

# 3. Extract schemaAnalysis.ts
# Copy lines 2070-2383 and 2700-2949 → services/schema/schemaAnalysis.ts
# Update imports to use:
#   import { callGrokThenGeminiJson } from '../geminiService';
#   import { SCHEMA_TESTS } from './schemaTestData';

# 4. Create orchestrator
# Copy stub from scripts/split-schema-service.sh output
# Update with all actual exports

# 5. Backup and replace
mv services/schemaTherapyService.ts services/schemaTherapyService.ts.backup
mv services/schemaTherapyService.ts.new services/schemaTherapyService.ts

# 6. Verify
npm run type-check
# Test SchemaDetectiveWizard in browser
```

### Phase 2: Gemini Service (Complex)

**Affects 15 files** - proceed with caution

```bash
# 1. Extract geminiCore.ts FIRST (other modules depend on it)
# Copy lines 1-200 → services/gemini/geminiCore.ts
# Ensure callGrokThenGeminiJson<T>() and generateText() work

# 2. Extract geminiWizards.ts
# Copy wizard functions → services/gemini/geminiWizards.ts
# Update imports: import { generateText, callGrokThenGeminiJson } from './geminiCore';

# 3. Extract geminiRecommendations.ts
# Copy recommendation functions → services/gemini/geminiRecommendations.ts
# Update imports: import { callGrokThenGeminiJson } from './geminiCore';

# 4. Extract geminiAnalysis.ts
# Copy analysis functions → services/gemini/geminiAnalysis.ts
# Update imports: import { generateText, callGrokThenGeminiJson } from './geminiCore';

# 5. Create orchestrator
# Copy stub from scripts/split-gemini-service.sh output
# Update with all actual exports

# 6. Backup and replace
mv services/geminiService.ts services/geminiService.ts.backup
mv services/geminiService.ts.new services/geminiService.ts

# 7. Verify
npm run type-check
# Test affected components (15 files)
```

---

## Import Update Matrix

### schemaTherapyService consumers

| File | Current Import | After Refactor | Status |
|------|---------------|----------------|--------|
| `components/wizards/SchemaDetectiveWizard.tsx` | `from '../../services/schemaTherapyService'` | No change (orchestrator) | ✅ Should work |

### geminiService consumers (15 files)

| File | Current Import | After Refactor | Status |
|------|---------------|----------------|--------|
| `App.tsx` | `from './services/geminiService'` | No change | ✅ |
| `components/modals/CustomPracticeModal.tsx` | `from '../../services/geminiService'` | No change | ✅ |
| `components/modals/GuidedPracticeGenerator.tsx` | `from '../../services/geminiService'` | No change | ✅ |
| `components/modals/PracticeCustomizationModal.tsx` | `from '../../services/geminiService'` | No change | ✅ |
| `components/shared/AttachmentRecommendations.tsx` | `from '../../services/geminiService'` | No change | ✅ |
| `components/shared/KeganPostDialogueProbe.tsx` | `from '../../services/geminiService'` | No change | ✅ |
| `components/wizards/*.tsx` (10 files) | `from '../../services/geminiService'` | No change | ✅ |

**Note:** All imports continue working because orchestrator re-exports everything!

---

## Validation Checklist

After completing each phase:

### Schema Service

- [ ] `npm run type-check` passes
- [ ] Schema Detective wizard loads without errors
- [ ] Can complete EMS assessment
- [ ] Can complete Mode assessment
- [ ] Profile synthesis works
- [ ] All exports from original file still accessible

### Gemini Service

- [ ] `npm run type-check` passes
- [ ] All 10 wizards load without errors
- [ ] Custom Practice Modal works
- [ ] Guided Practice Generator works
- [ ] Kegan Assessment Wizard works
- [ ] IFS Wizard works
- [ ] 3-2-1 Wizard works
- [ ] Subject-Object Wizard works
- [ ] All LLM calls still function

---

## Tree-Shaking Verification

After refactor, verify tree-shaking works:

```bash
# Build production bundle
npm run build

# Check bundle size (should eliminate unused code)
ls -lh dist/assets/*.js

# Example: Component that only uses schemaTestData shouldn't pull in LLM code
# Check with bundle analyzer:
npx vite-bundle-visualizer
```

**Expected improvements:**
- Components using only test data: ~25KB smaller (no LLM code)
- Components using only scoring: ~20KB smaller (no synthesis/analysis)
- Components using core LLM only: ~50KB smaller (no wizard prompts)

---

## Rollback Plan

If issues arise:

```bash
# Schema service
mv services/schemaTherapyService.ts services/schemaTherapyService.ts.new-broken
mv services/schemaTherapyService.ts.backup services/schemaTherapyService.ts

# Gemini service
mv services/geminiService.ts services/geminiService.ts.new-broken
mv services/geminiService.ts.backup services/geminiService.ts

# Clean up
rm -rf services/schema services/gemini

# Verify
npm run type-check
```

---

## Notes

1. **Orchestrator pattern** maintains backward compatibility - no import changes needed in consuming components
2. **Internal imports** within schema/gemini modules use relative paths (e.g., `'./geminiCore'`)
3. **Circular dependency risk:** geminiAnalysis imports from schemaTherapyService - may need careful ordering
4. **CRITICAL:** `callGrokThenGeminiJson<T>()` in geminiCore must be extracted FIRST - all other modules depend on it
5. **Testing priority:** Schema service first (1 consumer), then Gemini (15 consumers)

---

## Final Deliverables

Once complete:

- [ ] 8 new modular service files
- [ ] 2 orchestrator files (re-export interfaces)
- [ ] All type-checks pass
- [ ] All wizards functional
- [ ] Bundle size reduced for tree-shaking
- [ ] Update `STATUS.md` with changes
- [ ] Document tree-shaking benefits in README

---

## Estimated Time

- Schema service: 2-3 hours (straightforward)
- Gemini service: 4-5 hours (complex, many consumers)
- Testing: 2 hours
- **Total:** 8-10 hours

---

**Status:** Ready for manual extraction. Scripts provided for guidance.
