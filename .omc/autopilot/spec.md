# LATTURE Translator - Product Specification

**Status:** Approved for Implementation
**Created:** 2026-02-02
**Autopilot Session:** Active

---

## Executive Summary

Build a scientific LATTURE translator integrated into AOS ShadowToolsTab as an easter egg feature. The translator uses semantic decomposition and morphological rules to generate novel LATTURE words from English input, with transparent derivation traces and interactive refinement.

**MVP Scope:** Dictionary lookup + compound word formation (EN → LATTURE primary direction)

---

## 1. Functional Requirements

### Core Translation
- [x] Bidirectional text input (EN ↔ LATTURE)
- [x] Dictionary lookup from 1,255 root morphemes
- [x] Compound word formation (root + root)
- [x] Morphological inflection (cases, tenses)
- [x] Derivation trace visualization
- [x] Confidence-ranked alternatives

### Word Generation
- [x] Semantic decomposition of English input
- [x] Root morpheme matching by semantic field
- [x] Systematic compound formation
- [x] Phonotactic validation
- [x] "Experimental" labeling for generated words

### User Interaction
- [x] Interactive word refinement (swap morphemes, add affixes)
- [x] Accept/reject generated words
- [x] Save approved words to vocabulary
- [x] Browse vocabulary with search/filter
- [x] Export/import vocabulary as JSON

---

## 2. Non-Functional Requirements

| Requirement | Target | Measurement |
|-------------|--------|-------------|
| **Performance** | <200ms single words, <500ms phrases | `analysisTime` field |
| **Accuracy** | 95% on top-100 common nouns | Test suite coverage |
| **Storage** | <5MB localStorage quota | Quota tracking |
| **Accessibility** | WCAG 2.1 AA | Automated testing |
| **Offline** | Full functionality without network | No API dependencies |
| **Design** | Purple/indigo Shadow theme | Visual QA |

---

## 3. Out of Scope (v1)

- ❌ Full morphological analysis (5 aspects, 4 moods, vowel ablaut) → v2
- ❌ Sentence-level translation → v2
- ❌ LATTURE → EN direction (bidirectional) → v2
- ❌ AI/LLM-assisted generation → optional future enhancement
- ❌ IPA phonetic display → optional/collapsible
- ❌ Cross-device sync (Supabase) → localStorage only
- ❌ Voice input → text only

---

## 4. Architecture

### Service Layer

```
LattureTranslatorService (orchestrator)
├── SemanticDecomposer (EN → morpheme matching)
├── MorphologyEngine (rule application)
└── VocabularyStore (localStorage CRUD)
```

### Component Hierarchy

```
ShadowToolsTab
└── LattureTranslatorCard (trigger)
      └── LattureTranslatorPortal (modal)
            ├── TranslatorHeader
            ├── TranslationInput
            ├── DerivationTrace
            ├── AlternativesList
            ├── RefinementPanel
            └── VocabularyPanel
```

### Data Flow

```
EN Input → SemanticDecomposer → Morpheme Matches
                                      ↓
                              MorphologyEngine → Apply Rules
                                      ↓
                              TranslationResult → UI Display
                                      ↓
                              User Refinement → VocabularyStore
```

---

## 5. File Structure

### New Files to Create

```
/services/
  lattureTranslatorService.ts      # Main orchestrator
  lattureSemanticDecomposer.ts     # Semantic matching
  lattureMorphologyEngine.ts       # Rule engine
  lattureVocabularyStore.ts        # localStorage interface

/components/shared/
  LattureTranslatorPortal.tsx      # Modal component

/components/latture/
  TranslatorHeader.tsx
  TranslationInput.tsx
  DerivationTrace.tsx
  AlternativesList.tsx
  RefinementPanel.tsx
  VocabularyPanel.tsx

/hooks/
  useLattureTranslator.ts          # Main state hook
  useLattureVocabulary.ts          # Vocabulary hook

/types.ts                          # Add LATTURE exports
/.claude/lib/storageSchemas.ts     # Add schemas
```

---

## 6. Technical Decisions

| Decision | Rationale |
|----------|-----------|
| **localStorage only** | Privacy, offline-first, no backend cost |
| **Rule-based engine** | Fast, deterministic, transparent |
| **EN → LATTURE primary** | Simpler than bidirectional for MVP |
| **Word/phrase level** | Sentence translation requires complex syntax |
| **Purple/indigo theme** | Matches ShadowToolsTab aesthetic |
| **No AI integration** | Keep it pure linguistic/rule-based |

---

## 7. Integration Points

### ShadowToolsTab Integration

Add new card after line 266:

```tsx
<ShadowToolCard
  icon={<LanguageIcon className="w-8 h-8 text-purple-400" />}
  title="LATTURE Translator"
  description="Scientific conlang translation with morphological word generation"
  onStart={() => setShowLatturePortal(true)}
  hasDraft={false}
/>
```

### Storage Keys

```typescript
'aura-latture-vocab'      // VocabularyDatabase
'aura-latture-rules'      // MorphologyRules
'aura-latture-history'    // Recent translations
```

---

## 8. Acceptance Criteria

### Phase 1: Core Translation
- [ ] User enters "water", receives "pyòv" with derivation trace
- [ ] User enters "sun", receives "zyul" with confidence score
- [ ] Unknown word shows "No direct match" with compound suggestions

### Phase 2: Word Generation
- [ ] User enters "sunlight", generates "zyulrëd" (compound)
- [ ] Derivation trace shows: zyul (sun) + rëd (light)
- [ ] Alternative suggestions ranked by confidence

### Phase 3: Refinement
- [ ] User can swap morpheme in derivation step
- [ ] User can add/remove affixes
- [ ] Regeneration updates word and trace

### Phase 4: Persistence
- [ ] Vocabulary saves to localStorage
- [ ] Export downloads JSON file
- [ ] Import merges with existing vocabulary

### Phase 5: QA
- [ ] All type checks pass
- [ ] No console errors
- [ ] Loads in <500ms
- [ ] Accessible (keyboard navigation, screen reader)

---

## 9. Edge Cases

| Case | Handling |
|------|----------|
| Empty input | Disable submit, show placeholder |
| Numbers/punctuation | Strip and show warning |
| Very long words | Attempt decomposition, show confidence |
| localStorage unavailable | In-memory fallback + warning |
| Rapid submissions | Debounce 300ms |
| Low confidence results | "No confident translation" + suggestions |

---

## 10. Implementation Plan (Next Phase)

1. **Foundation** - Create type definitions, storage schemas
2. **Services** - Implement VocabularyStore, MorphologyEngine
3. **Core Logic** - SemanticDecomposer, TranslatorService
4. **UI Components** - Portal, input, derivation trace
5. **Integration** - Add card to ShadowToolsTab
6. **Testing** - Unit tests, integration tests, type checking
7. **QA** - Performance, accessibility, design review

---

**EXPANSION_COMPLETE** - Ready for Phase 1: Planning
