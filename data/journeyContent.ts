import { JourneyRegion } from '../types.ts';

export const journeyRegions: JourneyRegion[] = [
  {
    id: 'core',
    name: 'The Integral Map (AQAL)',
    emoji: '✦',
    description: 'The Operating System for Reality: All Quadrants, All Levels',
    cards: [
      {
        id: 'core-1',
        title: 'What is Integral Theory?',
        description: 'Integral Theory, developed by Ken Wilber, is a "Theory of Everything" that attempts to include as many perspectives as possible. It organizes reality into five specific elements: Quadrants, Levels, Lines, States, and Types. It is not just a philosophy, but a map for navigating your own growth across Body, Mind, and Spirit.',
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'core-2',
        title: 'The 4 Quadrants',
        description: 'Reality has four irreducible dimensions. Upper-Left (I) is subjective (thoughts, feelings). Upper-Right (It) is objective (brain, behavior). Lower-Left (We) is intersubjective (culture, shared meaning). Lower-Right (Its) is interobjective (systems, society). You cannot reduce one to another; you must include all four.',
        imageUrl: 'https://images.unsplash.com/photo-1503437313881-503a91226402?w=800&h=400&fit=crop',
        interactionType: 'drag-drop',
        interactionData: {
          question: 'Match the Quadrant to its Domain:',
          pairs: [
            { item: 'Upper-Left (I)', practice: 'Psychology / Introspection' },
            { item: 'Upper-Right (It)', practice: 'Biology / Behaviorism' },
            { item: 'Lower-Left (We)', practice: 'Culture / Relationships' },
            { item: 'Lower-Right (Its)', practice: 'Systems / Environment' },
          ],
        },
      },
      {
        id: 'core-3',
        title: 'Waking Up vs. Growing Up',
        description: '"Waking Up" refers to States of Consciousness (Gross, Subtle, Causal, Non-Dual). "Growing Up" refers to Structures of Consciousness (Egocentric, Ethnocentric, Worldcentric, Kosmocentric). You can be highly "Awake" (spiritually enlightened) but "Undeveloped" (morally immature). Integral Practice requires both.',
        imageUrl: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&h=400&fit=crop',
        interactionType: 'poll',
        interactionData: {
          question: 'Which path has been your primary focus?',
          options: ['Waking Up (Spiritual State)', 'Growing Up (Psychological Maturity)', 'Both', 'Neither'],
        },
      },
    ],
  },
  {
    id: 'mind',
    name: 'Growing Up (Structures)',
    emoji: '◇',
    description: 'The Evolution of Consciousness: From Egocentric to Kosmocentric',
    cards: [
      {
        id: 'mind-1',
        title: 'Levels of Development',
        description: 'Consciousness evolves in stages. We move from "Egocentric" (Red: Self-protective) to "Ethnocentric" (Amber: Traditional/Conformist) to "Worldcentric" (Orange: Rational/Achiever & Green: Pluralistic/Sensitive) to "Integral" (Teal/Turquoise: Holistic). Each stage transcends and includes the previous ones.',
        imageUrl: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'mind-2',
        title: 'Lines of Development',
        description: 'You are not just "one level." You have multiple "Lines of Development" (intelligences). You can be high in Cognition (smart), medium in Morals (kind), and low in Kinesthetics (clumsy). Integral Psychology tracks about a dozen lines, including Cognitive, Moral, Emotional, Interpersonal, and Aesthetic.',
        imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800&h=400&fit=crop',
        interactionType: 'reflection',
        interactionData: {
          prompt: 'Assess yourself: Which line is your strongest? Which is your weakest? (e.g., Cognitive vs. Emotional)',
        },
      },
      {
        id: 'mind-3',
        title: 'The Integral Leap',
        description: 'The move from "First Tier" (Red through Green) to "Second Tier" (Teal/Integral) is momentous. First Tier stages think their truth is the ONLY truth. Second Tier recognizes that ALL stages have partial truth and are necessary for the whole. This is the "Momentous Leap" Clare Graves described.',
        imageUrl: 'https://images.unsplash.com/photo-1426024120108-99cc76989c71?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
    ],
  },
  {
    id: 'spirit',
    name: 'Waking Up (States)',
    emoji: '✡',
    description: 'The Depth of Consciousness: From Gross to Non-Dual',
    cards: [
      {
        id: 'spirit-1',
        title: 'The 3 Faces of Spirit',
        description: 'Spirit can be experienced in 3 perspectives. 1st Person: The "I Am" or Witness (Self). 2nd Person: The "Thou" or Great Other (Deity/Devotion). 3rd Person: The "It" or Great Web of Life (Nature/Gaia). An Integral Spirituality honors all three.',
        imageUrl: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'spirit-2',
        title: 'The Major States',
        description: 'Meditation trains you to access natural states consciously. "Gross" (Waking state). "Subtle" (Dream/Visionary state). "Causal" (Deep Sleep/Formless Witness). "Non-Dual" (The union of Form and Emptiness).',
        imageUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=800&h=400&fit=crop',
        interactionType: 'quiz',
        quizQuestion: {
          question: 'The "Causal" state corresponds to which natural state?',
          options: [
            'Dreaming',
            'Deep Dreamless Sleep',
            'Waking Consciousness',
            'Hallucination',
          ],
          correct: 1,
        },
      },
      {
        id: 'spirit-3',
        title: 'The Wilber-Combs Lattice',
        description: 'This explains why "spiritual" people can be crazy. Your STATE (spiritual experience) is interpreted by your STAGE (psychological maturity). If an Ethnocentric (Amber) person has a Non-Dual experience, they might think "My God is the only God." If a Worldcentric (Orange) person has it, they might see it as "Universal Energy." ',
        imageUrl: 'https://images.unsplash.com/photo-1447452001602-7090c7ab2db3?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
    ],
  },
  {
    id: 'shadow',
    name: 'Cleaning Up (Shadow)',
    emoji: '◆',
    description: 'Reowning the Disowned Self',
    cards: [
      {
        id: 'shadow-1',
        title: 'The 3-2-1 Process',
        description: 'Shadow is "I" turned into "It." To reclaim it, we reverse the process. 3: Face "It" (the person/quality triggered). 2: Talk to "You" (dialogue with the part). 1: Be "I" (identify as the part). This re-integrates the projection.',
        imageUrl: 'https://images.unsplash.com/photo-1523821741446-edb2b68bb7a0?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'shadow-2',
        title: 'Projection',
        description: 'Freud\'s insight: "You spot it, you got it." If you have a disproportionate emotional reaction (positive or negative) to someone, it is likely a Shadow Projection. You are seeing a disowned part of yourself in them.',
        imageUrl: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?w=800&h=400&fit=crop',
        interactionType: 'reflection',
        interactionData: {
          prompt: 'Identify a strong trigger. Is it a "Golden Shadow" (positive quality you deny in yourself) or a "Dark Shadow" (negative quality you deny)?',
        },
      },
      {
        id: 'shadow-3',
        title: 'The 1-10-100 Rule',
        description: 'Every Shadow starts as a 1-lb weight (a minor impulse). If ignored, it becomes a 10-lb weight (a neurotic symptom). If repressed, it becomes a 100-lb monster (fate/acting out). Shadow work catches it at 1 or 10.',
        imageUrl: 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
    ],
  },
  {
    id: 'body',
    name: 'Showing Up (Body)',
    emoji: '◈',
    description: 'Gross, Subtle, and Causal Bodies',
    cards: [
      {
        id: 'body-1',
        title: 'The Three Bodies',
        description: 'You have three bodies corresponding to the three states. 1. Gross Body (Physical/Chemical). 2. Subtle Body (Energy/Prana/Chi/Chakras). 3. Causal Body (The stillness of the Very Subtle). Integral Body practice addresses all three.',
        imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'body-2',
        title: 'Trauma & The Body',
        description: '"The Body Keeps the Score" (Van der Kolk). Shadow material is often stored as somatic tension in the Gross Body and blockages in the Subtle Body. Cognitive work alone cannot release this; somatic practices (yoga, breathwork, shaking) are required.',
        imageUrl: 'https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'body-3',
        title: 'The Physical Module',
        description: 'The foundation of all higher growth is physical vitality. Diet, weightlifting, aerobic capacity, and sleep are not "less spiritual"—they are the platform upon which your consciousness sits.',
        imageUrl: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&h=400&fit=crop',
        interactionType: 'quiz',
        quizQuestion: {
          question: 'Which body corresponds to "Energy/Prana"?',
          options: [
            'Gross Body',
            'Subtle Body',
            'Causal Body',
            'Mental Body',
          ],
          correct: 1,
        },
      },
    ],
  },
  {
    id: 'integral',
    name: 'Integral Life Practice',
    emoji: '⬡',
    description: 'Putting It All Together',
    cards: [
      {
        id: 'integral-1',
        title: 'The 4 Core Modules',
        description: 'A balanced ILP requires simultaneous cross-training in Body, Mind, Spirit, and Shadow. If you only meditate (Spirit) but ignore Shadow, you become a "spiritual bypasser." If you only study (Mind) but ignore Body, you become a "brain on a stick." ',
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=400&fit=crop',
        interactionType: 'drag-drop',
        interactionData: {
          question: 'Match the Module to the Goal:',
          pairs: [
            { item: 'Body', practice: 'Vitality / Energy' },
            { item: 'Mind', practice: 'Perspective / Clarity' },
            { item: 'Spirit', practice: 'Awakening / Meaning' },
            { item: 'Shadow', practice: 'Integration / Wholeness' },
          ],
        },
      },
      {
        id: 'integral-2',
        title: 'The 1-Minute Module',
        description: 'Wilber emphasizes that "the best practice is the one you do." You don\'t need 2 hours a day. You can do a "1-Minute Module" where you do 1 min of yoga (Body), 1 min of journaling (Mind/Shadow), and 1 min of meditation (Spirit). Consistency beats intensity.',
        imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
      {
        id: 'integral-3',
        title: 'Integral Ethics',
        description: 'Integral Ethics is "Worldcentric" or "Kosmocentric." It asks: "What creates the greatest depth for the greatest span?" It moves beyond "What is good for me?" (Egocentric) or "What is good for my tribe?" (Ethnocentric) to "What serves the evolution of consciousness itself?" ',
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
        interactionType: 'text',
      },
    ],
  },
];

export const journeyBadges = {
  'core-complete': {
    name: 'Integral Cartographer',
    description: 'You understand the AQAL map',
    emoji: '✦',
  },
  'mind-complete': {
    name: 'Second Tier Thinker',
    description: 'You explore structures of consciousness',
    emoji: '◇',
  },
  'spirit-complete': {
    name: 'State Surfer',
    description: 'You explore the depths of waking up',
    emoji: '✡',
  },
  'shadow-complete': {
    name: 'Shadow Worker',
    description: 'You are cleaning up the basement',
    emoji: '◆',
  },
  'body-complete': {
    name: 'Embodied Practitioner',
    description: 'You are showing up in the world',
    emoji: '◈',
  },
  'integral-complete': {
    name: 'Integral Practitioner',
    description: 'You are weaving it all together',
    emoji: '⬡',
  },
};