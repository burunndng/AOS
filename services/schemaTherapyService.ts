/**
 * Schema Therapy Service
 * 
 * Encapsulates all LLM logic and static metadata for the Schema Detective feature.
 * Uses Grok 4.1 (via OpenRouter) as primary model with Gemini fallback.
 * 
 * Based on Jeffrey Young's Schema Therapy framework:
 * - Early Maladaptive Schemas (18 schemas in 5 domains)
 * - Schema Modes (child, coping, parent, healthy adult)
 * - Coping Styles (surrender, avoidance, overcompensation)
 * - Trigger patterns and emotional responses
 */

import type {
  SchemaTestId,
  SchemaTestResponse,
  SchemaTestResult,
  SchemaUnifiedProfile,
  SchemaSession,
  SchemaTestDefinition,
  SchemaName,
  SchemaDomain,
  SchemaMode,
  CopingStyle,
  IdentifiedSchema,
  IdentifiedMode,
  IdentifiedCopingPattern,
  TriggerPattern
} from '../types';
import { getOpenRouterClient, getGeminiClient } from './apiClientFactory';

// ============================================================================
// API Client Helpers
// ============================================================================

/**
 * Call Grok 4.1 as primary LLM
 */
async function callGrokPrimary(prompt: string, maxTokens: number = 3000): Promise<string> {
  try {
    const response = await getOpenRouterClient().chat.completions.create({
      model: 'x-ai/grok-4.1-fast',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: maxTokens
    });
    return response.choices[0]?.message?.content || '';
  } catch (error) {
    throw new Error(`Grok 4.1 primary failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Call Gemini as fallback with optional schema validation
 */
async function callGeminiFallback(
  prompt: string,
  model: string = 'gemini-2.5-flash',
  responseSchema?: any
): Promise<string> {
  try {
    const generationConfig = responseSchema ? {
      responseMimeType: 'application/json',
      responseSchema
    } : undefined;

    const response = await getGeminiClient().models.generateContent({
      model,
      contents: prompt,
      generationConfig,
    });

    if (!response.text) {
      throw new Error('Gemini API response returned empty text');
    }

    return response.text;
  } catch (error) {
    throw new Error(`Gemini fallback failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Call Grok primary, fall back to Gemini with JSON parsing
 */
async function callGrokThenGeminiJson<T>(
  testId: SchemaTestId,
  prompt: string,
  geminiModel: string = 'gemini-2.5-flash',
  responseSchema?: any
): Promise<T> {
  try {
    // Try Grok 4.1 first
    const grokResponse = await callGrokPrimary(prompt);
    const cleanJson = grokResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanJson) as T;
  } catch (grokError) {
    console.warn(`[SchemaTherapyService] Grok 4.1 failed for ${testId}, falling back to Gemini:`, grokError);
    
    // Fallback to Gemini with schema validation
    try {
      const geminiResponse = await callGeminiFallback(prompt, geminiModel, responseSchema);
      const cleanJson = geminiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleanJson) as T;
    } catch (geminiError) {
      const grokMsg = String(grokError).substring(0, 100);
      const geminiMsg = String(geminiError).substring(0, 100);
      throw new Error(
        `[SchemaTherapyService] Both Grok (${grokMsg}) and Gemini (${geminiMsg}) failed for ${testId}`
      );
    }
  }
}

// ============================================================================
// Static Test Metadata
// ============================================================================

/**
 * SCHEMA_TESTS: Static metadata for all 4 Schema Detective tests
 * Used by the wizard for test cards, descriptions, and UI elements
 */
export const SCHEMA_TESTS: Record<SchemaTestId, SchemaTestDefinition> = {
  'core-schema': {
    id: 'core-schema',
    label: 'Core Schema Assessment (EMSA 90-Item)',
    shortDescription: 'Complete the standardized 90-item Early Maladaptive Schema Assessment',
    longDescription: 'This comprehensive assessment uses 90 standardized items (5 per schema) across 18 Early Maladaptive Schemas organized into 5 domains. Rate each statement on a 6-point scale from "Completely untrue" to "Describes me perfectly". Schemas scoring ≥15 (out of 30) are considered present.',
    promptFocus: 'Generate insights from EMSA 90-item assessment scores. Identify which schemas meet the threshold (≥15), analyze domain patterns, and provide evidence-based interpretations of the user\'s schema profile.',
    exampleQuestions: [], // EMSA uses standardized items, not example questions
    recommendedOrder: 1,
    estimatedDuration: '20-25 minutes'
  },

  'mode-identification': {
    id: 'mode-identification',
    label: 'Mode Identification',
    shortDescription: 'Discover your active schema modes and how they manifest',
    longDescription: 'Schema modes are emotional states that we shift between. This test helps identify which modes you activate most frequently - from vulnerable child and angry child modes, to coping modes like the detached protector, to critical parent modes, and the healthy adult mode.',
    promptFocus: 'Identify which schema modes are most active. Focus on child modes (vulnerable, angry, impulsive, undisciplined, happy), maladaptive coping modes (compliant surrender, detached protector, detached self-soother, self-aggrandizer, bully-attack), maladaptive parent modes (punitive parent, demanding parent), and healthy adult mode. Describe activation triggers and typical behaviors for each identified mode.',
    exampleQuestions: [
      'Describe a recent situation where you felt small, powerless, or like a child',
      'When do you feel angry, rebellious, or want to lash out?',
      'How do you emotionally disconnect or numb yourself when overwhelmed?',
      'When do you become harshly self-critical or punishing toward yourself?',
      'In what situations do you feel grounded, balanced, and able to meet your needs healthily?'
    ],
    recommendedOrder: 2,
    estimatedDuration: '12-15 minutes',
    prerequisites: ['core-schema']
  },

  'coping-style': {
    id: 'coping-style',
    label: 'Coping Style Assessment',
    shortDescription: 'Understand how you cope with schema activation',
    longDescription: 'When schemas are triggered, we use one of three coping styles: Surrender (giving in to the schema), Avoidance (avoiding situations that trigger the schema), or Overcompensation (doing the opposite of what the schema predicts). This test identifies your primary coping patterns.',
    promptFocus: 'Analyze how the user copes with schema activation. Identify whether they primarily use Surrender (accepting the schema as true), Avoidance (avoiding triggering situations), or Overcompensation (fighting against the schema). Provide specific examples of how each coping style manifests in daily life and which schemas they\'re associated with.',
    exampleQuestions: [
      'When you feel anxious about rejection, do you withdraw, become clingy, or act overly independent?',
      'How do you handle situations where you might be criticized or judged?',
      'When you feel inadequate, do you avoid challenges, push yourself harder, or give up?',
      'What situations or people do you actively avoid to protect yourself emotionally?',
      'In what ways do you overcompensate for feelings of vulnerability or weakness?'
    ],
    recommendedOrder: 3,
    estimatedDuration: '10-12 minutes',
    prerequisites: ['core-schema']
  },

  'trigger-pattern': {
    id: 'trigger-pattern',
    label: 'Trigger Pattern Analysis',
    shortDescription: 'Map your emotional triggers and typical responses',
    longDescription: 'This assessment helps you identify specific situations, people, or events that activate your schemas, how frequently and intensely they occur, and what your typical emotional and behavioral responses are. Understanding your triggers is key to developing healthier responses.',
    promptFocus: 'Identify specific triggers that activate schemas and modes. For each trigger, assess frequency (rare to constant), intensity (low to extreme), typical emotional and behavioral responses, associated schemas and modes, and current coping strategies used. Provide actionable insights about trigger patterns.',
    exampleQuestions: [
      'What situations consistently trigger strong emotional reactions in you?',
      'Who are the people that most easily activate your schemas?',
      'What kinds of feedback or criticism are hardest for you to hear?',
      'In what contexts do you feel most vulnerable or reactive?',
      'How do you typically respond when these triggers occur?'
    ],
    recommendedOrder: 4,
    estimatedDuration: '12-15 minutes',
    prerequisites: ['core-schema', 'mode-identification']
  }
};

/**
 * EMSA 90-Item Question Bank
 * 18 schemas × 5 items each, organized by 5 domains
 * Each item uses 6-point Likert scale: 1=Completely untrue, 6=Describes me perfectly
 */
interface EMSAItem {
  id: string;
  schemaName: SchemaName;
  domain: SchemaDomain;
  text: string;
}

export const EMSA_90_ITEMS: EMSAItem[] = [
  // Domain 1: Disconnection & Rejection (25 items)
  // Abandonment/Instability (5 items)
  { id: 'emsa_1', schemaName: 'abandonment', domain: 'disconnection-rejection', text: 'I worry that people I feel close to will leave me or abandon me.' },
  { id: 'emsa_2', schemaName: 'abandonment', domain: 'disconnection-rejection', text: 'I need other people too much.' },
  { id: 'emsa_3', schemaName: 'abandonment', domain: 'disconnection-rejection', text: 'I worry that people I love will find someone else they prefer and leave me.' },
  { id: 'emsa_4', schemaName: 'abandonment', domain: 'disconnection-rejection', text: 'When I feel someone I care for pulling away from me, I get desperate.' },
  { id: 'emsa_5', schemaName: 'abandonment', domain: 'disconnection-rejection', text: 'I am often preoccupied with the fear of being left alone.' },

  // Mistrust/Abuse (5 items)
  { id: 'emsa_6', schemaName: 'mistrust-abuse', domain: 'disconnection-rejection', text: 'I feel that people will take advantage of me if I am not careful.' },
  { id: 'emsa_7', schemaName: 'mistrust-abuse', domain: 'disconnection-rejection', text: 'I am quite suspicious of other people\'s motives.' },
  { id: 'emsa_8', schemaName: 'mistrust-abuse', domain: 'disconnection-rejection', text: 'I have been physically, emotionally, or sexually abused by important people in my life.' },
  { id: 'emsa_9', schemaName: 'mistrust-abuse', domain: 'disconnection-rejection', text: 'I am usually on the lookout for people\'s ulterior motives.' },
  { id: 'emsa_10', schemaName: 'mistrust-abuse', domain: 'disconnection-rejection', text: 'I find it hard to trust people.' },

  // Emotional Deprivation (5 items)
  { id: 'emsa_11', schemaName: 'emotional-deprivation', domain: 'disconnection-rejection', text: 'I haven\'t had one special person who loves me and cares what happens to me.' },
  { id: 'emsa_12', schemaName: 'emotional-deprivation', domain: 'disconnection-rejection', text: 'No one really understands me.' },
  { id: 'emsa_13', schemaName: 'emotional-deprivation', domain: 'disconnection-rejection', text: 'I find myself being drawn to people who are cold and ungiving.' },
  { id: 'emsa_14', schemaName: 'emotional-deprivation', domain: 'disconnection-rejection', text: 'I feel emotionally deprived.' },
  { id: 'emsa_15', schemaName: 'emotional-deprivation', domain: 'disconnection-rejection', text: 'I don\'t have people to give me warmth, holding, and affection.' },

  // Defectiveness/Shame (5 items)
  { id: 'emsa_16', schemaName: 'defectiveness-shame', domain: 'disconnection-rejection', text: 'I am inherently flawed and defective.' },
  { id: 'emsa_17', schemaName: 'defectiveness-shame', domain: 'disconnection-rejection', text: 'No man or woman I desire could love me once they saw my defects.' },
  { id: 'emsa_18', schemaName: 'defectiveness-shame', domain: 'disconnection-rejection', text: 'I am fundamentally different from other people.' },
  { id: 'emsa_19', schemaName: 'defectiveness-shame', domain: 'disconnection-rejection', text: 'I don\'t fit in.' },
  { id: 'emsa_20', schemaName: 'defectiveness-shame', domain: 'disconnection-rejection', text: 'I am unworthy of the love, attention, and respect of others.' },

  // Social Isolation/Alienation (5 items)
  { id: 'emsa_21', schemaName: 'social-isolation', domain: 'disconnection-rejection', text: 'I don\'t belong; I am a loner.' },
  { id: 'emsa_22', schemaName: 'social-isolation', domain: 'disconnection-rejection', text: 'I feel alienated from other people.' },
  { id: 'emsa_23', schemaName: 'social-isolation', domain: 'disconnection-rejection', text: 'I feel isolated and alone.' },
  { id: 'emsa_24', schemaName: 'social-isolation', domain: 'disconnection-rejection', text: 'I always feel on the outside of groups.' },
  { id: 'emsa_25', schemaName: 'social-isolation', domain: 'disconnection-rejection', text: 'No one really cares about me; I am alone in the world.' },

  // Domain 2: Impaired Autonomy & Performance (20 items)
  // Dependence/Incompetence (5 items)
  { id: 'emsa_26', schemaName: 'dependence-incompetence', domain: 'impaired-autonomy', text: 'I cannot cope on my own like other people.' },
  { id: 'emsa_27', schemaName: 'dependence-incompetence', domain: 'impaired-autonomy', text: 'I need other people to help me get by.' },
  { id: 'emsa_28', schemaName: 'dependence-incompetence', domain: 'impaired-autonomy', text: 'I do not feel capable of getting by on my own in everyday life.' },
  { id: 'emsa_29', schemaName: 'dependence-incompetence', domain: 'impaired-autonomy', text: 'I lack common sense.' },
  { id: 'emsa_30', schemaName: 'dependence-incompetence', domain: 'impaired-autonomy', text: 'My judgment cannot be relied upon in everyday situations.' },

  // Vulnerability to Harm or Illness (5 items)
  { id: 'emsa_31', schemaName: 'vulnerability', domain: 'impaired-autonomy', text: 'I feel that a disaster could strike at any time.' },
  { id: 'emsa_32', schemaName: 'vulnerability', domain: 'impaired-autonomy', text: 'I worry about being attacked.' },
  { id: 'emsa_33', schemaName: 'vulnerability', domain: 'impaired-autonomy', text: 'I worry that I will lose all my money and become destitute.' },
  { id: 'emsa_34', schemaName: 'vulnerability', domain: 'impaired-autonomy', text: 'I worry that I\'m developing a serious illness, even though nothing serious has been diagnosed by a physician.' },
  { id: 'emsa_35', schemaName: 'vulnerability', domain: 'impaired-autonomy', text: 'I am a fearful person.' },

  // Enmeshment/Undeveloped Self (5 items)
  { id: 'emsa_36', schemaName: 'enmeshment', domain: 'impaired-autonomy', text: 'I have not been able to separate myself from my parent(s) the way other people my age seem to.' },
  { id: 'emsa_37', schemaName: 'enmeshment', domain: 'impaired-autonomy', text: 'My parent(s) and I tend to be overinvolved in each other\'s lives and problems.' },
  { id: 'emsa_38', schemaName: 'enmeshment', domain: 'impaired-autonomy', text: 'It is very difficult for my parent(s) and me to keep intimate details private—to have a separate private life.' },
  { id: 'emsa_39', schemaName: 'enmeshment', domain: 'impaired-autonomy', text: 'I often feel that I do not have a separate identity from my parent(s) or partner.' },
  { id: 'emsa_40', schemaName: 'enmeshment', domain: 'impaired-autonomy', text: 'I often feel as if my parent(s) are living through me—I don\'t have a life of my own.' },

  // Failure (5 items)
  { id: 'emsa_41', schemaName: 'failure', domain: 'impaired-autonomy', text: 'I am incompetent when it comes to achievement.' },
  { id: 'emsa_42', schemaName: 'failure', domain: 'impaired-autonomy', text: 'Most other people are more capable than I am in areas of work and achievement.' },
  { id: 'emsa_43', schemaName: 'failure', domain: 'impaired-autonomy', text: 'I\'m not as talented as most people are at their work.' },
  { id: 'emsa_44', schemaName: 'failure', domain: 'impaired-autonomy', text: 'I\'m not as intelligent as most people when it comes to work (or school).' },
  { id: 'emsa_45', schemaName: 'failure', domain: 'impaired-autonomy', text: 'I am humiliated by my failures and inadequacies in the work sphere.' },

  // Domain 3: Impaired Limits (10 items)
  // Entitlement/Grandiosity (5 items)
  { id: 'emsa_46', schemaName: 'entitlement-grandiosity', domain: 'impaired-limits', text: 'I am special and shouldn\'t have to accept many of the restrictions placed on other people.' },
  { id: 'emsa_47', schemaName: 'entitlement-grandiosity', domain: 'impaired-limits', text: 'I hate to be constrained or kept from doing what I want.' },
  { id: 'emsa_48', schemaName: 'entitlement-grandiosity', domain: 'impaired-limits', text: 'I feel that I shouldn\'t have to follow the normal rules and conventions other people do.' },
  { id: 'emsa_49', schemaName: 'entitlement-grandiosity', domain: 'impaired-limits', text: 'I feel that what I have to offer is of greater value than the contributions of others.' },
  { id: 'emsa_50', schemaName: 'entitlement-grandiosity', domain: 'impaired-limits', text: 'I usually put my needs first.' },

  // Insufficient Self-Control/Self-Discipline (5 items)
  { id: 'emsa_51', schemaName: 'insufficient-self-control', domain: 'impaired-limits', text: 'I have a lot of trouble accepting "no" for an answer when I want something.' },
  { id: 'emsa_52', schemaName: 'insufficient-self-control', domain: 'impaired-limits', text: 'I can\'t discipline myself to complete routine, boring tasks.' },
  { id: 'emsa_53', schemaName: 'insufficient-self-control', domain: 'impaired-limits', text: 'I can\'t seem to escape the feeling that something bad is about to happen.' },
  { id: 'emsa_54', schemaName: 'insufficient-self-control', domain: 'impaired-limits', text: 'I have trouble controlling my impulses when I get upset.' },
  { id: 'emsa_55', schemaName: 'insufficient-self-control', domain: 'impaired-limits', text: 'I lose my temper too easily.' },

  // Domain 4: Other-Directedness (15 items)
  // Subjugation (5 items)
  { id: 'emsa_56', schemaName: 'subjugation', domain: 'other-directedness', text: 'I feel the major decisions in my life were not really my own.' },
  { id: 'emsa_57', schemaName: 'subjugation', domain: 'other-directedness', text: 'I worry a lot about pleasing other people so they won\'t reject me.' },
  { id: 'emsa_58', schemaName: 'subjugation', domain: 'other-directedness', text: 'I have a lot of trouble demanding that my rights be respected and my feelings be taken into account.' },
  { id: 'emsa_59', schemaName: 'subjugation', domain: 'other-directedness', text: 'I get angry when I think about the ways I have been mistreated by other people throughout my life.' },
  { id: 'emsa_60', schemaName: 'subjugation', domain: 'other-directedness', text: 'In relationships, I let the other person have the upper hand.' },

  // Self-Sacrifice (5 items)
  { id: 'emsa_61', schemaName: 'self-sacrifice', domain: 'other-directedness', text: 'I am the one who usually ends up taking care of the people I\'m close to.' },
  { id: 'emsa_62', schemaName: 'self-sacrifice', domain: 'other-directedness', text: 'I am a good person because I think of others more than of myself.' },
  { id: 'emsa_63', schemaName: 'self-sacrifice', domain: 'other-directedness', text: 'I\'m so busy doing things for the people that I care about that I have little time for myself.' },
  { id: 'emsa_64', schemaName: 'self-sacrifice', domain: 'other-directedness', text: 'I have been the most giving person in many of my relationships.' },
  { id: 'emsa_65', schemaName: 'self-sacrifice', domain: 'other-directedness', text: 'I allow others to take advantage of me because I feel guilty when I let people down.' },

  // Approval-Seeking/Recognition-Seeking (5 items)
  { id: 'emsa_66', schemaName: 'approval-seeking', domain: 'other-directedness', text: 'It is very important to me to be liked and admired by others.' },
  { id: 'emsa_67', schemaName: 'approval-seeking', domain: 'other-directedness', text: 'Status and recognition are very important to me.' },
  { id: 'emsa_68', schemaName: 'approval-seeking', domain: 'other-directedness', text: 'I worry a great deal about what others think of me.' },
  { id: 'emsa_69', schemaName: 'approval-seeking', domain: 'other-directedness', text: 'I spend a lot of time concerned with my appearance.' },
  { id: 'emsa_70', schemaName: 'approval-seeking', domain: 'other-directedness', text: 'Money and material possessions are one of my main goals in life.' },

  // Domain 5: Overvigilance & Inhibition (20 items)
  // Negativity/Pessimism (5 items)
  { id: 'emsa_71', schemaName: 'negativity-pessimism', domain: 'overvigilance-inhibition', text: 'I can\'t shake the feeling that something bad is about to happen.' },
  { id: 'emsa_72', schemaName: 'negativity-pessimism', domain: 'overvigilance-inhibition', text: 'Even when things seem to be going well, I feel that this is only temporary.' },
  { id: 'emsa_73', schemaName: 'negativity-pessimism', domain: 'overvigilance-inhibition', text: 'I find it difficult to enjoy the moment because I focus on the negative aspects of life.' },
  { id: 'emsa_74', schemaName: 'negativity-pessimism', domain: 'overvigilance-inhibition', text: 'I can\'t get over my pessimistic view of the future.' },
  { id: 'emsa_75', schemaName: 'negativity-pessimism', domain: 'overvigilance-inhibition', text: 'I focus much more on the negative aspects of life than on the positive aspects.' },

  // Emotional Inhibition (5 items)
  { id: 'emsa_76', schemaName: 'emotional-inhibition', domain: 'overvigilance-inhibition', text: 'I find it embarrassing to express my feelings to others.' },
  { id: 'emsa_77', schemaName: 'emotional-inhibition', domain: 'overvigilance-inhibition', text: 'I find it hard to be warm and spontaneous with others.' },
  { id: 'emsa_78', schemaName: 'emotional-inhibition', domain: 'overvigilance-inhibition', text: 'I control myself so much that people think I am unemotional.' },
  { id: 'emsa_79', schemaName: 'emotional-inhibition', domain: 'overvigilance-inhibition', text: 'I try very hard to keep my feelings under control.' },
  { id: 'emsa_80', schemaName: 'emotional-inhibition', domain: 'overvigilance-inhibition', text: 'I have trouble expressing warm feelings (e.g., affection, caring).' },

  // Unrelenting Standards/Hypercriticalness (5 items)
  { id: 'emsa_81', schemaName: 'unrelenting-standards', domain: 'overvigilance-inhibition', text: 'I must be the best at most of what I do; I can\'t accept second best.' },
  { id: 'emsa_82', schemaName: 'unrelenting-standards', domain: 'overvigilance-inhibition', text: 'I strive to keep everything in perfect order.' },
  { id: 'emsa_83', schemaName: 'unrelenting-standards', domain: 'overvigilance-inhibition', text: 'I must meet all my responsibilities.' },
  { id: 'emsa_84', schemaName: 'unrelenting-standards', domain: 'overvigilance-inhibition', text: 'I feel there is constant pressure for me to achieve and get things done.' },
  { id: 'emsa_85', schemaName: 'unrelenting-standards', domain: 'overvigilance-inhibition', text: 'I can\'t let myself off the hook easily or make excuses for my mistakes.' },

  // Punitiveness (5 items)
  { id: 'emsa_86', schemaName: 'punitiveness', domain: 'overvigilance-inhibition', text: 'People should be punished when they make mistakes.' },
  { id: 'emsa_87', schemaName: 'punitiveness', domain: 'overvigilance-inhibition', text: 'I get very angry when people don\'t do what I think they should.' },
  { id: 'emsa_88', schemaName: 'punitiveness', domain: 'overvigilance-inhibition', text: 'I have a lot of trouble forgiving people who have hurt me.' },
  { id: 'emsa_89', schemaName: 'punitiveness', domain: 'overvigilance-inhibition', text: 'I often get angry or irritated when people don\'t live up to my expectations.' },
  { id: 'emsa_90', schemaName: 'punitiveness', domain: 'overvigilance-inhibition', text: 'I am very hard on myself when I make a mistake.' }
];

/**
 * Get metadata for a specific test
 */
export function getSchemaTestMetadata(testId: SchemaTestId): SchemaTestDefinition {
  return SCHEMA_TESTS[testId];
}

/**
 * Get all test definitions in recommended order
 */
export function getAllSchemaTests(): SchemaTestDefinition[] {
  return Object.values(SCHEMA_TESTS).sort((a, b) => a.recommendedOrder - b.recommendedOrder);
}

// ============================================================================
// EMSA Scoring Functions
// ============================================================================

import type {
  SchemaScore,
  DomainAnalysis,
  SchemaSeverityLevel
} from '../types';

/**
 * Calculate severity level based on schema score
 * @param score - Sum of 5 Likert items (range: 5-30)
 * @returns Severity level classification
 */
function calculateSeverityLevel(score: number): SchemaSeverityLevel {
  if (score <= 10) return 'not-present';
  if (score <= 14) return 'mild';
  if (score <= 20) return 'moderate';
  if (score <= 25) return 'strong';
  return 'very-strong';
}

/**
 * Get human-readable severity description
 */
function getSeverityDescription(severity: SchemaSeverityLevel): string {
  switch (severity) {
    case 'not-present':
      return 'Not Present';
    case 'mild':
      return 'Mild';
    case 'moderate':
      return 'Moderate';
    case 'strong':
      return 'Strong';
    case 'very-strong':
      return 'Very Strong';
  }
}

/**
 * Get human-readable domain label
 */
function getDomainLabel(domain: SchemaDomain): string {
  switch (domain) {
    case 'disconnection-rejection':
      return 'Disconnection & Rejection';
    case 'impaired-autonomy':
      return 'Impaired Autonomy & Performance';
    case 'impaired-limits':
      return 'Impaired Limits';
    case 'other-directedness':
      return 'Other-Directedness';
    case 'overvigilance-inhibition':
      return 'Overvigilance & Inhibition';
  }
}

/**
 * Calculate EMSA schema scores from Likert responses
 * @param answers - Array of SchemaTestResponse with numeric Likert values (1-6)
 * @returns Array of SchemaScore objects with calculated scores and interpretations
 */
export function calculateEMSAScores(answers: SchemaTestResponse[]): SchemaScore[] {
  // Group answers by schema
  const schemaAnswers = new Map<SchemaName, number[]>();
  
  EMSA_90_ITEMS.forEach((item) => {
    const answer = answers.find(a => a.questionId === item.id);
    if (answer && typeof answer.response === 'number') {
      const existing = schemaAnswers.get(item.schemaName) || [];
      existing.push(answer.response);
      schemaAnswers.set(item.schemaName, existing);
    }
  });

  // Calculate scores for each schema
  const scores: SchemaScore[] = [];
  
  schemaAnswers.forEach((responses, schemaName) => {
    // Sum the 5 Likert responses for this schema
    const score = responses.reduce((sum, val) => sum + val, 0);
    const severity = calculateSeverityLevel(score);
    const meetsThreshold = score >= 15;
    
    // Get domain for this schema
    const item = EMSA_90_ITEMS.find(i => i.schemaName === schemaName);
    const domain = item!.domain;

    const interpretation = `${schemaName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}: ${getSeverityDescription(severity)} (Score: ${score}/30)`;

    scores.push({
      name: schemaName,
      domain,
      score,
      severity,
      meetsThreshold,
      interpretation
    });
  });

  return scores.sort((a, b) => b.score - a.score); // Sort by score descending
}

/**
 * Calculate domain-level aggregations from schema scores
 * @param schemaScores - Array of SchemaScore objects
 * @returns Array of DomainAnalysis objects with aggregated scores
 */
export function calculateDomainAnalyses(schemaScores: SchemaScore[]): DomainAnalysis[] {
  // Group scores by domain
  const domainGroups = new Map<SchemaDomain, SchemaScore[]>();
  
  schemaScores.forEach(score => {
    const existing = domainGroups.get(score.domain) || [];
    existing.push(score);
    domainGroups.set(score.domain, existing);
  });

  // Calculate domain analyses
  const analyses: DomainAnalysis[] = [];
  
  domainGroups.forEach((schemas, domain) => {
    const totalScore = schemas.reduce((sum, s) => sum + s.score, 0);
    const dominantSchemas = schemas.filter(s => s.meetsThreshold).map(s => s.name);
    
    let interpretation = `${getDomainLabel(domain)}: `;
    if (dominantSchemas.length === 0) {
      interpretation += 'No significant schemas detected in this domain.';
    } else if (dominantSchemas.length === 1) {
      interpretation += `1 schema meets threshold (${dominantSchemas[0]}).`;
    } else {
      interpretation += `${dominantSchemas.length} schemas meet threshold.`;
    }

    analyses.push({
      domain,
      domainLabel: getDomainLabel(domain),
      totalScore,
      schemasInDomain: schemas,
      interpretation,
      dominantSchemas
    });
  });

  return analyses.sort((a, b) => b.totalScore - a.totalScore); // Sort by total score descending
}

// ============================================================================
// Core Service Functions
// ============================================================================

/**
 * Options for analyzing schema test responses
 */
export interface AnalyzeSchemaTestResponsesOptions {
  testId: SchemaTestId;
  answers: SchemaTestResponse[];
  narrative?: string; // Optional freeform user text about patterns
  priorFindings?: SchemaUnifiedProfile | null; // Optional context from previous tests
  userId?: string | null; // For future personalization
}

/**
 * Analyze EMSA 90-item responses with structured scoring
 * 
 * Calculates schema scores, applies thresholds, generates domain analyses,
 * and uses LLM to provide narrative interpretation and recommendations.
 * 
 * @param options - Test analysis configuration
 * @returns Promise<SchemaTestResult> - Structured test results with EMSA scores
 * @throws Error with user-actionable message on failure
 */
async function analyzeEMSAResponses(
  options: AnalyzeSchemaTestResponsesOptions
): Promise<SchemaTestResult> {
  const { testId, answers, narrative, priorFindings, userId } = options;

  try {
    // Calculate EMSA scores
    const schemaScores = calculateEMSAScores(answers);
    const domainAnalyses = calculateDomainAnalyses(schemaScores);

    // Get schemas that meet threshold (≥15)
    const significantSchemas = schemaScores.filter(s => s.meetsThreshold);

    // Build context for LLM interpretation
    const scoresText = schemaScores
      .map(s => `${s.interpretation} ${s.meetsThreshold ? '✓ MEETS THRESHOLD' : ''}`)
      .join('\n');

    const domainText = domainAnalyses
      .map(d => `${d.interpretation} (Total: ${d.totalScore})`)
      .join('\n');

    const priorContext = priorFindings
      ? `\n\nPRIOR FINDINGS FROM OTHER TESTS:\n${JSON.stringify(priorFindings, null, 2)}`
      : '';

    const narrativeText = narrative
      ? `\n\nUSER'S ADDITIONAL NOTES:\n${narrative}`
      : '';

    // Generate LLM interpretation
    const prompt = `You are a Schema Therapy expert interpreting EMSA 90-item assessment results.

SCHEMA SCORES (18 schemas, scored 5-30 each):
${scoresText}

DOMAIN ANALYSES (5 domains):
${domainText}

SCHEMAS MEETING THRESHOLD (≥15):
${significantSchemas.length > 0 ? significantSchemas.map(s => `- ${s.interpretation}`).join('\n') : 'None'}
${narrativeText}${priorContext}

Your task is to provide a JSON object with interpretation and recommendations:

{
  "testId": "core-schema",
  "completedAt": "${new Date().toISOString()}",
  "keyInsights": [
    "Insight 1: Most prominent schemas and their patterns",
    "Insight 2: Domain-level patterns (which domains have most activation)",
    "Insight 3: Strengths or protective factors observed"
  ],
  "narrative": "A 2-3 paragraph narrative summary written in second person ('you') that:
  1) Highlights the schemas that meet threshold and what they mean
  2) Discusses domain patterns and how they might interact
  3) Acknowledges complexity and nuance
  4) Offers hope and direction for growth",
  "confidence": 0.85,
  "recommendedPractices": [
    {
      "practiceId": "practice-id-if-known",
      "practiceName": "Practice name",
      "rationale": "Why this practice addresses the schemas identified"
    }
  ],
  "recommendedMindTools": [
    {
      "toolName": "Mode Identification",
      "focus": "Understanding your schema modes",
      "reason": "Builds on core schema assessment to explore adaptive patterns"
    }
  ]
}

Be compassionate, specific, and actionable. Reference the actual scores in your narrative.
Return ONLY the JSON object, no other text.`;

    const llmResult = await callGrokThenGeminiJson<Partial<SchemaTestResult>>(
      testId,
      prompt,
      'gemini-2.5-flash'
    );

    // Build complete result with EMSA data
    const result: SchemaTestResult = {
      testId: 'core-schema',
      completedAt: new Date().toISOString(),
      schemaScores,
      domainAnalyses,
      keyInsights: llmResult.keyInsights || [],
      narrative: llmResult.narrative || 'EMSA assessment completed. Review scores above.',
      confidence: llmResult.confidence || 0.9, // High confidence for standardized scoring
      recommendedPractices: llmResult.recommendedPractices || [],
      recommendedMindTools: llmResult.recommendedMindTools || [],
      userId: userId || null
    };

    return result;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[SchemaTherapyService] analyzeEMSAResponses failed:', error);
    
    throw new Error(
      `Unable to analyze your EMSA responses. ${
        errorMessage.includes('network') || errorMessage.includes('fetch')
          ? 'Please check your internet connection and try again.'
          : 'There was an issue processing your scores. Please try again or contact support if the problem persists.'
      }`
    );
  }
}

/**
 * Analyze a single schema test's responses using LLM
 * 
 * Uses Grok 4.1 (primary) with Gemini fallback.
 * Returns structured SchemaTestResult with identified schemas/modes/coping/triggers.
 * 
 * @param options - Test analysis configuration
 * @returns Promise<SchemaTestResult> - Structured test results
 * @throws Error with user-actionable message on failure
 */
export async function analyzeSchemaTestResponses(
  options: AnalyzeSchemaTestResponsesOptions
): Promise<SchemaTestResult> {
  const { testId, answers, narrative, priorFindings, userId } = options;
  const testMetadata = SCHEMA_TESTS[testId];

  if (!testMetadata) {
    throw new Error(`Invalid test ID: ${testId}`);
  }

  if (!answers || answers.length === 0) {
    throw new Error('No answers provided for analysis. Please complete the test questions first.');
  }

  // Special handling for EMSA 90-item core-schema test
  if (testId === 'core-schema' && answers.length === 90) {
    return await analyzeEMSAResponses({ testId, answers, narrative, priorFindings, userId });
  }

  // Build the prompt
  const answersText = answers
    .map((a, i) => `Q${i + 1} (ID: ${a.questionId}): ${a.response}`)
    .join('\n');

  const priorContext = priorFindings
    ? `\n\nPRIOR FINDINGS FROM OTHER TESTS:\n${JSON.stringify(priorFindings, null, 2)}`
    : '';

  const narrativeText = narrative
    ? `\n\nUSER'S ADDITIONAL NARRATIVE:\n${narrative}`
    : '';

  const prompt = `You are a Schema Therapy expert analyzing a user's responses for the "${testMetadata.label}" assessment.

TEST FOCUS: ${testMetadata.promptFocus}

USER'S ANSWERS:
${answersText}${narrativeText}${priorContext}

Your task is to analyze these responses and return a JSON object with the following structure:

{
  "testId": "${testId}",
  "completedAt": "${new Date().toISOString()}",
  ${testId === 'core-schema' ? `"identifiedSchemas": [
    {
      "name": "schema-name",
      "domain": "domain-name",
      "confidence": 0.85,
      "description": "Brief description of how this schema manifests",
      "triggers": ["trigger 1", "trigger 2"],
      "emotionalResponses": ["emotion 1", "emotion 2"],
      "behavioralPatterns": ["pattern 1", "pattern 2"],
      "evidenceFromAnswers": ["evidence from Q1", "evidence from Q3"]
    }
  ],` : ''}
  ${testId === 'mode-identification' ? `"identifiedModes": [
    {
      "mode": "mode-name",
      "category": "child|coping|parent|healthy",
      "confidence": 0.80,
      "description": "How this mode manifests",
      "activationTriggers": ["trigger 1", "trigger 2"],
      "typicalBehaviors": ["behavior 1", "behavior 2"],
      "emotionalSignature": "Description of emotional experience",
      "evidenceFromAnswers": ["evidence 1", "evidence 2"]
    }
  ],` : ''}
  ${testId === 'coping-style' ? `"copingPatterns": [
    {
      "copingStyle": "surrender|avoidance|overcompensation",
      "confidence": 0.75,
      "description": "How this coping style is used",
      "manifestations": ["manifestation 1", "manifestation 2"],
      "schemasAssociated": ["schema-name-1", "schema-name-2"],
      "examples": ["example 1", "example 2"]
    }
  ],` : ''}
  ${testId === 'trigger-pattern' ? `"triggerPatterns": [
    {
      "trigger": "Specific triggering situation",
      "frequency": "rare|occasional|frequent|constant",
      "intensity": "low|medium|high|extreme",
      "typicalResponse": "How user typically responds",
      "associatedSchemas": ["schema-1", "schema-2"],
      "associatedModes": ["mode-1", "mode-2"],
      "copingStrategiesUsed": ["strategy 1", "strategy 2"]
    }
  ],` : ''}
  "keyInsights": [
    "Insight 1 about patterns observed",
    "Insight 2 about recurring themes",
    "Insight 3 about strengths or resources"
  ],
  "narrative": "A 2-3 paragraph narrative summary of findings, written in second person ('you'), that ties together the identified patterns and their impact on the user's life",
  "confidence": 0.80,
  "recommendedPractices": [
    {
      "practiceId": "practice-id-if-known-or-general-type",
      "practiceName": "Practice name",
      "rationale": "Why this practice would help"
    }
  ],
  "recommendedMindTools": [
    {
      "toolName": "Mind tool or wizard name",
      "focus": "What to focus on",
      "reason": "Why this tool would be helpful"
    }
  ]
}

Be specific and evidence-based. Reference the user's actual answers when making assessments. 
Confidence scores should reflect how clearly the pattern emerges from the data (0.0-1.0).
Provide actionable insights and compassionate, non-judgmental language.

Return ONLY the JSON object, no other text.`;

  try {
    const result = await callGrokThenGeminiJson<SchemaTestResult>(
      testId,
      prompt,
      'gemini-2.5-flash'
    );

    // Validate and normalize the result
    if (!result.testId || result.testId !== testId) {
      result.testId = testId;
    }

    if (!result.completedAt) {
      result.completedAt = new Date().toISOString();
    }

    if (!result.keyInsights) {
      result.keyInsights = [];
    }

    if (!result.narrative) {
      result.narrative = 'Analysis completed. Please review the detailed findings above.';
    }

    if (typeof result.confidence !== 'number' || result.confidence < 0 || result.confidence > 1) {
      result.confidence = 0.7; // Default moderate confidence
    }

    if (!result.recommendedPractices) {
      result.recommendedPractices = [];
    }

    if (!result.recommendedMindTools) {
      result.recommendedMindTools = [];
    }

    // Add userId if provided
    if (userId) {
      result.userId = userId;
    }

    return result;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[SchemaTherapyService] analyzeSchemaTestResponses(${testId}) failed:`, error);
    
    throw new Error(
      `Unable to analyze your ${testMetadata.label} responses. ${
        errorMessage.includes('network') || errorMessage.includes('fetch')
          ? 'Please check your internet connection and try again.'
          : 'There was an issue processing your answers. Please try again or contact support if the problem persists.'
      }`
    );
  }
}

/**
 * Options for synthesizing unified schema profile
 */
export interface SynthesizeSchemaProfileOptions {
  userId?: string | null;
  completedTests: SchemaTestId[];
  testResults: Record<SchemaTestId, SchemaTestResult>;
}

/**
 * Synthesize a unified schema profile from multiple completed tests
 * 
 * Requires at least 2 completed tests. Uses Grok 4.1 primary with Gemini fallback.
 * Returns SchemaUnifiedProfile with cross-test synthesis and recommendations.
 * 
 * @param options - Profile synthesis configuration
 * @returns Promise<SchemaUnifiedProfile> - Synthesized unified profile
 * @throws Error if insufficient tests or analysis fails
 */
export async function synthesizeSchemaProfile(
  options: SynthesizeSchemaProfileOptions
): Promise<SchemaUnifiedProfile> {
  const { userId, completedTests, testResults } = options;

  // Validate sufficient data
  if (completedTests.length < 2) {
    return {
      userId: userId || null,
      generatedAt: new Date().toISOString(),
      insufficientTests: true,
      testsIncluded: completedTests,
      dominantSchemas: [],
      dominantModes: [],
      primaryCopingStyles: [],
      recurringThemes: [],
      coreVulnerabilities: [],
      strengths: [],
      topTriggers: [],
      priorityInterventions: [],
      developmentalFocus: 'Complete at least 2 schema tests to receive a synthesized profile.',
      synthesisNarrative: 'Please complete additional schema assessments to generate a comprehensive unified profile.',
      confidence: 0.0
    };
  }

  // Build comprehensive context from all test results
  const testSummaries = completedTests
    .map(testId => {
      const result = testResults[testId];
      const meta = SCHEMA_TESTS[testId];
      return `
=== ${meta.label} (${testId}) ===
Completed: ${result.completedAt}
Confidence: ${result.confidence}

Key Insights:
${result.keyInsights.map(insight => `- ${insight}`).join('\n')}

Narrative:
${result.narrative}

${result.identifiedSchemas ? `Identified Schemas:
${JSON.stringify(result.identifiedSchemas, null, 2)}` : ''}

${result.identifiedModes ? `Identified Modes:
${JSON.stringify(result.identifiedModes, null, 2)}` : ''}

${result.copingPatterns ? `Coping Patterns:
${JSON.stringify(result.copingPatterns, null, 2)}` : ''}

${result.triggerPatterns ? `Trigger Patterns:
${JSON.stringify(result.triggerPatterns, null, 2)}` : ''}

Recommended Practices:
${result.recommendedPractices.map(p => `- ${p.practiceName}: ${p.rationale}`).join('\n')}

Recommended Mind Tools:
${result.recommendedMindTools.map(t => `- ${t.toolName} (${t.focus}): ${t.reason}`).join('\n')}
`;
    })
    .join('\n\n');

  // Check if all 4 tests are complete for enriched synthesis
  const allTestsComplete = completedTests.length === 4;
  
  const enrichedFields = allTestsComplete ? `
  "integratedSentence": "A single sentence summarizing how the top schema manifests as the dominant mode in response to triggers. Template: 'Your [schema name] schema manifests as [mode name] when [trigger context], leading you to [typical outcome].'",
  "somaticMap": [
    {
      "bodyRegion": "chest|throat|stomach|shoulders|jaw|head|back|limbs",
      "sensation": "tightness|heaviness|constriction|emptiness|pressure|tingling|numbness",
      "linkedSchemas": ["schema-1", "schema-2"]
    }
  ],
  "historicalOrigins": [
    {
      "schema": "schema-name",
      "likelyOrigin": "Specific childhood pattern or experience that likely formed this schema",
      "evidence": "Evidence from user's responses that points to this origin"
    }
  ],
  "copingFlexibilityScore": 65,
  "copingFlexibilityRationale": "Assessment of how adaptable user's coping strategies are. Higher score = more flexibility. Consider: do they use multiple coping styles appropriately, or rigidly stick to one?",
  "schemaToModeTriggerFlows": [
    {
      "schema": "schema-name",
      "triggeredModes": ["mode-1", "mode-2"],
      "commonTriggers": ["trigger situation 1", "trigger situation 2"],
      "typicalOutcome": "What usually happens when this pattern activates"
    }
  ],` : '';

  const prompt = `You are a Schema Therapy expert synthesizing a unified profile from multiple assessments.

The user has completed ${completedTests.length} schema tests. Your task is to identify patterns that emerge across these tests and create a coherent, actionable unified profile.

${allTestsComplete ? 'ALL 4 TESTS COMPLETE: Include enriched synthesis data (integratedSentence, somaticMap, historicalOrigins, copingFlexibilityScore, schemaToModeTriggerFlows).' : 'Partial assessment: Focus on available data.'}

TEST RESULTS:
${testSummaries}

Create a JSON object with the following structure:

{
  "userId": ${userId ? `"${userId}"` : 'null'},
  "generatedAt": "${new Date().toISOString()}",
  "testsIncluded": ${JSON.stringify(completedTests)},${enrichedFields}
  "dominantSchemas": [
    {
      "schema": "schema-name",
      "domain": "domain-name",
      "strength": 0.85,
      "description": "How this schema shows up consistently",
      "howItManifests": [
        "Manifestation 1 across multiple contexts",
        "Manifestation 2 across multiple contexts"
      ]
    }
  ],
  "dominantModes": [
    {
      "mode": "mode-name",
      "category": "child|coping|parent|healthy",
      "frequency": "Description of how often this mode is active",
      "description": "How this mode consistently manifests"
    }
  ],
  "primaryCopingStyles": [
    {
      "style": "surrender|avoidance|overcompensation",
      "prevalence": 0.75,
      "whenUsed": "Contexts where this coping style is employed"
    }
  ],
  "recurringThemes": [
    "Theme 1 that appears across multiple tests",
    "Theme 2 that appears across multiple tests"
  ],
  "coreVulnerabilities": [
    "Vulnerability 1",
    "Vulnerability 2"
  ],
  "strengths": [
    "Strength or healthy pattern 1",
    "Strength or healthy pattern 2"
  ],
  "topTriggers": [
    {
      "trigger": "Trigger that appeared in multiple tests",
      "impact": "How this trigger affects the user",
      "linkedSchemas": ["schema-1", "schema-2"]
    }
  ],
  "priorityInterventions": [
    {
      "type": "practice|wizard|technique",
      "name": "Intervention name",
      "rationale": "Why this is a priority based on cross-test patterns",
      "expectedImpact": "What change this could create"
    }
  ],
  "developmentalFocus": "Overall guidance on where to focus growth efforts based on the synthesis",
  "synthesisNarrative": "A 3-4 paragraph narrative (in second person, 'you') that weaves together the dominant patterns, how they reinforce each other, their origins, and a compassionate vision for healing and growth",
  "confidence": 0.80
}

Focus on:
1. Patterns that appear across MULTIPLE tests (not isolated findings)
2. How schemas, modes, and coping styles interact and reinforce each other
3. Specific, actionable recommendations grounded in the data
4. Strengths and resources, not just problems
5. Compassionate, non-pathologizing language

Confidence should reflect consistency across tests (0.0-1.0).

Return ONLY the JSON object, no other text.`;

  try {
    const profile = await callGrokThenGeminiJson<SchemaUnifiedProfile>(
      'unified-profile' as SchemaTestId,
      prompt,
      'gemini-2.5-flash'
    );

    // Validate and normalize
    if (!profile.generatedAt) {
      profile.generatedAt = new Date().toISOString();
    }

    if (!profile.testsIncluded) {
      profile.testsIncluded = completedTests;
    }

    if (!profile.dominantSchemas) {
      profile.dominantSchemas = [];
    }

    if (!profile.dominantModes) {
      profile.dominantModes = [];
    }

    if (!profile.primaryCopingStyles) {
      profile.primaryCopingStyles = [];
    }

    if (!profile.recurringThemes) {
      profile.recurringThemes = [];
    }

    if (!profile.coreVulnerabilities) {
      profile.coreVulnerabilities = [];
    }

    if (!profile.strengths) {
      profile.strengths = [];
    }

    if (!profile.topTriggers) {
      profile.topTriggers = [];
    }

    if (!profile.priorityInterventions) {
      profile.priorityInterventions = [];
    }

    if (!profile.developmentalFocus) {
      profile.developmentalFocus = 'Continue exploring your patterns through additional assessments.';
    }

    if (!profile.synthesisNarrative) {
      profile.synthesisNarrative = 'Your schema profile reveals important patterns worth exploring further.';
    }

    if (typeof profile.confidence !== 'number' || profile.confidence < 0 || profile.confidence > 1) {
      profile.confidence = 0.75;
    }

    if (userId) {
      profile.userId = userId;
    }

    return profile;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[SchemaTherapyService] synthesizeSchemaProfile failed:`, error);
    
    throw new Error(
      `Unable to synthesize your schema profile from ${completedTests.length} tests. ${
        errorMessage.includes('network') || errorMessage.includes('fetch')
          ? 'Please check your internet connection and try again.'
          : 'There was an issue processing your data. Please try again or contact support if the problem persists.'
      }`
    );
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Build a session export object for download/sharing
 * 
 * @param session - Complete schema session data
 * @returns Normalized session object ready for export
 */
export function buildSchemaSessionExport(session: SchemaSession): Record<string, any> {
  return {
    sessionId: session.sessionId,
    userId: session.userId || 'anonymous',
    exportedAt: new Date().toISOString(),
    createdAt: session.createdAt,
    lastUpdatedAt: session.lastUpdatedAt,
    completedTests: session.completedTests,
    testCount: session.completedTests.length,
    testResults: session.testResults,
    unifiedProfile: session.unifiedProfile || null,
    userNotes: session.userNotes || null,
    metadata: {
      source: 'Schema Detective Wizard',
      version: '1.0',
      exportFormat: 'JSON'
    }
  };
}

/**
 * Get a user-friendly summary of which tests remain
 * 
 * @param completedTests - Array of completed test IDs
 * @returns Array of test definitions for incomplete tests
 */
export function getRemainingTests(completedTests: SchemaTestId[]): SchemaTestDefinition[] {
  const allTests = getAllSchemaTests();
  return allTests.filter(test => !completedTests.includes(test.id));
}

/**
 * Check if prerequisites are met for a given test
 * 
 * @param testId - Test to check
 * @param completedTests - Tests user has completed
 * @returns { met: boolean, missing: SchemaTestId[] }
 */
export function checkPrerequisites(
  testId: SchemaTestId,
  completedTests: SchemaTestId[]
): { met: boolean; missing: SchemaTestId[] } {
  const test = SCHEMA_TESTS[testId];
  
  if (!test.prerequisites || test.prerequisites.length === 0) {
    return { met: true, missing: [] };
  }

  const missing = test.prerequisites.filter(prereq => !completedTests.includes(prereq));
  
  return {
    met: missing.length === 0,
    missing
  };
}

/**
 * Get recommended next test based on completed tests
 * 
 * @param completedTests - Tests user has completed
 * @returns Next recommended test definition, or null if all complete
 */
export function getRecommendedNextTest(completedTests: SchemaTestId[]): SchemaTestDefinition | null {
  const remaining = getRemainingTests(completedTests);
  
  if (remaining.length === 0) {
    return null;
  }

  // Find the first test in recommended order whose prerequisites are met
  for (const test of remaining) {
    const { met } = checkPrerequisites(test.id, completedTests);
    if (met) {
      return test;
    }
  }

  // Fallback: return first remaining test
  return remaining[0];
}
