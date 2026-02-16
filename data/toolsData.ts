// data/toolsData.ts

import type { LucideIcon } from 'lucide-react';

export type ModuleId = 'mind' | 'shadow' | 'body' | 'spirit';
export type ToolDepth = 'Assessment' | 'Practice' | 'Deep Work';

/**
 * IconName matches the keys in /lib/iconMap.ts
 */
export type IconName =
  // Cyber-Sigils: Universal
  | 'WorldEngine'
  | 'VectorGate'
  | 'Algorithm'
  | 'Chronolith'
  | 'Crucible'
  | 'Aegis'
  // Cyber-Sigils: Body
  | 'VesselFrame'
  | 'PulseMatrix'
  | 'SenseMandala'
  // Cyber-Sigils: Mind
  | 'SynapseNetwork'
  | 'EngramArchive'
  | 'FocusAperture'
  // Cyber-Sigils: Spirit
  | 'AscensionFlame'
  | 'InfiniteBridge'
  // Cyber-Sigils: Shadow
  | 'VoidEclipse'
  | 'UmbraFragment'
  // Sensemaking Lab Icons
  | 'InquiryVortex'
  | 'PatternMandala'
  | 'StructuralLattice'
  | 'TransformativeArc'
  | 'EvolutionaryUnfolding'
  | 'ConsciousNode'
  // Transcendent Icons (Philosophical & Esoteric)
  | 'RecursionWell'
  | 'AetherBreath'
  | 'ParadoxGate'
  | 'RosaCrucis'
  | 'TwinPillars'
  | 'LightningPath'
  // Intelligence & Wisdom Icons
  | 'NoosphereNode'
  // Original Transcendent Icons (Creation, Consciousness, Liberation)
  | 'VoidBloom'
  | 'EchoSphere'
  | 'OuroborosKey'
  // Dimensional Alignment Icons (Dimensionality, Celestial Harmony, Connectivity)
  | 'HyperTesseract'
  | 'OrbitEclipse'
  | 'CipherWeave'
  // Synthesis & Entanglement Icons (AI Emergence, Quantum Connection)
  | 'NeuralConvergence'
  | 'QuantumEntanglement'
  // Psychedelic & Sacred Emergence Icons (Master Craft Edition)
  | 'Merkaba'
  | 'SeedOfLife'
  // Universal & Esoteric Icons (Future Library Reserve)
  | 'OuroborosGate'
  | 'CrystalLattice'
  | 'AstralCompass'
  // The Luminous Triad (Genesis, Integration, Infinite Descent)
  | 'VesicaSacra'
  | 'EnsoTriunity'
  // The Embodied Triad (Resonance, Connection, Grounding)
  | 'ResonanceField'
  | 'DyadBridge'
  | 'SomaticPillar'
  // AETHON Icons (Gateway, Bloom)
  | 'AethonGateway'
  | 'AethonBloom'
  // Legacy Fallbacks (kept for compatibility)
  | 'Heart'
  | 'TrendingUp'
  | 'Unlock'
  | 'BrainCircuit'
  | 'Compass'
  | 'SearchCode'
  | 'GitCompareArrows'
  | 'Shuffle'
  | 'Layers'
  | 'Target'
  | 'RefreshCw'
  | 'GraduationCap'
  | 'Zap'
  | 'Signpost'
  | 'Shield'
  | 'Brain'
  | 'Microscope';

export interface Tool {
  id: string;
  name: string;
  description: string;
  whenToUse: string[];
  timeEstimate: string;
  depth: ToolDepth;
  wizardId: string;
  module: ModuleId;
  iconName: IconName;
}

export interface Module {
  id: ModuleId;
  label: string;
  description: string;
  color: 'blue' | 'purple' | 'emerald' | 'amber';
  count: number;
  tools: Tool[];
}

// ============================================================================
// MIND TOOLS (Blue Module)
// ============================================================================

export const mindTools: Tool[] = [
  {
    id: 'attachment-assessment',
    name: 'Attachment Assessment',
    description: 'Discover your relationship attachment style (secure, anxious, avoidant, or fearful-avoidant)',
    whenToUse: [
      'Want to understand your relationship patterns',
      'Experiencing recurring conflicts in relationships',
      'Seeking to improve intimate connections'
    ],
    timeEstimate: '10-15 mins',
    depth: 'Assessment',
    wizardId: 'attachment-assessment',
    module: 'mind',
    iconName: 'DyadBridge'
  },
  {
    id: 'kegan-stage',
    name: 'Kegan Stage Assessment',
    description: 'Determine your center of gravity across Kegan\'s stages of adult development (Socialized, Self-Authoring, Self-Transforming)',
    whenToUse: [
      'Want to understand your meaning-making capacity',
      'Curious about developmental psychology',
      'Exploring your leadership or adult maturity level'
    ],
    timeEstimate: '20 mins',
    depth: 'Assessment',
    wizardId: 'kegan',
    module: 'mind',
    iconName: 'Chronolith'
  },
  {
    id: 'immunity-to-change',
    name: 'Immunity to Change',
    description: 'Uncover hidden competing commitments that sabotage your goals. Reveal the unconscious "immune system" protecting you from change',
    whenToUse: [
      'Stuck on a goal despite consistent effort',
      'Want to understand self-sabotage patterns',
      'Need breakthrough thinking on a persistent problem'
    ],
    timeEstimate: '15 mins',
    depth: 'Deep Work',
    wizardId: 'immunity-to-change',
    module: 'mind',
    iconName: 'VectorGate'
  },
  {
    id: 'schema-detective',
    name: 'Schema Detective',
    description: 'Identify Early Maladaptive Schemas—deep emotional patterns from childhood that dictate your reactions and relationships',
    whenToUse: [
      'Experiencing recurring emotional triggers',
      'Want to understand deep relationship patterns',
      'Seeking to identify childhood emotional blueprints'
    ],
    timeEstimate: '45 mins',
    depth: 'Deep Work',
    wizardId: 'schema-detective',
    module: 'mind',
    iconName: 'EngramArchive'
  },
  {
    id: 'schema-reflection',
    name: 'Schema Reflection',
    description: 'Explore emotional blueprints through curated schemas. Self-rate resonance and journal about patterns that shape your life',
    whenToUse: [
      'After Schema Detective, want to go deeper',
      'Exploring one specific emotional pattern',
      'Seeking therapeutic insight into a schema'
    ],
    timeEstimate: '30-45 mins',
    depth: 'Deep Work',
    wizardId: 'schema-reflection',
    module: 'mind',
    iconName: 'CrystalLattice'
  },
  {
    id: 'bias-finder',
    name: 'Bias Finder',
    description: 'AI-guided Socratic inquiry to identify cognitive biases in your thinking',
    whenToUse: [
      'Making an important decision',
      'Want to question your assumptions',
      'Seeking more objective perspective on an issue'
    ],
    timeEstimate: '15-20 mins',
    depth: 'Practice',
    wizardId: 'biasfinder',
    module: 'mind',
    iconName: 'CipherWeave'
  },
  {
    id: 'cobis',
    name: 'CoBi4s – Cognitive Biases Explorer',
    description: 'Interactive guide to cognitive biases and logical fallacies with real-world scenarios',
    whenToUse: [
      'Want to train awareness of biases',
      'Learning about decision-making errors',
      'Exploring cognitive psychology interactively'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Practice',
    wizardId: 'cobis',
    module: 'mind',
    iconName: 'NeuralConvergence'
  },
  {
    id: 'perspective-shifter',
    name: 'Perspective Shifter',
    description: 'Systematically adopt 1st, 2nd, and 3rd person views on a situation to see all angles',
    whenToUse: [
      'Feeling stuck in one perspective',
      'Want to understand another\'s viewpoint',
      'Seeking more nuanced view of a conflict'
    ],
    timeEstimate: '15-20 mins',
    depth: 'Practice',
    wizardId: 'ps',
    module: 'mind',
    iconName: 'Crucible'
  },
  {
    id: 'polarity-mapper',
    name: 'Polarity Mapper',
    description: 'Manage complex "both/and" tensions effectively. Navigate competing values and perspectives',
    whenToUse: [
      'Facing a dilemma with no clear answer',
      'Managing tension between competing values',
      'Seeking integrated approach to paradox'
    ],
    timeEstimate: '20-25 mins',
    depth: 'Deep Work',
    wizardId: 'pm',
    module: 'mind',
    iconName: 'Crucible'
  },
  {
    id: 'subject-object',
    name: 'Subject-Object Awareness',
    description: 'Move unconscious patterns from subject to object. Develop meta-awareness of your operating system',
    whenToUse: [
      'Want to understand your assumptions',
      'Seeking to make unconscious patterns visible',
      'Exploring what "runs" you vs what you run'
    ],
    timeEstimate: '20 mins',
    depth: 'Deep Work',
    wizardId: 'so',
    module: 'mind',
    iconName: 'FocusAperture'
  },
  {
    id: 'role-alignment',
    name: 'Role Alignment',
    description: 'Align the roles you play (parent, professional, friend) with your deeper values and authentic self',
    whenToUse: [
      'Experiencing identity confusion',
      'Feeling fragmented across roles',
      'Wanting authenticity in your roles'
    ],
    timeEstimate: '25-30 mins',
    depth: 'Deep Work',
    wizardId: 'role-alignment',
    module: 'mind',
    iconName: 'FocusAperture'
  },
  {
    id: 'eight-zones',
    name: '8 Zones of Knowing',
    description: 'Integral methodological pluralism framework. Map your relationship to 8 ways of knowing',
    whenToUse: [
      'Want to balance intuition, logic, emotion, and somatic awareness',
      'Exploring integral approaches to knowledge',
      'Seeking multi-perspective framework for understanding'
    ],
    timeEstimate: '30-45 mins',
    depth: 'Deep Work',
    wizardId: 'eight-zones',
    module: 'mind',
    iconName: 'HyperTesseract'
  },
  {
    id: 'adaptive-cycle',
    name: 'Adaptive Cycle',
    description: 'Map your system across growth and renewal phases. Navigate change cycles with resilience',
    whenToUse: [
      'In transition or major life change',
      'Experiencing crisis or breakdown',
      'Want to understand where you are in renewal cycle'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Practice',
    wizardId: 'adaptive-cycle',
    module: 'mind',
    iconName: 'Chronolith'
  }
];

// ============================================================================
// SHADOW TOOLS (Purple Module)
// ============================================================================

export const shadowTools: Tool[] = [
  {
    id: '3-2-1-process',
    name: '3-2-1 Process',
    description: 'Transform reactive emotions into integrated wisdom. Work with strong feelings toward someone or something',
    whenToUse: [
      'Strong emotional reaction to someone',
      'Triggered or activated by external event',
      'Want to integrate shadow material'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Deep Work',
    wizardId: '3-2-1',
    module: 'shadow',
    iconName: 'UmbraFragment'
  },
  {
    id: 'ifs-process',
    name: 'IFS (Internal Family Systems)',
    description: 'Map and dialogue with your inner parts. Resolve inner conflict and self-sabotage patterns',
    whenToUse: [
      'Experiencing inner conflict',
      'Self-sabotaging despite conscious intent',
      'Want to understand your inner ecosystem'
    ],
    timeEstimate: '30-45 mins',
    depth: 'Deep Work',
    wizardId: 'ifs',
    module: 'shadow',
    iconName: 'QuantumEntanglement'
  },
  {
    id: 'memory-recon',
    name: 'Memory Reconsolidation',
    description: 'Reprocess and update painful memories. Transform stuck traumatic memories into integrated wisdom',
    whenToUse: [
      'Stuck memory that keeps replaying',
      'Traumatic event still activates nervous system',
      'Want to update implicit memory'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Deep Work',
    wizardId: 'memory-recon',
    module: 'shadow',
    iconName: 'EchoSphere'
  },
  {
    id: 'shadow-journaling',
    name: 'Shadow Journaling',
    description: 'Free-form shadow exploration. Unstructured journaling to access and integrate shadow material',
    whenToUse: [
      'Want general shadow work without structure',
      'Exploring disowned parts of self',
      'Processing difficult material'
    ],
    timeEstimate: '15-30 mins',
    depth: 'Deep Work',
    wizardId: 'shadow-journaling',
    module: 'shadow',
    iconName: 'VoidBloom'
  },
  {
    id: 'axis',
    name: 'AXIS',
    description: 'Turn AI into a focused analyst. Frame your session, go deep, generate a brief to continue next time',
    whenToUse: [
      'Need AI-powered analysis on complex topics',
      'Want structured exploration with continuity',
      'Seeking deep insights with external dialogue'
    ],
    timeEstimate: '20-40 mins',
    depth: 'Deep Work',
    wizardId: 'axis',
    module: 'shadow',
    iconName: 'ParadoxGate'
  },
  {
    id: 'psychedelic-prep',
    name: 'Psychedelic Prep',
    description: 'Prepare for a psychedelic experience with AI-guided intention-setting, safety planning, and mental/emotional readiness assessment',
    whenToUse: [
      'Planning a psychedelic therapy or ceremonial experience',
      'Need preparation guidance and safety support',
      'Want to clarify intention and set before the journey'
    ],
    timeEstimate: '30-45 mins',
    depth: 'Transformative Work',
    wizardId: 'psychedelic-prep',
    module: 'shadow',
    iconName: 'VesicaSacra'
  },
  {
    id: 'psychedelic-integration',
    name: 'Psychedelic Integration',
    description: 'Process and integrate a psychedelic experience with narrative reflection, meaning-making, and concrete integration practices',
    whenToUse: [
      'Integrating insights from a recent psychedelic journey',
      'Seeking meaning-making from a transformative experience',
      'Want structured follow-up after the experience'
    ],
    timeEstimate: '30-45 mins',
    depth: 'Transformative Work',
    wizardId: 'psychedelic-integration',
    module: 'shadow',
    iconName: 'EnsoTriunity'
  }
];

// ============================================================================
// BODY TOOLS (Emerald Module)
// ============================================================================

export const bodyTools: Tool[] = [
  {
    id: 'body-architect',
    name: 'Integral Body Architect',
    description: 'Generate personalized training plan combining yang (strength, power) and yin (mobility, restoration)',
    whenToUse: [
      'Want structured fitness plan aligned with ILP',
      'Seeking balance between intensity and recovery',
      'Need integral approach to physical development'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Assessment',
    wizardId: 'body-architect',
    module: 'body',
    iconName: 'VesselFrame'
  },
  {
    id: 'dynamic-workout',
    name: 'Dynamic Workout Architect',
    description: 'Create adaptive workout programs. Generate specific sessions with progression and variation',
    whenToUse: [
      'Need workout variety and progression',
      'Want AI-guided training design',
      'Seeking personalized exercise programming'
    ],
    timeEstimate: '15-20 mins',
    depth: 'Practice',
    wizardId: 'dynamic-workout',
    module: 'body',
    iconName: 'PulseMatrix'
  },
  {
    id: 'somatic-practice',
    name: 'Somatic Practice & Embodiment',
    description: 'Embodiment and nervous system regulation. Return to body awareness and reset your nervous system',
    whenToUse: [
      'Feeling disconnected from body',
      'Dysregulated nervous system',
      'Want to deepen body awareness'
    ],
    timeEstimate: '15-25 mins',
    depth: 'Practice',
    wizardId: 'somatic-practice',
    module: 'body',
    iconName: 'SomaticPillar'
  },
  {
    id: 'bioenergetics',
    name: 'Bioenergetics & Breathing',
    description: 'Breathwork for energy and release. Shift your energetic state through conscious breathing',
    whenToUse: [
      'Need to shift energy state',
      'Want to release physical tension',
      'Seeking nervous system regulation through breath'
    ],
    timeEstimate: '10-20 mins',
    depth: 'Practice',
    wizardId: 'bioenergetics',
    module: 'body',
    iconName: 'ResonanceField'
  },
  {
    id: 'scarlett',
    name: 'Scarlett',
    description: 'Expert guidance on sexual health, desire, pleasure, and embodiment (18+ only). Private conversations with Dr. Vex.',
    whenToUse: [
      'Seeking guidance on sexual health and desire',
      'Want to explore pleasure and embodiment',
      'Interested in somatic sexuality practices'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Deep Work',
    wizardId: 'sexology-coach',
    module: 'body',
    iconName: 'RosaCrucis'
  }
];

// ============================================================================
// SPIRIT TOOLS (Amber Module)
// ============================================================================

export const spiritTools: Tool[] = [
  {
    id: 'meditation-finder',
    name: 'Meditation Practice Finder',
    description: 'Discover your ideal meditation style from 12+ traditions and approaches',
    whenToUse: [
      'New to meditation',
      'Want to find your practice',
      'Seeking meditation style that resonates'
    ],
    timeEstimate: '15-20 mins',
    depth: 'Assessment',
    wizardId: 'meditation-finder',
    module: 'spirit',
    iconName: 'AstralCompass'
  },
  {
    id: 'big-mind',
    name: 'Big Mind Process',
    description: 'Voice dialogue with archetypal perspectives. Access transcendent wisdom and integrated perspectives',
    whenToUse: [
      'Want transpersonal perspective shift',
      'Seeking voice of wisdom or compassion',
      'Exploring non-dual consciousness'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Deep Work',
    wizardId: 'big-mind',
    module: 'spirit',
    iconName: 'OuroborosGate'
  },
  {
    id: 'jhana-guide',
    name: 'Jhana/Samadhi Guide',
    description: 'Concentration meditation training. Navigate the four jhana states and deep absorption states',
    whenToUse: [
      'Want to deepen meditative absorption',
      'Interested in concentration practices',
      'Seeking to access samadhi states'
    ],
    timeEstimate: '25-45 mins',
    depth: 'Deep Work',
    wizardId: 'jhana-guide',
    module: 'spirit',
    iconName: 'SeedOfLife'
  },
  {
    id: 'consciousness-graph',
    name: 'Consciousness Development Graph',
    description: 'Map your consciousness development. Assess your stage and trajectory of spiritual development',
    whenToUse: [
      'Want to understand spiritual development stage',
      'Curious about consciousness evolution',
      'Seeking framework for integral spirituality'
    ],
    timeEstimate: '20-30 mins',
    depth: 'Assessment',
    wizardId: 'consciousness-graph',
    module: 'spirit',
    iconName: 'OrbitEclipse'
  },
  {
    id: 'insight-map',
    name: 'Insight Practice Map',
    description: 'Navigate insight meditation practices. Explore vipassana traditions and penetrative wisdom practices',
    whenToUse: [
      'Working with vipassana or insight traditions',
      'Want guidance on insight practice',
      'Seeking to deepen wisdom through seeing'
    ],
    timeEstimate: '25-40 mins',
    depth: 'Deep Work',
    wizardId: 'insight-map',
    module: 'spirit',
    iconName: 'OuroborosKey'
  },
  {
    id: 'tree-of-life',
    name: 'Tree of Life Coaching',
    description: 'Kabbalistic coaching through the 11 Sephirot. Explore consciousness development via archetypal wisdom',
    whenToUse: [
      'Seeking archetypal developmental guidance',
      'Working with Kabbalistic frameworks',
      'Want perspective shift through Sephirotic lenses'
    ],
    timeEstimate: '20-45 mins',
    depth: 'Deep Work',
    wizardId: 'tree-of-life',
    module: 'spirit',
    iconName: 'TwinPillars'
  },
  {
    id: 'advaita-master',
    name: 'Advaita Master Coach',
    description: 'Non-dual philosophy transmission. Direct pointing to the nature of Self through Advaita Vedanta inquiry',
    whenToUse: [
      'Seeking non-dual philosophy guidance',
      'Want direct pointing to the Self',
      'Exploring dissolution of seeker through inquiry'
    ],
    timeEstimate: '20-40 mins',
    depth: 'Deep Work',
    wizardId: 'advaita',
    module: 'spirit',
    iconName: 'Merkaba'
  }
];

// ============================================================================
// MODULE DEFINITIONS
// ============================================================================

export const modules: Module[] = [
  {
    id: 'mind',
    label: 'Mind Tools',
    description: 'Cognitive development, emotional patterns, and meaning-making',
    color: 'blue',
    count: mindTools.length,
    tools: mindTools
  },
  {
    id: 'shadow',
    label: 'Shadow Tools',
    description: 'Integration, transformation, and healing of disowned material',
    color: 'purple',
    count: shadowTools.length,
    tools: shadowTools
  },
  {
    id: 'body',
    label: 'Body Tools',
    description: 'Physical development, nervous system regulation, and embodiment',
    color: 'emerald',
    count: bodyTools.length,
    tools: bodyTools
  },
  {
    id: 'spirit',
    label: 'Spirit Tools',
    description: 'Consciousness development, meditation, and transcendent wisdom',
    color: 'amber',
    count: spiritTools.length,
    tools: spiritTools
  }
];

// ============================================================================
// COLOR MAPPING
// ============================================================================

export const colorMap = {
  blue: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    borderActive: 'border-blue-500/60',
    text: 'text-blue-300',
    textHover: 'text-blue-400',
    ctaButton: 'bg-blue-600 hover:bg-blue-700'
  },
  purple: {
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    borderActive: 'border-purple-500/60',
    text: 'text-purple-300',
    textHover: 'text-purple-400',
    ctaButton: 'bg-purple-600 hover:bg-purple-700'
  },
  emerald: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    borderActive: 'border-emerald-500/60',
    text: 'text-emerald-300',
    textHover: 'text-emerald-400',
    ctaButton: 'bg-emerald-600 hover:bg-emerald-700'
  },
  amber: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    borderActive: 'border-amber-500/60',
    text: 'text-amber-300',
    textHover: 'text-amber-400',
    ctaButton: 'bg-amber-600 hover:bg-amber-700'
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getToolById(toolId: string): Tool | undefined {
  return [...mindTools, ...shadowTools, ...bodyTools, ...spiritTools].find(
    tool => tool.id === toolId
  );
}

export function getModuleById(moduleId: ModuleId): Module | undefined {
  return modules.find(m => m.id === moduleId);
}

export function getAllTools(): Tool[] {
  return [...mindTools, ...shadowTools, ...bodyTools, ...spiritTools];
}
