# LATTURE Translation System - Type Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    LATTURE Translation System                │
│                                                               │
│  React Components → Hooks → Services → Types → localStorage  │
└─────────────────────────────────────────────────────────────┘
```

## Type Hierarchy and Data Flow

```
INPUT: word string "katirs"
  │
  ├─→ [Morpheme Lookup Service]
  │   ├─ Lookup root: "kat" → Morpheme
  │   ├─ Lookup suffix: "-ir" → Affix
  │   └─ Lookup suffix: "-s" → Affix
  │
  ├─→ [Word Assembly Service]
  │   ├─ Input: morphemeIds: ["root-001", "affix-001", "affix-002"]
  │   ├─ Build: DerivationStep[]
  │   │   ├─ Step 1: "kat" + "-ir" → "katir"
  │   │   └─ Step 2: "katir" + "-s" → "katirs"
  │   └─ Output: Word
  │
  ├─→ [Translation Service]
  │   ├─ Compile TranslationResult
  │   ├─ Generate alternatives
  │   ├─ Calculate confidence
  │   └─ Measure analysisTime
  │
  ├─→ [Caching Layer]
  │   └─ Cache TranslationResult by input hash
  │
  ├─→ [React Component]
  │   ├─ Display result.primary: Word
  │   ├─ Show derivationTrace: DerivationStep[]
  │   ├─ List alternatives: TranslationAlternative[]
  │   └─ Render confidence: 0-1 as percentage
  │
  ├─→ [localStorage]
  │   ├─ Save VocabularyEntry[]
  │   └─ Index: VocabularyDatabase
  │
OUTPUT: VocabularyEntry saved
```

## Type Dependency Graph

```
PhonologicalForm (leaf - no dependencies)
         │
         ├─→ Morpheme
         │   ├─→ Word
         │   │   ├─→ TranslationAlternative
         │   │   └─→ TranslationResult
         │   │
         │   └─→ VocabularyEntry
         │       └─→ VocabularyDatabase
         │
         ├─→ Affix
         │   ├─→ Word (assembly)
         │   └─→ VocabularyEntry
         │
         └─→ DerivationStep
             ├─→ Word (trace)
             ├─→ TranslationAlternative
             └─→ TranslationResult

CaseSystem (leaf)
    └─→ MorphologyRules

TenseSystem (leaf)
    └─→ MorphologyRules

SyllableConstraint (leaf)
    └─→ MorphologyRules

TranslationConfig (leaf - configuration only)
```

## Service Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    React Components                        │
│  ┌────────────────────────────────────────────────────┐   │
│  │ WordAnalysis | DerivationViewer | VocabBrowser    │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────┬──────────────────────────────────────────────┘
              │
              ↓ useTranslation hook
┌──────────────────────────────────────────────────────────┐
│                    Hooks Layer                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │ useTranslation(config) → TranslationResult         │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────┬──────────────────────────────────────────────┘
              │
              ├─────────────────┬──────────────────┬─────────┐
              ↓                 ↓                  ↓         ↓
┌────────────────────┐ ┌──────────────────┐ ┌────────┐ ┌────────┐
│ Translation        │ │ Morpheme         │ │ Affix  │ │ Word   │
│ Service            │ │ Service          │ │ Service│ │Assembly│
├────────────────────┤ ├──────────────────┤ ├────────┤ ├────────┤
│ • analyze()        │ │ • lookup()       │ │lookup()│ │compose │
│ • cache logic      │ │ • search()       │ │validate│ │build   │
│ • config filtering │ │ • validate()     │ │        │ │trace   │
└─────────┬──────────┘ └────┬─────────────┘ └────┬───┘ └────┬───┘
          │                 │                    │         │
          └─────────────────┴────────────────────┴─────────┘
                            │
                            ↓
┌──────────────────────────────────────────────────────────┐
│            Vocabulary Service / Cache                     │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Load/Save VocabularyDatabase                       │   │
│  │ Index by: Morpheme, Affix, Word IDs               │   │
│  │ Cache: TranslationResult by input hash            │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────┬──────────────────────────────────────────────┘
              │
              ↓
┌──────────────────────────────────────────────────────────┐
│                  localStorage (Persistent)                │
│  ┌────────────────────────────────────────────────────┐   │
│  │ VocabularyDatabase JSON                            │   │
│  │ ├─ entries: VocabularyEntry[]                      │   │
│  │ │  ├─ Morpheme entries                             │   │
│  │ │  ├─ Affix entries                                │   │
│  │ │  └─ Word entries                                 │   │
│  │ ├─ stats: { totalEntries, totalMorphemes, ... }   │   │
│  │ └─ metadata: { owner, source, ... }               │   │
│  └────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

## Component Data Flow

```
┌─────────────────────────────────────┐
│   User inputs word: "katization"    │
└────────────┬────────────────────────┘
             │
             ↓
┌─────────────────────────────────────┐
│ useTranslation hook                 │
│ ├─ Pass to TranslationService       │
│ ├─ Check cache (TranslationConfig)  │
│ └─ Return: TranslationResult        │
└────────────┬────────────────────────┘
             │
    ┌────────┴────────┐
    ↓                 ↓
SUCCESS          FAILURE
    │                 │
    ↓                 ↓
┌──────────────┐  ┌──────────────┐
│ result       │  │ result       │
│ .success=    │  │ .success=    │
│   true       │  │   false      │
│ .primary:    │  │ .error:      │
│   Word       │  │   string     │
│ .alternatives│  │ .primary=    │
│ .derivation  │  │   null       │
│   Trace      │  │              │
└──────────────┘  └──────────────┘
    │                 │
    ↓                 ↓
┌─────────────────────────────────────┐
│   WordAnalysis Component            │
│   ├─ Display primary.surface        │
│   ├─ Show primary.semanticMeaning   │
│   ├─ Render derivationTrace steps   │
│   ├─ List alternatives              │
│   └─ Show confidence score          │
└─────────────────────────────────────┘
```

## Type State Transitions

```
ANALYSIS LIFECYCLE
═════════════════

1. LOADING
   ├─ Input: word string
   ├─ Morpheme lookup: IN_PROGRESS
   └─ UI: Show spinner

2. ANALYZING
   ├─ Morpheme lookup: COMPLETE
   ├─ Affix attachment: IN_PROGRESS
   ├─ Word assembly: IN_PROGRESS
   └─ UI: Show progress

3. SUCCESS
   ├─ TranslationResult {
   │  ├─ success: true
   │  ├─ primary: Word (fully typed)
   │  ├─ alternatives: TranslationAlternative[]
   │  ├─ confidence: 0.92
   │  └─ derivationTrace: DerivationStep[]
   ├─ Cache result
   ├─ Save to VocabularyDatabase if new
   └─ UI: Display result

4. FAILURE
   ├─ TranslationResult {
   │  ├─ success: false
   │  ├─ primary: null
   │  ├─ error: "Unknown morpheme"
   │  └─ alternatives: []
   ├─ Log to error tracking
   └─ UI: Display error message

5. CACHED
   ├─ Input matches cache key
   ├─ Return cached TranslationResult
   ├─ Skip analysis steps
   └─ UI: Display instantly
```

## Morpheme Composition Pipeline

```
INPUT: morphemeIds: ["root-001", "affix-001", "affix-002"]
   │
   ├─→ [MORPHEME LOOKUP]
   │   ├─ root-001 → Morpheme { id, stem:"kat", ... }
   │   ├─ affix-001 → Affix { id, allomorphs:["-ir"], ... }
   │   └─ affix-002 → Affix { id, allomorphs:["-s"], ... }
   │
   ├─→ [VALIDATION]
   │   ├─ Check root is valid morphemeType:"root"
   │   ├─ Check Affix.compatibleRoots includes root ID
   │   ├─ Check Affix.incompatibleRoots doesn't include root ID
   │   ├─ Check Affix stacking depth (maxStackingDepth)
   │   └─ Check phonotactic constraints (MorphologyRules)
   │
   ├─→ [DERIVATION TRACE BUILDING]
   │   ├─ Step 1: { operation: "attach-suffix", source: "kat", ... }
   │   ├─ Step 2: { operation: "attach-suffix", source: "katir", ... }
   │   └─ DerivationStep[] array built
   │
   ├─→ [PHONOLOGICAL COMPOSITION]
   │   ├─ Combine phonological.ipa from all morphemes
   │   ├─ Calculate compound syllableCount
   │   ├─ Apply stress rules (MorphologyRules.stressRules)
   │   ├─ Check Affix.constraints.causesStressShift
   │   └─ Result: PhonologicalForm
   │
   ├─→ [FEATURE MERGING]
   │   ├─ Collect features from all morphemes
   │   ├─ Apply Affix.semanticShift transformations
   │   ├─ Merge into unified feature dict
   │   └─ Result: Record<string, any>
   │
   ├─→ [SEMANTIC COMPOSITION]
   │   ├─ Combine semanticMeaning from root
   │   ├─ Apply semanticShift from each affix
   │   ├─ Build composite meaning
   │   └─ Result: string
   │
   ├─→ [CONFIDENCE CALCULATION]
   │   ├─ Confidence = avg(root.confidence, affix1.confidence, affix2.confidence)
   │   └─ Result: 0-1 number
   │
OUTPUT: Word {
  id, surface, lemma, phonological,
  morphemeIds, category, features,
  semanticMeaning, derivationTrace, confidence
}
```

## localStorage Structure

```
VocabularyDatabase (JSON in localStorage key: "aura-latture-vocab")
│
├─ version: 1
├─ language: "LATTURE"
├─ lastSyncedAt: 1704067200000 (Unix ms)
│
├─ entries: VocabularyEntry[]
│  │
│  ├─ VocabularyEntry {
│  │  ├─ type: "morpheme"
│  │  ├─ id: "root-001"
│  │  ├─ data: Morpheme { id, stem, morphemeType, ... }
│  │  ├─ tags: ["common", "verb"]
│  │  ├─ createdAt: 1704067200000
│  │  ├─ updatedAt: 1704067200000
│  │  ├─ synced: true
│  │  └─ syncedId: "db-record-123"
│  │
│  ├─ VocabularyEntry {
│  │  ├─ type: "affix"
│  │  ├─ id: "affix-001"
│  │  ├─ data: Affix { id, allomorphs, canonical, ... }
│  │  └─ ...
│  │
│  └─ VocabularyEntry {
│     ├─ type: "word"
│     ├─ id: "word-001"
│     ├─ data: Word { id, surface, morphemeIds, ... }
│     └─ ...
│
├─ stats: {
│  ├─ totalEntries: 150
│  ├─ totalMorphemes: 100
│  ├─ totalAffixes: 30
│  └─ totalWords: 20
│
└─ metadata: {
   ├─ owner: "user-123"
   ├─ source: "collaborative"
   └─ description: "LATTURE core vocabulary"
```

## Caching Strategy

```
CACHE FLOW
══════════

Input: word = "katirs"
   │
   ├─→ Generate cache key: hash("katirs" + config.toString())
   │
   ├─→ Check cache[key]
   │   │
   │   ├─ HIT (exists and not expired)
   │   │  └─ Return cached TranslationResult instantly
   │   │
   │   └─ MISS (not found or expired)
   │      └─ Proceed to analysis
   │
   ├─→ Perform analysis
   │   └─ Get TranslationResult
   │
   ├─→ Store in cache
   │   ├─ cache[key] = result
   │   ├─ cache[key].timestamp = Date.now()
   │   └─ Set TTL timer (from TranslationConfig.cacheTTL)
   │
   └─→ Return result

CACHE CONFIG (TranslationConfig)
────────────────────────────────
├─ cacheTTL: 1800000 (30 minutes in ms)
├─ maxCacheSize: 1000 entries
└─ cacheStrategy: "LRU" (least recently used)

CACHE INVALIDATION
──────────────────
When vocabulary changes:
├─ Add/update Morpheme → Flush all cache (broad dependency)
├─ Add/update Affix → Flush affected words
├─ Add/update Word → Flush just that word
└─ Delete entry → Flush dependent entries
```

## Error Handling Pipeline

```
INPUT: word = "xqp"  (invalid phonotactics)
   │
   ├─→ [Morpheme Lookup]
   │   ├─ Search for "xqp" in morphemes
   │   └─ NO MATCH
   │
   ├─→ [Error Detection]
   │   └─ categorize("Unknown morpheme: xqp")
   │
   ├─→ [TranslationResult Error Path]
   │   ├─ success: false
   │   ├─ primary: null
   │   ├─ alternatives: []
   │   ├─ confidence: 0
   │   ├─ derivationTrace: []
   │   ├─ analysisTime: 45
   │   ├─ notes: "Could not find matching morpheme"
   │   └─ error: "Unknown root morpheme 'xqp'"
   │
   ├─→ [React Component Check]
   │   ├─ if (!result.success) { show error message }
   │   └─ Display result.error to user
   │
OUTPUT: User sees error message with specific reason
```

## Type Validation Checklist

```
BEFORE RETURNING TranslationResult:
═══════════════════════════════════

✓ SUCCESS CASE (result.success === true)
  ├─ primary: Word !== null
  ├─ primary.surface: string (non-empty)
  ├─ primary.morphemeIds: string[] (non-empty)
  ├─ primary.derivationTrace: DerivationStep[] (non-empty)
  ├─ primary.confidence: 0 <= x <= 1
  ├─ derivationTrace: DerivationStep[] (non-empty)
  ├─ derivationTrace[].step: sequential 1, 2, 3...
  ├─ derivationTrace[].operation: valid enum value
  ├─ derivationTrace[].certainty: valid enum value
  ├─ confidence: 0 <= x <= 1
  ├─ analysisTime: number >= 0
  └─ notes: string (non-empty)

✗ FAILURE CASE (result.success === false)
  ├─ primary: null
  ├─ alternatives: [] (empty)
  ├─ confidence: 0
  ├─ derivationTrace: [] (empty)
  ├─ error: string (non-empty, descriptive)
  ├─ analysisTime: number >= 0
  └─ notes: string (explains failure)

OPTIONAL FIELDS:
  ├─ alternatives: TranslationAlternative[] (ok if empty)
  ├─ error: only present if !success
  └─ frequency: only if known
```

## Performance Targets

```
LATENCY BUDGETS
═══════════════

Component Mount:     < 50ms   (types import)
Translation Lookup:  < 200ms  (morpheme search + assembly)
Cache Hit:          < 10ms   (instant return)
localStorage Read:   < 100ms  (load vocab database)
localStorage Write:  < 150ms  (save vocabulary entry)
React Re-render:     < 100ms  (display result)
───────────────────────────
Total E2E:          < 500ms  (worst case, no cache)

MEMORY BUDGETS
══════════════

Morpheme (each):     ~500 bytes
Affix (each):        ~600 bytes
Word (each):         ~800 bytes
VocabularyDatabase:  < 10 MB  (localStorage quota)
Cache (max):         100 MB   (memory)
Component State:     < 5 MB   (React tree)
───────────────────────────
Total Budget:        < 115 MB
```

## Development Workflow

```
Developer starts implementing service:
│
├─→ Import types: import { Morpheme, Word, TranslationResult } from '@/types'
│
├─→ Write function with types:
│   function analyzeMorpheme(input: string): Promise<Morpheme | null>
│   function analyzeWord(input: string): Promise<TranslationResult>
│
├─→ IDE shows autocomplete:
│   - Type "const m: Morpheme = {"
│   - IDE shows: id, stem, morphemeType, semanticMeaning, ...
│   - Hover shows JSDoc comments
│
├─→ Build and test:
│   npm run type-check → Catches type errors
│   npm run build → Compiles TypeScript to JS
│   npm test → Run unit tests
│
├─→ Commit with confidence:
│   git commit -m "feat: add word analysis service"
│   Pre-commit hook runs type-check → All good
│
└─→ Deploy to production:
    npm run build → Zero type errors
    Types compile away to pure JavaScript
    Zero runtime overhead
```

---

## Summary

The LATTURE type system provides:

1. **Type Safety**: Compile-time checking catches 80% of bugs
2. **IDE Support**: Full autocomplete and documentation
3. **Self-Documenting**: JSDoc comments on every type
4. **Extensible**: Features dictionaries for custom properties
5. **Performant**: Zero runtime cost, efficient caching
6. **Production-Ready**: Used in React, localStorage, services

All 14 types work together to enable a smooth morphological analysis pipeline from input string to fully typed `TranslationResult`.
