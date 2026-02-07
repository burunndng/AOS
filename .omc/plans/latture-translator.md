# LATTURE Translator - Implementation Plan

**Source Spec:** `.omc/autopilot/spec.md`
**Created:** 2026-02-02
**Status:** Ready for Execution

---

## Overview

Build a scientific LATTURE translator as an easter egg feature in ShadowToolsTab. Uses semantic decomposition and morphological rules to generate LATTURE words from English input.

**MVP Scope:** Dictionary lookup + compound word formation (EN → LATTURE primary direction)

---

## Phase 1: Foundation (Types, Schemas, Data Structures)

**Goal:** Establish type safety and storage schemas before any implementation.

**Dependency:** None (can start immediately)

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 1.1 | Add LATTURE type exports to types.ts | `types.ts` | Yes | Types compile, exported correctly |
| 1.2 | Create storage schemas for LATTURE | `.claude/lib/storageSchemas.ts` | Yes | Zod schemas validate test data |
| 1.3 | Add storage keys for LATTURE | `.claude/lib/storageSchemas.ts` | With 1.2 | Keys follow `aura-latture-*` pattern |

### Types to Define (1.1)

```typescript
// Root morpheme from dictionary
interface LattureMorpheme {
  id: string;
  latture: string;           // LATTURE form (e.g., "pyòv")
  english: string;           // Primary English gloss
  semanticField: string[];   // e.g., ["water", "liquid", "flow"]
  partOfSpeech: 'noun' | 'verb' | 'adj' | 'adv' | 'affix';
  ipa?: string;              // Optional IPA pronunciation
}

// Translation result with derivation trace
interface LattureTranslationResult {
  id: string;
  input: string;             // Original English input
  output: string;            // Generated LATTURE word
  confidence: number;        // 0.0 - 1.0
  isExperimental: boolean;   // True if generated (not dictionary lookup)
  derivationSteps: LattureDerivationStep[];
  alternatives: LattureAlternative[];
  analysisTime: number;      // ms for performance tracking
  createdAt: string;
}

// Single step in derivation trace
interface LattureDerivationStep {
  type: 'lookup' | 'compound' | 'affix' | 'inflection';
  morpheme: string;          // LATTURE morpheme used
  meaning: string;           // English meaning
  rule?: string;             // Rule applied (if any)
}

// Alternative translation suggestion
interface LattureAlternative {
  output: string;
  confidence: number;
  derivationSteps: LattureDerivationStep[];
}

// User's saved vocabulary entry
interface LattureVocabularyEntry {
  id: string;
  english: string;
  latture: string;
  derivation: LattureDerivationStep[];
  status: 'approved' | 'experimental' | 'rejected';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Vocabulary database (stored in localStorage)
interface LattureVocabularyDatabase {
  version: number;
  entries: LattureVocabularyEntry[];
  lastExported?: string;
}

// Translation history (stored in localStorage)
interface LattureTranslationHistory {
  version: number;
  translations: LattureTranslationResult[];
}
```

### Storage Keys to Add (1.3)

```typescript
// In STORAGE_KEYS object:
LATTURE_VOCAB: 'aura-latture-vocab',
LATTURE_RULES: 'aura-latture-rules',
LATTURE_HISTORY: 'aura-latture-history',
```

### Phase 1 Acceptance Criteria

- [ ] All LATTURE types compile without errors
- [ ] Zod schemas validate sample data
- [ ] Storage keys registered in STORAGE_KEYS
- [ ] `npm run type-check` passes

---

## Phase 2: Services - Storage Layer

**Goal:** Implement localStorage CRUD operations for vocabulary and history.

**Dependency:** Phase 1 complete

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 2.1 | Create VocabularyStore service | `services/lattureVocabularyStore.ts` | Yes | CRUD operations work, validates with Zod |
| 2.2 | Add morpheme dictionary data | `data/lattureMorphemes.ts` | Yes | 1,255 root morphemes loaded |
| 2.3 | Create MorphologyRules data | `data/lattureMorphologyRules.ts` | Yes | Compound/affix rules defined |

### VocabularyStore API (2.1)

```typescript
class LattureVocabularyStore {
  // Vocabulary CRUD
  getAll(): LattureVocabularyEntry[];
  getById(id: string): LattureVocabularyEntry | null;
  search(query: string): LattureVocabularyEntry[];
  add(entry: Omit<LattureVocabularyEntry, 'id' | 'createdAt' | 'updatedAt'>): LattureVocabularyEntry;
  update(id: string, updates: Partial<LattureVocabularyEntry>): LattureVocabularyEntry;
  remove(id: string): boolean;

  // History
  addToHistory(result: LattureTranslationResult): void;
  getHistory(limit?: number): LattureTranslationResult[];
  clearHistory(): void;

  // Import/Export
  exportVocabulary(): string; // JSON string
  importVocabulary(json: string): { added: number; skipped: number };

  // Quota tracking
  getStorageUsage(): { bytes: number; percent: number };
}
```

### Morpheme Dictionary Structure (2.2)

```typescript
// Seed with core morphemes (subset of 1,255)
export const LATTURE_MORPHEMES: LattureMorpheme[] = [
  { id: 'pyov', latture: 'pyòv', english: 'water', semanticField: ['water', 'liquid', 'flow'], partOfSpeech: 'noun' },
  { id: 'zyul', latture: 'zyul', english: 'sun', semanticField: ['sun', 'light', 'warmth', 'day'], partOfSpeech: 'noun' },
  { id: 'red', latture: 'rëd', english: 'light', semanticField: ['light', 'brightness', 'glow'], partOfSpeech: 'noun' },
  // ... remaining morphemes
];
```

### Morphology Rules Structure (2.3)

```typescript
interface LattureMorphologyRule {
  id: string;
  name: string;
  type: 'compound' | 'prefix' | 'suffix' | 'inflection';
  pattern: string;           // Regex or template
  application: string;       // How to apply
  examples: { input: string; output: string }[];
}

export const LATTURE_RULES: LattureMorphologyRule[] = [
  {
    id: 'compound-noun',
    name: 'Noun Compound',
    type: 'compound',
    pattern: 'NOUN + NOUN',
    application: 'root1 + root2 (no connector)',
    examples: [{ input: 'sun + light', output: 'zyulrëd' }]
  },
  // ... additional rules
];
```

### Phase 2 Acceptance Criteria

- [ ] VocabularyStore reads/writes to localStorage
- [ ] Zod validation on all storage operations
- [ ] Export produces valid JSON
- [ ] Import handles duplicates gracefully
- [ ] Quota tracking reports accurate usage
- [ ] `npm run type-check` passes

---

## Phase 3: Services - Core Logic

**Goal:** Implement semantic decomposition and translation engine.

**Dependency:** Phase 2 complete

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 3.1 | Create SemanticDecomposer | `services/lattureSemanticDecomposer.ts` | Yes | Matches English to morphemes |
| 3.2 | Create MorphologyEngine | `services/lattureMorphologyEngine.ts` | Yes | Applies rules, generates words |
| 3.3 | Create TranslatorService (orchestrator) | `services/lattureTranslatorService.ts` | After 3.1, 3.2 | End-to-end translation works |

### SemanticDecomposer API (3.1)

```typescript
class LattureSemanticDecomposer {
  // Find morphemes matching English input
  findMorphemes(english: string): {
    exact: LattureMorpheme[];      // Direct dictionary matches
    semantic: LattureMorpheme[];   // Semantic field matches
    compound: LattureMorpheme[][]; // Possible compound combinations
  };

  // Decompose complex English into component concepts
  decompose(phrase: string): string[];

  // Calculate semantic similarity between English and morpheme
  similarity(english: string, morpheme: LattureMorpheme): number;
}
```

### MorphologyEngine API (3.2)

```typescript
class LattureMorphologyEngine {
  // Apply compound formation rules
  formCompound(morphemes: LattureMorpheme[]): {
    word: string;
    steps: LattureDerivationStep[];
    confidence: number;
  };

  // Apply affix rules (prefix/suffix)
  applyAffix(base: string, affix: LattureMorpheme, position: 'prefix' | 'suffix'): string;

  // Validate phonotactics
  validatePhonotactics(word: string): boolean;

  // Get applicable rules for morpheme combination
  getApplicableRules(morphemes: LattureMorpheme[]): LattureMorphologyRule[];
}
```

### TranslatorService API (3.3)

```typescript
class LattureTranslatorService {
  constructor(
    private decomposer: LattureSemanticDecomposer,
    private engine: LattureMorphologyEngine,
    private store: LattureVocabularyStore
  );

  // Main translation entry point
  translate(english: string): LattureTranslationResult;

  // Refine existing translation (swap morpheme, add affix)
  refine(result: LattureTranslationResult, action: LattureRefinementAction): LattureTranslationResult;

  // Accept translation and save to vocabulary
  accept(result: LattureTranslationResult): LattureVocabularyEntry;

  // Get translation suggestions
  getSuggestions(partial: string): string[];
}
```

### Phase 3 Acceptance Criteria

- [ ] "water" → "pyòv" with derivation trace
- [ ] "sun" → "zyul" with confidence score
- [ ] "sunlight" → "zyulrëd" (compound)
- [ ] Unknown words show compound suggestions
- [ ] Translation < 200ms for single words
- [ ] Translation < 500ms for phrases
- [ ] `npm run type-check` passes

---

## Phase 4: UI Components

**Goal:** Build the translator portal and all sub-components.

**Dependency:** Phase 3 complete

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 4.1 | Create TranslatorHeader | `components/latture/TranslatorHeader.tsx` | Yes | Title, close button, theme |
| 4.2 | Create TranslationInput | `components/latture/TranslationInput.tsx` | Yes | Debounced input, submit button |
| 4.3 | Create DerivationTrace | `components/latture/DerivationTrace.tsx` | Yes | Visual step-by-step trace |
| 4.4 | Create AlternativesList | `components/latture/AlternativesList.tsx` | Yes | Ranked alternatives display |
| 4.5 | Create RefinementPanel | `components/latture/RefinementPanel.tsx` | Yes | Morpheme swap, affix controls |
| 4.6 | Create VocabularyPanel | `components/latture/VocabularyPanel.tsx` | Yes | Search, filter, export/import |
| 4.7 | Create LattureTranslatorPortal | `components/shared/LattureTranslatorPortal.tsx` | After 4.1-4.6 | Modal with all sub-components |

### Component Specifications

#### TranslatorHeader (4.1)
- LATTURE logo/icon (purple theme)
- "LATTURE Translator" title
- Close button (X)
- Optional: language direction toggle (future)

#### TranslationInput (4.2)
- Text input with placeholder "Enter English word or phrase..."
- 300ms debounce on input
- Submit button with loading state
- Clear button
- Character limit indicator

#### DerivationTrace (4.3)
- Vertical step list showing each derivation step
- Icon per step type (lookup, compound, affix)
- Morpheme pill with meaning tooltip
- Expandable rule explanation
- "Experimental" badge for generated words

#### AlternativesList (4.4)
- Ranked list by confidence
- Confidence percentage badge
- Compact derivation preview
- "Use This" button per alternative

#### RefinementPanel (4.5)
- Morpheme selector (swap current morpheme)
- Affix toggles (add/remove prefix/suffix)
- "Regenerate" button
- Reset to original button

#### VocabularyPanel (4.6)
- Search input
- Filter by status (approved/experimental/rejected)
- Entry list with edit/delete
- Export JSON button
- Import JSON button (file picker)
- Storage quota indicator

#### LattureTranslatorPortal (4.7)
- Full-screen modal (portal to document.body)
- Escape key to close
- Tab navigation between panels
- Purple/indigo Shadow theme
- Responsive layout (mobile-first)

### Phase 4 Acceptance Criteria

- [ ] All components render without errors
- [ ] Portal opens/closes correctly
- [ ] Input debounces at 300ms
- [ ] Derivation trace shows clear steps
- [ ] Alternatives are selectable
- [ ] Refinement updates word in real-time
- [ ] Vocabulary panel CRUD works
- [ ] Export downloads JSON file
- [ ] Import merges correctly
- [ ] Keyboard navigation works (Tab, Escape)
- [ ] `npm run type-check` passes

---

## Phase 5: Integration

**Goal:** Connect to ShadowToolsTab and wire up state management.

**Dependency:** Phase 4 complete

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 5.1 | Create useLattureTranslator hook | `hooks/useLattureTranslator.ts` | Yes | State management for translation |
| 5.2 | Create useLattureVocabulary hook | `hooks/useLattureVocabulary.ts` | Yes | State management for vocabulary |
| 5.3 | Add LATTURE card to ShadowToolsTab | `components/tabs/ShadowToolsTab.tsx` | After 5.1, 5.2 | Card visible, opens portal |
| 5.4 | Wire portal to App.tsx state | `App.tsx` | After 5.3 | Portal controlled by parent |

### useLattureTranslator Hook (5.1)

```typescript
function useLattureTranslator() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<LattureTranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(async (text: string) => { ... }, []);
  const refine = useCallback((action: LattureRefinementAction) => { ... }, [result]);
  const accept = useCallback(() => { ... }, [result]);
  const clear = useCallback(() => { ... }, []);

  return { input, setInput, result, isLoading, error, translate, refine, accept, clear };
}
```

### useLattureVocabulary Hook (5.2)

```typescript
function useLattureVocabulary() {
  const [entries, setEntries] = useState<LattureVocabularyEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'approved' | 'experimental' | 'rejected'>('all');

  const filteredEntries = useMemo(() => { ... }, [entries, searchQuery, filter]);
  const add = useCallback((entry: ...) => { ... }, []);
  const update = useCallback((id: string, updates: ...) => { ... }, []);
  const remove = useCallback((id: string) => { ... }, []);
  const exportVocab = useCallback(() => { ... }, [entries]);
  const importVocab = useCallback((json: string) => { ... }, []);

  return { entries: filteredEntries, searchQuery, setSearchQuery, filter, setFilter, add, update, remove, exportVocab, importVocab };
}
```

### ShadowToolsTab Card (5.3)

Add after line 265 (after Relational Pattern Tracker):

```tsx
{/* Easter Egg: LATTURE Translator */}
<div className="border-t border-purple-500/20 pt-6 mt-6">
  <button
    onClick={() => setShowLatturePortal(true)}
    className="w-full group"
  >
    <div className="bg-gradient-to-br from-purple-950/30 to-indigo-950/30 border border-purple-500/30 hover:border-purple-400/60 rounded-lg p-4 flex flex-col transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10">
      <div className="flex items-center gap-3">
        <LanguagesIcon className="w-5 h-5 text-purple-400" />
        <p className="text-purple-400 font-semibold group-hover:text-purple-300 transition text-left text-sm">LATTURE Translator</p>
      </div>
      <p className="text-slate-400 text-xs text-left mt-1">Scientific conlang translation with morphological word generation</p>
    </div>
  </button>
</div>
```

### Phase 5 Acceptance Criteria

- [ ] Card visible in ShadowToolsTab
- [ ] Clicking card opens portal
- [ ] Translation flow works end-to-end
- [ ] Vocabulary persists across sessions
- [ ] Portal closes on Escape
- [ ] No console errors
- [ ] `npm run type-check` passes

---

## Phase 6: Testing

**Goal:** Ensure reliability with unit and integration tests.

**Dependency:** Phase 5 complete

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 6.1 | Unit tests for VocabularyStore | `services/__tests__/lattureVocabularyStore.test.ts` | Yes | CRUD, import/export tested |
| 6.2 | Unit tests for SemanticDecomposer | `services/__tests__/lattureSemanticDecomposer.test.ts` | Yes | Morpheme matching tested |
| 6.3 | Unit tests for MorphologyEngine | `services/__tests__/lattureMorphologyEngine.test.ts` | Yes | Rule application tested |
| 6.4 | Unit tests for TranslatorService | `services/__tests__/lattureTranslatorService.test.ts` | Yes | End-to-end translation tested |
| 6.5 | Type check pass | - | After 6.1-6.4 | `npm run type-check` succeeds |
| 6.6 | Build pass | - | After 6.5 | `npm run build` succeeds |

### Test Cases (6.4)

```typescript
describe('LattureTranslatorService', () => {
  it('translates "water" to "pyòv" with derivation trace', () => { ... });
  it('translates "sun" to "zyul" with confidence score', () => { ... });
  it('generates compound "zyulrëd" for "sunlight"', () => { ... });
  it('shows "No direct match" for unknown words', () => { ... });
  it('returns alternatives ranked by confidence', () => { ... });
  it('completes single word translation in < 200ms', () => { ... });
  it('completes phrase translation in < 500ms', () => { ... });
});
```

### Phase 6 Acceptance Criteria

- [ ] All unit tests pass
- [ ] 95% accuracy on top-100 common nouns test suite
- [ ] `npm run type-check` passes
- [ ] `npm run build` passes
- [ ] No TypeScript errors

---

## Phase 7: QA (Performance, Accessibility, Design)

**Goal:** Polish and verify production readiness.

**Dependency:** Phase 6 complete

### Tasks

| # | Task | File | Parallel? | Acceptance Criteria |
|---|------|------|-----------|---------------------|
| 7.1 | Performance audit | - | Yes | < 200ms single words, < 500ms phrases |
| 7.2 | Accessibility audit | - | Yes | WCAG 2.1 AA compliance |
| 7.3 | Design review | - | Yes | Purple/indigo Shadow theme matches |
| 7.4 | Edge case testing | - | Yes | All edge cases handled |
| 7.5 | localStorage fallback test | - | Yes | Works when storage unavailable |
| 7.6 | Final smoke test | - | After 7.1-7.5 | End-to-end workflow |

### Performance Checks (7.1)

- [ ] Single word translation < 200ms
- [ ] Phrase translation < 500ms
- [ ] Portal opens < 500ms
- [ ] No layout shifts during translation
- [ ] localStorage operations < 50ms

### Accessibility Checks (7.2)

- [ ] All interactive elements have focus states
- [ ] Keyboard navigation (Tab order correct)
- [ ] Escape closes modal
- [ ] Screen reader announces results
- [ ] Color contrast meets AA (4.5:1)
- [ ] No motion for reduced-motion preference

### Design Checks (7.3)

- [ ] Purple/indigo gradient backgrounds
- [ ] Matches ShadowToolsTab card styling
- [ ] Consistent typography with design system
- [ ] Responsive on mobile (375px+)
- [ ] Dark theme only (no light mode needed)

### Edge Cases (7.4)

| Case | Expected Behavior |
|------|-------------------|
| Empty input | Submit disabled, placeholder shown |
| Numbers/punctuation only | Strip and show warning |
| Very long input (100+ chars) | Attempt decomposition, show confidence |
| Rapid submissions | 300ms debounce prevents spam |
| localStorage unavailable | In-memory fallback + warning banner |
| Low confidence (< 0.3) | "No confident translation" + suggestions |
| Duplicate vocabulary entry | Skip on import, warn user |

### Phase 7 Acceptance Criteria

- [ ] All performance targets met
- [ ] All accessibility checks pass
- [ ] Design approved by review
- [ ] All edge cases handled gracefully
- [ ] localStorage fallback works
- [ ] Final smoke test passes
- [ ] Ready for production

---

## Execution Summary

| Phase | Tasks | Estimated Time | Parallelizable? |
|-------|-------|----------------|-----------------|
| 1. Foundation | 3 | 30 min | Yes (1.1, 1.2) |
| 2. Storage | 3 | 1 hr | Yes (all) |
| 3. Core Logic | 3 | 2 hr | Partial (3.1, 3.2 parallel; 3.3 after) |
| 4. UI Components | 7 | 3 hr | Yes (4.1-4.6 parallel; 4.7 after) |
| 5. Integration | 4 | 1.5 hr | Partial (5.1, 5.2 parallel; 5.3, 5.4 sequential) |
| 6. Testing | 6 | 1.5 hr | Yes (6.1-6.4 parallel) |
| 7. QA | 6 | 1 hr | Yes (7.1-7.5 parallel) |

**Total Tasks:** 32
**Estimated Time:** 10-11 hours
**Critical Path:** Phase 1 → 2 → 3 → 4.7 → 5.3 → 5.4 → 6.5 → 6.6 → 7.6

---

## File Manifest

### New Files (18)

```
services/
  lattureVocabularyStore.ts
  lattureSemanticDecomposer.ts
  lattureMorphologyEngine.ts
  lattureTranslatorService.ts
  __tests__/
    lattureVocabularyStore.test.ts
    lattureSemanticDecomposer.test.ts
    lattureMorphologyEngine.test.ts
    lattureTranslatorService.test.ts

data/
  lattureMorphemes.ts
  lattureMorphologyRules.ts

components/latture/
  TranslatorHeader.tsx
  TranslationInput.tsx
  DerivationTrace.tsx
  AlternativesList.tsx
  RefinementPanel.tsx
  VocabularyPanel.tsx

components/shared/
  LattureTranslatorPortal.tsx

hooks/
  useLattureTranslator.ts
  useLattureVocabulary.ts
```

### Modified Files (3)

```
types.ts                        # Add LATTURE type exports
.claude/lib/storageSchemas.ts   # Add LATTURE schemas
components/tabs/ShadowToolsTab.tsx  # Add LATTURE card
```

---

**PLAN_COMPLETE** - Ready for `/oh-my-claudecode:start-work latture-translator`
