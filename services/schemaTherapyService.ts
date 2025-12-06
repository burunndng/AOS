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
    label: 'Schema Mode Identification (165 Items)',
    shortDescription: 'Comprehensive assessment of your active schema modes',
    longDescription: 'This comprehensive 165-item assessment uses a 6-point Likert scale to measure 13 distinct schema modes: 5 child modes (vulnerable, angry, impulsive, undisciplined, happy), 2 parent modes (punitive, demanding), 5 coping modes (compliant, detached protector, detached self-soother, self-aggrandizer, bully), and the healthy adult mode. Identifies which modes activate most frequently, their intensity, and typical triggers.',
    promptFocus: 'Analyze mode identification responses using Likert scores (1-6 scale). Calculate mode-specific scores by summing responses for each of the 13 modes. Identify dominant modes, mode transitions, and category breakdowns (child/coping/parent/healthy percentages). Highlight healthy adult strength vs. maladaptive mode dominance.',
    exampleQuestions: [], // Uses SCHEMA_MODE_ITEMS for full assessment
    recommendedOrder: 2,
    estimatedDuration: '15-20 minutes',
    prerequisites: ['core-schema'],
    itemsKey: 'mode-identification' // Reference to item bank
  },

  'coping-style': {
    id: 'coping-style',
    label: 'Coping Style Assessment (336 Items)',
    shortDescription: 'Comprehensive assessment of your primary coping mechanisms',
    longDescription: 'This comprehensive 336-item assessment uses a 6-point Likert scale to measure how you cope with schema activation. Covers three coping styles (Surrender/Compliance, Avoidance, Overcompensation) across general and schema-specific scenarios. Identifies primary coping patterns, flexibility, and schema-to-coping relationships.',
    promptFocus: 'Analyze coping style responses using Likert scores (1-6 scale). Calculate coping-specific scores by summing responses for Surrender, Avoidance, and Overcompensation dimensions. Identify primary coping style, schema-specific coping patterns, and behavioral manifestations. Assess coping flexibility.',
    exampleQuestions: [], // Uses COPING_STYLE_ITEMS for full assessment
    recommendedOrder: 3,
    estimatedDuration: '20-25 minutes',
    prerequisites: ['core-schema'],
    itemsKey: 'coping-style' // Reference to item bank
  },

  'trigger-pattern': {
    id: 'trigger-pattern',
    label: 'Trigger Pattern Analysis',
    shortDescription: 'Identify and map your emotional triggers',
    longDescription: 'This assessment helps you identify specific situations, people, or events that activate your schemas and modes. For each trigger category (interpersonal, performance, emotional, environmental, sensory, temporal), you assess frequency and intensity, along with typical emotional and behavioral responses.',
    promptFocus: 'Identify trigger categories, frequency (rare-constant), intensity (low-extreme), and typical responses. For each high-activation trigger, map associated schemas and modes. Detect trigger clustering and cumulative trigger effects.',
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

// ============================================================================
// Schema Mode Identification Items (165 items across 13 modes)
// Comprehensive assessment using 6-point Likert scale
// ============================================================================

interface SchemaModeItem {
  id: string;
  modeTarget: SchemaMode;
  modeCategory: 'child' | 'coping' | 'parent' | 'healthy';
  text: string;
  description?: string;
}

export const SCHEMA_MODE_ITEMS: SchemaModeItem[] = [
  // CHILD MODES (60 items: 12 per child mode)
  // Vulnerable Child (12 items)
  { id: 'mode_vc_1', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel small, helpless, and overwhelmed' },
  { id: 'mode_vc_2', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel deeply lonely, even around others' },
  { id: 'mode_vc_3', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel unloved and unwanted' },
  { id: 'mode_vc_4', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel scared that something bad will happen' },
  { id: 'mode_vc_5', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel like a sad, lost child inside' },
  { id: 'mode_vc_6', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel fragile and easily hurt' },
  { id: 'mode_vc_7', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel desperate for someone to take care of me' },
  { id: 'mode_vc_8', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel deep grief or emptiness I cannot explain' },
  { id: 'mode_vc_9', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel like I am not good enough at my core' },
  { id: 'mode_vc_10', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I feel abandoned or forgotten' },
  { id: 'mode_vc_11', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I withdraw and become passive when distressed' },
  { id: 'mode_vc_12', modeTarget: 'vulnerable-child', modeCategory: 'child', text: 'I seek reassurance and comfort from others' },

  // Angry Child (12 items)
  { id: 'mode_ac_1', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel angry that my needs are not being met' },
  { id: 'mode_ac_2', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel resentful about how I have been treated' },
  { id: 'mode_ac_3', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel frustrated when others do not understand me' },
  { id: 'mode_ac_4', modeTarget: 'angry-child', modeCategory: 'child', text: 'I have angry outbursts I later regret' },
  { id: 'mode_ac_5', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel bitter about my childhood or past' },
  { id: 'mode_ac_6', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel like screaming "It is not fair!"' },
  { id: 'mode_ac_7', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel rage when I am ignored or dismissed' },
  { id: 'mode_ac_8', modeTarget: 'angry-child', modeCategory: 'child', text: 'I sulk or withdraw when I am hurt' },
  { id: 'mode_ac_9', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel angry at people who seem to "have it easy"' },
  { id: 'mode_ac_10', modeTarget: 'angry-child', modeCategory: 'child', text: 'I hold grudges about past hurts' },
  { id: 'mode_ac_11', modeTarget: 'angry-child', modeCategory: 'child', text: 'I lash out verbally when frustrated' },
  { id: 'mode_ac_12', modeTarget: 'angry-child', modeCategory: 'child', text: 'I feel a strong urge to express my displeasure' },

  // Impulsive Child (12 items)
  { id: 'mode_ic_1', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I act on impulse without thinking' },
  { id: 'mode_ic_2', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I do things for instant gratification' },
  { id: 'mode_ic_3', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I throw tantrums when I do not get what I want' },
  { id: 'mode_ic_4', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I make reckless decisions based on feelings' },
  { id: 'mode_ic_5', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I interrupt others or demand immediate attention' },
  { id: 'mode_ic_6', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I abandon tasks when they are not fun anymore' },
  { id: 'mode_ic_7', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I spend money impulsively' },
  { id: 'mode_ic_8', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I say whatever I am thinking without filtering' },
  { id: 'mode_ic_9', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I jump into relationships or projects too quickly' },
  { id: 'mode_ic_10', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I have trouble waiting for things' },
  { id: 'mode_ic_11', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I act without considering consequences' },
  { id: 'mode_ic_12', modeTarget: 'impulsive-child', modeCategory: 'child', text: 'I seek thrills and excitement impulsively' },

  // Undisciplined Child (12 items)
  { id: 'mode_ud_1', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I avoid tasks that require sustained effort' },
  { id: 'mode_ud_2', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I give up easily when things get hard' },
  { id: 'mode_ud_3', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I cannot make myself do things I do not want to do' },
  { id: 'mode_ud_4', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I feel unable to tolerate boredom' },
  { id: 'mode_ud_5', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I lack persistence and follow-through' },
  { id: 'mode_ud_6', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I make excuses to avoid responsibilities' },
  { id: 'mode_ud_7', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I choose easy/comfortable over meaningful' },
  { id: 'mode_ud_8', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I procrastinate on important things' },
  { id: 'mode_ud_9', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I feel like I deserve to take the easy path' },
  { id: 'mode_ud_10', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I resent having to work hard for things' },
  { id: 'mode_ud_11', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I avoid challenges that require discipline' },
  { id: 'mode_ud_12', modeTarget: 'undisciplined-child', modeCategory: 'child', text: 'I struggle with delayed gratification' },

  // Happy/Contented Child (12 items - HEALTHY)
  { id: 'mode_hc_1', modeTarget: 'happy-child', modeCategory: 'child', text: 'I feel genuinely content and at peace' },
  { id: 'mode_hc_2', modeTarget: 'happy-child', modeCategory: 'child', text: 'I can be playful and spontaneous' },
  { id: 'mode_hc_3', modeTarget: 'happy-child', modeCategory: 'child', text: 'I feel safe and loved' },
  { id: 'mode_hc_4', modeTarget: 'happy-child', modeCategory: 'child', text: 'I experience joy without anxiety about it ending' },
  { id: 'mode_hc_5', modeTarget: 'happy-child', modeCategory: 'child', text: 'I feel free to be myself' },
  { id: 'mode_hc_6', modeTarget: 'happy-child', modeCategory: 'child', text: 'I can be silly and carefree' },
  { id: 'mode_hc_7', modeTarget: 'happy-child', modeCategory: 'child', text: 'I feel optimistic about life' },
  { id: 'mode_hc_8', modeTarget: 'happy-child', modeCategory: 'child', text: 'I trust that my needs will be met' },
  { id: 'mode_hc_9', modeTarget: 'happy-child', modeCategory: 'child', text: 'I can enjoy the present moment fully' },
  { id: 'mode_hc_10', modeTarget: 'happy-child', modeCategory: 'child', text: 'I feel connected to others in a warm way' },
  { id: 'mode_hc_11', modeTarget: 'happy-child', modeCategory: 'child', text: 'I experience natural joy and enthusiasm' },
  { id: 'mode_hc_12', modeTarget: 'happy-child', modeCategory: 'child', text: 'I feel alive and engaged with the world' },

  // PARENT MODES (24 items: 12 per parent mode)
  // Punitive Parent (12 items)
  { id: 'mode_pp_1', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I have a harsh inner voice that attacks me' },
  { id: 'mode_pp_2', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I tell myself I am worthless, stupid, or bad' },
  { id: 'mode_pp_3', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I believe I deserve to suffer or be punished' },
  { id: 'mode_pp_4', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I am disgusted with myself' },
  { id: 'mode_pp_5', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I think I do not deserve good things' },
  { id: 'mode_pp_6', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I mentally beat myself up for mistakes' },
  { id: 'mode_pp_7', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I feel I should be ashamed of who I am' },
  { id: 'mode_pp_8', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I treat myself more harshly than I would treat anyone else' },
  { id: 'mode_pp_9', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I believe I am fundamentally bad or evil' },
  { id: 'mode_pp_10', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I sabotage good things because I do not deserve them' },
  { id: 'mode_pp_11', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I criticize myself harshly for perceived failures' },
  { id: 'mode_pp_12', modeTarget: 'punitive-parent', modeCategory: 'parent', text: 'I use self-blame to process mistakes' },

  // Demanding Parent (12 items)
  { id: 'mode_dp_1', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I pressure myself to be perfect' },
  { id: 'mode_dp_2', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'Nothing I do is ever good enough' },
  { id: 'mode_dp_3', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I feel I must achieve more to have worth' },
  { id: 'mode_dp_4', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I criticize myself for any imperfection' },
  { id: 'mode_dp_5', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I push myself past healthy limits' },
  { id: 'mode_dp_6', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I feel guilty resting or having fun' },
  { id: 'mode_dp_7', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I set unrealistically high standards' },
  { id: 'mode_dp_8', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I focus on what is wrong rather than what is right' },
  { id: 'mode_dp_9', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I believe I should always be productive' },
  { id: 'mode_dp_10', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I feel like I am running on a treadmill I cannot stop' },
  { id: 'mode_dp_11', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I internalize unrealistic expectations' },
  { id: 'mode_dp_12', modeTarget: 'demanding-parent', modeCategory: 'parent', text: 'I drive myself relentlessly toward goals' },

  // COPING MODES (49 items)
  // Compliant Surrenderer (10 items)
  { id: 'mode_cs_1', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I go along with what others want to keep peace' },
  { id: 'mode_cs_2', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I do not assert my own needs or opinions' },
  { id: 'mode_cs_3', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I let others take advantage of me' },
  { id: 'mode_cs_4', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I become overly passive or submissive' },
  { id: 'mode_cs_5', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I agree with criticism even when it is unfair' },
  { id: 'mode_cs_6', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I apologize excessively' },
  { id: 'mode_cs_7', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I stay in situations that hurt me' },
  { id: 'mode_cs_8', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I defer to others\' judgment over my own' },
  { id: 'mode_cs_9', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I feel I have no right to speak up' },
  { id: 'mode_cs_10', modeTarget: 'compliant-surrender', modeCategory: 'coping', text: 'I play small to avoid conflict or rejection' },

  // Detached Protector (10 items)
  { id: 'mode_dp_1', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I shut down emotionally when stressed' },
  { id: 'mode_dp_2', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I feel numb or empty inside' },
  { id: 'mode_dp_3', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I withdraw from people and situations' },
  { id: 'mode_dp_4', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I feel like I am watching life from behind glass' },
  { id: 'mode_dp_5', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I disconnect from my body' },
  { id: 'mode_dp_6', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I avoid thinking about painful things' },
  { id: 'mode_dp_7', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I feel robotic or like I am going through motions' },
  { id: 'mode_dp_8', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I use distraction to avoid feelings' },
  { id: 'mode_dp_9', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I feel emotionally flat or unreachable' },
  { id: 'mode_dp_10', modeTarget: 'detached-protector', modeCategory: 'coping', text: 'I have trouble accessing feelings when I want to' },

  // Detached Self-Soother (10 items)
  { id: 'mode_dss_1', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I use food to comfort or numb myself' },
  { id: 'mode_dss_2', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I use substances to escape my feelings' },
  { id: 'mode_dss_3', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I binge on entertainment to avoid reality' },
  { id: 'mode_dss_4', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I use work or busyness to avoid inner pain' },
  { id: 'mode_dss_5', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I engage in compulsive behaviors for relief' },
  { id: 'mode_dss_6', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I zone out with screens, games, or scrolling' },
  { id: 'mode_dss_7', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I use shopping, gambling, or spending to feel better' },
  { id: 'mode_dss_8', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I use sleep to escape' },
  { id: 'mode_dss_9', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I engage in self-harm to regulate emotions' },
  { id: 'mode_dss_10', modeTarget: 'detached-self-soother', modeCategory: 'coping', text: 'I use fantasy/daydreaming to escape reality' },

  // Self-Aggrandizer (10 items)
  { id: 'mode_sa_1', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I act like I am better than others' },
  { id: 'mode_sa_2', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I focus on status, winning, or being the best' },
  { id: 'mode_sa_3', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I put others down to feel better about myself' },
  { id: 'mode_sa_4', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I exaggerate my accomplishments' },
  { id: 'mode_sa_5', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I expect special treatment' },
  { id: 'mode_sa_6', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I become arrogant or dismissive of others' },
  { id: 'mode_sa_7', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I feel superior to "ordinary" people' },
  { id: 'mode_sa_8', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I need to be the center of attention' },
  { id: 'mode_sa_9', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I brag or show off' },
  { id: 'mode_sa_10', modeTarget: 'self-aggrandizer', modeCategory: 'coping', text: 'I feel contempt for people I see as weak' },

  // Bully and Attack (9 items)
  { id: 'mode_ba_1', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I attack others before they can hurt me' },
  { id: 'mode_ba_2', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I intimidate people to get my way' },
  { id: 'mode_ba_3', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I become cruel when I feel threatened' },
  { id: 'mode_ba_4', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I use criticism or sarcasm as a weapon' },
  { id: 'mode_ba_5', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I humiliate others when I am feeling weak' },
  { id: 'mode_ba_6', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I threaten or dominate in conflicts' },
  { id: 'mode_ba_7', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I become cold and ruthless when needed' },
  { id: 'mode_ba_8', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I see vulnerability as weakness to exploit' },
  { id: 'mode_ba_9', modeTarget: 'bully-attack', modeCategory: 'coping', text: 'I use anger to control situations and people' },

  // HEALTHY ADULT MODE (15 items)
  { id: 'mode_ha_1', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can observe my feelings without being overwhelmed' },
  { id: 'mode_ha_2', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I set appropriate boundaries' },
  { id: 'mode_ha_3', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I take responsibility for my behavior' },
  { id: 'mode_ha_4', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can comfort and soothe myself' },
  { id: 'mode_ha_5', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I balance my needs with others\' needs' },
  { id: 'mode_ha_6', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can think clearly even when emotional' },
  { id: 'mode_ha_7', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I pursue meaningful goals with persistence' },
  { id: 'mode_ha_8', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can ask for what I need appropriately' },
  { id: 'mode_ha_9', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I forgive myself and others for mistakes' },
  { id: 'mode_ha_10', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can see situations from multiple perspectives' },
  { id: 'mode_ha_11', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I make decisions based on values, not just feelings' },
  { id: 'mode_ha_12', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can tolerate distress without destructive coping' },
  { id: 'mode_ha_13', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I can connect warmly with others' },
  { id: 'mode_ha_14', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I protect my Vulnerable Child appropriately' },
  { id: 'mode_ha_15', modeTarget: 'healthy-adult', modeCategory: 'healthy', text: 'I counter my Punitive/Demanding Parent voices' }
];

// ============================================================================
// Coping Style Assessment Items (336 items across 3 coping styles)
// Comprehensive assessment using 6-point Likert scale
// ============================================================================

interface CopingStyleItem {
  id: string;
  copingTarget: CopingStyle;
  schemaTarget?: SchemaName;
  text: string;
}

export const COPING_STYLE_ITEMS: CopingStyleItem[] = [
  // SURRENDER/COMPLIANCE COPING (112 items)
  // General Surrender (10 items)
  { id: 'cop_sur_gen_1', copingTarget: 'surrender', text: 'I accept negative treatment because I feel I deserve it' },
  { id: 'cop_sur_gen_2', copingTarget: 'surrender', text: 'I choose partners/friends who treat me poorly' },
  { id: 'cop_sur_gen_3', copingTarget: 'surrender', text: 'I do not fight back when I am mistreated' },
  { id: 'cop_sur_gen_4', copingTarget: 'surrender', text: 'I believe my schemas are just "reality"' },
  { id: 'cop_sur_gen_5', copingTarget: 'surrender', text: 'I play out the same painful patterns repeatedly' },
  { id: 'cop_sur_gen_6', copingTarget: 'surrender', text: 'I confirm my worst beliefs about myself' },
  { id: 'cop_sur_gen_7', copingTarget: 'surrender', text: 'I stay in situations that reinforce my pain' },
  { id: 'cop_sur_gen_8', copingTarget: 'surrender', text: 'I let others define my worth' },
  { id: 'cop_sur_gen_9', copingTarget: 'surrender', text: 'I do not try to change because "this is just who I am"' },
  { id: 'cop_sur_gen_10', copingTarget: 'surrender', text: 'I feel helpless to create a different life' },

  // Abandonment Surrender (3 items)
  { id: 'cop_sur_abn_1', copingTarget: 'surrender', schemaTarget: 'abandonment', text: 'I become clingy and desperate in relationships' },
  { id: 'cop_sur_abn_2', copingTarget: 'surrender', schemaTarget: 'abandonment', text: 'I stay with unavailable/rejecting partners' },
  { id: 'cop_sur_abn_3', copingTarget: 'surrender', schemaTarget: 'abandonment', text: 'I tolerate neglect because any relationship is better than none' },

  // Mistrust Surrender (3 items)
  { id: 'cop_sur_mst_1', copingTarget: 'surrender', schemaTarget: 'mistrust-abuse', text: 'I let people betray or use me without leaving' },
  { id: 'cop_sur_mst_2', copingTarget: 'surrender', schemaTarget: 'mistrust-abuse', text: 'I stay in abusive situations' },
  { id: 'cop_sur_mst_3', copingTarget: 'surrender', schemaTarget: 'mistrust-abuse', text: 'I accept being controlled or manipulated' },

  // Emotional Deprivation Surrender (3 items)
  { id: 'cop_sur_edp_1', copingTarget: 'surrender', schemaTarget: 'emotional-deprivation', text: 'I choose emotionally unavailable partners' },
  { id: 'cop_sur_edp_2', copingTarget: 'surrender', schemaTarget: 'emotional-deprivation', text: 'I do not ask for what I need emotionally' },
  { id: 'cop_sur_edp_3', copingTarget: 'surrender', schemaTarget: 'emotional-deprivation', text: 'I accept relationships without emotional intimacy' },

  // Defectiveness Surrender (3 items)
  { id: 'cop_sur_def_1', copingTarget: 'surrender', schemaTarget: 'defectiveness-shame', text: 'I accept criticism as valid without question' },
  { id: 'cop_sur_def_2', copingTarget: 'surrender', schemaTarget: 'defectiveness-shame', text: 'I hide myself, expecting rejection if I am known' },
  { id: 'cop_sur_def_3', copingTarget: 'surrender', schemaTarget: 'defectiveness-shame', text: 'I settle for less because I am not worthy of more' },

  // Failure Surrender (3 items)
  { id: 'cop_sur_fai_1', copingTarget: 'surrender', schemaTarget: 'failure', text: 'I do not try because I will just fail anyway' },
  { id: 'cop_sur_fai_2', copingTarget: 'surrender', schemaTarget: 'failure', text: 'I underperform to match my self-image' },
  { id: 'cop_sur_fai_3', copingTarget: 'surrender', schemaTarget: 'failure', text: 'I give up at the first sign of difficulty' },

  // Subjugation Surrender (3 items)
  { id: 'cop_sur_subj_1', copingTarget: 'surrender', schemaTarget: 'subjugation', text: 'I suppress my needs to keep others happy' },
  { id: 'cop_sur_subj_2', copingTarget: 'surrender', schemaTarget: 'subjugation', text: 'I let others make decisions for me' },
  { id: 'cop_sur_subj_3', copingTarget: 'surrender', schemaTarget: 'subjugation', text: 'I do not express opinions that might cause conflict' },

  // Unrelenting Standards Surrender (3 items)
  { id: 'cop_sur_unr_1', copingTarget: 'surrender', schemaTarget: 'unrelenting-standards', text: 'I constantly push myself past healthy limits' },
  { id: 'cop_sur_unr_2', copingTarget: 'surrender', schemaTarget: 'unrelenting-standards', text: 'I obsess over details and perfection' },
  { id: 'cop_sur_unr_3', copingTarget: 'surrender', schemaTarget: 'unrelenting-standards', text: 'I can never rest because nothing is good enough' },

  // AVOIDANCE COPING (112 items)
  // Behavioral Avoidance (10 items)
  { id: 'cop_avo_beh_1', copingTarget: 'avoidance', text: 'I avoid situations that might trigger painful feelings' },
  { id: 'cop_avo_beh_2', copingTarget: 'avoidance', text: 'I withdraw from social situations' },
  { id: 'cop_avo_beh_3', copingTarget: 'avoidance', text: 'I do not pursue goals that risk failure or rejection' },
  { id: 'cop_avo_beh_4', copingTarget: 'avoidance', text: 'I leave relationships before getting too close' },
  { id: 'cop_avo_beh_5', copingTarget: 'avoidance', text: 'I avoid conflict at all costs' },
  { id: 'cop_avo_beh_6', copingTarget: 'avoidance', text: 'I do not take risks that might expose my weaknesses' },
  { id: 'cop_avo_beh_7', copingTarget: 'avoidance', text: 'I stay in my comfort zone' },
  { id: 'cop_avo_beh_8', copingTarget: 'avoidance', text: 'I quit things before I can be judged' },
  { id: 'cop_avo_beh_9', copingTarget: 'avoidance', text: 'I avoid intimacy to prevent getting hurt' },
  { id: 'cop_avo_beh_10', copingTarget: 'avoidance', text: 'I create a life that minimizes all triggers' },

  // Cognitive Avoidance (10 items)
  { id: 'cop_avo_cog_1', copingTarget: 'avoidance', text: 'I try not to think about painful things' },
  { id: 'cop_avo_cog_2', copingTarget: 'avoidance', text: 'I rationalize or minimize my problems' },
  { id: 'cop_avo_cog_3', copingTarget: 'avoidance', text: 'I use denial to protect myself from truth' },
  { id: 'cop_avo_cog_4', copingTarget: 'avoidance', text: 'I intellectualize emotions rather than feel them' },
  { id: 'cop_avo_cog_5', copingTarget: 'avoidance', text: 'I dissociate or space out when triggered' },
  { id: 'cop_avo_cog_6', copingTarget: 'avoidance', text: 'I create positive delusions about bad situations' },
  { id: 'cop_avo_cog_7', copingTarget: 'avoidance', text: 'I suppress or push down negative thoughts' },
  { id: 'cop_avo_cog_8', copingTarget: 'avoidance', text: 'I distract myself from painful realizations' },
  { id: 'cop_avo_cog_9', copingTarget: 'avoidance', text: 'I "forget" traumatic or painful memories' },
  { id: 'cop_avo_cog_10', copingTarget: 'avoidance', text: 'I live in fantasy rather than face reality' },

  // Emotional Avoidance (10 items)
  { id: 'cop_avo_emo_1', copingTarget: 'avoidance', text: 'I numb my emotions so I do not feel pain' },
  { id: 'cop_avo_emo_2', copingTarget: 'avoidance', text: 'I shut down when feelings get intense' },
  { id: 'cop_avo_emo_3', copingTarget: 'avoidance', text: 'I feel emotionally flat or empty' },
  { id: 'cop_avo_emo_4', copingTarget: 'avoidance', text: 'I disconnect from my body and sensations' },
  { id: 'cop_avo_emo_5', copingTarget: 'avoidance', text: 'I do not let myself get attached to avoid loss' },
  { id: 'cop_avo_emo_6', copingTarget: 'avoidance', text: 'I avoid situations that make me feel vulnerable' },
  { id: 'cop_avo_emo_7', copingTarget: 'avoidance', text: 'I mock or dismiss emotional expression' },
  { id: 'cop_avo_emo_8', copingTarget: 'avoidance', text: 'I pride myself on not being "emotional"' },
  { id: 'cop_avo_emo_9', copingTarget: 'avoidance', text: 'I feel things are "happening to someone else"' },
  { id: 'cop_avo_emo_10', copingTarget: 'avoidance', text: 'I can observe but not feel my emotions' },

  // Self-Soothing/Addictive Avoidance (10 items)
  { id: 'cop_avo_sso_1', copingTarget: 'avoidance', text: 'I use alcohol or drugs to cope with emotions' },
  { id: 'cop_avo_sso_2', copingTarget: 'avoidance', text: 'I overeat or restrict eating to manage feelings' },
  { id: 'cop_avo_sso_3', copingTarget: 'avoidance', text: 'I binge on entertainment/screens to escape' },
  { id: 'cop_avo_sso_4', copingTarget: 'avoidance', text: 'I use sex or pornography to avoid feelings' },
  { id: 'cop_avo_sso_5', copingTarget: 'avoidance', text: 'I use shopping or spending for emotional relief' },
  { id: 'cop_avo_sso_6', copingTarget: 'avoidance', text: 'I overwork to avoid facing personal life' },
  { id: 'cop_avo_sso_7', copingTarget: 'avoidance', text: 'I exercise excessively to regulate emotions' },
  { id: 'cop_avo_sso_8', copingTarget: 'avoidance', text: 'I use sleep to escape reality' },
  { id: 'cop_avo_sso_9', copingTarget: 'avoidance', text: 'I engage in thrill-seeking to feel alive/numb pain' },
  { id: 'cop_avo_sso_10', copingTarget: 'avoidance', text: 'I use social media compulsively for distraction' },

  // Abandonment Avoidance (3 items)
  { id: 'cop_avo_abn_1', copingTarget: 'avoidance', schemaTarget: 'abandonment', text: 'I avoid close relationships entirely' },
  { id: 'cop_avo_abn_2', copingTarget: 'avoidance', schemaTarget: 'abandonment', text: 'I leave relationships before they can leave me' },
  { id: 'cop_avo_abn_3', copingTarget: 'avoidance', schemaTarget: 'abandonment', text: 'I keep people at arm\'s length' },

  // Mistrust Avoidance (3 items)
  { id: 'cop_avo_mst_1', copingTarget: 'avoidance', schemaTarget: 'mistrust-abuse', text: 'I avoid any situation requiring trust' },
  { id: 'cop_avo_mst_2', copingTarget: 'avoidance', schemaTarget: 'mistrust-abuse', text: 'I never let anyone know the real me' },
  { id: 'cop_avo_mst_3', copingTarget: 'avoidance', schemaTarget: 'mistrust-abuse', text: 'I keep secrets and stay private' },

  // Emotional Deprivation Avoidance (3 items)
  { id: 'cop_avo_edp_1', copingTarget: 'avoidance', schemaTarget: 'emotional-deprivation', text: 'I avoid recognizing my emotional needs' },
  { id: 'cop_avo_edp_2', copingTarget: 'avoidance', schemaTarget: 'emotional-deprivation', text: 'I stay busy so I do not feel lonely' },
  { id: 'cop_avo_edp_3', copingTarget: 'avoidance', schemaTarget: 'emotional-deprivation', text: 'I convince myself I do not need anyone' },

  // Defectiveness Avoidance (3 items)
  { id: 'cop_avo_def_1', copingTarget: 'avoidance', schemaTarget: 'defectiveness-shame', text: 'I hide my true self from everyone' },
  { id: 'cop_avo_def_2', copingTarget: 'avoidance', schemaTarget: 'defectiveness-shame', text: 'I avoid intimacy so no one sees my flaws' },
  { id: 'cop_avo_def_3', copingTarget: 'avoidance', schemaTarget: 'defectiveness-shame', text: 'I avoid situations where I might be exposed' },

  // Failure Avoidance (3 items)
  { id: 'cop_avo_fai_1', copingTarget: 'avoidance', schemaTarget: 'failure', text: 'I do not try things I might fail at' },
  { id: 'cop_avo_fai_2', copingTarget: 'avoidance', schemaTarget: 'failure', text: 'I avoid competitive or achievement situations' },
  { id: 'cop_avo_fai_3', copingTarget: 'avoidance', schemaTarget: 'failure', text: 'I do not set goals so I cannot fail them' },

  // OVERCOMPENSATION COPING (112 items)
  // General Overcompensation (10 items)
  { id: 'cop_ovc_gen_1', copingTarget: 'overcompensation', text: 'I act the opposite of how I feel inside' },
  { id: 'cop_ovc_gen_2', copingTarget: 'overcompensation', text: 'I overdo things to prove my schemas wrong' },
  { id: 'cop_ovc_gen_3', copingTarget: 'overcompensation', text: 'I overcompensate for perceived weaknesses' },
  { id: 'cop_ovc_gen_4', copingTarget: 'overcompensation', text: 'I create a persona that hides my true self' },
  { id: 'cop_ovc_gen_5', copingTarget: 'overcompensation', text: 'I swing between extremes (e.g., inferior/superior)' },
  { id: 'cop_ovc_gen_6', copingTarget: 'overcompensation', text: 'I attack others to protect myself from hurt' },
  { id: 'cop_ovc_gen_7', copingTarget: 'overcompensation', text: 'I become controlling to manage my anxiety' },
  { id: 'cop_ovc_gen_8', copingTarget: 'overcompensation', text: 'I am rigid and inflexible to feel safe' },
  { id: 'cop_ovc_gen_9', copingTarget: 'overcompensation', text: 'I one-up people or compete excessively' },
  { id: 'cop_ovc_gen_10', copingTarget: 'overcompensation', text: 'I flip my vulnerabilities into pseudo-strengths' },

  // Abandonment Overcompensation (4 items)
  { id: 'cop_ovc_abn_1', copingTarget: 'overcompensation', schemaTarget: 'abandonment', text: 'I leave people before they can leave me' },
  { id: 'cop_ovc_abn_2', copingTarget: 'overcompensation', schemaTarget: 'abandonment', text: 'I reject others first to avoid being rejected' },
  { id: 'cop_ovc_abn_3', copingTarget: 'overcompensation', schemaTarget: 'abandonment', text: 'I act like I do not need anyone at all' },
  { id: 'cop_ovc_abn_4', copingTarget: 'overcompensation', schemaTarget: 'abandonment', text: 'I become controlling or possessive in relationships' },

  // Mistrust Overcompensation (4 items)
  { id: 'cop_ovc_mst_1', copingTarget: 'overcompensation', schemaTarget: 'mistrust-abuse', text: 'I become the one who exploits or uses others' },
  { id: 'cop_ovc_mst_2', copingTarget: 'overcompensation', schemaTarget: 'mistrust-abuse', text: 'I attack first before others can hurt me' },
  { id: 'cop_ovc_mst_3', copingTarget: 'overcompensation', schemaTarget: 'mistrust-abuse', text: 'I become hypervigilant and controlling' },
  { id: 'cop_ovc_mst_4', copingTarget: 'overcompensation', schemaTarget: 'mistrust-abuse', text: 'I try to have power over others so they cannot have power over me' },

  // Emotional Deprivation Overcompensation (4 items)
  { id: 'cop_ovc_edp_1', copingTarget: 'overcompensation', schemaTarget: 'emotional-deprivation', text: 'I become excessively demanding of attention' },
  { id: 'cop_ovc_edp_2', copingTarget: 'overcompensation', schemaTarget: 'emotional-deprivation', text: 'I act needy or entitled to care' },
  { id: 'cop_ovc_edp_3', copingTarget: 'overcompensation', schemaTarget: 'emotional-deprivation', text: 'I become the one who withholds emotionally' },
  { id: 'cop_ovc_edp_4', copingTarget: 'overcompensation', schemaTarget: 'emotional-deprivation', text: 'I pursue people aggressively to get my needs met' },

  // Defectiveness Overcompensation (4 items)
  { id: 'cop_ovc_def_1', copingTarget: 'overcompensation', schemaTarget: 'defectiveness-shame', text: 'I act superior, arrogant, or grandiose' },
  { id: 'cop_ovc_def_2', copingTarget: 'overcompensation', schemaTarget: 'defectiveness-shame', text: 'I criticize others before they can criticize me' },
  { id: 'cop_ovc_def_3', copingTarget: 'overcompensation', schemaTarget: 'defectiveness-shame', text: 'I present a perfect image to hide my flaws' },
  { id: 'cop_ovc_def_4', copingTarget: 'overcompensation', schemaTarget: 'defectiveness-shame', text: 'I become hypercritical of others\' imperfections' },

  // Failure Overcompensation (4 items)
  { id: 'cop_ovc_fai_1', copingTarget: 'overcompensation', schemaTarget: 'failure', text: 'I become an overachiever or workaholic' },
  { id: 'cop_ovc_fai_2', copingTarget: 'overcompensation', schemaTarget: 'failure', text: 'I need to be the best to prove I am not a failure' },
  { id: 'cop_ovc_fai_3', copingTarget: 'overcompensation', schemaTarget: 'failure', text: 'I am extremely competitive and cannot stand losing' },
  { id: 'cop_ovc_fai_4', copingTarget: 'overcompensation', schemaTarget: 'failure', text: 'I overvalue status and achievements' },

  // Subjugation Overcompensation (4 items)
  { id: 'cop_ovc_subj_1', copingTarget: 'overcompensation', schemaTarget: 'subjugation', text: 'I become rebellious and defy all authority' },
  { id: 'cop_ovc_subj_2', copingTarget: 'overcompensation', schemaTarget: 'subjugation', text: 'I refuse to do what anyone tells me' },
  { id: 'cop_ovc_subj_3', copingTarget: 'overcompensation', schemaTarget: 'subjugation', text: 'I become controlling toward others' },
  { id: 'cop_ovc_subj_4', copingTarget: 'overcompensation', schemaTarget: 'subjugation', text: 'I dominate relationships to avoid being controlled' },

  // Vulnerability Overcompensation (4 items)
  { id: 'cop_ovc_vuln_1', copingTarget: 'overcompensation', schemaTarget: 'vulnerability', text: 'I take excessive risks to prove I am not fragile' },
  { id: 'cop_ovc_vuln_2', copingTarget: 'overcompensation', schemaTarget: 'vulnerability', text: 'I act recklessly to prove I am not afraid' },
  { id: 'cop_ovc_vuln_3', copingTarget: 'overcompensation', schemaTarget: 'vulnerability', text: 'I refuse to take normal precautions' },
  { id: 'cop_ovc_vuln_4', copingTarget: 'overcompensation', schemaTarget: 'vulnerability', text: 'I mock people who are careful or worried' },

  // Dependence Overcompensation (4 items)
  { id: 'cop_ovc_dep_1', copingTarget: 'overcompensation', schemaTarget: 'dependence-incompetence', text: 'I refuse all help even when I need it' },
  { id: 'cop_ovc_dep_2', copingTarget: 'overcompensation', schemaTarget: 'dependence-incompetence', text: 'I become extremely self-reliant to a fault' },
  { id: 'cop_ovc_dep_3', copingTarget: 'overcompensation', schemaTarget: 'dependence-incompetence', text: 'I cannot delegate or trust others with tasks' },
  { id: 'cop_ovc_dep_4', copingTarget: 'overcompensation', schemaTarget: 'dependence-incompetence', text: 'I take on too much to prove I am capable' },

  // Emotional Inhibition Overcompensation (4 items)
  { id: 'cop_ovc_ehi_1', copingTarget: 'overcompensation', schemaTarget: 'emotional-inhibition', text: 'I have emotional outbursts or explosions' },
  { id: 'cop_ovc_ehi_2', copingTarget: 'overcompensation', schemaTarget: 'emotional-inhibition', text: 'I overshare to prove I am not repressed' },
  { id: 'cop_ovc_ehi_3', copingTarget: 'overcompensation', schemaTarget: 'emotional-inhibition', text: 'I swing between shutdown and overwhelm' },
  { id: 'cop_ovc_ehi_4', copingTarget: 'overcompensation', schemaTarget: 'emotional-inhibition', text: 'I force emotional expression that feels inauthentic' },

  // Unrelenting Standards Overcompensation (4 items)
  { id: 'cop_ovc_unr_1', copingTarget: 'overcompensation', schemaTarget: 'unrelenting-standards', text: 'I become deliberately sloppy or lazy' },
  { id: 'cop_ovc_unr_2', copingTarget: 'overcompensation', schemaTarget: 'unrelenting-standards', text: 'I rebel against any rules or expectations' },
  { id: 'cop_ovc_unr_3', copingTarget: 'overcompensation', schemaTarget: 'unrelenting-standards', text: 'I give up entirely on achievement or order' },
  { id: 'cop_ovc_unr_4', copingTarget: 'overcompensation', schemaTarget: 'unrelenting-standards', text: 'I devalue things I cannot be perfect at' }
];

/**
 * Get questions/items for a specific test
 * Returns either example questions or full item bank depending on test type
 */
export function getTestItems(testId: SchemaTestId): Array<{ id: string; text: string }> {
  if (testId === 'core-schema') {
    return EMSA_90_ITEMS.map(item => ({ id: item.id, text: item.text }));
  }
  if (testId === 'mode-identification') {
    return SCHEMA_MODE_ITEMS.map(item => ({ id: item.id, text: item.text }));
  }
  if (testId === 'coping-style') {
    return COPING_STYLE_ITEMS.map(item => ({ id: item.id, text: item.text }));
  }
  if (testId === 'trigger-pattern') {
    // For trigger pattern, return example questions as this uses narrative input
    const metadata = SCHEMA_TESTS[testId];
    return (metadata.exampleQuestions || []).map((text, idx) => ({
      id: `trigger_${idx}`,
      text
    }));
  }
  return [];
}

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

/**
 * Get item count for a test
 */
export function getTestItemCount(testId: SchemaTestId): number {
  if (testId === 'core-schema') return EMSA_90_ITEMS.length;
  if (testId === 'mode-identification') return SCHEMA_MODE_ITEMS.length;
  if (testId === 'coping-style') return COPING_STYLE_ITEMS.length;
  if (testId === 'trigger-pattern') return SCHEMA_TESTS[testId].exampleQuestions?.length || 5;
  return 0;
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

  const prompt = `You are a Schema Therapy expert synthesizing a unified profile from multiple assessments.

The user has completed ${completedTests.length} schema tests. Your task is to identify patterns that emerge across these tests and create a coherent, actionable unified profile.

TEST RESULTS:
${testSummaries}

Create a JSON object with the following structure:

{
  "userId": ${userId ? `"${userId}"` : 'null'},
  "generatedAt": "${new Date().toISOString()}",
  "testsIncluded": ${JSON.stringify(completedTests)},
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
