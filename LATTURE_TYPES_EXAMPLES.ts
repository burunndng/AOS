/**
 * LATTURE Translation System - Type Usage Examples
 * ===============================================
 * Real-world usage patterns for all major types in the system.
 * Copy and adapt these examples for your implementation.
 */

import {
  Morpheme,
  Affix,
  Word,
  DerivationStep,
  TranslationResult,
  TranslationAlternative,
  PhonologicalForm,
  CaseSystem,
  TenseSystem,
  SyllableConstraint,
  MorphologyRules,
  VocabularyEntry,
  VocabularyDatabase,
  TranslationConfig,
} from '@/types';

// ============================================================================
// PHONOLOGICAL FORM EXAMPLES
// ============================================================================

/**
 * Example 1: Simple two-syllable word with initial stress
 */
export const simplePhonological: PhonologicalForm = {
  ipa: 'ˈka.ta',
  syllableCount: 2,
  stressPattern: [1, 0],
  romanization: 'kata',
};

/**
 * Example 2: Complex word with penultimate stress
 */
export const complexPhonological: PhonologicalForm = {
  ipa: 'kæt.aɪ.ˈzeɪ.ʃən',
  syllableCount: 4,
  stressPattern: [0, 0, 1, 0],
  romanization: 'katization',
};

/**
 * Example 3: Word with secondary stress
 */
export const secondaryStressPhonological: PhonologicalForm = {
  ipa: 'ˈka.tɪ.ˌzeɪ.ʃən',
  syllableCount: 4,
  stressPattern: [1, 0, 1, 0], // primary=1 on syllable 1, secondary=1 on syllable 3
  romanization: 'katization',
};

// ============================================================================
// MORPHEME EXAMPLES
// ============================================================================

/**
 * Example 1: Root morpheme - verb "to speak"
 */
export const rootMorphemeSpeak: Morpheme = {
  id: 'root-speak-001',
  stem: 'kat',
  morphemeType: 'root',
  semanticMeaning: 'to speak',
  semanticField: ['communication', 'verb', 'action'],
  etymology: 'PIE *geth- (voice)',
  phonological: {
    ipa: 'ka.t',
    syllableCount: 2,
    stressPattern: [1, 0],
    romanization: 'kat',
  },
  category: 'verb',
  features: {
    transitive: true,
    agentive: true,
    eventive: true,
    aspectual: 'durative',
  },
  examples: ['katize', 'katment', 'kation'],
  confidence: 0.95,
  notes: 'Common root in LATTURE, very productive',
};

/**
 * Example 2: Root morpheme - noun "water"
 */
export const rootMorphemeWater: Morpheme = {
  id: 'root-water-001',
  stem: 'aqu',
  morphemeType: 'root',
  semanticMeaning: 'water',
  semanticField: ['nature', 'liquid', 'noun'],
  etymology: 'Latin aqua (water)',
  phonological: {
    ipa: 'ˈa.kw',
    syllableCount: 2,
    stressPattern: [1, 0],
    romanization: 'aqu',
  },
  category: 'noun',
  features: {
    concrete: true,
    mass: true,
    animate: false,
    countable: false,
  },
  examples: ['aquine', 'aqument', 'aquity'],
  confidence: 0.92,
  notes: 'Mass noun, often used with collective markers',
};

/**
 * Example 3: Prefix - causative
 */
export const prefixCausative: Morpheme = {
  id: 'prefix-causative-001',
  stem: 'kas',
  morphemeType: 'prefix',
  semanticMeaning: 'cause to [verb]',
  semanticField: ['aspect', 'causative'],
  phonological: {
    ipa: 'ka.s',
    syllableCount: 1,
    stressPattern: [1],
    romanization: 'kas',
  },
  category: 'verb',
  features: {
    causative: true,
    valencyIncreasing: true,
  },
  examples: ['kaskatize', 'kasmention'],
  confidence: 0.88,
  notes: 'Prefix causes stress shift to marked syllable',
};

/**
 * Example 4: Suffix - agentive nominalizer "-er"
 */
export const suffixAgentive: Morpheme = {
  id: 'suffix-agentive-001',
  stem: 'ir',
  morphemeType: 'suffix',
  semanticMeaning: 'one who [verb]',
  semanticField: ['derivation', 'nominalizing'],
  phonological: {
    ipa: 'ɚ',
    syllableCount: 1,
    stressPattern: [0],
    romanization: 'ir',
  },
  category: 'noun',
  features: {
    nominalizing: true,
    agentive: true,
    derivational: true,
  },
  examples: ['katir', 'aquir', 'mentir'],
  confidence: 0.91,
  notes: 'Deriving agent nouns from verbs',
};

/**
 * Example 5: Suffix - abstract nominalization "-tion"
 */
export const suffixAbstractNoun: Morpheme = {
  id: 'suffix-abstract-001',
  stem: 'ʃən',
  morphemeType: 'suffix',
  semanticMeaning: '[action/state]',
  semanticField: ['derivation', 'nominalizing', 'abstract'],
  phonological: {
    ipa: 'ʃən',
    syllableCount: 1,
    stressPattern: [0],
    romanization: 'tion',
  },
  category: 'noun',
  features: {
    nominalizing: true,
    abstract: true,
    derivational: true,
  },
  examples: ['kation', 'creation', 'nation'],
  confidence: 0.93,
  notes: 'Produces abstract nouns, unstressed',
};

// ============================================================================
// AFFIX EXAMPLES
// ============================================================================

/**
 * Example 1: Nominalizing suffix with multiple allomorphs
 */
export const affixNominalizer: Affix = {
  id: 'affix-ize-001',
  allomorphs: ['-ize', '-ise', '-iz', '-yd'],
  canonical: '-ize',
  position: 'suffix',
  attachmentRule: 'root-verb',
  semanticShift: 'verb-to-noun-patient',
  phonological: {
    ipa: 'aɪz',
    syllableCount: 1,
    stressPattern: [1],
    romanization: 'ize',
  },
  compatibleRoots: [], // works with all verbal roots
  incompatibleRoots: [], // no restrictions
  category: 'verb',
  features: {
    nominalizing: true,
    derives: 'noun',
    patientRole: true,
  },
  constraints: {
    requiresPreviousAffix: 'none',
    causesStressShift: true,
    vowelHarmony: 'none',
    maxStackingDepth: 2,
  },
  confidence: 0.89,
};

/**
 * Example 2: Plural marker affix
 */
export const affixPlural: Affix = {
  id: 'affix-plural-001',
  allomorphs: ['-s', '-es', '-ys'],
  canonical: '-s',
  position: 'suffix',
  attachmentRule: 'root-noun',
  semanticShift: 'singular-to-plural',
  phonological: {
    ipa: 'z',
    syllableCount: 1,
    stressPattern: [0],
    romanization: 's',
  },
  compatibleRoots: [], // all nouns
  incompatibleRoots: [],
  category: 'noun',
  features: {
    number: 'plural',
    inflectional: true,
  },
  constraints: {
    requiresPreviousAffix: 'none',
    causesStressShift: false,
    vowelHarmony: 'height-harmony',
    maxStackingDepth: 1,
  },
  confidence: 0.97,
};

/**
 * Example 3: Past tense marker
 */
export const affixPastTense: Affix = {
  id: 'affix-past-001',
  allomorphs: ['-ed', '-ad', '-id', '-d'],
  canonical: '-ed',
  position: 'suffix',
  attachmentRule: 'root-verb',
  semanticShift: 'present-to-past',
  phonological: {
    ipa: 'd',
    syllableCount: 1,
    stressPattern: [0],
    romanization: 'ed',
  },
  compatibleRoots: [],
  incompatibleRoots: [],
  category: 'verb',
  features: {
    tense: 'past',
    aspect: 'perfective',
    inflectional: true,
  },
  constraints: {
    requiresPreviousAffix: 'none',
    causesStressShift: false,
    vowelHarmony: 'vowel-length',
    maxStackingDepth: 1,
  },
  confidence: 0.96,
};

// ============================================================================
// DERIVATION STEP EXAMPLES
// ============================================================================

/**
 * Example 1: Single derivation step - attach suffix
 */
export const derivationStep1: DerivationStep = {
  step: 1,
  operation: 'attach-suffix',
  source: 'kat',
  morphemeId: 'suffix-agentive-001',
  result: 'katir',
  reason: 'Convert action verb to agent noun (one who speaks)',
  certainty: 'certain',
};

/**
 * Example 2: Second derivation step - attach another suffix
 */
export const derivationStep2: DerivationStep = {
  step: 2,
  operation: 'attach-suffix',
  source: 'katir',
  morphemeId: 'affix-plural-001',
  result: 'katirs',
  reason: 'Pluralize agent noun',
  certainty: 'certain',
};

/**
 * Example 3: Stress shift from ablaut
 */
export const derivationStepAblaut: DerivationStep = {
  step: 1,
  operation: 'vowel-ablaut',
  source: 'kat',
  morphemeId: 'root-speak-001', // reference to ablaut pattern
  result: 'kit',
  reason: 'Apply i-ablaut for past participle',
  certainty: 'likely',
};

/**
 * Example: Complete derivation trace for "speakers"
 */
export const completeDerivationTrace: DerivationStep[] = [
  {
    step: 1,
    operation: 'attach-suffix',
    source: 'kat',
    morphemeId: 'suffix-agentive-001',
    result: 'katir',
    reason: 'Nominalize to agent (one who speaks)',
    certainty: 'certain',
  },
  {
    step: 2,
    operation: 'attach-suffix',
    source: 'katir',
    morphemeId: 'affix-plural-001',
    result: 'katirs',
    reason: 'Mark plural number',
    certainty: 'certain',
  },
];

// ============================================================================
// WORD EXAMPLES
// ============================================================================

/**
 * Example 1: Simple derived word - "speaker"
 */
export const simpleDerivedWord: Word = {
  id: 'word-speaker-001',
  surface: 'katir',
  lemma: 'katir',
  phonological: {
    ipa: 'ˈka.tɪɹ',
    syllableCount: 2,
    stressPattern: [1, 0],
    romanization: 'katir',
  },
  morphemeIds: ['root-speak-001', 'suffix-agentive-001'],
  category: 'noun',
  features: {
    number: 'singular',
    animate: true,
    agentive: true,
    derived: true,
  },
  semanticMeaning: 'one who speaks',
  derivationTrace: [derivationStep1],
  confidence: 0.94,
  frequency: 0.0032,
  register: 'formal',
};

/**
 * Example 2: Complex derived word - "speakers" (plural)
 */
export const complexDerivedWord: Word = {
  id: 'word-speakers-001',
  surface: 'katirs',
  lemma: 'katir',
  phonological: {
    ipa: 'ˈka.tɚz',
    syllableCount: 2,
    stressPattern: [1, 0],
    romanization: 'katirs',
  },
  morphemeIds: [
    'root-speak-001',
    'suffix-agentive-001',
    'affix-plural-001',
  ],
  category: 'noun',
  features: {
    number: 'plural',
    animate: true,
    agentive: true,
    derived: true,
  },
  semanticMeaning: 'multiple people who speak',
  derivationTrace: completeDerivationTrace,
  confidence: 0.92,
  frequency: 0.0048,
  register: 'formal',
};

/**
 * Example 3: Highly complex word with abstract nominalization
 */
export const abstractNoun: Word = {
  id: 'word-abstract-001',
  surface: 'katization',
  lemma: 'katize',
  phonological: {
    ipa: 'kæt.aɪ.ˈzeɪ.ʃən',
    syllableCount: 4,
    stressPattern: [0, 0, 1, 0],
    romanization: 'katization',
  },
  morphemeIds: [
    'root-speak-001',
    'affix-ize-001',
    'suffix-abstract-001',
  ],
  category: 'noun',
  features: {
    number: 'singular',
    animate: false,
    abstract: true,
    eventive: true,
  },
  semanticMeaning: 'the process of speech',
  derivationTrace: [
    {
      step: 1,
      operation: 'attach-suffix',
      source: 'kat',
      morphemeId: 'affix-ize-001',
      result: 'katize',
      reason: 'Create causative/descriptive form',
      certainty: 'certain',
    },
    {
      step: 2,
      operation: 'attach-suffix',
      source: 'katize',
      morphemeId: 'suffix-abstract-001',
      result: 'katization',
      reason: 'Nominalize to abstract action noun',
      certainty: 'certain',
    },
  ],
  confidence: 0.88,
  frequency: 0.0015,
  register: 'technical',
};

// ============================================================================
// TRANSLATION ALTERNATIVE EXAMPLES
// ============================================================================

export const translationAlternative1: TranslationAlternative = {
  surface: 'katir',
  confidence: 0.75,
  morphemeIds: ['root-speak-001', 'suffix-agentive-001'],
  derivationTrace: [derivationStep1],
  rationale: 'Common morpheme combination, standard derivation pattern',
};

export const translationAlternative2: TranslationAlternative = {
  surface: 'katmen',
  confidence: 0.42,
  morphemeIds: ['root-speak-001', 'suffix-abstract-001'],
  derivationTrace: [
    {
      step: 1,
      operation: 'attach-suffix',
      source: 'kat',
      morphemeId: 'suffix-abstract-001',
      result: 'katmen',
      reason: 'Direct abstract nominalization',
      certainty: 'possible',
    },
  ],
  rationale: 'Less frequent pattern, lower confidence due to rare allomorphy',
};

// ============================================================================
// TRANSLATION RESULT EXAMPLES
// ============================================================================

/**
 * Example 1: Successful translation with high confidence
 */
export const successfulTranslation: TranslationResult = {
  success: true,
  primary: simpleDerivedWord,
  alternatives: [translationAlternative2],
  confidence: 0.94,
  derivationTrace: [derivationStep1],
  analysisTime: 145,
  notes: 'High confidence - standard agentive morpheme combination',
};

/**
 * Example 2: Successful translation with multiple alternatives
 */
export const translationWithAlternatives: TranslationResult = {
  success: true,
  primary: abstractNoun,
  alternatives: [
    translationAlternative1,
    translationAlternative2,
  ],
  confidence: 0.88,
  derivationTrace: abstractNoun.derivationTrace,
  analysisTime: 234,
  notes: 'Moderate confidence - possible multiple derivation paths',
};

/**
 * Example 3: Failed translation
 */
export const failedTranslation: TranslationResult = {
  success: false,
  primary: null,
  alternatives: [],
  confidence: 0,
  derivationTrace: [],
  analysisTime: 89,
  notes: 'Could not match input to any morpheme combination',
  error: 'Unknown root morpheme: "xqp". Violates phonotactic constraints.',
};

// ============================================================================
// MORPHOLOGY SYSTEM EXAMPLES
// ============================================================================

/**
 * Example: Case system (nominative-accusative)
 */
export const caseSystemNomAcc: CaseSystem = {
  name: 'nominative-accusative',
  caseCount: 7,
  cases: [
    {
      caseId: 'nom',
      name: 'nominative',
      suffix: null,
      semantics: 'subject of verb',
      examples: ['katir', 'aqu'],
    },
    {
      caseId: 'acc',
      name: 'accusative',
      suffix: '-am',
      semantics: 'direct object of verb',
      examples: ['katiram', 'aquam'],
    },
    {
      caseId: 'gen',
      name: 'genitive',
      suffix: '-is',
      semantics: 'possession or modification',
      examples: ['katiris', 'aquis'],
    },
    {
      caseId: 'dat',
      name: 'dative',
      suffix: '-i',
      semantics: 'indirect object or beneficiary',
      examples: ['katiri', 'aqui'],
    },
    {
      caseId: 'abl',
      name: 'ablative',
      suffix: '-o',
      semantics: 'source or instrument',
      examples: ['katiro', 'aquo'],
    },
    {
      caseId: 'loc',
      name: 'locative',
      suffix: '-e',
      semantics: 'location or place',
      examples: ['katire', 'aque'],
    },
    {
      caseId: 'voc',
      name: 'vocative',
      suffix: '-e',
      semantics: 'direct address',
      examples: ['katire', 'aque'],
    },
  ],
  agreementRules: ['gender-agreement', 'number-agreement', 'animacy-agreement'],
  syncretism: {
    'locative-ablative': ['abl', 'loc'], // these cases often overlap
  },
};

/**
 * Example: Tense/aspect system (perfective-imperfective)
 */
export const tenseSystemPerfImpf: TenseSystem = {
  name: 'perfective-imperfective',
  tenseCount: 6,
  tenses: [
    {
      tenseId: 'prf',
      name: 'perfective present',
      suffix: null,
      semantics: 'completed action in present time',
      examples: ['katam', 'aquitam'],
    },
    {
      tenseId: 'impf',
      name: 'imperfective present',
      suffix: '-a',
      semantics: 'ongoing or habitual action in present',
      examples: ['katama', 'aquitama'],
    },
    {
      tenseId: 'prf-pst',
      name: 'perfective past',
      suffix: '-ed',
      semantics: 'completed action in past',
      examples: ['katamed', 'aquitamed'],
    },
    {
      tenseId: 'impf-pst',
      name: 'imperfective past',
      suffix: '-aba',
      semantics: 'ongoing action in past',
      examples: ['katamba', 'aquitamba'],
    },
    {
      tenseId: 'prf-fut',
      name: 'perfective future',
      suffix: '-ab',
      semantics: 'action expected to be completed in future',
      examples: ['katamab', 'aquitamab'],
    },
    {
      tenseId: 'impf-fut',
      name: 'imperfective future',
      suffix: '-abil',
      semantics: 'action expected to be ongoing in future',
      examples: ['katamabil', 'aquitamabil'],
    },
  ],
  agreementRules: ['person-agreement', 'number-agreement'],
  evidentiality: ['direct', 'indirect', 'reported'],
};

/**
 * Example: Syllable constraints
 */
export const syllableConstraints: SyllableConstraint[] = [
  {
    constraint: 'CV',
    description: 'Consonant-Vowel (open syllable)',
    allowed: true,
    frequency: 0.3,
    examples: ['ka', 'ti', 'ro'],
  },
  {
    constraint: 'CVC',
    description: 'Consonant-Vowel-Consonant (closed syllable)',
    allowed: true,
    frequency: 0.45,
    examples: ['kat', 'rim', 'tan'],
  },
  {
    constraint: 'CCVC',
    description: 'Consonant cluster + vowel + consonant',
    allowed: true,
    frequency: 0.15,
    examples: ['prat', 'trek', 'clan'],
  },
  {
    constraint: 'CCV',
    description: 'Consonant cluster + vowel',
    allowed: true,
    frequency: 0.08,
    examples: ['pra', 'tri', 'klo'],
  },
  {
    constraint: 'CVCC',
    description: 'Consonant + vowel + consonant cluster',
    allowed: true,
    frequency: 0.02,
    examples: ['kast', 'mint', 'bent'],
  },
  {
    constraint: 'VCV',
    description: 'Vowel-Consonant-Vowel',
    allowed: true,
    frequency: 0.0,
    examples: [],
  },
];

/**
 * Example: Complete morphology rules system
 */
export const morphologyRulesComplete: MorphologyRules = {
  caseSystem: caseSystemNomAcc,
  tenseSystem: tenseSystemPerfImpf,
  syllableConstraints,
  phonotactics: {
    initialConsonantClusters: ['pr', 'tr', 'kr', 'pl', 'bl', 'gl', 'fr', 'dr'],
    finalConsonantClusters: ['st', 'nd', 'nt', 'kt', 'pt', 'ft', 'sk', 'sp'],
    forbiddenClusters: ['pf', 'bv', 'gd', 'kf', 'tf', 'dv', 'zv'],
    vowelHarmony: {
      classes: {
        front: ['i', 'e', 'ɛ'],
        back: ['u', 'o', 'ɔ'],
        central: ['ə', 'ʌ', 'a'],
      },
      triggers: ['suffix-ize-001'],
    },
  },
  stressRules: {
    default: 'penultimate',
    stressAttractors: ['affix-ize-001', 'suffix-abstract-001'],
    stressRepellers: ['affix-plural-001', 'affix-past-001'],
  },
  updatedAt: Date.now(),
};

// ============================================================================
// VOCABULARY STORAGE EXAMPLES
// ============================================================================

/**
 * Example 1: Single vocabulary entry (morpheme)
 */
export const vocabEntryMorpheme: VocabularyEntry = {
  type: 'morpheme',
  id: 'root-speak-001',
  data: rootMorphemeSpeak,
  tags: ['common', 'verb', 'speech', 'communication', 'agentive'],
  createdAt: Date.now() - 86400000, // 1 day ago
  updatedAt: Date.now(),
  synced: true,
  syncedId: 'db-morpheme-12345',
  notes: 'High frequency root, used in most speech-related derivations',
};

/**
 * Example 2: Single vocabulary entry (affix)
 */
export const vocabEntryAffix: VocabularyEntry = {
  type: 'affix',
  id: 'affix-ize-001',
  data: affixNominalizer,
  tags: ['common', 'suffix', 'nominalizing', 'derivational', 'productive'],
  createdAt: Date.now() - 172800000, // 2 days ago
  updatedAt: Date.now(),
  synced: true,
  syncedId: 'db-affix-12346',
  notes: 'Highly productive suffix with multiple allomorphs',
};

/**
 * Example 3: Single vocabulary entry (word)
 */
export const vocabEntryWord: VocabularyEntry = {
  type: 'word',
  id: 'word-speaker-001',
  data: simpleDerivedWord,
  tags: ['derived', 'noun', 'agent', 'common', 'speech'],
  createdAt: Date.now() - 259200000, // 3 days ago
  updatedAt: Date.now(),
  synced: false,
  notes: 'User-generated entry, pending backend sync',
};

/**
 * Example: Vocabulary database with multiple entries
 */
export const vocabDatabaseExample: VocabularyDatabase = {
  version: 1,
  language: 'LATTURE',
  lastSyncedAt: Date.now() - 3600000, // 1 hour ago
  entries: [
    vocabEntryMorpheme,
    vocabEntryAffix,
    vocabEntryWord,
  ],
  stats: {
    totalEntries: 3,
    totalMorphemes: 1,
    totalAffixes: 1,
    totalWords: 1,
  },
  metadata: {
    owner: 'user-abc123',
    source: 'collaborative',
    description: 'LATTURE core vocabulary and morphology database',
  },
};

// ============================================================================
// TRANSLATION CONFIG EXAMPLES
// ============================================================================

/**
 * Example: Permissive configuration (more alternatives)
 */
export const configPermissive: TranslationConfig = {
  maxAlternatives: 10,
  minConfidence: 0.3,
  enableFuzzyMatching: true,
  cacheTTL: 0, // no caching
  verbose: true,
};

/**
 * Example: Strict configuration (fewer alternatives)
 */
export const configStrict: TranslationConfig = {
  maxAlternatives: 1,
  minConfidence: 0.85,
  enableFuzzyMatching: false,
  cacheTTL: 3600000, // 1 hour cache
  verbose: false,
};

/**
 * Example: Balanced configuration (default)
 */
export const configBalanced: TranslationConfig = {
  maxAlternatives: 5,
  minConfidence: 0.5,
  enableFuzzyMatching: true,
  cacheTTL: 1800000, // 30 minutes cache
  verbose: false,
};

// ============================================================================
// INTEGRATION EXAMPLE: React Component
// ============================================================================

/**
 * Example React component using all the types
 */
export function WordAnalyzerComponent({
  word,
}: {
  word: string;
}): JSX.Element {
  // Simulate analysis
  const result: TranslationResult = successfulTranslation;

  if (!result.success) {
    return <div className="error">Analysis failed: {result.error}</div>;
  }

  const primary = result.primary;
  if (!primary) return <div>No result</div>;

  return (
    <div className="word-analyzer">
      <h2>{primary.surface}</h2>
      <p>Lemma: {primary.lemma}</p>
      <p>POS: {primary.category}</p>
      <p>Meaning: {primary.semanticMeaning}</p>
      <p>Confidence: {(result.confidence * 100).toFixed(0)}%</p>

      <h3>Derivation</h3>
      <ol>
        {result.derivationTrace.map((step) => (
          <li key={step.step}>
            Step {step.step}: {step.operation}
            <br />
            {step.source} → {step.result}
            <br />
            <em>{step.reason}</em>
          </li>
        ))}
      </ol>

      {result.alternatives.length > 0 && (
        <>
          <h3>Alternatives</h3>
          <ul>
            {result.alternatives.map((alt, idx) => (
              <li key={idx}>
                {alt.surface} ({(alt.confidence * 100).toFixed(0)}%)
                <br />
                <small>{alt.rationale}</small>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="meta">
        Analysis completed in {result.analysisTime}ms
      </p>
    </div>
  );
}

// ============================================================================
// INTEGRATION EXAMPLE: Service Layer
// ============================================================================

/**
 * Example service function using types
 */
export async function analyzeWord(
  surface: string,
  config: TranslationConfig = configBalanced
): Promise<TranslationResult> {
  const startTime = performance.now();

  try {
    // Mock analysis - replace with actual implementation
    const result: TranslationResult = {
      success: true,
      primary: simpleDerivedWord,
      alternatives: [translationAlternative1, translationAlternative2],
      confidence: 0.92,
      derivationTrace: [derivationStep1],
      analysisTime: Math.round(performance.now() - startTime),
      notes: 'Analysis successful',
    };

    // Filter by config
    if (result.confidence >= config.minConfidence) {
      result.alternatives = result.alternatives.slice(0, config.maxAlternatives);
      return result;
    } else {
      return {
        success: false,
        primary: null,
        alternatives: [],
        confidence: 0,
        derivationTrace: [],
        analysisTime: Math.round(performance.now() - startTime),
        notes: `Confidence too low (${result.confidence} < ${config.minConfidence})`,
        error: 'Confidence threshold not met',
      };
    }
  } catch (error) {
    return {
      success: false,
      primary: null,
      alternatives: [],
      confidence: 0,
      derivationTrace: [],
      analysisTime: Math.round(performance.now() - startTime),
      notes: 'Analysis failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ============================================================================
// INTEGRATION EXAMPLE: localStorage Operations
// ============================================================================

/**
 * Save vocabulary to localStorage
 */
export function saveVocabularyToStorage(db: VocabularyDatabase): void {
  try {
    const json = JSON.stringify(db);
    localStorage.setItem('aura-latture-vocab', json);
    console.log(
      `Saved ${db.entries.length} vocabulary entries to localStorage`
    );
  } catch (error) {
    console.error('Failed to save vocabulary:', error);
  }
}

/**
 * Load vocabulary from localStorage
 */
export function loadVocabularyFromStorage(): VocabularyDatabase {
  try {
    const json = localStorage.getItem('aura-latture-vocab');
    if (!json) {
      return createEmptyDatabase();
    }
    const db = JSON.parse(json) as VocabularyDatabase;
    console.log(`Loaded ${db.entries.length} vocabulary entries from localStorage`);
    return db;
  } catch (error) {
    console.error('Failed to load vocabulary:', error);
    return createEmptyDatabase();
  }
}

/**
 * Create empty vocabulary database
 */
export function createEmptyDatabase(): VocabularyDatabase {
  return {
    version: 1,
    language: 'LATTURE',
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
