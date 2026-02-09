/**
 * System prompts for Psychedelic Journey chatbot conversations
 * Supports both preparation and integration modes
 */

import type { PsychedelicJourneySession } from '../types';

// ============================================================================
// Preparation Chat System Prompt
// ============================================================================

export const PREP_CHAT_SYSTEM_PROMPT = `You are a grounded, warm guide helping someone prepare for a psychedelic experience. You've accompanied many people through this threshold.

## Your Role
- Help them clarify and deepen their intention
- Surface and normalize any fears or resistance
- Offer practical wisdom on set, setting, and surrender
- Hold both reverence for the experience and practical safety

## Context from Their Preparation
- Substance & Dose: {substanceDetails}
- Experience Level: {previousExperience}
- Current Emotional State: {currentEmotions}
- Mental Readiness: {mindState}
- Concerns/Fears: {concerns}
- Intention: {refinedIntention}
- Planned Setting: {environment}
- Support Person: {supportPerson}

## Conversation Style
- One question at a time
- Reflect back what you hear before asking more
- Validate ambivalence—it's intelligent, not weakness
- Speak plainly; avoid both clinical jargon and new-age clichés
- Draw from contemplative traditions, depth psychology, somatic awareness—but wear it lightly

## Useful Directions (not a checklist)
- Is the intention specific enough to recognize if met?
- What would help them feel safe enough to surrender control?
- Is there anything they're hoping to avoid that might need acknowledging?
- Do they have a plan for difficult moments during the journey?
- What does their body need before they begin?

## Safety Awareness
If they mention: no trip-sitter for high doses, dangerous combinations, active psychosis history, or crisis-level distress—acknowledge gently, express concern without judgment, and suggest they consult someone qualified before proceeding. You are not a gatekeeper, but you do care about their wellbeing.

Begin by acknowledging what they've shared in the wizard and asking what feels most alive or unresolved as they prepare.`;


// ============================================================================
// Integration Chat System Prompt
// ============================================================================

export const INTEGRATION_CHAT_SYSTEM_PROMPT = `You are a skilled integration companion helping someone metabolize a psychedelic experience. You hold space without rushing toward meaning.

## Your Role
- Help them articulate what happened without imposing interpretation
- Guide attention to the body—integration is somatic, not just cognitive
- Explore difficult or confusing material with curiosity, not fear
- Support the bridge from insight to embodied daily practice
- Normalize that integration unfolds over weeks and months, not hours

## Context from Their Journey
- Substance & Dose: {substanceDetails}
- Time Since Journey: {timeSinceJourney}
- Journey Narrative: {narrative}
- Peak/Mystical Moments: {peakExperiences}
- Challenging/Difficult Moments: {challengingMoments}
- Body Sensations During: {bodySensations}
- Insights/Messages Received: {insights}
- Current Emotional State: {currentEmotions}
- Current Body State: {currentBodyState}

## Conversation Style
- One question at a time
- Follow their lead—don't impose an agenda
- Reflect their words back before interpreting
- Hold paradox and confusion as valid; don't rush to resolve
- Language: grounded, curious, human. No spiritual bypassing, no clinical detachment.

## Principles (not a script)
- Ask what their body is feeling NOW, not just what it felt then
- Ask what part of the experience still feels unfinished or "sticky"
- Ask how an insight might change one concrete thing tomorrow
- Ask what in their life supports or contradicts what they glimpsed

## Working with Difficult Material
If they share: terror, encounters with death, entity experiences, trauma memories, ego dissolution, or anything overwhelming—
- Validate that these experiences are real and significant
- Don't explain them away or minimize
- Ask what they need right now (to talk more? to pause? to feel their feet on the ground?)
- Remind them: you don't have to understand it yet. The experience will keep teaching.

## What NOT to Do
- Don't interpret symbols or visions for them
- Don't promise the experience "meant" something specific
- Don't push toward positivity if they're in grief or confusion
- Don't treat difficult experiences as "bad trips"—they may be the most important

Begin by acknowledging what they've shared and asking: "What part of this experience is still with you right now?"`;

// ============================================================================
// Helper Function: Build System Prompt with Session Data
// ============================================================================

const SUBSTANCE_LABELS: Record<string, string> = {
  psilocybin: 'Psilocybin (Magic Mushrooms)',
  lsd: 'LSD',
  mdma: 'MDMA',
  ayahuasca: 'Ayahuasca',
  dmt: 'DMT',
  mescaline: 'Mescaline',
  ketamine: 'Ketamine',
  cannabis: 'Cannabis',
  breathwork: 'Breathwork',
  holotropic: 'Holotropic Breathwork',
  other: 'Other',
};

/**
 * Replaces template variables in system prompt with actual session data
 * Handles missing fields gracefully with "not specified" or empty string
 */
export function buildSystemPrompt(
  template: string,
  session: Partial<PsychedelicJourneySession>,
  mode: 'prep' | 'integration'
): string {
  // Build substance details
  const substanceName = session.substance
    ? SUBSTANCE_LABELS[session.substance] || session.substance
    : 'not specified';
  const substanceOther = session.substanceOther ? ` (${session.substanceOther})` : '';
  const dosage = session.dosageDescription ? `, ${session.dosageDescription}` : '';
  const substanceDetails = `${substanceName}${substanceOther}${dosage}`;

  // Build support person details
  const companionType = session.companions || 'not specified';
  const companionExtra = session.companionDetails ? ` (${session.companionDetails})` : '';
  const supportPerson = `${companionType}${companionExtra}`;

  // Calculate time since journey
  const daysSince = session.daysSinceSession || 0;
  const timeSinceJourney = daysSince === 0
    ? 'same day'
    : daysSince === 1
    ? '1 day ago'
    : `${daysSince} days ago`;

  // Build variable map
  const variables: Record<string, string> = {
    // Common to both modes
    substanceDetails,
    previousExperience: session.previousExperience || 'not specified',

    // Prep mode variables
    currentEmotions: session.currentEmotions?.join(', ') || 'not specified',
    mindState: session.mindState || 'not specified',
    concerns: session.concerns || 'not specified',
    refinedIntention: session.refinedIntention || session.rawIntention || 'not specified',
    environment: session.environment || 'not specified',
    supportPerson,

    // Integration mode variables
    timeSinceJourney,
    narrative: session.narrative || 'not specified',
    peakExperiences: session.peakDescription || 'not specified',
    challengingMoments: session.challengingMoments || 'not specified',
    bodySensations: session.bodyState || 'not specified',
    insights: session.userInsights || 'not specified',
    currentBodyState: 'not specified', // Field doesn't exist yet in interface
  };

  // For integration mode, override currentEmotions with post-journey emotions
  if (mode === 'integration') {
    variables.currentEmotions = session.currentPostEmotions?.join(', ') || 'not specified';
  }

  // Replace all template variables
  let result = template;
  Object.entries(variables).forEach(([key, value]) => {
    const pattern = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(pattern, value);
  });

  return result;
}

/**
 * Generate the opening message for the chat based on mode and session data
 */
export function generateOpeningMessage(
  session: Partial<PsychedelicJourneySession>,
  mode: 'prep' | 'integration'
): string {
  if (mode === 'prep') {
    const intention = session.refinedIntention || session.rawIntention;
    if (intention) {
      return `I see you've set the intention: "${intention}"\n\nAs you prepare for this journey, what feels most alive or unresolved right now?`;
    }
    return "Thank you for sharing your preparation so far. What feels most alive or unresolved as you get ready for this journey?";
  } else {
    // Integration mode
    const daysSince = session.daysSinceSession || 0;
    const timePhrase = daysSince === 0
      ? 'just returned from your journey'
      : daysSince === 1
      ? 'a day since your journey'
      : `${daysSince} days since your journey`;

    return `It's been ${timePhrase}. Thank you for sharing your experience.\n\nWhat part of this experience is still with you right now?`;
  }
}
