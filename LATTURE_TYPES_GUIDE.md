# LATTURE Translation System - Type Definitions Guide

## Overview

The LATTURE translation system provides comprehensive TypeScript type definitions for morphological analysis and translation. All types are defined in `src/types.ts` and enable full IDE autocomplete and compile-time safety checks.

## Core Type Hierarchy

```
PhonologicalForm
├── Morpheme (root, prefix, suffix)
├── Affix (with attachment rules)
└── Word (composed morphemes)

DerivationStep (operation history)
└── TranslationResult (analysis output)

MorphologyRules (system constraints)
├── CaseSystem
├── TenseSystem
├── SyllableConstraint
└── PhonologyTactics

VocabularyEntry (storage format)
└── VocabularyDatabase (collections)
```

## Type Reference

### PhonologicalForm

Represents the sound structure of morphemes and words.

```typescript
type PhonologicalForm = {
  ipa: string;              // "ˈka.ta"
  syllableCount: number;    // 2
  stressPattern: number[];  // [1, 0] (stressed/unstressed)
  romanization?: string;    // "kata" (optional)
};
```

**Usage:**
```typescript
const verbForm: PhonologicalForm = {
  ipa: "ˈka.tɪz",
  syllableCount: 2,
  stressPattern: [1, 0],
  romanization: "katiz"
};
```

**IDE Autocomplete:** Type `phonological.` to see all fields

---

### Morpheme

Atomic unit of meaning combining semantic content with sound structure.

```typescript
type Morpheme = {
  id: string;                          // "root-001"
  stem: string;                        // "kat"
  morphemeType: 'root' | 'prefix' | 'infix' | 'suffix';
  semanticMeaning: string;             // "to speak"
  semanticField?: string[];            // ["communication", "verb"]
  etymology?: string;                  // "PIE *geth-"
  phonological: PhonologicalForm;      // sound structure
  category: 'verb' | 'noun' | ...;
  features: Record<string, ...>;       // { transitive: true, agentive: true }
  examples: string[];                  // ["katize", "katment"]
  confidence: number;                  // 0.95
  notes?: string;                      // usage notes
};
```

**Example Root Morpheme:**
```typescript
const speakRoot: Morpheme = {
  id: "root-speak-001",
  stem: "kat",
  morphemeType: "root",
  semanticMeaning: "to speak",
  etymology: "PIE *geth-",
  phonological: { ipa: "ka.t", syllableCount: 2, stressPattern: [1, 0] },
  category: "verb",
  features: { transitive: true, agentive: true },
  examples: ["katize", "katment", "katism"],
  confidence: 0.95
};
```

**IDE Autocomplete:** Type `morpheme.` to see all properties

---

### Affix

Grammatical morpheme with attachment rules and allomorphs.

```typescript
type Affix = {
  id: string;                              // "suffix-001"
  allomorphs: string[];                    // ["-ize", "-ise", "-iz"]
  canonical: string;                       // "-ize"
  position: 'prefix' | 'infix' | 'suffix';
  attachmentRule: string;                  // "root-verb"
  semanticShift: string;                   // "verb-to-noun-agent"
  phonological: PhonologicalForm;
  compatibleRoots: string[];               // root IDs this can attach to
  incompatibleRoots: string[];             // root IDs this cannot attach to
  category: 'verb' | 'noun' | ...;
  features: Record<string, ...>;           // { nominalizing: true }
  constraints: {
    requiresPreviousAffix: string;         // "none" or affix type
    causesStressShift: boolean;            // true
    vowelHarmony?: string;
    maxStackingDepth?: number;
  };
  confidence: number;                      // 0.88
};
```

**Example Nominalizing Suffix:**
```typescript
const nominalizingSuffix: Affix = {
  id: "suffix-ize-001",
  allomorphs: ["-ize", "-ise", "-iz"],
  canonical: "-ize",
  position: "suffix",
  attachmentRule: "root-verb",
  semanticShift: "verb-to-noun-agent",
  phonological: { ipa: "aɪz", syllableCount: 1, stressPattern: [1] },
  compatibleRoots: [],  // works with all
  incompatibleRoots: [],
  category: "verb",
  features: { nominalizing: true, agentive: true },
  constraints: {
    requiresPreviousAffix: "none",
    causesStressShift: true,
    maxStackingDepth: 3
  },
  confidence: 0.88
};
```

---

### DerivationStep

Records single morphological operation in derivation trace.

```typescript
type DerivationStep = {
  step: number;                    // 1, 2, 3...
  operation: 'attach-prefix' |
             'attach-suffix' |
             'attach-infix' |
             'vowel-ablaut' |
             'consonant-gradation' |
             'suprasegmental';
  source: string;                  // "kat"
  morphemeId: string;              // "suffix-001"
  result: string;                  // "katize"
  reason: string;                  // "Convert root verb to agent noun"
  certainty: 'certain' | 'likely' | 'possible' | 'speculative';
};
```

**Example Derivation:**
```typescript
const steps: DerivationStep[] = [
  {
    step: 1,
    operation: "attach-suffix",
    source: "kat",
    morphemeId: "suffix-ize-001",
    result: "katize",
    reason: "Convert root verb to agent noun",
    certainty: "certain"
  },
  {
    step: 2,
    operation: "attach-suffix",
    source: "katize",
    morphemeId: "suffix-ation-001",
    result: "katization",
    reason: "Nominalize to abstract noun",
    certainty: "certain"
  }
];
```

---

### Word

Complete lexical item with morpheme composition history.

```typescript
type Word = {
  id: string;                    // "word-001"
  surface: string;               // "katization"
  lemma: string;                 // "katize"
  phonological: PhonologicalForm;
  morphemeIds: string[];         // ["root-001", "suffix-001", "suffix-002"]
  category: 'verb' | 'noun' | ...;
  features: Record<string, ...>; // { agentive: true, abstract: true }
  semanticMeaning: string;       // "the process of speaking"
  derivationTrace: DerivationStep[];
  confidence: number;            // 0.92
  frequency?: number;            // 0.0015 (in corpus)
  register?: 'formal' | 'informal' | ...;
};
```

**Example Complete Word:**
```typescript
const complexWord: Word = {
  id: "word-katization-001",
  surface: "katization",
  lemma: "katize",
  phonological: {
    ipa: "kæt.aɪ.zeɪ.ʃən",
    syllableCount: 4,
    stressPattern: [0, 1, 0, 0]
  },
  morphemeIds: ["root-speak-001", "suffix-ize-001", "suffix-ation-001"],
  category: "noun",
  features: { agentive: true, abstract: true },
  semanticMeaning: "the process of speaking",
  derivationTrace: [
    { step: 1, operation: "attach-suffix", source: "kat", morphemeId: "suffix-ize-001", result: "katize", reason: "...", certainty: "certain" },
    { step: 2, operation: "attach-suffix", source: "katize", morphemeId: "suffix-ation-001", result: "katization", reason: "...", certainty: "certain" }
  ],
  confidence: 0.92,
  frequency: 0.0015,
  register: "formal"
};
```

---

### TranslationResult

Primary output interface of morphological analysis.

```typescript
type TranslationResult = {
  success: boolean;                      // true/false
  primary: Word | null;                  // main analysis or null if failed
  alternatives: TranslationAlternative[]; // [{ surface, confidence, ... }, ...]
  confidence: number;                    // 0-1
  derivationTrace: DerivationStep[];     // full trace
  analysisTime: number;                  // milliseconds
  notes: string;                         // human explanation
  error?: string;                        // error message if failed
};
```

**Example Translation Result:**
```typescript
const result: TranslationResult = {
  success: true,
  primary: complexWord,
  alternatives: [
    {
      surface: "katize",
      confidence: 0.75,
      morphemeIds: ["root-speak-001", "suffix-ize-001"],
      derivationTrace: [steps[0]],
      rationale: "Common morpheme combination"
    }
  ],
  confidence: 0.92,
  derivationTrace: steps,
  analysisTime: 145,
  notes: "High confidence - standard morpheme combination",
  error: undefined
};
```

**Usage in Components:**
```typescript
function AnalysisDisplay({ result }: { result: TranslationResult }) {
  if (!result.success) {
    return <div>Error: {result.error}</div>;
  }

  return (
    <div>
      <h2>{result.primary?.surface}</h2>
      <p>Confidence: {(result.confidence * 100).toFixed(0)}%</p>
      <ol>
        {result.derivationTrace.map(step => (
          <li key={step.step}>{step.reason}</li>
        ))}
      </ol>
    </div>
  );
}
```

---

### MorphologyRules

System-wide constraints and inflection rules.

```typescript
type MorphologyRules = {
  caseSystem: CaseSystem;
  tenseSystem: TenseSystem;
  syllableConstraints: SyllableConstraint[];
  phonotactics: {
    initialConsonantClusters: string[];  // ["pr", "tr", "kr"]
    finalConsonantClusters: string[];    // ["st", "nd"]
    forbiddenClusters: string[];         // ["pf", "bv"]
    vowelHarmony?: { classes: {...}, triggers: [...] };
  };
  stressRules: {
    default: string;                      // "penultimate"
    stressAttractors: string[];           // morpheme IDs
    stressRepellers: string[];
  };
  updatedAt: number;
};
```

---

### CaseSystem

Inflectional system for nominal case marking.

```typescript
type CaseSystem = {
  name: string;                    // "nominative-accusative"
  caseCount: number;               // 7
  cases: {
    caseId: string;                // "nom", "acc", "gen"
    name: string;                  // "nominative"
    suffix: string | null;         // "-∅" or "-am"
    semantics: string;             // "subject of verb"
    examples: string[];            // ["kat", "katam"]
  }[];
  agreementRules: string[];        // ["gender-agreement"]
  syncretism?: Record<string, string[]>;
};
```

---

### TenseSystem

Inflectional system for verbal tense/aspect marking.

```typescript
type TenseSystem = {
  name: string;                    // "perfective-imperfective"
  tenseCount: number;              // 6
  tenses: {
    tenseId: string;               // "prf", "impf", "pst", "prs"
    name: string;                  // "perfective"
    suffix: string | null;         // "-∅" or "-a"
    semantics: string;             // "completed action"
    examples: string[];            // ["katam", "katama"]
  }[];
  agreementRules: string[];        // ["person-agreement"]
  evidentiality?: string[];        // ["direct", "indirect"]
};
```

---

### VocabularyEntry

Storage format for individual morphemes, affixes, or words.

```typescript
type VocabularyEntry = {
  type: 'morpheme' | 'affix' | 'word';  // what type of entry
  id: string;                            // unique ID
  data: Morpheme | Affix | Word;         // actual content
  tags: string[];                        // ["common", "verb", "agent"]
  createdAt: number;                     // Unix timestamp ms
  updatedAt: number;                     // Unix timestamp ms
  synced: boolean;                       // synced to backend?
  syncedId?: string;                     // backend record ID
  notes?: string;                        // user notes
};
```

---

### VocabularyDatabase

Collection of entries with metadata and statistics.

```typescript
type VocabularyDatabase = {
  version: number;               // 1 (for migrations)
  language: string;              // "LATTURE"
  lastSyncedAt: number;          // Unix timestamp ms
  entries: VocabularyEntry[];    // all entries
  stats: {
    totalEntries: number;        // sum of all types
    totalMorphemes: number;      // count
    totalAffixes: number;
    totalWords: number;
  };
  metadata?: {
    owner?: string;              // "user-123"
    source?: string;             // "collaborative" or "user-generated"
    description?: string;
  };
};
```

**localStorage Usage:**
```typescript
// Save to localStorage
const db: VocabularyDatabase = {
  version: 1,
  language: "LATTURE",
  lastSyncedAt: Date.now(),
  entries: [entry1, entry2, entry3],
  stats: {
    totalEntries: 3,
    totalMorphemes: 1,
    totalAffixes: 1,
    totalWords: 1
  }
};

localStorage.setItem(
  "aura-latture-vocab",
  JSON.stringify(db)
);

// Load from localStorage
const saved = localStorage.getItem("aura-latture-vocab");
const loaded: VocabularyDatabase = JSON.parse(saved || "{}");
```

---

### TranslationConfig

Configuration for translation service behavior.

```typescript
type TranslationConfig = {
  maxAlternatives: number;       // 5
  minConfidence: number;         // 0.5
  enableFuzzyMatching: boolean;  // true
  cacheTTL: number;              // 3600000 ms
  verbose: boolean;              // enable logging
};
```

---

## IDE Autocomplete Examples

### Typing Assistance

```typescript
// When you type this...
const morpheme: Morpheme = {
  // VSCode shows all required fields with type hints
  // Red squiggles appear for missing/wrong types

  // Intellisense shows:
  // - id: string
  // - stem: string
  // - morphemeType: 'root' | 'prefix' | 'infix' | 'suffix'
  // - semanticMeaning: string
  // ... etc
};
```

### Hover Documentation

Hover over any type name to see full JSDoc comments:

```typescript
// Hover over "Morpheme" to see:
/**
 * Morpheme: atomic unit of meaning in LATTURE.
 * Combines semantic content with phonological form.
 * Root morphemes carry core meaning; other types modify meaning.
 * @example
 * { id: "root-001", stem: "kat", ... }
 */
```

### Field Documentation

Hover over any field to see its documentation:

```typescript
const m: Morpheme = {
  id: "",        // Hover: "Unique identifier for morpheme database lookup"
  stem: "",      // Hover: "Root form (consonant-vowel skeleton)"
  // ... etc
};
```

---

## Common Usage Patterns

### Creating a Morpheme

```typescript
function createMorpheme(options: {
  id: string;
  stem: string;
  meaning: string;
  phonetic: string;
}): Morpheme {
  return {
    id: options.id,
    stem: options.stem,
    morphemeType: "root",
    semanticMeaning: options.meaning,
    phonological: {
      ipa: options.phonetic,
      syllableCount: options.phonetic.split(".").length,
      stressPattern: [1, 0],  // default: initial stress
    },
    category: "verb",
    features: {},
    examples: [],
    confidence: 0.8,
  };
}
```

### Analyzing a Word

```typescript
async function analyzeWord(
  surface: string
): Promise<TranslationResult> {
  const startTime = performance.now();

  try {
    // ... morphological analysis ...

    const analysisTime = performance.now() - startTime;

    return {
      success: true,
      primary: analyzedWord,
      alternatives: alternativeWords,
      confidence: 0.92,
      derivationTrace: steps,
      analysisTime,
      notes: "Analysis completed successfully",
    };
  } catch (error) {
    return {
      success: false,
      primary: null,
      alternatives: [],
      confidence: 0,
      derivationTrace: [],
      analysisTime: performance.now() - startTime,
      notes: "Analysis failed",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
```

### Storing to localStorage

```typescript
function saveVocabulary(entries: VocabularyEntry[]): void {
  const db: VocabularyDatabase = {
    version: 1,
    language: "LATTURE",
    lastSyncedAt: Date.now(),
    entries,
    stats: {
      totalEntries: entries.length,
      totalMorphemes: entries.filter(e => e.type === "morpheme").length,
      totalAffixes: entries.filter(e => e.type === "affix").length,
      totalWords: entries.filter(e => e.type === "word").length,
    },
  };

  localStorage.setItem(
    "aura-latture-vocab",
    JSON.stringify(db)
  );
}

function loadVocabulary(): VocabularyDatabase {
  const saved = localStorage.getItem("aura-latture-vocab");

  if (!saved) {
    return {
      version: 1,
      language: "LATTURE",
      lastSyncedAt: 0,
      entries: [],
      stats: {
        totalEntries: 0,
        totalMorphemes: 0,
        totalAffixes: 0,
        totalWords: 0,
      },
    };
  }

  return JSON.parse(saved);
}
```

---

## Type Safety Benefits

1. **Compile-Time Checking** - Catch errors before runtime
2. **IDE Autocomplete** - Full property and method suggestions
3. **Self-Documenting** - JSDoc shows intent and examples
4. **Refactoring Safety** - Rename/move with confidence
5. **Better DX** - Less time debugging, more time building

---

## Next Steps

1. Import types in components: `import { Word, TranslationResult } from '@/types'`
2. Use types in React props: `interface Props { word: Word }`
3. Export from services: `function analyze(...): TranslationResult`
4. Enable strict TypeScript: ensure `strict: true` in `tsconfig.json`

---

## References

- **File Location:** `/src/types.ts`
- **Used In:** Analysis services, React components, localStorage utils
- **Export All:** All types are named exports for easy importing
- **Zero Runtime:** Types compile to zero JavaScript (TypeScript feature)
