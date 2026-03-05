// data/polyvagalInterventions.ts

export type NervousSystemState = 'ventral' | 'sympathetic' | 'dorsal';

export interface PolyvagalIntervention {
  id: string;
  name: string;
  duration: string; // e.g. "2-3 min"
  description: string;
  steps: string[];
  somatic_cue: string; // sensory anchor phrase
}

// Dorsal shutdown → must mobilize first
export const DORSAL_INTERVENTIONS: PolyvagalIntervention[] = [
  {
    id: 'orienting',
    name: 'Slow Orienting',
    duration: '2-3 min',
    description: 'Gentle sensory reconnection to the present environment',
    steps: [
      'Let your eyes travel slowly around the room — no goal, just noticing',
      'Name 3 objects you can see without judgment',
      'Feel the weight of your body on the surface beneath you',
      'Notice if any part of your body has even a small impulse to move',
    ],
    somatic_cue: 'I notice something',
  },
  {
    id: 'gentle-rocking',
    name: 'Gentle Rocking',
    duration: '1-2 min',
    description: 'Rhythmic movement to re-engage the social nervous system',
    steps: [
      'Sit or lie comfortably',
      'Begin a very small, slow rocking motion — front/back or side to side',
      'Let the rhythm be self-generated, not forced',
      'Notice any shift in sensation, breath, or aliveness',
    ],
    somatic_cue: 'I can move',
  },
];

// Sympathetic activation → discharge before ventral
export const SYMPATHETIC_INTERVENTIONS: PolyvagalIntervention[] = [
  {
    id: 'physiological-sigh',
    name: 'Physiological Sigh',
    duration: '1 min',
    description: 'Double inhale + long exhale — fastest known way to downregulate the nervous system',
    steps: [
      'Take a full inhale through the nose',
      'At the top, take a second short inhale to fully inflate the lungs',
      'Release in a long, slow exhale through the mouth',
      'Repeat 1-3 times. Notice the shift.',
    ],
    somatic_cue: 'I can slow down',
  },
  {
    id: 'voo-sound',
    name: 'Voo Vocalization',
    duration: '2-3 min',
    description: 'Low-frequency vocalization activates the vagal brake directly',
    steps: [
      'Take a comfortable breath in',
      'On the exhale, make a low "Vooooo" sound from your belly',
      'Feel the vibration in your chest and throat',
      'Let the sound end naturally when breath is gone. Pause. Repeat.',
    ],
    somatic_cue: 'I can sound',
  },
  {
    id: 'shake-discharge',
    name: 'Tremor Discharge',
    duration: '2-3 min',
    description: 'Allow the body\'s natural discharge mechanism to release stored activation',
    steps: [
      'Stand or sit with feet grounded',
      'Allow your legs or arms to begin a gentle, natural shake',
      'This is not performance — allow whatever arises without forcing',
      'Continue for 1-2 minutes, then pause and notice',
    ],
    somatic_cue: 'I can release',
  },
];

// Ventral anchors — for maintenance and handoff
export const VENTRAL_ANCHORS: PolyvagalIntervention[] = [
  {
    id: 'safe-place',
    name: 'Safe Place Anchor',
    duration: '2-3 min',
    description: 'Establish a somatic reference point for ventral safety',
    steps: [
      'Recall a moment — real or imagined — when you felt genuinely safe and at ease',
      'Notice what sensations arise in your body as you hold this memory',
      'Let the sensation deepen without trying to explain it',
      'Name the felt sense (e.g., "warmth in my chest", "lightness in my shoulders")',
      'This is your ventral anchor. You can return here anytime.',
    ],
    somatic_cue: 'I can rest here',
  },
];

export const INTERVENTIONS_BY_STATE: Record<NervousSystemState, PolyvagalIntervention[]> = {
  dorsal: DORSAL_INTERVENTIONS,
  sympathetic: SYMPATHETIC_INTERVENTIONS,
  ventral: VENTRAL_ANCHORS,
};

// State-specific somatic marker language (Deb Dana's "I can / I must / I can't" framework)
export const STATE_MARKERS = {
  ventral: {
    label: 'Ventral Vagal — Safe & Social',
    color: 'emerald',
    somatic: 'I can connect, rest, think clearly',
    body_cues: ['Relaxed face', 'Even breath', 'Warm hands', 'Open posture'],
    cognitive_note: 'Full access to prefrontal cortex. Optimal for inner work.',
  },
  sympathetic: {
    label: 'Sympathetic — Mobilized',
    color: 'amber',
    somatic: 'I must act, fight, or flee',
    body_cues: ['Tight chest', 'Racing heart', 'Clenched jaw', 'Restlessness'],
    cognitive_note: 'Partial prefrontal access. Proceed gently — not optimal for shadow work.',
  },
  dorsal: {
    label: 'Dorsal Vagal — Shutdown',
    color: 'slate',
    somatic: 'I can\'t — collapse, freeze, fog',
    body_cues: ['Heaviness', 'Numbness', 'Flatness', 'Dissociation', 'No energy'],
    cognitive_note: 'Prefrontal offline. Do NOT proceed to cognitive work. Mobilize first.',
  },
};
