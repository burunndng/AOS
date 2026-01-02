# Export Manifest - Service Refactor

Complete list of all exported functions/types that must be preserved in orchestrator files.

---

## schemaTherapyService.ts Exports

### Interfaces/Types (6)

```typescript
export interface SchemaScore
export interface DomainAnalysis
export interface ModeScore
export interface ModeProfile
export interface AnalyzeSchemaTestResponsesOptions
export interface SynthesizeSchemaProfileOptions
```

### Constants (4)

```typescript
export const EMS_QUESTIONS
export const MODE_QUESTIONS
export const SCHEMA_TESTS
export const EMSA_90_ITEMS          // NOTE: Not currently used, consider removing
export const SCHEMA_MODE_ITEMS      // NOTE: Not currently used, consider removing
export const COPING_STYLE_ITEMS     // NOTE: Not currently used, consider removing
```

### Functions (14)

```typescript
// Test Data Helpers
export function getAllEMSQuestions()
export function getAllModeQuestions()
export function getSchemaTestMetadata()
export function getAllSchemaTests()
export function getActiveSchemaTests()
export function getTestItems()
export function getTestItemCount()

// Scoring Functions
export function scoreEMSTest()
export function aggregateDomains()
export function scoreModeTest()
export function generateModeProfile()
export function calculateEMSAScores()
export function calculateDomainAnalyses()

// Analysis Functions (LLM-based)
export async function analyzeSchemaTestResponses()
export async function synthesizeSchemaProfile()
```

**Total:** 6 types + 4 constants + 14 functions = **24 exports**

---

## geminiService.ts Exports

### Core Functions (2) - CRITICAL

```typescript
export async function callGrokThenGeminiJson<T>()  // Used by all modules
export async function generateText()               // Used by many modules
```

### Practice/Wizard Functions (16)

```typescript
// Practice Functions
export async function explainPractice()
export async function populateCustomPractice()
export async function getDailyReflection()

// 3-2-1 Shadow Process
export async function summarizeThreeTwoOneSession()
export async function generateSocraticProbe()
export async function generateReflectiveProbe()

// IFS Wizard
export async function getCoachResponse()
export async function extractPartInfo()
export async function summarizeIFSSession()

// Practice Customization
export async function getPersonalizedHowTo()
export async function generatePracticeScript()
export async function generateSpeechFromText()

// Subject-Object Wizard
export async function articulateSubjectTo()
export async function suggestSubjectObjectExperiments()
export async function exploreOrigin()
export async function generateIntegrationInsight()
```

### Recommendation Functions (11)

```typescript
// General Recommendations
export async function generateRecommendations()
export async function generateAqalReport()

// Custom Practice Generation
export async function generatePracticeResearch()
export async function generatePracticeStructure()
export async function generateShadowPatternInsights()
export async function generateShadowWorkStructure()
export async function generateSpiritualContext()
export async function generateSpiritualPracticeStructure()
export async function refinePractice()

// Pattern Detection
export async function detectPatternsAndSuggestShadowWork()
```

### Kegan Assessment Functions (5)

```typescript
export async function analyzeKeganStage()
export async function generateContradictionProbe()
export async function generateSubjectByObjectProbe()
export async function generateAssumptionBoundaryProbe()
export async function analyzeProbeResponse()
export async function generateProbeIntegratedInsights()
```

### Relational/Role Functions (4)

```typescript
export async function getRelationalPatternResponse()
export async function analyzeRelationalPatterns()
export async function generateRoleActionSuggestion()
export async function analyzeRoleAlignment()
```

### Shadow/Attachment Functions (3)

```typescript
export async function generateShadowWorkInsight()
export async function generateIntegralReflection()
export async function detectAttachmentStyle()
export async function explainAttachmentPractices()
```

**Total:** 2 core + 16 practice + 11 recommendation + 5 kegan + 4 relational + 3 shadow = **41 exports**

---

## Module Assignment Matrix

### schemaTherapyService.ts → schema/ modules

| Export | Target Module | Type | Notes |
|--------|---------------|------|-------|
| `EMS_QUESTIONS` | schemaTestData.ts | const | ✅ Done |
| `MODE_QUESTIONS` | schemaTestData.ts | const | ✅ Done |
| `SCHEMA_TESTS` | schemaTestData.ts | const | ✅ Done |
| `getAllEMSQuestions()` | schemaTestData.ts | function | ✅ Done |
| `getAllModeQuestions()` | schemaTestData.ts | function | ✅ Done |
| `getSchemaTestMetadata()` | schemaTestData.ts | function | ✅ Done |
| `getAllSchemaTests()` | schemaTestData.ts | function | ✅ Done |
| `getActiveSchemaTests()` | schemaTestData.ts | function | ✅ Done |
| `SchemaScore` | schemaScoring.ts | interface | ⏳ Stub |
| `DomainAnalysis` | schemaScoring.ts | interface | ⏳ Stub |
| `ModeScore` | schemaScoring.ts | interface | ⏳ Stub |
| `ModeProfile` | schemaScoring.ts | interface | ⏳ Stub |
| `scoreEMSTest()` | schemaScoring.ts | function | ⏳ Stub |
| `aggregateDomains()` | schemaScoring.ts | function | ⏳ Stub |
| `scoreModeTest()` | schemaScoring.ts | function | ⏳ Stub |
| `generateModeProfile()` | schemaScoring.ts | function | ⏳ Stub |
| `calculateEMSAScores()` | schemaScoring.ts | function | ⏳ Stub |
| `calculateDomainAnalyses()` | schemaScoring.ts | function | ⏳ Stub |
| `AnalyzeSchemaTestResponsesOptions` | schemaAnalysis.ts | interface | ⏳ Stub |
| `SynthesizeSchemaProfileOptions` | schemaAnalysis.ts | interface | ⏳ Stub |
| `analyzeSchemaTestResponses()` | schemaAnalysis.ts | function | ⏳ Stub |
| `synthesizeSchemaProfile()` | schemaAnalysis.ts | function | ⏳ Stub |
| `getTestItems()` | schemaTestData.ts | function | ❌ Missing |
| `getTestItemCount()` | schemaTestData.ts | function | ❌ Missing |

### geminiService.ts → gemini/ modules

| Export | Target Module | Type | Priority |
|--------|---------------|------|----------|
| `callGrokThenGeminiJson<T>()` | geminiCore.ts | function | 🔴 CRITICAL |
| `generateText()` | geminiCore.ts | function | 🔴 CRITICAL |
| `explainPractice()` | geminiWizards.ts | function | ⏳ |
| `populateCustomPractice()` | geminiWizards.ts | function | ⏳ |
| `getDailyReflection()` | geminiWizards.ts | function | ⏳ |
| `summarizeThreeTwoOneSession()` | geminiWizards.ts | function | ⏳ |
| `generateSocraticProbe()` | geminiWizards.ts | function | ⏳ |
| `generateReflectiveProbe()` | geminiWizards.ts | function | ⏳ |
| `getCoachResponse()` | geminiWizards.ts | function | ⏳ |
| `extractPartInfo()` | geminiWizards.ts | function | ⏳ |
| `summarizeIFSSession()` | geminiWizards.ts | function | ⏳ |
| `getPersonalizedHowTo()` | geminiWizards.ts | function | ⏳ |
| `generatePracticeScript()` | geminiWizards.ts | function | ⏳ |
| `generateSpeechFromText()` | geminiWizards.ts | function | ⏳ |
| `articulateSubjectTo()` | geminiWizards.ts | function | ⏳ |
| `suggestSubjectObjectExperiments()` | geminiWizards.ts | function | ⏳ |
| `exploreOrigin()` | geminiWizards.ts | function | ⏳ |
| `generateIntegrationInsight()` | geminiWizards.ts | function | ⏳ |
| `analyzeKeganStage()` | geminiWizards.ts | function | ⏳ |
| `generateContradictionProbe()` | geminiWizards.ts | function | ⏳ |
| `generateSubjectByObjectProbe()` | geminiWizards.ts | function | ⏳ |
| `generateAssumptionBoundaryProbe()` | geminiWizards.ts | function | ⏳ |
| `generateRecommendations()` | geminiRecommendations.ts | function | ⏳ |
| `generateAqalReport()` | geminiRecommendations.ts | function | ⏳ |
| `generatePracticeResearch()` | geminiRecommendations.ts | function | ⏳ |
| `generatePracticeStructure()` | geminiRecommendations.ts | function | ⏳ |
| `generateShadowPatternInsights()` | geminiRecommendations.ts | function | ⏳ |
| `generateShadowWorkStructure()` | geminiRecommendations.ts | function | ⏳ |
| `generateSpiritualContext()` | geminiRecommendations.ts | function | ⏳ |
| `generateSpiritualPracticeStructure()` | geminiRecommendations.ts | function | ⏳ |
| `refinePractice()` | geminiRecommendations.ts | function | ⏳ |
| `detectPatternsAndSuggestShadowWork()` | geminiRecommendations.ts | function | ⏳ |
| `analyzeProbeResponse()` | geminiAnalysis.ts | function | ⏳ |
| `generateProbeIntegratedInsights()` | geminiAnalysis.ts | function | ⏳ |
| `getRelationalPatternResponse()` | geminiAnalysis.ts | function | ⏳ |
| `analyzeRelationalPatterns()` | geminiAnalysis.ts | function | ⏳ |
| `generateRoleActionSuggestion()` | geminiAnalysis.ts | function | ⏳ |
| `analyzeRoleAlignment()` | geminiAnalysis.ts | function | ⏳ |
| `generateShadowWorkInsight()` | geminiAnalysis.ts | function | ⏳ |
| `generateIntegralReflection()` | geminiAnalysis.ts | function | ⏳ |
| `detectAttachmentStyle()` | geminiAnalysis.ts | function | ⏳ |
| `explainAttachmentPractices()` | geminiAnalysis.ts | function | ⏳ |

---

## Orchestrator Template Validation

### schemaTherapyService.ts orchestrator must export:

```typescript
// From schemaTestData.ts (✅ Done)
export { EMS_QUESTIONS, MODE_QUESTIONS, SCHEMA_TESTS,
         getAllEMSQuestions, getAllModeQuestions, getSchemaTestMetadata,
         getAllSchemaTests, getActiveSchemaTests } from './schema/schemaTestData';

// From schemaScoring.ts (⏳ Pending)
export type { SchemaScore, DomainAnalysis, ModeScore, ModeProfile } from './schema/schemaScoring';
export { scoreEMSTest, aggregateDomains, scoreModeTest, generateModeProfile,
         calculateEMSAScores, calculateDomainAnalyses } from './schema/schemaScoring';

// From schemaAnalysis.ts (⏳ Pending)
export type { AnalyzeSchemaTestResponsesOptions, SynthesizeSchemaProfileOptions } from './schema/schemaAnalysis';
export { analyzeSchemaTestResponses, synthesizeSchemaProfile } from './schema/schemaAnalysis';

// Missing from current plan (❌ Add to schemaTestData.ts)
export { getTestItems, getTestItemCount } from './schema/schemaTestData';
```

### geminiService.ts orchestrator must export:

```typescript
// From geminiCore.ts (🔴 CRITICAL - extract first)
export { callGrokThenGeminiJson, generateText } from './gemini/geminiCore';

// From geminiWizards.ts (22 functions)
export {
  explainPractice, populateCustomPractice, getDailyReflection,
  summarizeThreeTwoOneSession, generateSocraticProbe, generateReflectiveProbe,
  getCoachResponse, extractPartInfo, summarizeIFSSession,
  getPersonalizedHowTo, generatePracticeScript, generateSpeechFromText,
  articulateSubjectTo, suggestSubjectObjectExperiments, exploreOrigin, generateIntegrationInsight,
  analyzeKeganStage, generateContradictionProbe, generateSubjectByObjectProbe,
  generateAssumptionBoundaryProbe
} from './gemini/geminiWizards';

// From geminiRecommendations.ts (11 functions)
export {
  generateRecommendations, generateAqalReport,
  generatePracticeResearch, generatePracticeStructure,
  generateShadowPatternInsights, generateShadowWorkStructure,
  generateSpiritualContext, generateSpiritualPracticeStructure,
  refinePractice, detectPatternsAndSuggestShadowWork
} from './gemini/geminiRecommendations';

// From geminiAnalysis.ts (10 functions)
export {
  analyzeProbeResponse, generateProbeIntegratedInsights,
  getRelationalPatternResponse, analyzeRelationalPatterns,
  generateRoleActionSuggestion, analyzeRoleAlignment,
  generateShadowWorkInsight, generateIntegralReflection,
  detectAttachmentStyle, explainAttachmentPractices
} from './gemini/geminiAnalysis';
```

---

## Validation Checklist

After creating orchestrators:

- [ ] schemaTherapyService exports 24 items (6 types + 4 constants + 14 functions)
- [ ] geminiService exports 43 items (41 functions + 2 critical core functions)
- [ ] All imports in consuming files resolve correctly
- [ ] `npm run type-check` passes
- [ ] No circular dependencies detected

---

**Use this manifest to verify orchestrator completeness before replacing original files.**
