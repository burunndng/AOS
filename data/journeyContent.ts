import { JourneyRegion } from '../types.ts';

export const journeyRegions: JourneyRegion[] = [
  {
    id: 'core',
    name: 'The Core Map',
    emoji: '✦',
    description: 'Learn the minimum vocabulary of Integral Theory (AQAL) to navigate reality without blind spots.',
    cards: [
      {
        id: 'core-aqal',
        title: 'What is "Integral"?',
        keyIdea: 'Integral is a framework for organizing perspectives, not a belief system.',
        explain: [
          'Reality is too complex for one viewpoint. "Integral" attempts to include ALL valid perspectives.',
          'It uses the AQAL map: All Quadrants, All Levels, All Lines, All States, All Types.',
          'The goal is not to be "right," but to be "comprehensive"—ensuring you don\'t ignore Inner, Outer, Individual, or Collective dimensions.',
        ],
        example:
          'To treat anxiety, you might need: Mindfulness (Inner), Exercise (Outer), Supportive Friends (Culture), and Financial Stability (Systems). Integral includes all four.',
        tryIt:
          'Think of a problem you are stuck on. Ask: "Am I only looking at this from one angle (e.g., just my feelings, or just the facts)?"',
        check: {
          question: 'The primary goal of the Integral framework is to...', 
          answers: [
            'Prove that spirituality is better than science',
            'Include multiple valid perspectives without reducing them to each other',
            'Eliminate negative emotions',
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'core-quadrants',
        title: 'The 4 Quadrants',
        keyIdea: 'You cannot reduce Subjective experience (Left Hand) to Objective facts (Right Hand), or vice versa.',
        explain: [
          'Upper-Left (I): Your inner thoughts, feelings, and intentions.',
          'Upper-Right (It): Your brain states, behavior, and body.',
          'Lower-Left (We): Culture, shared values, and relationships.',
          'Lower-Right (Its): Systems, laws, economy, and environment.',
        ],
        example:
          'A thought (UL) correlates with a brain firing (UR), but the *experience* of the thought is not the same as the *observation* of the neuron.',
        tryIt:
          'Look at your hand. See it as an object (UR). Now feel the aliveness inside it (UL). Notice the shift in perspective.',
        check: {
          question: 'If you try to explain "Love" purely by measuring hormones, you are reducing...', 
          answers: [
            'Upper-Left (Subjective) to Upper-Right (Objective)',
            'Upper-Right (Objective) to Lower-Left (Cultural)',
            'Lower-Right (Systems) to Upper-Left (Subjective)',
          ],
          correctIndex: 0,
        },
      },
      {
        id: 'core-pretrans',
        title: 'The Pre/Trans Fallacy',
        keyIdea: 'Do not confuse "Childish" (Pre-rational) with "Spiritual" (Trans-rational) just because both are non-rational.',
        explain: [
          'Development moves from Pre-Rational (instinct/impulse) → Rational (logic/rules) → Trans-Rational (integration/flow).',
          'The Fallacy: Confusing Pre and Trans because neither is Rational.',
          'Reductionism: Dismissing spiritual insight (Trans) as mere fantasy (Pre).',
          'Elevationism: Elevating childish impulses (Pre) as "divine spontaneity" (Trans).',
        ],
        example:
          'A toddler has no boundaries (Pre). A zen master has fluid boundaries (Trans). They look similar, but the Zen master includes rationality; the toddler lacks it.',
        tryIt:
          'Check yourself: Are you avoiding logic because you are "above it" (Trans) or because it is hard/uncomfortable (Pre)?',
        check: {
          question: 'The "Pre/Trans Fallacy" warns us against...', 
          answers: [
            'Ever using logic',
            'Confusing regression (going back) with transcendence (going beyond)',
            'Believing in stages of development',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'mind',
    name: 'Mind & Development',
    emoji: '◇',
    description: 'Understanding "Growing Up": How structures of consciousness evolve.',
    cards: [
      {
        id: 'mind-levels',
        title: 'Levels (Structures) of Consciousness',
        keyIdea: 'We grow through stages of widening identity: Egocentric → Ethnocentric → Worldcentric → Kosmocentric.',
        explain: [
          'Egocentric (Red): "Me." My needs, my survival. Good for immediate safety.',
          'Ethnocentric (Amber): "Us." My tribe, my religion, my nation. Good for belonging and order.',
          'Worldcentric (Orange/Green): "All of Us." Universal rights, rationality, global sensitivity.',
          'Integral (Teal): "The Whole System." Seeing the value of all previous stages.',
        ],
        example:
          'Moral growth: Not hurting someone because "I\'ll get caught" (Ego) vs "It\'s against the law" (Ethno) vs "It violates their rights" (World).',
        tryIt:
          'Identify a conflict. Can you see the "Egocentric" drive? The "Ethnocentric" loyalty? The "Worldcentric" principle?',
        check: {
          question: 'Higher levels of development are defined by...', 
          answers: [
            'Being smarter and richer',
            'A wider circle of care and compassion',
            'Rejecting all rules',
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'mind-lines',
        title: 'Lines (Multiple Intelligences)',
        keyIdea: 'You can be highly developed in one area (Cognitive) and poorly developed in another (Emotional).',
        explain: [
          'Growth is uneven. We have different "Lines" of development: Cognitive, Moral, Emotional, Kinesthetic, Spiritual, etc.',
          'Being a genius (High Cognitive) does not mean you are kind (High Moral).',
          'Spiritual teachers can have high Spiritual lines but low Psychosexual lines (leading to scandals).',
        ],
        example:
          'Think of a brilliant scientist who throws tantrums like a toddler. High Cognitive Line, Low Emotional Line.',
        tryIt:
          'Honest audit: Which is your strongest line? Which is your weakest (the "lagging" line)?',
        check: {
          question: 'The concept of "Lines" explains why...', 
          answers: [
            'Everyone is equal in every way',
            'Experts in one field can be immature in others',
            'Development is linear and predictable',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'body',
    name: 'Body & Energy',
    emoji: '◈',
    description: 'Integral Somatics: The 3 Bodies (Gross, Subtle, Causal).',
    cards: [
      {
        id: 'body-3bodies',
        title: 'The 3 Bodies',
        keyIdea: 'You have a physical body, an energy body, and a spacious body.',
        explain: [
          'Gross Body: Flesh, bone, chemicals. Needs food, weights, cardio.',
          'Subtle Body: Energy, emotion, breath (Prana/Chi). Needs breathwork, tai chi, visualization.',
          'Causal Body: The sense of infinite openness/stillness. Needs deep rest and silence.',
        ],
        example:
          'A workout might train the Gross Body. Feeling the "buzz" after is the Subtle Body. The deep stillness in Savasana is the Causal Body.',
        tryIt:
          'Take one deep breath. Feel the air (Gross). Feel the energy/tingle (Subtle). Feel the space around it (Causal).',
        check: {
          question: 'Which practice primarily targets the Subtle Body?', 
          answers: [
            'Heavy Weightlifting',
            'Pranayama / Breathwork',
            'Deep Dreamless Sleep',
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'body-trauma',
        title: 'The Body Keeps the Score',
        keyIdea: 'You cannot think your way out of somatic patterns; you must feel them out.',
        explain: [
          'Trauma and shadow are often stored as tension in the Gross body or blockages in the Subtle body.',
          'Cognitive insight (Mind) is often not enough to release physical holding.',
          'Integral Practice requires "descending" into the body, not just "ascending" into spirit.',
        ],
        example:
          'You understand *why* you are anxious (Mind), but your chest is still tight. You need a somatic intervention (shaking, breathing).',
        tryIt:
          'Scan your body. Find one tight spot. Don\'t analyze it. Just breathe into it and let it be.',
        check: {
          question: 'Why is cognitive therapy sometimes insufficient for trauma?', 
          answers: [
            'It isn\'t; cognitive therapy fixes everything',
            'Trauma is often stored somatically/energetically, below the level of thought',
            'Because the therapist isn\'t smart enough',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'spirit',
    name: 'Spirit & States',
    emoji: '✡',
    description: 'Understanding "Waking Up": States vs. Stages.',
    cards: [
      {
        id: 'spirit-states',
        title: 'States are Temporary, Stages are Permanent',
        keyIdea: 'A spiritual experience (State) is not the same as spiritual maturity (Stage).',
        explain: [
          'States (Peak experiences, flow, bliss) come and go. They are "free" glimpses.',
          'Stages (Traits) are earned. They are your permanent baseline of functioning.',
          'The goal of practice is to turn States into Traits (permanent realization).',
        ],
        example:
          'Anyone can have a oneness experience on psychedelics (State). It takes years of practice to live from oneness while doing taxes (Stage).',
        tryIt:
          'Recall a peak experience. Did it last? Did it change you permanently? (Honest assessment).',
        check: {
          question: 'The Wilber-Combs Lattice teaches us that...', 
          answers: [
            'A person at a low developmental stage can still have a high spiritual state experience',
            'Spiritual states are impossible for modern people',
            'States always lead immediately to higher stages',
          ],
          correctIndex: 0,
        },
      },
      {
        id: 'spirit-3faces',
        title: 'The 3 Faces of Spirit',
        keyIdea: 'Spirit can be related to as "I", "Thou", or "It".',
        explain: [
          '1st Person (I): The Self, the Witness, Pure Awareness. (Buddhism/Vedanta).',
          '2nd Person (Thou): The Great Other, God, Beloved. (Theistic/Devotional).',
          '3rd Person (It): The Web of Life, Nature, The Great Mystery. (Nature Mysticism/Science).',
          'Integral Spirituality honors all three.',
        ],
        example:
          'Meditation cultivates "I". Prayer cultivates "Thou". Nature walks cultivate "It".',
        tryIt:
          'Which face of Spirit is most natural for you? Try spending 1 minute engaging the *least* familiar one.',
        check: {
          question: 'A devotional prayer practice is primarily engaging which "Face" of Spirit?', 
          answers: [
            '1st Person (I)',
            '2nd Person (Thou)',
            '3rd Person (It)',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'shadow',
    name: 'Shadow & Cleanup',
    emoji: '◆',
    description: 'Reowning the Disowned Self: "You spot it, you got it."',
    cards: [
      {
        id: 'shadow-proj',
        title: 'Projection: The Mirror',
        keyIdea: 'Strong emotional reactions to others usually point to your own disowned qualities.',
        explain: [
          'We repress qualities we judge as "bad" (or too good) in ourselves.',
          'We then "project" them onto others and react to them "out there.".',
          'If you are *disproportionately* irritated by arrogance, check your own repressed arrogance.',
        ],
        example:
          'You hate "needy" people. Likely, you have a "needy inner child" you are refusing to acknowledge.',
        tryIt:
          'Think of someone who triggers you. Name the quality. Now ask: "Where does this quality live in me?"',
        check: {
          question: 'Shadow work is primarily about...', 
          answers: [
            'Fixing other people',
            'Reclaiming parts of yourself that you have disowned/projected',
            'Becoming a perfect person with no flaws',
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'shadow-321',
        title: 'The 3-2-1 Process',
        keyIdea: 'Move from "It" (Projection) to "You" (Relationship) to "I" (Ownership).',
        explain: [
          '3rd Person (It): Talk *about* the trigger. "He is so angry.".',
          '2nd Person (You): Talk *to* the trigger (in imagination). "Why are you angry? What do you want?"',
          '1st Person (I): Be the trigger. "I am angry. I want respect.".',
        ],
        example:
          'By becoming the "anger," you re-own the energy. It stops being a monster "out there" and becomes a power "in here.".',
        tryIt:
          'Pick a minor trigger. Do 3-2-1 quickly: Describe it, Talk to it, Be it.',
        check: {
          question: 'The goal of the 3-2-1 process is to...', 
          answers: [
            'Get rid of the negative emotion',
            'Integrate the disowned perspective back into your first-person ("I") awareness',
            'Analyze the other person\'s psychology',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'integral',
    name: 'Integration',
    emoji: '⬡',
    description: 'Designing your Integral Life Practice.',
    cards: [
      {
        id: 'integral-goldstar',
        title: 'Gold Star Practices',
        keyIdea: 'Practice efficiently by hitting multiple modules at once.',
        explain: [
          'We are busy. We don\'t have time for 4 hours of separate practices.',
          'A "Gold Star" practice engages Body, Mind, and Spirit simultaneously.',
          'Examples: Yoga (Body + Spirit), Shadow Journaling (Mind + Shadow), Community Service (Love + Action).',
        ],
        example:
          'Weightlifting with mindfulness (Body + Spirit). Reading deep philosophy with a friend (Mind + Relationship).',
        tryIt:
          'Look at your favorite hobby. How could you tweak it to include one more module (e.g., add mindfulness to your walk)?',
        check: {
          question: 'The best ILP is...', 
          answers: [
            'The one that takes the most time',
            'The one you actually do, which combines modules for efficiency',
            'Only meditation',
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'integral-ethics',
        title: 'Integral Ethics',
        keyIdea: 'Integral ethics seeks the "Greatest Depth for the Greatest Span.".',
        explain: [
          'It is not just "majority rules" (Span). It is not just "elite wisdom" (Depth).',
          'We want to protect the biosphere (Span) to allow for the evolution of consciousness (Depth).',
          'We include the rights of all humans (Worldcentric) while honoring the unique value of each stage.',
        ],
        example:
          'Protecting the rainforest isn\'t just about trees; it\'s about maintaining the web of life that supports higher consciousness.',
        tryIt:
          'Consider a choice you face. Does it serve just you? Just your tribe? Or the wider health of the whole system?',
        check: {
          question: 'Integral Ethics attempts to balance...', 
          answers: [
            'Money and Power',
            'Depth (Quality of Consciousness) and Span (Number of Beings)',
            'Past and Future',
          ],
          correctIndex: 1,
        },
      },
    ],
  },
];

export const journeyBadges = {
  'core-complete': {
    name: 'Cartographer',
    description: 'You understand the Integral Map (AQAL).',
    emoji: '✦',
  },
  'mind-complete': {
    name: 'Visionary',
    description: 'You see the stages of development.',
    emoji: '◇',
  },
  'body-complete': {
    name: 'Embodied',
    description: 'You are inhabiting all three bodies.',
    emoji: '◈',
  },
  'spirit-complete': {
    name: 'Awakener',
    description: 'You distinguish States from Stages.',
    emoji: '✡',
  },
  'shadow-complete': {
    name: 'Integrator',
    description: 'You own your projections.',
    emoji: '◆',
  },
  'integral-complete': {
    name: 'Weaver',
    description: 'You are knitting it all together.',
    emoji: '⬡',
  },
};
