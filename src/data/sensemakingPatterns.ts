/**
 * Sensemaking Patterns - Common stuck-points and recommended frameworks
 * Used in the Pattern Library section of Sensemaking Lab
 */

export interface SensemakingPattern {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  colorBg: string;
  colorBorder: string;
  recognitionCues: string[];
  exampleScenarios: {
    situation: string;
    whatItLooksLike: string;
  }[];
  recommendedFrameworks: {
    frameworkId: string;
    frameworkName: string;
    why: string;
    successRate: number;
  }[];
  relatedPatterns: string[];
  complexity: 'common' | 'intermediate' | 'advanced';
}

export const sensemakingPatterns: SensemakingPattern[] = [
  {
    id: 'binary-thinking',
    name: 'Stuck in Binary Thinking',
    description: 'You see only two options (stay/leave, yes/no) when more exist.',
    icon: 'PolarityScale',
    color: '#3b82f6',
    colorBg: 'rgba(59, 130, 246, 0.1)',
    colorBorder: 'rgba(59, 130, 246, 0.3)',
    complexity: 'common',
    recognitionCues: [
      'Using "either/or" language frequently',
      'Feeling torn between two extremes',
      'Others suggest options you hadn\'t considered',
    ],
    exampleScenarios: [
      {
        situation: 'Career decision',
        whatItLooksLike: '"I either stay in this job I hate or quit and risk everything."',
      },
    ],
    recommendedFrameworks: [
      {
        frameworkId: 'design-thinking',
        frameworkName: 'Design Thinking',
        why: 'Ideation generates multiple creative alternatives',
        successRate: 89,
      },
      {
        frameworkId: 'cynefin',
        frameworkName: 'Cynefin Framework',
        why: 'Helps identify if you\'re treating complex as simple',
        successRate: 85,
      },
    ],
    relatedPatterns: ['overwhelmed-by-complexity', 'cant-see-blind-spots'],
  },
  {
    id: 'cant-see-blind-spots',
    name: 'Can\'t See Blind Spots',
    description: 'You\'re unaware of critical perspectives invisible to you but obvious to others.',
    icon: 'ThirdEye',
    color: '#a855f7',
    colorBg: 'rgba(168, 85, 247, 0.1)',
    colorBorder: 'rgba(168, 85, 247, 0.3)',
    complexity: 'common',
    recognitionCues: [
      'Surprised by feedback that seems obvious in hindsight',
      'Others consistently see things you don\'t',
    ],
    exampleScenarios: [
      {
        situation: 'Leadership',
        whatItLooksLike: '"My team says I micromanage, but I\'m just being thorough."',
      },
    ],
    recommendedFrameworks: [
      {
        frameworkId: 'johari',
        frameworkName: 'Johari Window',
        why: 'Specifically designed to surface blind spots',
        successRate: 92,
      },
    ],
    relatedPatterns: ['binary-thinking', 'inner-conflict'],
  },
  {
    id: 'inner-conflict',
    name: 'Inner Conflict / Self-Sabotage',
    description: 'Different parts of you want different things, creating paralysis.',
    icon: 'UmbraFragment',
    color: '#ec4899',
    colorBg: 'rgba(236, 72, 153, 0.1)',
    colorBorder: 'rgba(236, 72, 153, 0.3)',
    complexity: 'intermediate',
    recognitionCues: [
      'Sabotaging your own goals',
      'Contradictory desires pulling you in different directions',
    ],
    exampleScenarios: [
      {
        situation: 'Career ambition',
        whatItLooksLike: '"I want to be CEO, but I keep missing deadlines."',
      },
    ],
    recommendedFrameworks: [
      {
        frameworkId: 'argyris',
        frameworkName: 'Double-Loop Learning',
        why: 'Reveals gaps between what you say and do',
        successRate: 88,
      },
    ],
    relatedPatterns: ['triggered-by-others', 'cant-see-blind-spots'],
  },
];

export function getPatternById(id: string): SensemakingPattern | undefined {
  return sensemakingPatterns.find((p) => p.id === id);
}

export function searchPatterns(query: string): SensemakingPattern[] {
  const q = query.toLowerCase();
  return sensemakingPatterns.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.recognitionCues.some((c) => c.toLowerCase().includes(q))
  );
}
