# 8 New Wizards Registration Plan

## Completion Status

### Step 1: types.ts - COMPLETED
Added 8 new mindToolType values to IntegratedInsight interface:
- 'Golden Shadow'
- 'States Training'
- 'Attachment Practice'
- 'Contemplative Inquiry'
- 'Moral Reasoning'
- 'Interoception'
- 'Ultimate Concern'
- 'Practice Designer'

**File**: `/home/trip/Videos/AOS-claude-audit-prisma-with-ilp-images-01AAnWp3yV65Nc5JrnuEXbak/types.ts`
**Lines**: Added to mindToolType union (line 479-524)

---

### Step 2: constants.ts - PENDING
Requires three changes:

#### 2a. Update WIZARD_INSIGHT_POLICY.interactive array
**Location**: Lines 17-44
**Action**: Add after line 43 ('Advaita Master Coach',)

```typescript
    'Advaita Master Coach',
    'Golden Shadow',
    'States Training',
    'Attachment Practice',
    'Contemplative Inquiry',
    'Moral Reasoning',
    'Interoception',
    'Ultimate Concern',
    'Practice Designer',
```

#### 2b. Add practice to Body module (interoception)
**Location**: Line 432 (end of body array)
**Insert before closing bracket**:

```typescript
      {
        id: 'interoception',
        name: 'Interoception Training',
        description: 'Systematic practice to develop sensitivity to internal bodily signals and emotional somatic markers.',
        why: 'Interoception is the foundation for emotional intelligence and embodied decision-making. Poor interoception correlates with anxiety, dissociation, and disconnection from your body\'s wisdom.',
        evidence: 'Critchley & Garfinkel (2017) on interoception and emotion, Mehling et al. (2018) MAIA scale.',
        timePerWeek: 0.5,
        roi: 'HIGH',
        difficulty: 'Low-Medium',
        affectsSystem: ['interoception', 'emotional-intelligence', 'body-awareness', 'decision-making'],
        how: [
          '═══ BASIC PROTOCOL ═══',
          '1. Ground (2 min): Feel your feet, hands, and contact points.',
          '2. Scan (3-5 min): Move attention through your body slowly, noticing sensations.',
          '3. Locate (3-5 min): Find the strongest sensation. Get curious about its qualities.',
          '4. Name (2 min): Label the sensation (tight, warm, tingly, numb, etc.) and any associated emotion.',
          '5. Move (2-3 min): Let your body respond naturally to the sensation discovered.',
          '',
          '═══ PROGRESSIVE LAYERS ═══',
          'Level 1: Basic body awareness (temperature, pressure, movement)',
          'Level 2: Emotional somatic markers (where do you feel anger? sadness? joy?)',
          'Level 3: Gut signals (hunger, fullness, safety, danger)',
          'Level 4: Subtle energy sensations (tingling, flow, blockage)',
          '',
          '═══ INTEGRATION ═══',
          'Bring this awareness into daily life: "What is my body telling me right now?"',
          'Use body signals for decision-making (gut feelings are real physiological data).',
          'Track patterns: Which situations activate which sensations?'
        ],
        customizationQuestion: 'Are there specific emotions or situations where you feel disconnected from your body?'
      },
```

#### 2c. Add practices to Mind module (moral-reasoning)
**Location**: Line 806 (end of mind array, before spirit section)
**Insert before closing bracket**:

```typescript
      {
        id: 'moral-reasoning',
        name: 'Moral Reasoning Workshop',
        description: 'Explore ethical frameworks and develop capacity for nuanced moral judgment in complex situations.',
        why: 'Moral development is a key indicator of psychological maturity. Moving beyond rigid rules to context-aware ethical reasoning enables wise action in ambiguous situations.',
        evidence: 'Kohlberg moral development theory, Gilligan (1982) ethics of care, Rest et al. (1999) on moral judgment.',
        timePerWeek: 0.5,
        roi: 'HIGH',
        difficulty: 'Medium-High',
        affectsSystem: ['values', 'decision-making', 'relationships', 'integrity'],
        how: [
          '═══ FRAMEWORK EXPLORATION ═══',
          'Consequentialism: Does the outcome matter most?',
          'Deontology: Do duties and rules matter most?',
          'Virtue Ethics: What kind of person do I want to be?',
          'Care Ethics: What relationships require of me?',
          'Relational: How do power dynamics affect this?',
          '',
          '═══ DILEMMA PROCESS ═══',
          '1. Present the dilemma clearly.',
          '2. Identify competing values (Who is affected? What do they need?)',
          '3. Apply frameworks: What would each say?',
          '4. Check your body: What feels true?',
          '5. Decide: What will I commit to?',
          '6. Integrate: What did I learn about my values?',
          '',
          '═══ PRACTICE ═══',
          'Start with historical/fictional dilemmas.',
          'Progress to real situations in your life.',
          'Notice patterns in your moral reasoning.'
        ]
      },
```

#### 2d. Add practices to Shadow module (golden-shadow, attachment-practice)
**Location**: Line 1380 (end of shadow array, before closing bracket)
**Insert before closing bracket**:

```typescript
      {
        id: 'golden-shadow',
        name: 'Golden Shadow Reclamation',
        description: 'Reclaim disowned positive qualities by recognizing them in others you admire.',
        why: 'What you admire intensely in others is often an underdeveloped part of yourself. Reclaiming these projected qualities dramatically expands your capacity and authenticity.',
        evidence: 'Jungian psychology (positive shadow/golden shadow), projective identification theory.',
        timePerWeek: 0.5,
        roi: 'VERY HIGH',
        difficulty: 'Medium',
        affectsSystem: ['self-worth', 'potential', 'authenticity', 'admiration'],
        how: [
          '═══ IDENTIFY ═══',
          'List people you deeply admire.',
          'For each: What specific qualities do you admire most?',
          'Be honest: What do you secretly wish you had more of?',
          '',
          '═══ EXCAVATE ═══',
          'For each admired quality, ask:',
          '"Do I already express this in small ways?"',
          '"What stops me from developing this more?"',
          '"What am I afraid will happen if I own this quality?"',
          '',
          '═══ RECLAIM ═══',
          'Test: Take one small action expressing this quality.',
          'Notice: What happens? How do you feel?',
          'Integrate: "I give myself permission to be [quality]."',
          '',
          '═══ EXPERIMENTS ═══',
          'If you admire boldness: Do one bold thing',
          'If you admire creativity: Create something',
          'If you admire compassion: Act with compassion',
          'Notice: You already have it. You\'re just developing it.'
        ],
        customizationQuestion: 'Who is someone you deeply admire? What qualities do you most respect in them?'
      },
      {
        id: 'attachment-practice',
        name: 'Attachment Practice',
        description: 'Develop secure attachment patterns through focused relational practices tailored to your attachment style.',
        why: 'Attachment patterns formed in childhood run our relationships on autopilot. Consciously practicing new patterns rewires the neural circuits that underlie intimacy, trust, and interdependence.',
        evidence: 'Bowlby & Ainsworth attachment theory, Johnson (2008) Emotionally Focused Therapy, Levine & Heller (2010) Attachment-based interventions.',
        timePerWeek: 1,
        roi: 'VERY HIGH',
        difficulty: 'Medium-High',
        affectsSystem: ['relationships', 'nervous-system', 'emotional-regulation', 'intimacy'],
        how: [
          '═══ IDENTIFY YOUR STYLE ═══',
          'Secure: Comfortable with intimacy, can ask for what you need',
          'Anxious: Crave closeness, fear abandonment, may pursue/protest',
          'Avoidant: Uncomfortable with dependence, tend to withdraw',
          'Fearful: Desire closeness but fear it, ambivalent approach-avoidance',
          '',
          '═══ TARGETED PRACTICES ═══',
          'Anxious Attachment:',
          '  Practice: Ask for reassurance directly (not through protest)',
          '  Practice: Soothe yourself before seeking connection',
          '  Practice: Trust that you are worthy without constant contact',
          '',
          'Avoidant Attachment:',
          '  Practice: Stay present during conflict (resist withdrawal)',
          '  Practice: Share one vulnerable feeling per week',
          '  Practice: Say "I need you" to someone you trust',
          '',
          'All Styles:',
          '  Practice: Eye contact (15 seconds silent gazing with partner)',
          '  Practice: Ask "What do you need from me?" and listen',
          '  Practice: Say "I trust you" and notice the feeling',
          '',
          '═══ INTEGRATION ═══',
          'Attach to yourself first: Are you your own secure base?',
          'Then extend to chosen relationships.'
        ]
      },
```

#### 2e. Add practices to Spirit module (states-training, contemplative-inquiry, ultimate-concern)
**Location**: Line 1106 (end of spirit array, before shadow section)
**Insert before closing bracket**:

```typescript
      {
        id: 'states-training',
        name: 'States Training',
        description: 'Learn to voluntarily access and stabilize different consciousness states (flow, witness, equanimity, clarity).',
        why: 'States are temporary. Traits are stable. State training builds the neural pathways that make desired states more accessible and durable. Moving from state-dependent to trait-stable enlightened qualities.',
        evidence: 'Austin (2009) on state development, Hanson "Buddha\'s Brain" on trait building, Wilber (2000) on state-stage development.',
        timePerWeek: 1,
        roi: 'HIGH',
        difficulty: 'Medium-High',
        affectsSystem: ['consciousness', 'emotional-regulation', 'presence', 'clarity'],
        how: [
          '═══ STATE MAPPING ═══',
          'Identify states you want to stabilize:',
          '  Flow: Absorption in action',
          '  Witness: Observing thoughts without identification',
          '  Equanimity: Unshakeable peace amid change',
          '  Clarity: Lucid perception of reality',
          '  Love: Heart-centered connection',
          '',
          '═══ ACCESS METHODS ═══',
          'For Flow: Engage in optimal-challenge activities',
          'For Witness: Practice meditation, then watch life happen',
          'For Equanimity: Practice non-preference (warm/cool, loud/quiet)',
          'For Clarity: Use visualization, inquiry, or psychedelics (legal)',
          'For Love: Loving-kindness practice, then extend to all beings',
          '',
          '═══ STABILIZATION ═══',
          '1. Access the state through practice',
          '2. Notice: How does your body feel? Your thoughts?',
          '3. Anchor: Create a physical anchor (hand gesture, breath) in this state',
          '4. Repeat: Practice 5-10x until the anchor triggers the state',
          '5. Extend: Use the anchor in real life to return to the state',
          '',
          '═══ TRAIT BUILDING ═══',
          'Repeat the cycle until the state becomes more durable (a trait)',
          'You\'ve wired a new way of being.'
        ]
      },
      {
        id: 'contemplative-inquiry',
        name: 'Contemplative Inquiry',
        description: 'Use open-ended, sustained questioning to explore big questions: Who am I? What matters? Why do I exist?',
        why: 'Contemplative inquiry develops your capacity to hold paradox and mystery without rushing to answers. It deepens wisdom, reduces reactivity, and aligns you with what actually matters.',
        evidence: 'Baltes & Staudinger (2000) on wisdom, Underwood & Teresi (2002) Daily Spiritual Experience Scale.',
        timePerWeek: 1,
        roi: 'HIGH',
        difficulty: 'Medium',
        affectsSystem: ['meaning', 'values', 'presence', 'wisdom'],
        how: [
          '═══ CHOOSE A QUESTION ═══',
          'Start with one that genuinely puzzles you:',
          '"What is my true nature?"',
          '"What do I really want?"',
          '"Who will I become?"',
          '"What does love require of me?"',
          '',
          '═══ CONTEMPLATION PRACTICE ═══',
          '1. Settle (5 min): Meditate or ground yourself.',
          '2. Ask: Pose your question slowly, internally.',
          '3. Wait (10-15 min): Sit with it. Don\'t force an answer.',
          '4. Notice: What arises? Images, feelings, insights?',
          '5. Write: Journal whatever came, without editing.',
          '6. Return: Ask the same question next session.',
          '',
          '═══ DEEPENING ═══',
          'The same question will yield different answers over weeks/months.',
          'Each layer reveals deeper truth.',
          'You\'re not seeking THE answer, but fuller understanding.',
          '',
          '═══ INTEGRATION ═══',
          'Let the inquiry inform your daily choices.',
          'Notice where your life aligns with and diverges from your inquiry.'
        ]
      },
      {
        id: 'ultimate-concern',
        name: 'Ultimate Concern',
        description: 'Clarify your deepest values and what you\'re ultimately willing to sacrifice for—your existential commitments.',
        why: 'Most people drift through life without clarifying what they ultimately care about. Clarity about ultimate concern (Tillich) provides direction, reduces anxiety, and enables authentic choice.',
        evidence: 'Tillich (1951) on ultimate concern, Frankl logotherapy, Existential psychology (Yalom).',
        timePerWeek: 0.5,
        roi: 'VERY HIGH',
        difficulty: 'Medium-High',
        affectsSystem: ['meaning', 'authenticity', 'direction', 'values'],
        how: [
          '═══ EXCAVATE ═══',
          'Reflect on your life:',
          'What have you sacrificed time/money for?',
          'What would you die for?',
          'What breaks your heart when neglected?',
          'What brings you most alive?',
          '',
          '═══ NAME IT ═══',
          'Summarize your ultimate concern in 1-3 words:',
          '  (e.g., Truth, Connection, Creation, Healing, Beauty, Justice)',
          'Does it feel true? Does it resonate in your body?',
          '',
          '═══ TEST IT ═══',
          'For the next week, let this guide one decision per day.',
          'Does it feel aligned?',
          'Or does it feel forced?',
          'Refine as needed.',
          '',
          '═══ INTEGRATE ═══',
          'Build your life around this concern.',
          'Let it inform your practices, relationships, work, and ethics.',
          'This is your North Star.'
        ]
      },
```

#### 2f. Create Meta module array (if it doesn't exist) and add practice-designer
**Location**: After shadow section ends (around line 1380)
**Add new module or check if meta exists**:

Note: If a `meta:` array doesn't exist in the practices object, create it after shadow. Otherwise, add to existing meta array.

```typescript
    meta: [
      {
        id: 'practice-designer',
        name: 'Integral Practice Designer',
        description: 'Custom-design your integrated practice stack based on your goals, context, and developmental stage.',
        why: 'Off-the-shelf practices help, but personalized integration is transformative. This wizard generates your unique roadmap for Body, Mind, Spirit, and Shadow development.',
        evidence: 'Integral psychology (Wilber AQAL), personalization research, self-determination theory.',
        timePerWeek: 0,
        roi: 'VERY HIGH',
        difficulty: 'Low-Medium',
        affectsSystem: ['meta', 'integration', 'personalization', 'direction'],
        how: [
          '═══ ASSESSMENT ═══',
          'Clarify: What is your goal? What\'s your context?',
          'Assess: Where are you in each module (Body, Mind, Spirit, Shadow)?',
          'Prioritize: Which module needs most attention?',
          '',
          '═══ DESIGN ═══',
          'Generates recommendations considering:',
          '  - Your current practices and history',
          '  - Your available time',
          '  - Your developmental level',
          '  - Cross-modal connections (how do practices reinforce each other?)',
          '',
          '═══ SEQUENCE ═══',
          'Creates a phased plan:',
          '  Phase 1 (Weeks 1-4): Foundation building',
          '  Phase 2 (Weeks 5-12): Deepening and integration',
          '  Phase 3 (Weeks 13+): Stabilization and refinement',
          '',
          '═══ EXECUTE ═══',
          'Track your progress and adjust as you go.',
          'Return to the designer every 3 months to evolve your stack.'
        ]
      }
    ]
```

---

### Step 3: WizardRoutes.tsx - PENDING
Add lazy imports at top (after line 42):

```typescript
const GoldenShadowWizard = lazy(() => import('./wizards/GoldenShadowWizard.tsx'));
const StatesTrainingWizard = lazy(() => import('./wizards/StatesTrainingWizard.tsx'));
const AttachmentPracticeWizard = lazy(() => import('./wizards/AttachmentPracticeWizard.tsx'));
const ContemplativeInquiryWizard = lazy(() => import('./wizards/ContemplativeInquiryWizard.tsx'));
const MoralReasoningWizard = lazy(() => import('./wizards/MoralReasoningWizard.tsx'));
const InteroceptionWizard = lazy(() => import('./wizards/InteroceptionWizard.tsx'));
const UltimateConcernWizard = lazy(() => import('./wizards/UltimateConcernWizard.tsx'));
const IntegralPracticeDesignerWizard = lazy(() => import('./wizards/IntegralPracticeDesignerWizard.tsx'));
```

Add switch cases in the big switch statement (find the pattern and add):

```typescript
case 'golden-shadow':
  return (
    <GoldenShadowWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'states-training':
  return (
    <StatesTrainingWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'attachment-practice':
  return (
    <AttachmentPracticeWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'contemplative-inquiry':
  return (
    <ContemplativeInquiryWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'moral-reasoning':
  return (
    <MoralReasoningWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'interoception':
  return (
    <InteroceptionWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'ultimate-concern':
  return (
    <UltimateConcernWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
case 'practice-designer':
  return (
    <IntegralPracticeDesignerWizard
      onClose={() => navigateBack()}
      userId={userId}
    />
  );
```

---

### Step 4: services/aiService.ts - PENDING
Re-export all new AI functions. Add to the re-export section after line 78:

```typescript
// New wizard AI functions
export {
  // States Training
  generateStatePractice,
  analyzeStateReport,
  // Contemplative Inquiry
  generateInquiryReflection,
  // Golden Shadow
  extractGoldenQualities,
  analyzeGoldenResistance,
  generateExperiment,
  // Attachment Practice
  generateAttachmentPsychoeducation,
  analyzeRelationalMoment,
  // Moral Reasoning
  generateMoralDilemma,
  analyzeMoralReasoning,
  // Interoception
  generateInteroceptionExercise,
  analyzeInteroceptionReport,
  // Ultimate Concern
  probeUltimateConcern,
  analyzeUltimateConcern,
  // Practice Designer
  assessModuleBalance,
  generatePracticeDesign,
} from './aiService.original';
```

---

## Summary

- **Step 1**: COMPLETED - types.ts updated with 8 new mindToolType values
- **Step 2**: PENDING - constants.ts needs:
  - WIZARD_INSIGHT_POLICY.interactive array update (9 new entries)
  - 1 new body practice (interoception)
  - 1 new mind practice (moral-reasoning)
  - 2 new shadow practices (golden-shadow, attachment-practice)
  - 3 new spirit practices (states-training, contemplative-inquiry, ultimate-concern)
  - 1 new meta practice (practice-designer) or add to existing meta array

- **Step 3**: PENDING - WizardRoutes.tsx needs 8 lazy imports + 8 switch cases
- **Step 4**: PENDING - services/aiService.ts needs 14 new re-exports

All changes are documented above with exact locations and code templates ready to insert.
