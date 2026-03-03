# LATTURE Translation System - Type Definitions Cheat Sheet

Quick reference for all LATTURE types. Full documentation in `LATTURE_TYPES_GUIDE.md`.

## Import All Types

```typescript
import {
  PhonologicalForm,
  Morpheme,
  Affix,
  Word,
  DerivationStep,
  TranslationResult,
  TranslationAlternative,
  CaseSystem,
  TenseSystem,
  SyllableConstraint,
  MorphologyRules,
  VocabularyEntry,
  VocabularyDatabase,
  TranslationConfig,
} from '@/types';
```

---

## Type Signatures at a Glance

### PhonologicalForm
```typescript
{
  ipa: string;              // "ˈka.ta"
  syllableCount: number;    // 2
  stressPattern: number[];  // [1, 0]
  romanization?: string;    // "kata"
}
```

### Morpheme
```typescript
{
  id: string;
  stem: string;
  morphemeType: 'root' | 'prefix' | 'infix' | 'suffix';
  semanticMeaning: string;
  semanticField?: string[];
  etymology?: string;
  phonological: PhonologicalForm;
  category: 'verb' | 'noun' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'particle';
  features: Record<string, boolean | string | number>;
  examples: string[];
  confidence: number;  // 0-1
  notes?: string;
}
```

### Affix
```typescript
{
  id: string;
  allomorphs: string[];
  canonical: string;
  position: 'prefix' | 'infix' | 'suffix';
  attachmentRule: string;
  semanticShift: string;
  phonological: PhonologicalForm;
  compatibleRoots: string[];
  incompatibleRoots: string[];
  category: 'verb' | 'noun' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'particle';
  features: Record<string, boolean | string | number>;
  constraints: {
    requiresPreviousAffix: string;
    causesStressShift: boolean;
    vowelHarmony?: string;
    maxStackingDepth?: number;
  };
  confidence: number;
}
```

### DerivationStep
```typescript
{
  step: number;
  operation: 'attach-prefix' | 'attach-suffix' | 'attach-infix' | 'vowel-ablaut' | 'consonant-gradation' | 'suprasegmental';
  source: string;
  morphemeId: string;
  result: string;
  reason: string;
  certainty: 'certain' | 'likely' | 'possible' | 'speculative';
}
```

### Word
```typescript
{
  id: string;
  surface: string;
  lemma: string;
  phonological: PhonologicalForm;
  morphemeIds: string[];
  category: 'verb' | 'noun' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'particle';
  features: Record<string, boolean | string | number>;
  semanticMeaning: string;
  derivationTrace: DerivationStep[];
  confidence: number;
  frequency?: number;
  register?: 'formal' | 'informal' | 'technical' | 'archaic' | 'poetic';
}
```

### TranslationResult (Main Output)
```typescript
{
  success: boolean;
  primary: Word | null;
  alternatives: TranslationAlternative[];
  confidence: number;        // 0-1
  derivationTrace: DerivationStep[];
  analysisTime: number;      // milliseconds
  notes: string;
  error?: string;
}
```

### TranslationAlternative
```typescript
{
  surface: string;
  confidence: number;
  morphemeIds: string[];
  derivationTrace: DerivationStep[];
  rationale: string;
}
```

### CaseSystem
```typescript
{
  name: string;
  caseCount: number;
  cases: {
    caseId: string;
    name: string;
    suffix: string | null;
    semantics: string;
    examples: string[];
  }[];
  agreementRules: string[];
  syncretism?: Record<string, string[]>;
}
```

### TenseSystem
```typescript
{
  name: string;
  tenseCount: number;
  tenses: {
    tenseId: string;
    name: string;
    suffix: string | null;
    semantics: string;
    examples: string[];
  }[];
  agreementRules: string[];
  evidentiality?: string[];
}
```

### SyllableConstraint
```typescript
{
  constraint: string;
  description: string;
  allowed: boolean;
  frequency: number;  // 0-1
  examples: string[];
}
```

### MorphologyRules
```typescript
{
  caseSystem: CaseSystem;
  tenseSystem: TenseSystem;
  syllableConstraints: SyllableConstraint[];
  phonotactics: {
    initialConsonantClusters: string[];
    finalConsonantClusters: string[];
    forbiddenClusters: string[];
    vowelHarmony?: { classes: Record<string, string[]>, triggers: string[] };
  };
  stressRules: {
    default: string;
    stressAttractors: string[];
    stressRepellers: string[];
  };
  updatedAt: number;
}
```

### VocabularyEntry (Storage)
```typescript
{
  type: 'morpheme' | 'affix' | 'word';
  id: string;
  data: Morpheme | Affix | Word;
  tags: string[];
  createdAt: number;   // Unix ms
  updatedAt: number;   // Unix ms
  synced: boolean;
  syncedId?: string;
  notes?: string;
}
```

### VocabularyDatabase (Collection)
```typescript
{
  version: number;
  language: string;
  lastSyncedAt: number;
  entries: VocabularyEntry[];
  stats: {
    totalEntries: number;
    totalMorphemes: number;
    totalAffixes: number;
    totalWords: number;
  };
  metadata?: {
    owner?: string;
    source?: string;
    description?: string;
  };
}
```

### TranslationConfig
```typescript
{
  maxAlternatives: number;
  minConfidence: number;    // 0-1 threshold
  enableFuzzyMatching: boolean;
  cacheTTL: number;         // milliseconds (0 = no cache)
  verbose: boolean;
}
```

---

## Common Patterns

### Create a Morpheme
```typescript
const morpheme: Morpheme = {
  id: "root-001",
  stem: "kat",
  morphemeType: "root",
  semanticMeaning: "to speak",
  phonological: { ipa: "ka.t", syllableCount: 2, stressPattern: [1, 0] },
  category: "verb",
  features: { transitive: true },
  examples: ["katize"],
  confidence: 0.95,
};
```

### Create a Word from Morphemes
```typescript
const word: Word = {
  id: "word-001",
  surface: "katir",
  lemma: "katir",
  phonological: { ipa: "ˈka.tɪɹ", syllableCount: 2, stressPattern: [1, 0] },
  morphemeIds: ["root-001", "suffix-001"],
  category: "noun",
  features: { agentive: true },
  semanticMeaning: "one who speaks",
  derivationTrace: [
    {
      step: 1,
      operation: "attach-suffix",
      source: "kat",
      morphemeId: "suffix-001",
      result: "katir",
      reason: "Create agent noun",
      certainty: "certain",
    },
  ],
  confidence: 0.94,
};
```

### Return Translation Result
```typescript
const result: TranslationResult = {
  success: true,
  primary: word,
  alternatives: [],
  confidence: 0.94,
  derivationTrace: word.derivationTrace,
  analysisTime: 145,
  notes: "Analysis successful",
};
```

### Save to localStorage
```typescript
const db: VocabularyDatabase = {
  version: 1,
  language: "LATTURE",
  lastSyncedAt: Date.now(),
  entries: [
    { type: "morpheme", id: "root-001", data: morpheme, tags: [], createdAt: Date.now(), updatedAt: Date.now(), synced: false }
  ],
  stats: { totalEntries: 1, totalMorphemes: 1, totalAffixes: 0, totalWords: 0 },
};

localStorage.setItem("aura-latture-vocab", JSON.stringify(db));
```

### Load from localStorage
```typescript
const json = localStorage.getItem("aura-latture-vocab");
const db: VocabularyDatabase = json ? JSON.parse(json) : {
  version: 1,
  language: "LATTURE",
  lastSyncedAt: 0,
  entries: [],
  stats: { totalEntries: 0, totalMorphemes: 0, totalAffixes: 0, totalWords: 0 },
};
```

### React Component with Types
```typescript
function AnalysisDisplay({ result }: { result: TranslationResult }) {
  if (!result.success) {
    return <div>Error: {result.error}</div>;
  }

  const word = result.primary;
  if (!word) return null;

  return (
    <div>
      <h2>{word.surface}</h2>
      <p>{word.semanticMeaning}</p>
      <p>Confidence: {(result.confidence * 100).toFixed(0)}%</p>
    </div>
  );
}
```

---

## Type Category Reference

| Category | Types |
|----------|-------|
| **Sound** | `PhonologicalForm` |
| **Morphemes** | `Morpheme`, `Affix`, `DerivationStep` |
| **Words** | `Word`, `TranslationAlternative`, `TranslationResult` |
| **Grammar** | `CaseSystem`, `TenseSystem`, `SyllableConstraint` |
| **System** | `MorphologyRules`, `TranslationConfig` |
| **Storage** | `VocabularyEntry`, `VocabularyDatabase` |

---

## Quick Decision Tree

```
Need to store sound properties?
  → PhonologicalForm

Need to define a single morpheme/affix?
  → Morpheme or Affix

Need to represent a complete word?
  → Word

Need to return analysis results?
  → TranslationResult

Need to store in localStorage?
  → VocabularyDatabase with VocabularyEntry items

Need to configure translation behavior?
  → TranslationConfig

Need to define grammar rules?
  → MorphologyRules, CaseSystem, TenseSystem
```

---

## Confidence Score Guidance

- **0.95-1.0**: Certain - common patterns, high frequency
- **0.80-0.94**: Likely - standard morpheme combinations
- **0.60-0.79**: Possible - less common but valid patterns
- **0.40-0.59**: Speculative - rare allomorphs or edge cases
- **< 0.40**: Uncertain - requires user confirmation

---

## Features Field Examples

**For Verbs:**
```typescript
features: {
  transitive: true,
  agentive: true,
  causative: false,
  reflexive: false,
  aspect: "durative",
}
```

**For Nouns:**
```typescript
features: {
  animate: true,
  countable: true,
  mass: false,
  number: "singular",
  gender: "masculine",
}
```

**For Affixes:**
```typescript
features: {
  nominalizing: true,
  agentive: true,
  derivational: true,
  number: "plural",
}
```

---

## Testing Checklist

- [ ] All type fields present (no undefined after creation)
- [ ] Confidence scores between 0 and 1
- [ ] Morpheme IDs exist in vocabulary
- [ ] Derivation trace steps sequential (1, 2, 3...)
- [ ] Surface form matches phonological IPA
- [ ] Category consistent across word and morphemes
- [ ] Unix timestamps are reasonable (recent)
- [ ] Vocabulary stats match entry counts

---

## Performance Tips

1. **Cache results**: Use `TranslationConfig.cacheTTL` to reduce re-analysis
2. **Batch loads**: Load `VocabularyDatabase` once, not per-lookup
3. **Lazy morphemes**: Store only active morphemes in memory
4. **Sync strategically**: Batch backend syncs via `lastSyncedAt`
5. **Validate early**: Check phonotactics in `MorphologyRules` before derivation

---

## Common Errors

| Error | Fix |
|-------|-----|
| `Cannot read property 'ipa' of undefined` | Check `phonological` exists before access |
| `morphemeId not found` | Verify ID exists in vocabulary before reference |
| `confidence is NaN` | Ensure confidence is 0-1, not percentage |
| `serialization failed` | Check for circular references before JSON.stringify |
| `localStorage quota exceeded` | Compress or archive old vocabulary entries |

---

## File Locations

| File | Purpose |
|------|---------|
| `/src/types.ts` | All type definitions |
| `LATTURE_TYPES_GUIDE.md` | Full documentation |
| `LATTURE_TYPES_EXAMPLES.ts` | Working code examples |
| `LATTURE_TYPES_CHEATSHEET.md` | This file |

---

## IDE Shortcuts

| Action | Shortcut |
|--------|----------|
| Jump to definition | Cmd/Ctrl + Click type name |
| Hover for docs | Hover over any type |
| Autocomplete fields | Type `variable.` after defining type |
| Find all usages | Cmd/Ctrl + Shift + F to search imports |
| Refactor rename | Cmd/Ctrl + Shift + R on type name |

---

## Next: Implementation

1. Import all types in your service files
2. Use types for all function parameters/returns
3. Enable `strict: true` in `tsconfig.json`
4. Run `npm run type-check` before commits
5. Use examples in `LATTURE_TYPES_EXAMPLES.ts` as templates
