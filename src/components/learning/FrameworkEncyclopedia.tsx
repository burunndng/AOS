import React, { useState, useEffect, useMemo } from 'react';
import {
  Book,
  Search,
  X,
  Star,
  GitCompare,
  Grid3x3,
  List,
  ChevronRight,
  Lightbulb,
  Filter,
  ArrowUpDown,
  BookmarkPlus,
  BookmarkCheck,
  StickyNote,
  Network,
  Sparkles,
  Target,
  Brain,
  Compass,
  Repeat,
  Eye,
  Users,
  Zap,
  TrendingUp,
  MessageCircle,
} from 'lucide-react';
import { colors, spacing } from '../../../design-tokens';

// Accent colors for additional frameworks
const accentColors = {
  cyan: '#06b6d4',
  purple: '#a855f7',
  green: '#22c55e',
  yellow: '#eab308',
  orange: '#f97316',
  blue: '#3b82f6',
  pink: '#ec4899',
  red: '#ef4444',
};

type Framework = {
  id: string;
  name: string;
  author: string;
  year?: number;
  color: string;
  colorBg: string;
  colorBorder: string;
  tagline: string;
  coreIdea: string;
  complexity: 'beginner' | 'intermediate' | 'advanced';
  categories: string[];
  whenToUse: string[];
  keyConcepts: {
    term: string;
    definition: string;
  }[];
  examples: string[];
  relatedFrameworks: string[];
  diagram?: () => React.ReactNode;
};

type ViewMode = 'grid' | 'list';
type SortMode = 'alphabetical' | 'complexity' | 'year' | 'popularity';

const frameworks: Framework[] = [
  {
    id: 'weick',
    name: "Weick's Sensemaking Theory",
    author: 'Karl Weick',
    year: 1995,
    color: colors.modules.mind.text,
    colorBg: colors.modules.mind.bg,
    colorBorder: colors.modules.mind.border,
    complexity: 'advanced',
    categories: ['Cognition', 'Organizational', 'Decision-Making'],
    tagline: 'How we create meaning from ambiguity',
    coreIdea:
      'Sensemaking is the ongoing process through which people work to understand surprising, ambiguous, or confusing events. We create plausible stories that allow us to act, then test those stories against reality.',
    whenToUse: [
      'Facing unexpected disruptions or crises',
      'Navigating ambiguous situations with no clear answer',
      'Making sense of conflicting information',
      'Understanding organizational change or failure',
    ],
    keyConcepts: [
      {
        term: 'Retrospective',
        definition: 'We make sense of what has already happened, not what will happen',
      },
      {
        term: 'Plausibility over Accuracy',
        definition: 'We need a "good enough" story to act, not the perfect explanation',
      },
      {
        term: 'Enacted Environment',
        definition: 'Our actions shape the reality we then try to understand',
      },
      {
        term: 'Social Process',
        definition: 'Meaning is created through conversation and shared understanding',
      },
    ],
    examples: [
      'A team debriefing after a failed product launch to understand what went wrong',
      'Making sense of a sudden health diagnosis by talking to doctors and patients',
      'Understanding why a relationship ended through journaling and reflection',
    ],
    relatedFrameworks: ['argyris', 'schon', 'kolb'],
    diagram: () => (
      <svg viewBox="0 0 300 200" style={{ width: '100%', height: 'auto' }}>
        <circle cx="150" cy="100" r="70" fill={colors.modules.mind.bg} stroke={colors.modules.mind.border} strokeWidth="2" />
        <text x="150" y="80" textAnchor="middle" fill={colors.modules.mind.text} fontSize="12" fontWeight="600">
          Ambiguous
        </text>
        <text x="150" y="95" textAnchor="middle" fill={colors.modules.mind.text} fontSize="12" fontWeight="600">
          Event
        </text>
        <path d="M 220 100 L 260 100" stroke={colors.modules.mind.text} strokeWidth="2" markerEnd="url(#arrowMind)" />
        <circle cx="280" cy="100" r="15" fill={colors.modules.mind.border} />
        <text x="280" y="105" textAnchor="middle" fill={colors.neutral[100]} fontSize="10">
          Act
        </text>
        <path d="M 280 85 Q 300 50 150 30" stroke={colors.modules.mind.text} strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrowMind)" />
        <text x="240" y="50" fill={colors.neutral[400]} fontSize="10">
          Retrospect
        </text>
        <defs>
          <marker id="arrowMind" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={colors.modules.mind.text} />
          </marker>
        </defs>
      </svg>
    ),
  },
  {
    id: 'cynefin',
    name: 'Cynefin Framework',
    author: 'Dave Snowden',
    year: 1999,
    color: colors.modules.spirit.text,
    colorBg: colors.modules.spirit.bg,
    colorBorder: colors.modules.spirit.border,
    complexity: 'intermediate',
    categories: ['Decision-Making', 'Complexity', 'Leadership'],
    tagline: 'Matching your response to the type of problem',
    coreIdea:
      'Not all problems are the same. Cynefin distinguishes five domains (Clear, Complicated, Complex, Chaotic, Confused) to help you choose the right approach: best practices, expert analysis, experimentation, or rapid action.',
    whenToUse: [
      'Choosing a decision-making strategy',
      'Avoiding "best practice" thinking in novel situations',
      'Leading through crisis or uncertainty',
      'Matching tools to problem complexity',
    ],
    keyConcepts: [
      {
        term: 'Clear (Obvious)',
        definition: 'Known cause-effect. Use best practices. Sense → Categorize → Respond.',
      },
      {
        term: 'Complicated',
        definition: 'Knowable cause-effect. Use expert analysis. Sense → Analyze → Respond.',
      },
      {
        term: 'Complex',
        definition: 'Emergent patterns. Experiment and adapt. Probe → Sense → Respond.',
      },
      {
        term: 'Chaotic',
        definition: 'No patterns. Act fast to stabilize. Act → Sense → Respond.',
      },
    ],
    examples: [
      'Fixing a broken website (Clear) vs designing a new product (Complex)',
      'Following a recipe (Clear) vs creating a new dish (Complex)',
      'Responding to a fire alarm (Chaotic) vs planning a career change (Complicated/Complex)',
    ],
    relatedFrameworks: ['weick', 'ooda', 'design-thinking'],
    diagram: () => (
      <svg viewBox="0 0 300 200" style={{ width: '100%', height: 'auto' }}>
        <rect x="20" y="20" width="130" height="80" fill={colors.modules.spirit.bg} stroke={colors.modules.spirit.border} strokeWidth="2" />
        <text x="85" y="50" textAnchor="middle" fill={colors.modules.spirit.text} fontSize="11" fontWeight="600">
          Complex
        </text>
        <text x="85" y="65" textAnchor="middle" fill={colors.neutral[400]} fontSize="9">
          Probe-Sense
        </text>
        <rect x="150" y="20" width="130" height="80" fill={colors.modules.spirit.bg} stroke={colors.modules.spirit.border} strokeWidth="2" />
        <text x="215" y="50" textAnchor="middle" fill={colors.modules.spirit.text} fontSize="11" fontWeight="600">
          Complicated
        </text>
        <text x="215" y="65" textAnchor="middle" fill={colors.neutral[400]} fontSize="9">
          Sense-Analyze
        </text>
        <rect x="20" y="100" width="130" height="80" fill={colors.modules.spirit.bg} stroke={colors.modules.spirit.border} strokeWidth="2" />
        <text x="85" y="130" textAnchor="middle" fill={colors.modules.spirit.text} fontSize="11" fontWeight="600">
          Chaotic
        </text>
        <text x="85" y="145" textAnchor="middle" fill={colors.neutral[400]} fontSize="9">
          Act-Sense
        </text>
        <rect x="150" y="100" width="130" height="80" fill={colors.modules.spirit.bg} stroke={colors.modules.spirit.border} strokeWidth="2" />
        <text x="215" y="130" textAnchor="middle" fill={colors.modules.spirit.text} fontSize="11" fontWeight="600">
          Clear
        </text>
        <text x="215" y="145" textAnchor="middle" fill={colors.neutral[400]} fontSize="9">
          Sense-Categorize
        </text>
      </svg>
    ),
  },
  {
    id: 'argyris',
    name: 'Double-Loop Learning',
    author: 'Chris Argyris',
    year: 1977,
    color: colors.modules.shadow.text,
    colorBg: colors.modules.shadow.bg,
    colorBorder: colors.modules.shadow.border,
    complexity: 'intermediate',
    categories: ['Learning', 'Reflection', 'Growth'],
    tagline: 'Learning to question your assumptions',
    coreIdea:
      'Single-loop learning fixes errors without questioning underlying beliefs. Double-loop learning questions the goals, values, and mental models that led to the error. Triple-loop learning questions how we learn.',
    whenToUse: [
      'Stuck in repeating patterns despite trying solutions',
      'Fixing symptoms but not root causes',
      'Organizational culture preventing change',
      'Personal growth plateaus',
    ],
    keyConcepts: [
      {
        term: 'Single-Loop',
        definition: 'Detect and correct errors within existing rules (like a thermostat)',
      },
      {
        term: 'Double-Loop',
        definition: 'Question the rules themselves and change governing variables',
      },
      {
        term: 'Espoused Theory',
        definition: 'What we say we believe and do',
      },
      {
        term: 'Theory-in-Use',
        definition: 'What we actually believe and do (often different from espoused)',
      },
    ],
    examples: [
      'Single-loop: "I need to study harder." Double-loop: "Is memorization the right strategy?"',
      'Single-loop: "We need better marketing." Double-loop: "Is this the right product for this market?"',
      'Single-loop: "I need to communicate better." Double-loop: "Am I trying to control instead of collaborate?"',
    ],
    relatedFrameworks: ['schon', 'kolb', 'ladder-inference'],
    diagram: () => (
      <svg viewBox="0 0 300 150" style={{ width: '100%', height: 'auto' }}>
        <rect x="20" y="40" width="80" height="30" rx="4" fill={colors.modules.shadow.bg} stroke={colors.modules.shadow.border} strokeWidth="2" />
        <text x="60" y="60" textAnchor="middle" fill={colors.modules.shadow.text} fontSize="10">
          Action
        </text>
        <path d="M 100 55 L 140 55" stroke={colors.modules.shadow.text} strokeWidth="2" markerEnd="url(#arrowShadow)" />
        <rect x="140" y="40" width="80" height="30" rx="4" fill={colors.modules.shadow.bg} stroke={colors.modules.shadow.border} strokeWidth="2" />
        <text x="180" y="60" textAnchor="middle" fill={colors.modules.shadow.text} fontSize="10">
          Result
        </text>
        <path d="M 180 70 Q 180 100 60 100 Q 60 80 60 70" stroke={accentColors.purple} strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#arrowPurple)" />
        <text x="120" y="115" textAnchor="middle" fill={accentColors.purple} fontSize="9">
          Single Loop
        </text>
        <path d="M 220 55 Q 280 55 280 20 Q 280 10 100 10 Q 20 10 20 30" stroke={accentColors.cyan} strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#arrowCyan)" />
        <text x="150" y="8" textAnchor="middle" fill={accentColors.cyan} fontSize="9">
          Double Loop (Question Goals)
        </text>
        <defs>
          <marker id="arrowShadow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={colors.modules.shadow.text} />
          </marker>
          <marker id="arrowPurple" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={accentColors.purple} />
          </marker>
          <marker id="arrowCyan" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={accentColors.cyan} />
          </marker>
        </defs>
      </svg>
    ),
  },
  {
    id: 'schon',
    name: 'Reflective Practice',
    author: 'Donald Schön',
    year: 1983,
    color: colors.modules.body.text,
    colorBg: colors.modules.body.bg,
    colorBorder: colors.modules.body.border,
    complexity: 'beginner',
    categories: ['Learning', 'Reflection', 'Expertise'],
    tagline: 'Learning from experience in real-time',
    coreIdea:
      'Professionals learn not just from theory but from reflecting on their practice. Reflection-in-action happens during the work; reflection-on-action happens after. Both turn experience into expertise.',
    whenToUse: [
      'Developing expertise in a skill or craft',
      'Learning from mistakes and successes',
      'Navigating unique situations without clear rules',
      'Teaching others how to learn from experience',
    ],
    keyConcepts: [
      {
        term: 'Reflection-in-Action',
        definition: 'Thinking on your feet while doing the work (improvisation)',
      },
      {
        term: 'Reflection-on-Action',
        definition: 'Thinking back on what you did to learn for next time',
      },
      {
        term: 'Knowing-in-Action',
        definition: 'Tacit knowledge embedded in skillful practice (hard to articulate)',
      },
      {
        term: 'Surprise as Trigger',
        definition: 'Unexpected results prompt reflection and learning',
      },
    ],
    examples: [
      "A therapist noticing mid-session that a technique isn't working and pivoting",
      'A chef tasting a dish and adjusting seasoning in real-time',
      "Journaling after a difficult conversation to understand what worked and what didn't",
    ],
    relatedFrameworks: ['argyris', 'kolb', 'weick'],
    diagram: () => (
      <svg viewBox="0 0 300 180" style={{ width: '100%', height: 'auto' }}>
        <circle cx="150" cy="90" r="60" fill={colors.modules.body.bg} stroke={colors.modules.body.border} strokeWidth="2" />
        <text x="150" y="85" textAnchor="middle" fill={colors.modules.body.text} fontSize="11" fontWeight="600">
          Practice
        </text>
        <text x="150" y="100" textAnchor="middle" fill={colors.modules.body.text} fontSize="9">
          (Doing)
        </text>
        <path d="M 150 30 Q 100 10 50 30" stroke={accentColors.orange} strokeWidth="2" strokeDasharray="4,2" />
        <text x="100" y="15" textAnchor="middle" fill={accentColors.orange} fontSize="9" fontWeight="600">
          Reflection-ON
        </text>
        <path d="M 210 90 L 250 90" stroke={accentColors.green} strokeWidth="2" strokeDasharray="4,2" />
        <text x="270" y="85" fill={accentColors.green} fontSize="9" fontWeight="600">
          Reflection-IN
        </text>
        <text x="270" y="98" fill={accentColors.green} fontSize="8">
          (real-time)
        </text>
      </svg>
    ),
  },
  {
    id: 'kolb',
    name: "Kolb's Learning Cycle",
    author: 'David Kolb',
    year: 1984,
    color: accentColors.cyan,
    colorBg: 'rgba(6, 182, 212, 0.1)',
    colorBorder: 'rgba(6, 182, 212, 0.3)',
    complexity: 'beginner',
    categories: ['Learning', 'Reflection', 'Education'],
    tagline: 'Four stages of experiential learning',
    coreIdea:
      'Learning is a cycle of four stages: Concrete Experience (doing), Reflective Observation (reflecting), Abstract Conceptualization (thinking), and Active Experimentation (planning). We spiral through these stages to develop deeper understanding.',
    whenToUse: [
      'Designing learning experiences or curriculum',
      'Reflecting on your own learning process',
      'Helping others learn from experience',
      'Developing new skills systematically',
    ],
    keyConcepts: [
      {
        term: 'Concrete Experience',
        definition: 'Having a new experience or encountering a situation (doing)',
      },
      {
        term: 'Reflective Observation',
        definition: 'Reviewing and thinking about the experience (reflecting)',
      },
      {
        term: 'Abstract Conceptualization',
        definition: 'Drawing conclusions and forming theories (thinking)',
      },
      {
        term: 'Active Experimentation',
        definition: 'Testing theories in new situations (planning)',
      },
    ],
    examples: [
      'Learning to code: write code → debug errors → understand patterns → try new approach',
      'Learning to cook: make a dish → taste and observe → understand technique → experiment with variations',
      'Team retrospective: review what happened → discuss observations → identify principles → plan next iteration',
    ],
    relatedFrameworks: ['schon', 'argyris', 'design-thinking'],
    diagram: () => (
      <svg viewBox="0 0 300 200" style={{ width: '100%', height: 'auto' }}>
        <circle cx="150" cy="100" r="80" fill="none" stroke={accentColors.cyan} strokeWidth="2" strokeDasharray="5,3" />
        <circle cx="150" cy="20" r="15" fill={accentColors.cyan} opacity="0.2" stroke={accentColors.cyan} strokeWidth="2" />
        <text x="150" y="25" textAnchor="middle" fill={accentColors.cyan} fontSize="9" fontWeight="600">
          Do
        </text>
        <circle cx="230" cy="100" r="15" fill={accentColors.cyan} opacity="0.2" stroke={accentColors.cyan} strokeWidth="2" />
        <text x="230" y="105" textAnchor="middle" fill={accentColors.cyan} fontSize="9" fontWeight="600">
          Reflect
        </text>
        <circle cx="150" cy="180" r="15" fill={accentColors.cyan} opacity="0.2" stroke={accentColors.cyan} strokeWidth="2" />
        <text x="150" y="185" textAnchor="middle" fill={accentColors.cyan} fontSize="9" fontWeight="600">
          Think
        </text>
        <circle cx="70" cy="100" r="15" fill={accentColors.cyan} opacity="0.2" stroke={accentColors.cyan} strokeWidth="2" />
        <text x="70" y="105" textAnchor="middle" fill={accentColors.cyan} fontSize="9" fontWeight="600">
          Plan
        </text>
        <path d="M 165 30 L 220 90" stroke={accentColors.cyan} strokeWidth="1.5" markerEnd="url(#arrowCyan2)" />
        <path d="M 225 115 L 160 170" stroke={accentColors.cyan} strokeWidth="1.5" markerEnd="url(#arrowCyan2)" />
        <path d="M 140 170 L 80 110" stroke={accentColors.cyan} strokeWidth="1.5" markerEnd="url(#arrowCyan2)" />
        <path d="M 75 85 L 140 30" stroke={accentColors.cyan} strokeWidth="1.5" markerEnd="url(#arrowCyan2)" />
        <defs>
          <marker id="arrowCyan2" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={accentColors.cyan} />
          </marker>
        </defs>
      </svg>
    ),
  },
  {
    id: 'senge',
    name: 'Systems Thinking',
    author: 'Peter Senge',
    year: 1990,
    color: accentColors.green,
    colorBg: 'rgba(34, 197, 94, 0.1)',
    colorBorder: 'rgba(34, 197, 94, 0.3)',
    complexity: 'advanced',
    categories: ['Systems', 'Complexity', 'Organizational'],
    tagline: 'Seeing the whole, not just the parts',
    coreIdea:
      'Systems thinking helps us see patterns, relationships, and structures rather than isolated events. Understanding feedback loops, delays, and leverage points reveals why systems behave the way they do and where to intervene effectively.',
    whenToUse: [
      'Understanding recurring organizational problems',
      'Identifying unintended consequences of decisions',
      'Finding leverage points for change',
      'Avoiding "whack-a-mole" problem solving',
    ],
    keyConcepts: [
      {
        term: 'Feedback Loops',
        definition: 'Reinforcing (amplifying) and balancing (stabilizing) cycles that drive system behavior',
      },
      {
        term: 'Delays',
        definition: 'Time gaps between actions and consequences that create instability',
      },
      {
        term: 'Leverage Points',
        definition: 'Places where small changes can produce big impacts on the whole system',
      },
      {
        term: 'Mental Models',
        definition: 'Deeply held assumptions that shape how we understand and act in systems',
      },
    ],
    examples: [
      'Traffic jams emerge from individual driving decisions (emergent behavior)',
      'Hiring more people can slow down a team (Brooks\'s Law - adding feedback)',
      'Dieting creates yo-yo weight gain through metabolic adaptation (balancing loop)',
    ],
    relatedFrameworks: ['cynefin', 'weick', 'ladder-inference'],
    diagram: () => (
      <svg viewBox="0 0 300 180" style={{ width: '100%', height: 'auto' }}>
        <circle cx="100" cy="60" r="25" fill={accentColors.green} opacity="0.2" stroke={accentColors.green} strokeWidth="2" />
        <text x="100" y="65" textAnchor="middle" fill={accentColors.green} fontSize="10">
          A
        </text>
        <circle cx="200" cy="60" r="25" fill={accentColors.green} opacity="0.2" stroke={accentColors.green} strokeWidth="2" />
        <text x="200" y="65" textAnchor="middle" fill={accentColors.green} fontSize="10">
          B
        </text>
        <circle cx="150" cy="130" r="25" fill={accentColors.green} opacity="0.2" stroke={accentColors.green} strokeWidth="2" />
        <text x="150" y="135" textAnchor="middle" fill={accentColors.green} fontSize="10">
          C
        </text>
        <path d="M 120 70 L 175 70" stroke={accentColors.green} strokeWidth="2" markerEnd="url(#arrowGreen)" />
        <path d="M 190 85 L 160 115" stroke={accentColors.green} strokeWidth="2" markerEnd="url(#arrowGreen)" />
        <path d="M 135 120 L 110 80" stroke={accentColors.green} strokeWidth="2" markerEnd="url(#arrowGreen)" />
        <text x="150" y="20" textAnchor="middle" fill={accentColors.green} fontSize="11" fontWeight="600">
          Feedback Loop
        </text>
        <defs>
          <marker id="arrowGreen" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={accentColors.green} />
          </marker>
        </defs>
      </svg>
    ),
  },
  {
    id: 'johari',
    name: 'Johari Window',
    author: 'Joseph Luft & Harry Ingham',
    year: 1955,
    color: accentColors.purple,
    colorBg: 'rgba(168, 85, 247, 0.1)',
    colorBorder: 'rgba(168, 85, 247, 0.3)',
    complexity: 'beginner',
    categories: ['Self-Awareness', 'Communication', 'Growth'],
    tagline: 'Understanding what you know and don\'t know about yourself',
    coreIdea:
      'The Johari Window divides self-awareness into four quadrants: Open (known to self and others), Blind (known to others but not self), Hidden (known to self but not others), and Unknown (known to neither). Growth comes from expanding the Open area.',
    whenToUse: [
      'Building self-awareness and emotional intelligence',
      'Improving team communication and trust',
      'Giving and receiving feedback effectively',
      'Understanding relationship dynamics',
    ],
    keyConcepts: [
      {
        term: 'Open Area',
        definition: 'Known to you and others - the foundation of trust and collaboration',
      },
      {
        term: 'Blind Spot',
        definition: 'Known to others but not you - revealed through feedback',
      },
      {
        term: 'Hidden Area',
        definition: 'Known to you but not others - reduced through disclosure',
      },
      {
        term: 'Unknown Area',
        definition: 'Known to neither - discovered through experience and exploration',
      },
    ],
    examples: [
      'Asking for 360° feedback to discover blind spots in your leadership style',
      'Sharing vulnerabilities with a team to build trust (reducing Hidden area)',
      'Discovering hidden talents through trying new experiences (Unknown → Open)',
    ],
    relatedFrameworks: ['argyris', 'schon', 'theory-u'],
    diagram: () => (
      <svg viewBox="0 0 300 200" style={{ width: '100%', height: 'auto' }}>
        <rect x="50" y="40" width="100" height="70" fill={accentColors.purple} opacity="0.3" stroke={accentColors.purple} strokeWidth="2" />
        <text x="100" y="70" textAnchor="middle" fill={accentColors.purple} fontSize="11" fontWeight="600">
          Open
        </text>
        <text x="100" y="85" textAnchor="middle" fill={colors.neutral[300]} fontSize="8">
          Known to Self
        </text>
        <text x="100" y="95" textAnchor="middle" fill={colors.neutral[300]} fontSize="8">
          & Others
        </text>
        <rect x="150" y="40" width="100" height="70" fill={accentColors.purple} opacity="0.1" stroke={accentColors.purple} strokeWidth="2" />
        <text x="200" y="70" textAnchor="middle" fill={accentColors.purple} fontSize="11" fontWeight="600">
          Blind
        </text>
        <text x="200" y="85" textAnchor="middle" fill={colors.neutral[400]} fontSize="8">
          Others See
        </text>
        <rect x="50" y="110" width="100" height="70" fill={accentColors.purple} opacity="0.1" stroke={accentColors.purple} strokeWidth="2" />
        <text x="100" y="140" textAnchor="middle" fill={accentColors.purple} fontSize="11" fontWeight="600">
          Hidden
        </text>
        <text x="100" y="155" textAnchor="middle" fill={colors.neutral[400]} fontSize="8">
          You Hide
        </text>
        <rect x="150" y="110" width="100" height="70" fill={accentColors.purple} opacity="0.05" stroke={accentColors.purple} strokeWidth="2" strokeDasharray="4,2" />
        <text x="200" y="140" textAnchor="middle" fill={accentColors.purple} fontSize="11" fontWeight="600">
          Unknown
        </text>
        <text x="200" y="155" textAnchor="middle" fill={colors.neutral[500]} fontSize="8">
          Undiscovered
        </text>
      </svg>
    ),
  },
  {
    id: 'ooda',
    name: 'OODA Loop',
    author: 'John Boyd',
    year: 1976,
    color: accentColors.orange,
    colorBg: 'rgba(249, 115, 22, 0.1)',
    colorBorder: 'rgba(249, 115, 22, 0.3)',
    complexity: 'intermediate',
    categories: ['Decision-Making', 'Strategy', 'Agility'],
    tagline: 'Making faster, better decisions under pressure',
    coreIdea:
      'The OODA Loop (Observe, Orient, Decide, Act) is a decision-making framework emphasizing speed and adaptation. Success comes from cycling through the loop faster than your opponent or the changing environment, constantly updating your understanding.',
    whenToUse: [
      'Fast-paced competitive situations',
      'Rapidly changing environments',
      'Strategic planning and execution',
      'Crisis response and tactical decisions',
    ],
    keyConcepts: [
      {
        term: 'Observe',
        definition: 'Gather information from multiple sources about the current situation',
      },
      {
        term: 'Orient',
        definition: 'Analyze and synthesize data using mental models, experience, and culture',
      },
      {
        term: 'Decide',
        definition: 'Choose a course of action based on your orientation',
      },
      {
        term: 'Act',
        definition: 'Execute the decision and observe results to start the loop again',
      },
    ],
    examples: [
      'Startup pivoting based on customer feedback (faster OODA than competitors)',
      'Emergency room triage - rapid assessment and action cycles',
      'Military tactics - disrupting enemy decision cycles through speed',
    ],
    relatedFrameworks: ['cynefin', 'weick', 'design-thinking'],
    diagram: () => (
      <svg viewBox="0 0 300 200" style={{ width: '100%', height: 'auto' }}>
        <ellipse cx="150" cy="100" rx="120" ry="70" fill="none" stroke={accentColors.orange} strokeWidth="2" strokeDasharray="6,4" />
        <circle cx="80" cy="100" r="20" fill={accentColors.orange} opacity="0.2" stroke={accentColors.orange} strokeWidth="2" />
        <text x="80" y="105" textAnchor="middle" fill={accentColors.orange} fontSize="10" fontWeight="600">
          Observe
        </text>
        <circle cx="150" cy="50" r="20" fill={accentColors.orange} opacity="0.2" stroke={accentColors.orange} strokeWidth="2" />
        <text x="150" y="55" textAnchor="middle" fill={accentColors.orange} fontSize="10" fontWeight="600">
          Orient
        </text>
        <circle cx="220" cy="100" r="20" fill={accentColors.orange} opacity="0.2" stroke={accentColors.orange} strokeWidth="2" />
        <text x="220" y="105" textAnchor="middle" fill={accentColors.orange} fontSize="10" fontWeight="600">
          Decide
        </text>
        <circle cx="150" cy="150" r="20" fill={accentColors.orange} opacity="0.2" stroke={accentColors.orange} strokeWidth="2" />
        <text x="150" y="155" textAnchor="middle" fill={accentColors.orange} fontSize="10" fontWeight="600">
          Act
        </text>
        <path d="M 95 90 L 135 60" stroke={accentColors.orange} strokeWidth="2" markerEnd="url(#arrowOrange)" />
        <path d="M 165 60 L 205 90" stroke={accentColors.orange} strokeWidth="2" markerEnd="url(#arrowOrange)" />
        <path d="M 210 120 L 160 140" stroke={accentColors.orange} strokeWidth="2" markerEnd="url(#arrowOrange)" />
        <path d="M 140 160 L 90 120" stroke={accentColors.orange} strokeWidth="2" markerEnd="url(#arrowOrange)" />
        <defs>
          <marker id="arrowOrange" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={accentColors.orange} />
          </marker>
        </defs>
      </svg>
    ),
  },
  {
    id: 'ladder-inference',
    name: 'Ladder of Inference',
    author: 'Chris Argyris',
    year: 1990,
    color: accentColors.blue,
    colorBg: 'rgba(59, 130, 246, 0.1)',
    colorBorder: 'rgba(59, 130, 246, 0.3)',
    complexity: 'intermediate',
    categories: ['Cognition', 'Decision-Making', 'Communication'],
    tagline: 'How we jump to conclusions',
    coreIdea:
      'The Ladder of Inference describes how we move from observable data to actions based on beliefs. We climb the ladder: select data → add meaning → make assumptions → draw conclusions → adopt beliefs → take action. Awareness of this process prevents faulty reasoning.',
    whenToUse: [
      'Questioning your own assumptions and biases',
      'Resolving conflicts based on different interpretations',
      'Improving critical thinking and reasoning',
      'Slowing down rushed judgments',
    ],
    keyConcepts: [
      {
        term: 'Observable Data',
        definition: 'The raw facts and experiences available to everyone (bottom of ladder)',
      },
      {
        term: 'Selected Data',
        definition: 'We selectively notice certain data based on our beliefs',
      },
      {
        term: 'Interpreted Meaning',
        definition: 'We add cultural and personal meanings to what we select',
      },
      {
        term: 'Reflexive Loop',
        definition: 'Our beliefs influence what data we select, creating self-reinforcing cycles',
      },
    ],
    examples: [
      'Colleague is quiet in meeting → "They\'re disengaged" → Avoid involving them → Relationship deteriorates',
      'Code review comment → "They think I\'m incompetent" → Defensive response → Communication breaks down',
      'Sales numbers down → "Product is failing" → Cut marketing → Accelerate decline',
    ],
    relatedFrameworks: ['argyris', 'weick', 'senge'],
    diagram: () => (
      <svg viewBox="0 0 300 220" style={{ width: '100%', height: 'auto' }}>
        <line x1="50" y1="200" x2="50" y2="40" stroke={accentColors.blue} strokeWidth="3" />
        <line x1="45" y1="200" x2="55" y2="200" stroke={accentColors.blue} strokeWidth="3" />
        <line x1="45" y1="160" x2="55" y2="160" stroke={accentColors.blue} strokeWidth="2" />
        <line x1="45" y1="130" x2="55" y2="130" stroke={accentColors.blue} strokeWidth="2" />
        <line x1="45" y1="100" x2="55" y2="100" stroke={accentColors.blue} strokeWidth="2" />
        <line x1="45" y1="70" x2="55" y2="70" stroke={accentColors.blue} strokeWidth="2" />
        <line x1="45" y1="40" x2="55" y2="40" stroke={accentColors.blue} strokeWidth="3" />
        <text x="70" y="205" fill={accentColors.blue} fontSize="10" fontWeight="600">
          Observable Data
        </text>
        <text x="70" y="165" fill={accentColors.blue} fontSize="10">
          Select Data
        </text>
        <text x="70" y="135" fill={accentColors.blue} fontSize="10">
          Add Meaning
        </text>
        <text x="70" y="105" fill={accentColors.blue} fontSize="10">
          Assumptions
        </text>
        <text x="70" y="75" fill={accentColors.blue} fontSize="10">
          Conclusions
        </text>
        <text x="70" y="45" fill={accentColors.blue} fontSize="10" fontWeight="600">
          Take Action
        </text>
        <path d="M 250 40 Q 280 120 50 190" stroke={colors.neutral[500]} strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrowBlue)" />
        <text x="260" y="90" fill={colors.neutral[400]} fontSize="9">
          Reflexive
        </text>
        <text x="260" y="102" fill={colors.neutral[400]} fontSize="9">
          Loop
        </text>
        <defs>
          <marker id="arrowBlue" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={colors.neutral[500]} />
          </marker>
        </defs>
      </svg>
    ),
  },
  {
    id: 'theory-u',
    name: 'Theory U',
    author: 'Otto Scharmer',
    year: 2007,
    color: accentColors.pink,
    colorBg: 'rgba(236, 72, 153, 0.1)',
    colorBorder: 'rgba(236, 72, 153, 0.3)',
    complexity: 'advanced',
    categories: ['Innovation', 'Leadership', 'Transformation'],
    tagline: 'Leading from the emerging future',
    coreIdea:
      'Theory U describes a journey of transformation: moving down the left side (sensing, letting go), reaching the bottom (presencing), and moving up the right side (letting come, prototyping). This process helps us let go of the past and connect with emerging possibilities.',
    whenToUse: [
      'Leading major organizational transformation',
      'Solving complex systemic problems',
      'Innovation requiring fresh perspectives',
      'Personal or collective breakthrough moments',
    ],
    keyConcepts: [
      {
        term: 'Downloading',
        definition: 'Seeing through habitual patterns and past frameworks',
      },
      {
        term: 'Presencing',
        definition: 'Connecting to the deepest source of knowing (sensing + presence)',
      },
      {
        term: 'Prototyping',
        definition: 'Exploring the future by doing, creating living examples',
      },
      {
        term: 'Letting Go & Letting Come',
        definition: 'Releasing the old to make space for the new to emerge',
      },
    ],
    examples: [
      'Company reinventing itself by deeply listening to emerging customer needs',
      'Social innovation through immersing in communities most affected',
      'Personal transformation through meditation and deep reflection',
    ],
    relatedFrameworks: ['weick', 'design-thinking', 'appreciative-inquiry'],
    diagram: () => (
      <svg viewBox="0 0 300 180" style={{ width: '100%', height: 'auto' }}>
        <path d="M 30 30 Q 80 60 100 100 Q 120 130 150 150 Q 180 130 200 100 Q 220 60 270 30" fill="none" stroke={accentColors.pink} strokeWidth="3" />
        <circle cx="30" cy="30" r="5" fill={accentColors.pink} />
        <text x="30" y="20" textAnchor="middle" fill={accentColors.pink} fontSize="9">
          Download
        </text>
        <circle cx="100" cy="100" r="5" fill={accentColors.pink} />
        <text x="100" y="120" textAnchor="middle" fill={accentColors.pink} fontSize="9">
          Let Go
        </text>
        <circle cx="150" cy="150" r="6" fill={accentColors.pink} />
        <text x="150" y="170" textAnchor="middle" fill={accentColors.pink} fontSize="10" fontWeight="600">
          Presencing
        </text>
        <circle cx="200" cy="100" r="5" fill={accentColors.pink} />
        <text x="200" y="120" textAnchor="middle" fill={accentColors.pink} fontSize="9">
          Let Come
        </text>
        <circle cx="270" cy="30" r="5" fill={accentColors.pink} />
        <text x="270" y="20" textAnchor="middle" fill={accentColors.pink} fontSize="9">
          Perform
        </text>
      </svg>
    ),
  },
  {
    id: 'design-thinking',
    name: 'Design Thinking',
    author: 'IDEO / Stanford d.school',
    year: 2005,
    color: accentColors.yellow,
    colorBg: 'rgba(234, 179, 8, 0.1)',
    colorBorder: 'rgba(234, 179, 8, 0.3)',
    complexity: 'beginner',
    categories: ['Innovation', 'Problem-Solving', 'Creativity'],
    tagline: 'Human-centered problem solving',
    coreIdea:
      'Design Thinking is an iterative process for solving problems creatively: Empathize (understand users), Define (frame the problem), Ideate (generate solutions), Prototype (build to think), Test (learn and refine). It emphasizes rapid experimentation and user feedback.',
    whenToUse: [
      'Developing new products or services',
      'Solving complex human-centered problems',
      'Fostering innovation and creativity',
      'When you need to deeply understand user needs',
    ],
    keyConcepts: [
      {
        term: 'Empathize',
        definition: 'Deeply understand the people you\'re designing for through observation and engagement',
      },
      {
        term: 'Define',
        definition: 'Frame the right problem based on insights from empathy work',
      },
      {
        term: 'Ideate',
        definition: 'Generate a wide range of creative solutions without judgment',
      },
      {
        term: 'Prototype & Test',
        definition: 'Build to learn quickly, test with users, iterate based on feedback',
      },
    ],
    examples: [
      'Redesigning hospital experiences by observing patients and staff',
      'Creating new banking services through customer journey mapping',
      'Developing educational tools by testing with students iteratively',
    ],
    relatedFrameworks: ['kolb', 'ooda', 'theory-u'],
    diagram: () => (
      <svg viewBox="0 0 300 140" style={{ width: '100%', height: 'auto' }}>
        <circle cx="40" cy="70" r="25" fill={accentColors.yellow} opacity="0.2" stroke={accentColors.yellow} strokeWidth="2" />
        <text x="40" y="75" textAnchor="middle" fill={accentColors.yellow} fontSize="9" fontWeight="600">
          Empathize
        </text>
        <path d="M 65 70 L 95 70" stroke={accentColors.yellow} strokeWidth="2" markerEnd="url(#arrowYellow)" />
        <circle cx="120" cy="70" r="25" fill={accentColors.yellow} opacity="0.2" stroke={accentColors.yellow} strokeWidth="2" />
        <text x="120" y="75" textAnchor="middle" fill={accentColors.yellow} fontSize="9" fontWeight="600">
          Define
        </text>
        <path d="M 145 70 L 175 70" stroke={accentColors.yellow} strokeWidth="2" markerEnd="url(#arrowYellow)" />
        <circle cx="200" cy="70" r="25" fill={accentColors.yellow} opacity="0.2" stroke={accentColors.yellow} strokeWidth="2" />
        <text x="200" y="75" textAnchor="middle" fill={accentColors.yellow} fontSize="9" fontWeight="600">
          Ideate
        </text>
        <path d="M 220 80 L 240 100" stroke={accentColors.yellow} strokeWidth="2" markerEnd="url(#arrowYellow)" />
        <ellipse cx="260" cy="110" rx="35" ry="20" fill={accentColors.yellow} opacity="0.2" stroke={accentColors.yellow} strokeWidth="2" strokeDasharray="4,2" />
        <text x="260" y="108" textAnchor="middle" fill={accentColors.yellow} fontSize="8">
          Prototype
        </text>
        <text x="260" y="118" textAnchor="middle" fill={accentColors.yellow} fontSize="8">
          & Test
        </text>
        <path d="M 230 105 L 210 85" stroke={accentColors.yellow} strokeWidth="1.5" strokeDasharray="3,2" markerEnd="url(#arrowYellow)" />
        <text x="150" y="20" textAnchor="middle" fill={colors.neutral[400]} fontSize="9">
          Iterate
        </text>
        <defs>
          <marker id="arrowYellow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L9,3 z" fill={accentColors.yellow} />
          </marker>
        </defs>
      </svg>
    ),
  },
];

const STORAGE_KEY = 'aura-framework-encyclopedia';

type UserData = {
  bookmarks: string[];
  viewedFrameworks: string[];
  notes: Record<string, string>;
  preferredView: ViewMode;
  preferredSort: SortMode;
};

const defaultUserData: UserData = {
  bookmarks: [],
  viewedFrameworks: [],
  notes: {},
  preferredView: 'grid',
  preferredSort: 'alphabetical',
};

export default function FrameworkEncyclopedia() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortMode, setSortMode] = useState<SortMode>('alphabetical');
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [complexityFilter, setComplexityFilter] = useState<string[]>([]);
  const [userData, setUserData] = useState<UserData>(defaultUserData);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [noteEditingId, setNoteEditingId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);

  // Load user data
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setUserData({ ...defaultUserData, ...parsed });
        setViewMode(parsed.preferredView || 'grid');
        setSortMode(parsed.preferredSort || 'alphabetical');
      }
    } catch (e) {
      console.error('Failed to load user data:', e);
    }
  }, []);

  // Save user data
  const saveUserData = (newData: Partial<UserData>) => {
    const updated = { ...userData, ...newData };
    setUserData(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const toggleBookmark = (id: string) => {
    const bookmarks = userData.bookmarks.includes(id)
      ? userData.bookmarks.filter((b) => b !== id)
      : [...userData.bookmarks, id];
    saveUserData({ bookmarks });
  };

  const markAsViewed = (id: string) => {
    if (!userData.viewedFrameworks.includes(id)) {
      saveUserData({ viewedFrameworks: [...userData.viewedFrameworks, id] });
    }
  };

  const updateNote = (id: string, note: string) => {
    saveUserData({ notes: { ...userData.notes, [id]: note } });
  };

  const handleViewChange = (mode: ViewMode) => {
    setViewMode(mode);
    saveUserData({ preferredView: mode });
  };

  const handleSortChange = (mode: SortMode) => {
    setSortMode(mode);
    saveUserData({ preferredSort: mode });
  };

  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    frameworks.forEach((f) => f.categories.forEach((c) => cats.add(c)));
    return Array.from(cats).sort();
  }, []);

  const filteredAndSortedFrameworks = useMemo(() => {
    let result = frameworks.filter((f) => {
      if (showBookmarksOnly && !userData.bookmarks.includes(f.id)) return false;
      if (!searchQuery.trim() && categoryFilter.length === 0 && complexityFilter.length === 0)
        return true;

      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery.trim() ||
        f.name.toLowerCase().includes(query) ||
        f.author.toLowerCase().includes(query) ||
        f.tagline.toLowerCase().includes(query) ||
        f.coreIdea.toLowerCase().includes(query) ||
        f.categories.some((c) => c.toLowerCase().includes(query)) ||
        f.whenToUse.some((w) => w.toLowerCase().includes(query)) ||
        f.keyConcepts.some(
          (k) =>
            k.term.toLowerCase().includes(query) || k.definition.toLowerCase().includes(query)
        );

      const matchesCategory =
        categoryFilter.length === 0 || f.categories.some((c) => categoryFilter.includes(c));
      const matchesComplexity =
        complexityFilter.length === 0 || complexityFilter.includes(f.complexity);

      return matchesSearch && matchesCategory && matchesComplexity;
    });

    // Sort
    result.sort((a, b) => {
      switch (sortMode) {
        case 'alphabetical':
          return a.name.localeCompare(b.name);
        case 'complexity':
          const complexityOrder = { beginner: 0, intermediate: 1, advanced: 2 };
          return complexityOrder[a.complexity] - complexityOrder[b.complexity];
        case 'year':
          return (b.year || 0) - (a.year || 0);
        case 'popularity':
          return userData.viewedFrameworks.filter((id) => id === b.id).length -
            userData.viewedFrameworks.filter((id) => id === a.id).length;
        default:
          return 0;
      }
    });

    return result;
  }, [searchQuery, categoryFilter, complexityFilter, sortMode, showBookmarksOnly, userData]);

  const selectedFrameworks = frameworks.filter((f) => selectedIds.includes(f.id));

  const handleFrameworkClick = (id: string) => {
    if (compareMode) {
      if (selectedIds.includes(id)) {
        setSelectedIds(selectedIds.filter((sid) => sid !== id));
      } else if (selectedIds.length < 3) {
        setSelectedIds([...selectedIds, id]);
        markAsViewed(id);
      }
    } else {
      setSelectedIds([id]);
      markAsViewed(id);
    }
  };

  const complexityColors = {
    beginner: accentColors.green,
    intermediate: accentColors.yellow,
    advanced: accentColors.orange,
  };

  return (
    <div
      style={{
        padding: spacing.lg,
        maxWidth: 1600,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: spacing.xl,
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: spacing.md,
            marginBottom: spacing.sm,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <Book size={36} style={{ color: accentColors.cyan }} />
            <div>
              <h1
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  background: `linear-gradient(135deg, ${accentColors.cyan}, ${accentColors.purple})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  margin: 0,
                  letterSpacing: '-0.02em',
                }}
              >
                Framework Encyclopedia
              </h1>
              <p
                style={{
                  fontSize: 14,
                  color: colors.neutral[400],
                  margin: 0,
                  marginTop: 4,
                }}
              >
                {frameworks.length} research-backed frameworks for sensemaking and growth
              </p>
            </div>
          </div>

          {/* View & Compare Controls */}
          <div style={{ display: 'flex', gap: spacing.sm, alignItems: 'center' }}>
            <button
              onClick={() => setCompareMode(!compareMode)}
              style={{
                padding: `${spacing.sm} ${spacing.md}`,
                backgroundColor: compareMode ? accentColors.purple : colors.neutral[800],
                border: `1px solid ${compareMode ? accentColors.purple : colors.neutral[600]}`,
                borderRadius: 8,
                color: compareMode ? colors.neutral[100] : colors.neutral[300],
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: spacing.sm,
                fontSize: 13,
                fontWeight: 600,
                transition: 'all 0.2s',
              }}
            >
              <GitCompare size={16} />
              Compare {compareMode && `(${selectedIds.length}/3)`}
            </button>
            <button
              onClick={() => handleViewChange(viewMode === 'grid' ? 'list' : 'grid')}
              style={{
                padding: spacing.sm,
                backgroundColor: colors.neutral[800],
                border: `1px solid ${colors.neutral[600]}`,
                borderRadius: 8,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'all 0.2s',
              }}
            >
              {viewMode === 'grid' ? (
                <List size={18} style={{ color: colors.neutral[400] }} />
              ) : (
                <Grid3x3 size={18} style={{ color: colors.neutral[400] }} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
        <div style={{ display: 'flex', gap: spacing.md, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 300 }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: spacing.md,
                top: '50%',
                transform: 'translateY(-50%)',
                color: colors.neutral[500],
              }}
            />
            <input
              type="text"
              placeholder="Search frameworks, concepts, authors, use cases..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: `${spacing.md} ${spacing.md} ${spacing.md} 48px`,
                backgroundColor: colors.neutral[800],
                border: `2px solid ${searchQuery ? accentColors.cyan : colors.neutral[600]}`,
                borderRadius: 12,
                color: colors.neutral[100],
                fontSize: 14,
                fontFamily: 'inherit',
                transition: 'all 0.2s',
              }}
            />
            {searchQuery && (
              <X
                size={18}
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: spacing.md,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: colors.neutral[500],
                  cursor: 'pointer',
                }}
              />
            )}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            style={{
              padding: `${spacing.md} ${spacing.lg}`,
              backgroundColor: showFilters ? accentColors.purple : colors.neutral[800],
              border: `2px solid ${showFilters ? accentColors.purple : colors.neutral[600]}`,
              borderRadius: 12,
              color: colors.neutral[100],
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            <Filter size={16} />
            Filters
            {(categoryFilter.length > 0 || complexityFilter.length > 0) && (
              <span
                style={{
                  backgroundColor: accentColors.cyan,
                  color: colors.neutral[900],
                  borderRadius: 12,
                  padding: '2px 8px',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {categoryFilter.length + complexityFilter.length}
              </span>
            )}
          </button>

          <button
            onClick={() => handleSortChange(
              sortMode === 'alphabetical' ? 'complexity' :
              sortMode === 'complexity' ? 'year' :
              sortMode === 'year' ? 'popularity' : 'alphabetical'
            )}
            style={{
              padding: `${spacing.md} ${spacing.lg}`,
              backgroundColor: colors.neutral[800],
              border: `2px solid ${colors.neutral[600]}`,
              borderRadius: 12,
              color: colors.neutral[100],
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            <ArrowUpDown size={16} />
            {sortMode === 'alphabetical' && 'A-Z'}
            {sortMode === 'complexity' && 'Complexity'}
            {sortMode === 'year' && 'Year'}
            {sortMode === 'popularity' && 'Popular'}
          </button>

          <button
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            style={{
              padding: `${spacing.md} ${spacing.lg}`,
              backgroundColor: showBookmarksOnly ? accentColors.yellow : colors.neutral[800],
              border: `2px solid ${showBookmarksOnly ? accentColors.yellow : colors.neutral[600]}`,
              borderRadius: 12,
              color: colors.neutral[100],
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            <Star size={16} fill={showBookmarksOnly ? accentColors.yellow : 'none'} />
            Bookmarked ({userData.bookmarks.length})
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div
            style={{
              padding: spacing.lg,
              backgroundColor: colors.neutral[900],
              border: `1px solid ${colors.neutral[700]}`,
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: spacing.lg,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: colors.neutral[400],
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: spacing.sm,
                }}
              >
                Categories
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: spacing.sm }}>
                {allCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() =>
                      setCategoryFilter(
                        categoryFilter.includes(cat)
                          ? categoryFilter.filter((c) => c !== cat)
                          : [...categoryFilter, cat]
                      )
                    }
                    style={{
                      padding: `${spacing.xs} ${spacing.md}`,
                      backgroundColor: categoryFilter.includes(cat)
                        ? accentColors.cyan
                        : colors.neutral[800],
                      border: `1px solid ${
                        categoryFilter.includes(cat) ? accentColors.cyan : colors.neutral[600]
                      }`,
                      borderRadius: 20,
                      color: categoryFilter.includes(cat) ? colors.neutral[900] : colors.neutral[300],
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      transition: 'all 0.2s',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: colors.neutral[400],
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: spacing.sm,
                }}
              >
                Complexity
              </div>
              <div style={{ display: 'flex', gap: spacing.sm }}>
                {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() =>
                      setComplexityFilter(
                        complexityFilter.includes(level)
                          ? complexityFilter.filter((l) => l !== level)
                          : [...complexityFilter, level]
                      )
                    }
                    style={{
                      padding: `${spacing.xs} ${spacing.md}`,
                      backgroundColor: complexityFilter.includes(level)
                        ? complexityColors[level]
                        : colors.neutral[800],
                      border: `1px solid ${
                        complexityFilter.includes(level)
                          ? complexityColors[level]
                          : colors.neutral[600]
                      }`,
                      borderRadius: 20,
                      color: complexityFilter.includes(level)
                        ? colors.neutral[900]
                        : colors.neutral[300],
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      transition: 'all 0.2s',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {(categoryFilter.length > 0 || complexityFilter.length > 0) && (
              <button
                onClick={() => {
                  setCategoryFilter([]);
                  setComplexityFilter([]);
                }}
                style={{
                  padding: `${spacing.sm} ${spacing.md}`,
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: accentColors.red,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  alignSelf: 'flex-start',
                }}
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      <div style={{ fontSize: 14, color: colors.neutral[500] }}>
        Showing {filteredAndSortedFrameworks.length} of {frameworks.length} frameworks
      </div>

      {/* Framework Grid/List */}
      {filteredAndSortedFrameworks.length > 0 ? (
        <div
          style={{
            display: viewMode === 'grid' ? 'grid' : 'flex',
            gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(340px, 1fr))' : undefined,
            flexDirection: viewMode === 'list' ? 'column' : undefined,
            gap: spacing.lg,
          }}
        >
          {filteredAndSortedFrameworks.map((framework) => {
            const isBookmarked = userData.bookmarks.includes(framework.id);
            const isViewed = userData.viewedFrameworks.includes(framework.id);
            const isSelected = selectedIds.includes(framework.id);

            return (
              <div
                key={framework.id}
                onClick={() => handleFrameworkClick(framework.id)}
                style={{
                  border: `2px solid ${isSelected ? framework.color : framework.colorBorder}`,
                  borderRadius: 16,
                  padding: spacing.lg,
                  backgroundColor: framework.colorBg,
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 12px 32px ${framework.colorBorder}80`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Bookmark button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBookmark(framework.id);
                  }}
                  style={{
                    position: 'absolute',
                    top: spacing.md,
                    right: spacing.md,
                    padding: spacing.sm,
                    backgroundColor: isBookmarked ? accentColors.yellow : colors.neutral[800],
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    opacity: isBookmarked ? 1 : 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '1';
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = isBookmarked ? '1' : '0.6';
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <Star
                    size={16}
                    fill={isBookmarked ? accentColors.yellow : 'none'}
                    style={{ color: isBookmarked ? colors.neutral[900] : colors.neutral[400] }}
                  />
                </button>

                <div style={{ marginTop: spacing.md }}>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: framework.color,
                      marginBottom: spacing.xs,
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    {framework.name}
                    {isViewed && (
                      <Eye size={14} style={{ color: colors.neutral[500], opacity: 0.5 }} />
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: colors.neutral[500],
                      marginBottom: spacing.sm,
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    <span>{framework.author}</span>
                    {framework.year && <span>• {framework.year}</span>}
                    <span
                      style={{
                        marginLeft: 'auto',
                        padding: '2px 8px',
                        backgroundColor: complexityColors[framework.complexity],
                        color: colors.neutral[900],
                        borderRadius: 12,
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {framework.complexity}
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: 14,
                      color: colors.neutral[300],
                      lineHeight: 1.6,
                      margin: `${spacing.md} 0`,
                      fontWeight: 500,
                    }}
                  >
                    {framework.tagline}
                  </p>

                  {/* Categories */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: spacing.xs,
                      marginTop: spacing.md,
                    }}
                  >
                    {framework.categories.map((cat) => (
                      <span
                        key={cat}
                        style={{
                          padding: `4px ${spacing.sm}`,
                          backgroundColor: colors.neutral[800],
                          border: `1px solid ${colors.neutral[700]}`,
                          borderRadius: 6,
                          fontSize: 11,
                          color: colors.neutral[400],
                        }}
                      >
                        {cat}
                      </span>
                    ))}
                  </div>

                  {/* Related frameworks indicator */}
                  {framework.relatedFrameworks.length > 0 && (
                    <div
                      style={{
                        marginTop: spacing.md,
                        fontSize: 11,
                        color: colors.neutral[500],
                        display: 'flex',
                        alignItems: 'center',
                        gap: spacing.xs,
                      }}
                    >
                      <Network size={12} />
                      {framework.relatedFrameworks.length} related frameworks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: spacing.xl,
            color: colors.neutral[500],
            backgroundColor: colors.neutral[900],
            borderRadius: 16,
            border: `1px solid ${colors.neutral[700]}`,
          }}
        >
          <Search size={48} style={{ color: colors.neutral[600], marginBottom: spacing.md }} />
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: spacing.sm }}>
            No frameworks found
          </div>
          <div style={{ fontSize: 14 }}>
            Try adjusting your search or filters
          </div>
        </div>
      )}

      {/* Detail Panel (Slide-out) */}
      {selectedIds.length > 0 && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            width: compareMode ? '100%' : 'min(800px, 90vw)',
            backgroundColor: colors.neutral[900],
            borderLeft: `1px solid ${colors.neutral[700]}`,
            boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.3)',
            zIndex: 1000,
            overflowY: 'auto',
            animation: 'slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIds([]);
          }}
        >
          <style>
            {`
              @keyframes slideIn {
                from {
                  transform: translateX(100%);
                  opacity: 0;
                }
                to {
                  transform: translateX(0);
                  opacity: 1;
                }
              }
            `}
          </style>

          {/* Close button */}
          <button
            onClick={() => setSelectedIds([])}
            style={{
              position: 'sticky',
              top: spacing.lg,
              left: spacing.lg,
              zIndex: 10,
              padding: spacing.md,
              backgroundColor: colors.neutral[800],
              border: `1px solid ${colors.neutral[600]}`,
              borderRadius: 12,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              fontSize: 14,
              fontWeight: 600,
              color: colors.neutral[300],
              marginBottom: spacing.lg,
              marginLeft: spacing.lg,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = colors.neutral[700];
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = colors.neutral[800];
            }}
          >
            <X size={18} />
            Close {compareMode ? 'Comparison' : ''}
          </button>

          {/* Content */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: compareMode ? `repeat(${selectedFrameworks.length}, 1fr)` : '1fr',
              gap: spacing.xl,
              padding: `0 ${spacing.xl} ${spacing.xl}`,
            }}
          >
            {selectedFrameworks.map((selected) => (
              <div key={selected.id} style={{ minWidth: 0 }}>
                {/* Header */}
                <div
                  style={{
                    marginBottom: spacing.xl,
                    paddingBottom: spacing.lg,
                    borderBottom: `2px solid ${selected.colorBorder}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md }}>
                    <div style={{ flex: 1 }}>
                      <h2
                        style={{
                          fontSize: compareMode ? 20 : 28,
                          fontWeight: 700,
                          color: selected.color,
                          margin: 0,
                          marginBottom: spacing.xs,
                        }}
                      >
                        {selected.name}
                      </h2>
                      <div style={{ fontSize: 14, color: colors.neutral[400], marginBottom: spacing.sm }}>
                        {selected.author} {selected.year && `(${selected.year})`}
                      </div>
                      <div
                        style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          backgroundColor: complexityColors[selected.complexity],
                          color: colors.neutral[900],
                          borderRadius: 16,
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                        }}
                      >
                        {selected.complexity}
                      </div>
                    </div>
                    {!compareMode && (
                      <button
                        onClick={() => toggleBookmark(selected.id)}
                        style={{
                          padding: spacing.md,
                          backgroundColor: userData.bookmarks.includes(selected.id)
                            ? accentColors.yellow
                            : colors.neutral[800],
                          border: 'none',
                          borderRadius: 12,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        <Star
                          size={20}
                          fill={userData.bookmarks.includes(selected.id) ? colors.neutral[900] : 'none'}
                          style={{
                            color: userData.bookmarks.includes(selected.id)
                              ? colors.neutral[900]
                              : colors.neutral[400],
                          }}
                        />
                      </button>
                    )}
                  </div>

                  <p
                    style={{
                      fontSize: 16,
                      color: colors.neutral[300],
                      lineHeight: 1.7,
                      fontStyle: 'italic',
                      margin: 0,
                    }}
                  >
                    "{selected.tagline}"
                  </p>
                </div>

                {/* Diagram */}
                {selected.diagram && (
                  <section style={{ marginBottom: spacing.xl }}>
                    <div
                      style={{
                        padding: spacing.lg,
                        backgroundColor: selected.colorBg,
                        border: `1px solid ${selected.colorBorder}`,
                        borderRadius: 12,
                      }}
                    >
                      {selected.diagram()}
                    </div>
                  </section>
                )}

                {/* Core Idea */}
                <section style={{ marginBottom: spacing.xl }}>
                  <h3
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: colors.neutral[400],
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: spacing.md,
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    <Lightbulb size={16} />
                    Core Idea
                  </h3>
                  <p
                    style={{
                      fontSize: 15,
                      color: colors.neutral[200],
                      lineHeight: 1.8,
                      margin: 0,
                    }}
                  >
                    {selected.coreIdea}
                  </p>
                </section>

                {/* When to Use */}
                <section style={{ marginBottom: spacing.xl }}>
                  <h3
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: colors.neutral[400],
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: spacing.md,
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    <Target size={16} />
                    When to Use
                  </h3>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 0,
                      listStyle: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: spacing.sm,
                    }}
                  >
                    {selected.whenToUse.map((use, i) => (
                      <li
                        key={i}
                        style={{
                          fontSize: 14,
                          color: colors.neutral[300],
                          lineHeight: 1.6,
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: spacing.sm,
                        }}
                      >
                        <ChevronRight size={16} style={{ color: selected.color, marginTop: 2, flexShrink: 0 }} />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Key Concepts */}
                <section style={{ marginBottom: spacing.xl }}>
                  <h3
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: colors.neutral[400],
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: spacing.md,
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    <Brain size={16} />
                    Key Concepts
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
                    {selected.keyConcepts.map((concept, i) => (
                      <div
                        key={i}
                        style={{
                          padding: spacing.md,
                          backgroundColor: selected.colorBg,
                          border: `1px solid ${selected.colorBorder}`,
                          borderRadius: 10,
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = selected.color;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = selected.colorBorder;
                        }}
                      >
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: selected.color,
                            marginBottom: spacing.xs,
                          }}
                        >
                          {concept.term}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: colors.neutral[300],
                            lineHeight: 1.6,
                          }}
                        >
                          {concept.definition}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Examples */}
                <section style={{ marginBottom: spacing.xl }}>
                  <h3
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: colors.neutral[400],
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: spacing.md,
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    <Sparkles size={16} />
                    Examples in Practice
                  </h3>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 0,
                      listStyle: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: spacing.md,
                    }}
                  >
                    {selected.examples.map((example, i) => (
                      <li
                        key={i}
                        style={{
                          fontSize: 14,
                          color: colors.neutral[300],
                          lineHeight: 1.7,
                          paddingLeft: spacing.lg,
                          borderLeft: `3px solid ${selected.colorBorder}`,
                        }}
                      >
                        {example}
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Related Frameworks */}
                {selected.relatedFrameworks.length > 0 && (
                  <section style={{ marginBottom: spacing.xl }}>
                    <h3
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: colors.neutral[400],
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        marginBottom: spacing.md,
                        display: 'flex',
                        alignItems: 'center',
                        gap: spacing.sm,
                      }}
                    >
                      <Network size={16} />
                      Related Frameworks
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: spacing.sm }}>
                      {selected.relatedFrameworks.map((relatedId) => {
                        const related = frameworks.find((f) => f.id === relatedId);
                        if (!related) return null;
                        return (
                          <button
                            key={relatedId}
                            onClick={() => {
                              if (!compareMode) {
                                setSelectedIds([relatedId]);
                                markAsViewed(relatedId);
                              }
                            }}
                            style={{
                              padding: `${spacing.sm} ${spacing.md}`,
                              backgroundColor: related.colorBg,
                              border: `1px solid ${related.colorBorder}`,
                              borderRadius: 8,
                              color: related.color,
                              cursor: 'pointer',
                              fontSize: 12,
                              fontWeight: 600,
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = related.color;
                              e.currentTarget.style.transform = 'translateY(-2px)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = related.colorBorder;
                              e.currentTarget.style.transform = 'translateY(0)';
                            }}
                          >
                            {related.name}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Notes Section */}
                {!compareMode && (
                  <section style={{ marginBottom: spacing.xl }}>
                    <h3
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: colors.neutral[400],
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        marginBottom: spacing.md,
                        display: 'flex',
                        alignItems: 'center',
                        gap: spacing.sm,
                      }}
                    >
                      <StickyNote size={16} />
                      Your Notes
                    </h3>
                    {noteEditingId === selected.id ? (
                      <div>
                        <textarea
                          autoFocus
                          defaultValue={userData.notes[selected.id] || ''}
                          placeholder="Add your thoughts, reflections, or how you might apply this framework..."
                          style={{
                            width: '100%',
                            minHeight: 120,
                            padding: spacing.md,
                            backgroundColor: colors.neutral[800],
                            border: `2px solid ${selected.colorBorder}`,
                            borderRadius: 8,
                            color: colors.neutral[100],
                            fontSize: 14,
                            fontFamily: 'inherit',
                            lineHeight: 1.6,
                            resize: 'vertical',
                          }}
                          onBlur={(e) => {
                            updateNote(selected.id, e.target.value);
                            setNoteEditingId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setNoteEditingId(null);
                            }
                          }}
                        />
                        <div style={{ fontSize: 11, color: colors.neutral[500], marginTop: spacing.xs }}>
                          Press Escape or click outside to save
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => setNoteEditingId(selected.id)}
                        style={{
                          padding: spacing.md,
                          backgroundColor: colors.neutral[900],
                          border: `1px solid ${colors.neutral[700]}`,
                          borderRadius: 8,
                          minHeight: 80,
                          cursor: 'text',
                          fontSize: 14,
                          color: userData.notes[selected.id] ? colors.neutral[300] : colors.neutral[500],
                          lineHeight: 1.6,
                          fontStyle: userData.notes[selected.id] ? 'normal' : 'italic',
                        }}
                      >
                        {userData.notes[selected.id] || 'Click to add notes...'}
                      </div>
                    )}
                  </section>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
