import { getAllTools, type ModuleId } from './toolsData';
import { WIZARD_PROGRESSION_MAP } from './wizardProgressionMap';

export interface WizardDefinition {
  id: string;
  routeId: string;
  sessionType: string;
  module: ModuleId;
  name: string;
  coachId: string;
  aliases: readonly string[];
  legacySessionTypes?: readonly string[];
  nextWizardId?: string;
}

const SESSION_TYPES: Record<string, string> = {
  '321': 'three_two_one',
  ifs: 'ifs_session',
  bias: 'bias_detective',
  biasfinder: 'bias_finder',
  so: 'subject_object_explorer',
  ps: 'perspective_shifter',
  pm: 'polarity_mapper',
  kegan: 'kegan_assessment',
  jhana: 'jhana_tracker',
  somatic: 'somatic_practice',
  bioenergetics: 'bioenergetics',
  meditation: 'meditation_finder',
  'role-alignment': 'role_alignment',
  'eight-zones': 'eight_zones',
  'adaptive-cycle': 'adaptive_cycle',
  'big-mind': 'big_mind_process',
  'memory-reconsolidation': 'memory_reconsolidation',
  'shadow-journaling': 'shadow_journaling',
  'integral-body-architect': 'integral_body_plan',
  'dynamic-workout-architect': 'workout_program',
  'schema-detective': 'schema_detective',
  'context-ai': 'context_ai_root_cause',
  'immunity-to-change': 'immunity_to_change',
  'decision-wizard': 'decision_wizard',
  'examining-core-belief': 'examining_core_belief',
  'schema-reflection': 'schema_reflection',
  'psychedelic-hub': 'psychedelic_journey',
  'sexology-coach': 'sexology_coach',
  'tree-of-life': 'tree_of_life',
  'dbt-coach': 'dbt_coach',
  advaita: 'advaita',
  'therapy-style': 'therapy_style',
  'moral-reasoning': 'moral_reasoning',
  'states-training': 'states_training',
  'golden-shadow': 'golden_shadow',
  'attachment-practice': 'attachment_practice',
  'contemplative-inquiry': 'contemplative_inquiry',
  tonglen: 'tonglen',
  'integral-civic-practice': 'integral_civic_practice',
  'ultimate-concern': 'ultimate_concern',
  'generativity-map': 'generativity_map',
  interoception: 'interoception',
  'somatic-cartography': 'somatic_cartography',
  'integral-practice-designer': 'integral_practice_designer',
  'cbm-interpretation-lens': 'cbm_interpretation_lens',
  'coherence-audit': 'coherence_audit',
  'relational-field': 'relational_field_mapper',
  'life-arch': 'life_architecture',
  'cultural-shadow': 'cultural_shadow_excavator',
  '4-quadrant-catalyst': 'four_quadrant_catalyst',
  chronobiology: 'chronobiology_protocol',
  relational: 'relational_pattern_tracker',
  'relational-blueprint': 'relational_blueprint',
  'polyvagal-trainer': 'polyvagal_trainer',
  'reality-tunnel': 'reality_tunnel',
  'defusion-lab': 'defusion_lab',
  'daily-checkin': 'daily_checkin',
  'enneagram-compass': 'enneagram_compass',
  'epistemic-crucible': 'epistemic_crucible',
  'mourning-field': 'mourning_field',
  'phenomenon-mapper': 'phenomenon_mapper',
  'structure-of-feeling': 'structure_of_feeling',
  'return-of-ritual': 'return_of_ritual',
  'quantified-self': 'quantified_self',
  'inner-compass': 'inner_compass',
  'archetypal-contemplation': 'archetypal_contemplation',
  axis: 'axis',
};

const ROUTE_ALIASES: Record<string, readonly string[]> = {
  '321': ['three-two-one', 'threeTwoOne', '3-2-1-process'],
  bias: ['biasDetective'],
  ifs: ['ifs'],
  'memory-reconsolidation': ['memoryReconsolidation'],
  'big-mind': ['bigMind'],
  'shadow-journaling': ['shadowJournaling'],
  'psychedelic-hub': ['psychedelicJourney'],
  'reality-tunnel': ['realityTunnel'],
  'defusion-lab': ['defusionLab'],
  'mourning-field': ['mourningField'],
  ps: ['perspectiveShifter'],
  pm: ['polarityMapper'],
  kegan: ['keganAssessment', 'kegan-stage'],
  jhana: ['jhanaTracker', 'jhana-guide'],
  meditation: ['meditationFinder', 'meditation-finder'],
  somatic: ['somaticGenerator'],
  'integral-body-architect': ['bodyArchitect', 'body-architect'],
  'dynamic-workout-architect': ['dynamicWorkoutArchitect', 'dynamic-workout'],
  'polyvagal-trainer': ['polyvagalTrainer'],
  'eight-zones': ['eightZones'],
  'adaptive-cycle': ['adaptiveCycle'],
  'decision-wizard': ['decisionWizard'],
  'examining-core-belief': ['examiningCoreBelief'],
  'schema-detective': ['schemaDetective'],
  'dbt-coach': ['dbtCoach'],
  'states-training': ['statesTraining'],
  'contemplative-inquiry': ['contemplativeInquiry'],
  'tree-of-life': ['treeOfLife'],
  'ultimate-concern': ['ultimateConcern'],
  'integral-practice-designer': ['integralPracticeDesigner', 'practice-designer'],
  'sexology-coach': ['sexologyCoach', 'scarlett'],
  'therapy-style': ['therapyStyle'],
  'chronobiology': ['chronobiologyProtocol'],
  'life-arch': ['lifeArchitecture'],
  'four-quadrant-catalyst': ['fourQuadrantCatalyst'],
  'epistemic-crucible': ['epistemicCrucible'],
  'immunity-to-change': ['immunityToChange'],
  'moral-reasoning': ['moralReasoning'],
  'golden-shadow': ['goldenShadow'],
  'attachment-assessment': ['attachmentAssessment'],
  'attachment-practice': ['attachmentPractice'],
  'role-alignment': ['roleAlignment'],
  'relational-blueprint': ['relationalBlueprint'],
  'relational-field': ['relationalField'],
  'cultural-shadow': ['culturalShadow'],
  'coherence-audit': ['coherenceAudit'],
  'daily-checkin': ['dailyCheckin'],
  'enneagram-compass': ['enneagramCompass'],
  'integral-civic-practice': ['integralCivicPractice'],
  'inner-compass': ['innerCompass'],
  'archetypal-contemplation': ['archetypalContemplation'],
  'quantified-self': ['quantifiedSelf'],
  'structure-of-feeling': ['structureOfFeeling'],
  'return-of-ritual': ['returnOfRitual'],
};

const LEGACY_SESSION_TYPES: Record<string, readonly string[]> = {
  'coherence-audit': ['Coherence Audit'],
  'life-arch': ['Life Architecture Wizard'],
  'relational-field': ['Relational Field Mapper'],
  'cultural-shadow': ['Cultural Shadow Excavator'],
  'states-training': ['States Training'],
  'golden-shadow': ['golden_shadow'],
  'mourning-field': ['Mourning Field'],
  'epistemic-crucible': ['Epistemic Crucible'],
  'four-quadrant-catalyst': ['4-Quadrant Catalyst'],
  'chronobiology': ['Chronobiology Protocol'],
  'polyvagal-trainer': ['Polyvagal Trainer'],
  'quantified-self': ['Quantified Self'],
  'interoception': ['Interoception'],
  'return-of-ritual': ['Return of Ritual'],
  'inner-compass': ['inner_compass'],
  'relational-blueprint': ['relational_blueprint'],
  'contemplative-inquiry': ['contemplative_inquiry'],
  'defusion-lab': ['Defusion Lab'],
  'enneagram-compass': ['Enneagram Compass'],
};

const ROUTE_ONLY_DEFINITIONS: readonly WizardDefinition[] = [
  {
    id: 'context-ai',
    routeId: 'context-ai',
    sessionType: SESSION_TYPES['context-ai'],
    module: 'spirit',
    name: 'Context-AI Root Cause',
    coachId: 'context-ai',
    aliases: [],
  },
  {
    id: 'somatic-cartography',
    routeId: 'somatic-cartography',
    sessionType: SESSION_TYPES['somatic-cartography'],
    module: 'body',
    name: 'Somatic Cartography',
    coachId: 'somatic-cartography',
    aliases: [],
  },
  {
    id: 'attachment-assessment',
    routeId: 'attachment-assessment',
    sessionType: 'attachment_assessment',
    module: 'body',
    name: 'Attachment Assessment',
    coachId: 'attachment-assessment',
    aliases: ['attachmentAssessment'],
  },
  {
    id: 'sota-dashboard',
    routeId: 'sota-dashboard',
    sessionType: 'sota_dashboard',
    module: 'mind',
    name: 'State of the Art Dashboard',
    coachId: 'sota-dashboard',
    aliases: [],
  },
];

const toolDefinitions: WizardDefinition[] = getAllTools().map((tool) => {
  const routeId = tool.wizardId;
  const progression = WIZARD_PROGRESSION_MAP[routeId] ?? WIZARD_PROGRESSION_MAP[tool.id];

  return {
    id: routeId,
    routeId,
    sessionType: SESSION_TYPES[routeId] ?? routeId.replace(/-/g, '_'),
    module: tool.module,
    name: tool.name,
    coachId: routeId,
    aliases: [tool.id, ...(ROUTE_ALIASES[routeId] ?? [])],
    legacySessionTypes: LEGACY_SESSION_TYPES[routeId],
    nextWizardId: progression?.nextWizardId,
  };
});

export const WIZARD_REGISTRY: readonly WizardDefinition[] = [
  ...toolDefinitions,
  ...ROUTE_ONLY_DEFINITIONS,
];

const definitionsById = new Map(WIZARD_REGISTRY.map((definition) => [definition.id, definition]));
const aliasesToId = new Map<string, string>();

for (const definition of WIZARD_REGISTRY) {
  aliasesToId.set(definition.id, definition.id);
  for (const alias of definition.aliases) aliasesToId.set(alias, definition.id);
}

export function resolveWizardId(input: string): string | null {
  const normalized = input.trim();
  return aliasesToId.get(normalized) ?? null;
}

export function getWizardDefinition(input: string): WizardDefinition | null {
  const id = resolveWizardId(input);
  return id ? definitionsById.get(id) ?? null : null;
}

export function getWizardSessionType(input: string): string | null {
  return getWizardDefinition(input)?.sessionType ?? null;
}

export function getWizardSessionTypes(input: string): readonly string[] {
  const definition = getWizardDefinition(input);
  if (!definition) return [];
  return [definition.sessionType, ...(definition.legacySessionTypes ?? [])];
}
