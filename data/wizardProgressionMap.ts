export type ModuleKey = 'shadow' | 'mind' | 'body' | 'spirit';

export interface WizardProgression {
  nextWizardId: string;
  nextTitle: string;
  rationale: string;
  moduleKey: ModuleKey;
}

export const WIZARD_PROGRESSION_MAP: Record<string, WizardProgression> = {
  'shadow-journaling':      { nextWizardId: 'three-two-one',            nextTitle: '3-2-1 Shadow',       rationale: 'Transform the pattern you just named',                moduleKey: 'shadow' },
  '321':                    { nextWizardId: 'ifs',                      nextTitle: 'IFS',                 rationale: 'Meet the part behind the shadow',                      moduleKey: 'shadow' },
  'meditation':             { nextWizardId: 'polyvagal-trainer',        nextTitle: 'Polyvagal Trainer',   rationale: 'Anchor the stillness in your nervous system',          moduleKey: 'body'   },
  'polyvagal-trainer':      { nextWizardId: 'somatic',                  nextTitle: 'Somatic Generator',   rationale: 'Build on your regulated state',                        moduleKey: 'body'   },
  'integral-body-architect': { nextWizardId: 'dynamic-workout-architect', nextTitle: 'Dynamic Workout Architect', rationale: 'Operationalize your weekly plan into a concrete workout program', moduleKey: 'body' },
  'dynamic-workout-architect': { nextWizardId: 'somatic',               nextTitle: 'Somatic Generator',   rationale: 'Reconnect with felt sensation after training',          moduleKey: 'body'   },
  'bioenergetics':          { nextWizardId: 'polyvagal-trainer',        nextTitle: 'Polyvagal Trainer',   rationale: 'Anchor discharge in nervous system safety',            moduleKey: 'body'   },
  'chronobiology':          { nextWizardId: 'integral-body-architect',  nextTitle: 'Integral Body Architect', rationale: 'Embed your energy architecture in a weekly plan',     moduleKey: 'body'   },
  'quantified-self':        { nextWizardId: 'interoception',            nextTitle: 'Interoception',       rationale: 'Move from cultural stance to felt sense',              moduleKey: 'body'   },
  'interoception':          { nextWizardId: 'somatic-cartography',      nextTitle: 'Somatic Cartography', rationale: 'Build a spatial map from your interoceptive awareness',   moduleKey: 'body'   },
  'somatic-cartography':    { nextWizardId: 'polyvagal-trainer',        nextTitle: 'Polyvagal Trainer',   rationale: 'Ground your body map in nervous system regulation',       moduleKey: 'body'   },
  'bias':                   { nextWizardId: 'schema-detective',         nextTitle: 'Schema Detective',    rationale: 'Find the belief beneath the bias',                    moduleKey: 'mind'   },
  'ps':                     { nextWizardId: 'axis',                     nextTitle: 'AXIS',                rationale: 'Enact the shift across all quadrants',                moduleKey: 'mind'   },
  'kegan':                  { nextWizardId: 'immunity-to-change',       nextTitle: 'Immunity to Change',  rationale: 'Turn your developmental edge into change that sticks', moduleKey: 'mind'   },
  'phenomenon-mapper':      { nextWizardId: 'pm',                       nextTitle: 'Polarity Mapper',     rationale: 'Manage the tensions your map revealed',               moduleKey: 'mind'   },
  'moral-reasoning':        { nextWizardId: 'coherence-audit',          nextTitle: 'Coherence Audit',     rationale: 'Test your moral reasoning against lived behavior',    moduleKey: 'mind'   },
  '4-quadrant-catalyst':    { nextWizardId: 'decision-wizard',          nextTitle: 'Decision Wizard',     rationale: 'Bring your anchored insight to your next decision',   moduleKey: 'mind'   },
  'adaptive-cycle':         { nextWizardId: 'life-arch',                nextTitle: 'Life Architecture',   rationale: 'Redesign the containers shaping your system',         moduleKey: 'mind'   },
  'coherence-audit':        { nextWizardId: 'examining-core-belief',    nextTitle: 'Core Belief Inquiry', rationale: 'Excavate the belief beneath your biggest gap',        moduleKey: 'mind'   },
  'decision-wizard':        { nextWizardId: 'ps',                       nextTitle: 'Perspective Shifter', rationale: 'Re-examine your decision from every angle',           moduleKey: 'mind'   },
  'pm':                     { nextWizardId: 'epistemic-crucible',       nextTitle: 'Epistemic Crucible',  rationale: 'Stress-test the beliefs behind each pole',            moduleKey: 'mind'   },
  'epistemic-crucible':     { nextWizardId: '4-quadrant-catalyst',      nextTitle: '4-Quadrant Catalyst', rationale: 'Anchor your recalibrated belief into a 72-hour plan', moduleKey: 'mind'   },
  'life-arch':              { nextWizardId: 'adaptive-cycle',           nextTitle: 'Adaptive Cycle',      rationale: 'Map the growth and release phases of your redesign',  moduleKey: 'mind'   },
  'contemplative-inquiry':  { nextWizardId: 'states-training',         nextTitle: 'States Training',     rationale: 'Move from inquiry into direct practice',              moduleKey: 'spirit' },
  'tree-of-life':           { nextWizardId: 'integral-practice-designer', nextTitle: 'Practice Designer', rationale: 'Design a practice built on your emergence',          moduleKey: 'spirit' },
};
