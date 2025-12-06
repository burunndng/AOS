// services/schemaTherapyService.ts
import { Type } from "@google/genai";
import { 
  SchemaTestId, 
  SchemaTestQuestion, 
  SchemaTestResponse, 
  SchemaTestResult,
  SchemaUnifiedProfile,
  SchemaSession,
  EarlyMaladaptiveSchemaId,
  SchemaCopingStyle,
  SchemaModeId,
  SchemaTriggerCategory,
  SchemaTestAnswer,
  SchemaQuestionResponseType
} from '../types.ts';
import { callGrokThenGeminiJson } from './geminiService.ts';

// --- Schema Test Metadata ---

export interface SchemaTestMetadata {
  testId: SchemaTestId;
  label: string;
  description: string;
  recommendedOrder: number;
  estimatedMinutes: number;
  questionCount: number;
}

const SCHEMA_TEST_METADATA: Record<SchemaTestId, SchemaTestMetadata> = {
  'early-schemas': {
    testId: 'early-schemas',
    label: 'Early Maladaptive Schemas',
    description: 'Discover core schemas formed in early life (Young\'s 18 schemas)',
    recommendedOrder: 1,
    estimatedMinutes: 15,
    questionCount: 18
  },
  'coping-styles': {
    testId: 'coping-styles',
    label: 'Coping Styles',
    description: 'Identify how you respond to schema activation (surrender, avoidance, overcompensation)',
    recommendedOrder: 2,
    estimatedMinutes: 10,
    questionCount: 12
  },
  'schema-modes': {
    testId: 'schema-modes',
    label: 'Schema Modes',
    description: 'Map your emotional states and parts (child, parent, and adult modes)',
    recommendedOrder: 3,
    estimatedMinutes: 12,
    questionCount: 15
  },
  'schema-triggers': {
    testId: 'schema-triggers',
    label: 'Schema Triggers',
    description: 'Identify situations and contexts that activate your schemas',
    recommendedOrder: 4,
    estimatedMinutes: 8,
    questionCount: 10
  }
};

// --- Schema Test Questions ---

const EARLY_SCHEMA_QUESTIONS: SchemaTestQuestion[] = [
  {
    id: 'es-1',
    testId: 'early-schemas',
    prompt: 'I worry that people I feel close to will leave me or abandon me.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['abandonment-instability']
  },
  {
    id: 'es-2',
    testId: 'early-schemas',
    prompt: 'I find it hard to trust people. I often wonder if they have hidden motives.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['mistrust-abuse']
  },
  {
    id: 'es-3',
    testId: 'early-schemas',
    prompt: 'I often feel like no one really understands me or cares about my emotional needs.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['emotional-deprivation']
  },
  {
    id: 'es-4',
    testId: 'early-schemas',
    prompt: 'I feel fundamentally flawed or defective as a person.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['defectiveness-shame']
  },
  {
    id: 'es-5',
    testId: 'early-schemas',
    prompt: 'I feel like I don\'t fit in anywhere. I\'m different from everyone else.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['social-isolation']
  },
  {
    id: 'es-6',
    testId: 'early-schemas',
    prompt: 'I don\'t feel capable of handling everyday responsibilities without help from others.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['dependence-incompetence']
  },
  {
    id: 'es-7',
    testId: 'early-schemas',
    prompt: 'I worry constantly that something bad is going to happen (illness, disaster, attack).',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['vulnerability-harm']
  },
  {
    id: 'es-8',
    testId: 'early-schemas',
    prompt: 'I have trouble separating myself from my parents or romantic partners. Our identities feel intertwined.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['enmeshment-undeveloped-self']
  },
  {
    id: 'es-9',
    testId: 'early-schemas',
    prompt: 'I often give up what I want to avoid conflict or rejection.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['subjugation']
  },
  {
    id: 'es-10',
    testId: 'early-schemas',
    prompt: 'I put others\' needs before my own, even when it hurts me.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['self-sacrifice']
  },
  {
    id: 'es-11',
    testId: 'early-schemas',
    prompt: 'I find it very difficult to express my feelings or be vulnerable with others.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['emotional-inhibition']
  },
  {
    id: 'es-12',
    testId: 'early-schemas',
    prompt: 'I hold myself to extremely high standards. Nothing I do is ever good enough.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['unrelenting-standards']
  },
  {
    id: 'es-13',
    testId: 'early-schemas',
    prompt: 'I feel I\'m special and should get whatever I want, even if others don\'t.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['entitlement-grandiosity']
  },
  {
    id: 'es-14',
    testId: 'early-schemas',
    prompt: 'I have difficulty controlling my impulses. I act without thinking of consequences.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['insufficient-self-control']
  },
  {
    id: 'es-15',
    testId: 'early-schemas',
    prompt: 'I need constant validation and approval from others to feel okay about myself.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['approval-seeking']
  },
  {
    id: 'es-16',
    testId: 'early-schemas',
    prompt: 'I tend to focus on what could go wrong. Life feels difficult and burdensome.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['negativity-pessimism']
  },
  {
    id: 'es-17',
    testId: 'early-schemas',
    prompt: 'I\'m very hard on myself when I make mistakes. I believe I should be punished.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['punitiveness']
  },
  {
    id: 'es-18',
    testId: 'early-schemas',
    prompt: 'I feel like a failure compared to others. I\'ll never measure up.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Completely untrue of me', score: 1 },
      { value: '2', label: 'Mostly untrue of me', score: 2 },
      { value: '3', label: 'Slightly more true than untrue', score: 3 },
      { value: '4', label: 'Moderately true of me', score: 4 },
      { value: '5', label: 'Mostly true of me', score: 5 },
      { value: '6', label: 'Describes me perfectly', score: 6 }
    ],
    associatedSchemas: ['failure']
  }
];

const COPING_STYLE_QUESTIONS: SchemaTestQuestion[] = [
  {
    id: 'cs-1',
    testId: 'coping-styles',
    prompt: 'When I feel triggered, I often give in and accept the situation, even if it hurts.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['surrender', 'compliant-surrender']
  },
  {
    id: 'cs-2',
    testId: 'coping-styles',
    prompt: 'I avoid situations or people that might trigger uncomfortable feelings.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['avoidance', 'detached-avoidance']
  },
  {
    id: 'cs-3',
    testId: 'coping-styles',
    prompt: 'I use substances, food, or other distractions to numb uncomfortable emotions.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['self-soothing-avoidance']
  },
  {
    id: 'cs-4',
    testId: 'coping-styles',
    prompt: 'I overcompensate by doing the exact opposite of what my fears tell me.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['overcompensation']
  },
  {
    id: 'cs-5',
    testId: 'coping-styles',
    prompt: 'I become perfectionistic and overly controlling when I feel anxious.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['perfectionistic-overcontrol']
  },
  {
    id: 'cs-6',
    testId: 'coping-styles',
    prompt: 'I can become aggressive or dominating when I feel threatened.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['aggressive-overcontrol']
  },
  {
    id: 'cs-7',
    testId: 'coping-styles',
    prompt: 'I go out of my way to please others to avoid rejection.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['people-pleasing']
  },
  {
    id: 'cs-8',
    testId: 'coping-styles',
    prompt: 'I notice my triggers but can choose a healthy response most of the time.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['healthy-adaptation']
  },
  {
    id: 'cs-9',
    testId: 'coping-styles',
    prompt: 'I emotionally shut down or dissociate when things get overwhelming.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['detached-avoidance']
  },
  {
    id: 'cs-10',
    testId: 'coping-styles',
    prompt: 'I act tough or confident even when I feel vulnerable inside.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['overcompensation']
  },
  {
    id: 'cs-11',
    testId: 'coping-styles',
    prompt: 'I comply with others\' demands to keep the peace, even when it costs me.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['compliant-surrender']
  },
  {
    id: 'cs-12',
    testId: 'coping-styles',
    prompt: 'I can pause, reflect, and choose my response when triggered.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedCopingStyles: ['healthy-adaptation']
  }
];

const SCHEMA_MODE_QUESTIONS: SchemaTestQuestion[] = [
  {
    id: 'sm-1',
    testId: 'schema-modes',
    prompt: 'I have times when I feel like a hurt, scared, or abandoned child.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['vulnerable-child']
  },
  {
    id: 'sm-2',
    testId: 'schema-modes',
    prompt: 'I feel angry, defiant, or rebellious when I don\'t get my way.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['angry-child']
  },
  {
    id: 'sm-3',
    testId: 'schema-modes',
    prompt: 'I act impulsively without thinking of consequences.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['impulsive-child']
  },
  {
    id: 'sm-4',
    testId: 'schema-modes',
    prompt: 'I experience moments of genuine joy, playfulness, and spontaneity.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['happy-child']
  },
  {
    id: 'sm-5',
    testId: 'schema-modes',
    prompt: 'I give in to others and go along with what they want to avoid conflict.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['compliant-surrenderer']
  },
  {
    id: 'sm-6',
    testId: 'schema-modes',
    prompt: 'I emotionally disconnect or shut down to avoid pain.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['detached-protector']
  },
  {
    id: 'sm-7',
    testId: 'schema-modes',
    prompt: 'I use substances, compulsions, or distractions to numb myself.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['detached-self-soother']
  },
  {
    id: 'sm-8',
    testId: 'schema-modes',
    prompt: 'I feel superior to others and expect special treatment.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['self-aggrandizer']
  },
  {
    id: 'sm-9',
    testId: 'schema-modes',
    prompt: 'I can be aggressive, attacking, or bullying toward others.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['bully-attack']
  },
  {
    id: 'sm-10',
    testId: 'schema-modes',
    prompt: 'I become rigid, controlling, and perfectionistic under stress.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['perfectionistic-overcontroller']
  },
  {
    id: 'sm-11',
    testId: 'schema-modes',
    prompt: 'I have a harsh inner critic that punishes me for mistakes.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['punitive-parent']
  },
  {
    id: 'sm-12',
    testId: 'schema-modes',
    prompt: 'I have internalized demanding, perfectionistic voices from my past.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['demanding-parent']
  },
  {
    id: 'sm-13',
    testId: 'schema-modes',
    prompt: 'I can be calm, grounded, and make wise decisions.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['healthy-adult']
  },
  {
    id: 'sm-14',
    testId: 'schema-modes',
    prompt: 'I can be compassionate and caring toward myself and others.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['nurturing-parent']
  },
  {
    id: 'sm-15',
    testId: 'schema-modes',
    prompt: 'I can set healthy boundaries and limits when needed.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedModes: ['limit-setting-parent']
  }
];

const SCHEMA_TRIGGER_QUESTIONS: SchemaTestQuestion[] = [
  {
    id: 'st-1',
    testId: 'schema-triggers',
    prompt: 'When someone cancels plans or seems distant, I feel triggered.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['abandonment-cues']
  },
  {
    id: 'st-2',
    testId: 'schema-triggers',
    prompt: 'Criticism or negative feedback activates strong feelings in me.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['criticism-or-shame']
  },
  {
    id: 'st-3',
    testId: 'schema-triggers',
    prompt: 'I get triggered when things feel chaotic or out of my control.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['loss-of-control']
  },
  {
    id: 'st-4',
    testId: 'schema-triggers',
    prompt: 'High expectations or deadlines stress me out significantly.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['achievement-pressure']
  },
  {
    id: 'st-5',
    testId: 'schema-triggers',
    prompt: 'Being vulnerable or intimate with someone triggers anxiety or fear.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['intimacy-vulnerability']
  },
  {
    id: 'st-6',
    testId: 'schema-triggers',
    prompt: 'I struggle when I need to assert myself or say no.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['boundaries-and-assertion']
  },
  {
    id: 'st-7',
    testId: 'schema-triggers',
    prompt: 'When I witness or experience injustice, I feel deeply disturbed.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['unfairness-or-injustice']
  },
  {
    id: 'st-8',
    testId: 'schema-triggers',
    prompt: 'When my emotional needs aren\'t met, I feel triggered.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['emotional-neglect']
  },
  {
    id: 'st-9',
    testId: 'schema-triggers',
    prompt: 'Comparing myself to others who seem more successful triggers me.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['status-comparison']
  },
  {
    id: 'st-10',
    testId: 'schema-triggers',
    prompt: 'Threats to my physical or emotional safety trigger strong reactions.',
    responseType: 'likert-6',
    scale: [
      { value: '1', label: 'Never', score: 1 },
      { value: '2', label: 'Rarely', score: 2 },
      { value: '3', label: 'Sometimes', score: 3 },
      { value: '4', label: 'Often', score: 4 },
      { value: '5', label: 'Very Often', score: 5 },
      { value: '6', label: 'Always', score: 6 }
    ],
    associatedSchemas: ['safety-threat']
  }
];

const ALL_QUESTIONS: Record<SchemaTestId, SchemaTestQuestion[]> = {
  'early-schemas': EARLY_SCHEMA_QUESTIONS,
  'coping-styles': COPING_STYLE_QUESTIONS,
  'schema-modes': SCHEMA_MODE_QUESTIONS,
  'schema-triggers': SCHEMA_TRIGGER_QUESTIONS
};

// --- Exported API Functions ---

export function getAllSchemaTests(): SchemaTestMetadata[] {
  return Object.values(SCHEMA_TEST_METADATA);
}

export function getSchemaTestMetadata(testId: SchemaTestId): SchemaTestMetadata {
  return SCHEMA_TEST_METADATA[testId];
}

export function getSchemaTestQuestions(testId: SchemaTestId): SchemaTestQuestion[] {
  return ALL_QUESTIONS[testId] || [];
}

export function getTestStatus(
  testId: SchemaTestId,
  session: SchemaSession | null
): 'not-started' | 'in-progress' | 'completed' {
  if (!session) return 'not-started';
  
  const response = session.responses?.[testId];
  if (!response) return 'not-started';
  
  if (response.completedAt) return 'completed';
  if (response.answers && response.answers.length > 0) return 'in-progress';
  
  return 'not-started';
}

export async function analyzeSchemaTestResponses(
  testId: SchemaTestId,
  answers: SchemaTestAnswer[],
  narrative?: string,
  priorFindings?: Partial<SchemaTestResult>
): Promise<SchemaTestResult> {
  const metadata = getSchemaTestMetadata(testId);
  const questions = getSchemaTestQuestions(testId);
  
  const answersText = answers
    .map(a => {
      const q = questions.find(qu => qu.id === a.questionId);
      return `Q: ${q?.prompt || a.questionId}\nA: ${a.numericScore || a.selectedOption || a.freeformResponse}`;
    })
    .join('\n\n');

  const prompt = `
You are a schema therapy expert. Analyze the following ${metadata.label} test responses and provide detailed insights.

**Test:** ${metadata.label}
**Description:** ${metadata.description}

**User Responses:**
${answersText}

${narrative ? `**User Narrative:** ${narrative}` : ''}
${priorFindings ? `**Prior Findings:** ${JSON.stringify(priorFindings, null, 2)}` : ''}

Provide a comprehensive analysis in JSON format with the following structure:
- title: A concise title for this analysis
- summary: A 2-3 paragraph summary of the findings
- keyFindings: Array of 3-5 key insights (strings)
- overallScore: Numeric score (if applicable)
- qualitativeLevel: One of 'minimal', 'emerging', 'elevated', 'critical'
- primarySchemas: Array of {schema: schemaId, score: number, level: 'low'|'moderate'|'high', narrative: string}
- primaryModes: Array of {mode: modeId, dominance: 'spike'|'present'|'balanced', description: string}
- copingStyles: Array of {style: copingStyleId, expression: string, level: 'low'|'moderate'|'high'}
- triggerPatterns: Array of {trigger: triggerCategory, description: string, intensity: 'low'|'moderate'|'high'}
- recommendations: Array of {id, label, description, targetType, rationale}
- insightCards: Array of {id, title, summary, severity, recommendedAction}

Be specific, evidence-based, and compassionate in your analysis.
`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      testId: { type: Type.STRING },
      title: { type: Type.STRING },
      summary: { type: Type.STRING },
      keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
      overallScore: { type: Type.NUMBER, nullable: true },
      maxScore: { type: Type.NUMBER, nullable: true },
      qualitativeLevel: { type: Type.STRING },
      primarySchemas: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            schema: { type: Type.STRING },
            score: { type: Type.NUMBER },
            level: { type: Type.STRING },
            narrative: { type: Type.STRING }
          }
        },
        nullable: true
      },
      primaryModes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING },
            dominance: { type: Type.STRING },
            description: { type: Type.STRING }
          }
        },
        nullable: true
      },
      copingStyles: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            style: { type: Type.STRING },
            expression: { type: Type.STRING },
            level: { type: Type.STRING }
          }
        },
        nullable: true
      },
      triggerPatterns: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            trigger: { type: Type.STRING },
            description: { type: Type.STRING },
            intensity: { type: Type.STRING }
          }
        },
        nullable: true
      },
      recommendations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            label: { type: Type.STRING },
            description: { type: Type.STRING },
            targetType: { type: Type.STRING },
            rationale: { type: Type.STRING }
          }
        },
        nullable: true
      },
      insightCards: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            severity: { type: Type.STRING },
            recommendedAction: { type: Type.STRING }
          }
        },
        nullable: true
      },
      aiNotes: { type: Type.STRING, nullable: true }
    },
    required: ['title', 'summary', 'keyFindings', 'qualitativeLevel']
  };

  try {
    const result = await callGrokThenGeminiJson<SchemaTestResult>(
      'SchemaTherapyService',
      prompt,
      'gemini-2.5-flash',
      responseSchema
    );

    return {
      ...result,
      testId,
      generatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('[SchemaTherapyService] Analysis error:', error);
    throw new Error(`Failed to analyze test responses: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function synthesizeSchemaProfile(input: {
  completedTests: SchemaTestId[];
  testResults: Partial<Record<SchemaTestId, SchemaTestResult>>;
  narrative?: string;
}): Promise<SchemaUnifiedProfile> {
  const { completedTests, testResults, narrative } = input;
  
  const resultsText = completedTests
    .map(testId => {
      const result = testResults[testId];
      if (!result) return '';
      return `
**${result.title}**
${result.summary}

Key Findings:
${result.keyFindings.map(f => `- ${f}`).join('\n')}
`;
    })
    .join('\n\n');

  const prompt = `
You are a schema therapy expert synthesizing insights from multiple schema assessments.

The user has completed ${completedTests.length} schema tests. Synthesize their findings into a unified profile.

**Test Results:**
${resultsText}

${narrative ? `**User Notes:** ${narrative}` : ''}

Provide a comprehensive unified profile in JSON format:
- activeSchemas: Array of {schema: schemaId, level: 'minimal'|'emerging'|'elevated'|'critical', evidence: string[], supportingTests: testIds[]}
- coreThemes: Array of theme strings (e.g., "fear of abandonment", "perfectionism as protection")
- copingPatterns: Array of {style: copingStyleId, description: string, effectiveness: 'protective'|'costly'|'mixed', contexts: string[]}
- triggerPatterns: Array of {trigger: triggerCategory, pattern: string, severity: 'low'|'moderate'|'high', interruptSuggestions: string[]}
- recommendedPractices: Array of {practiceId, practiceName, rationale}
- recommendedMindTools: Array of {toolId, toolName, rationale}
- confidence: number (0-1)
- notes: Optional synthesis notes

Synthesize patterns across tests, identify connections, and provide actionable next steps.
`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      activeSchemas: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            schema: { type: Type.STRING },
            level: { type: Type.STRING },
            evidence: { type: Type.ARRAY, items: { type: Type.STRING } },
            supportingTests: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true }
          }
        }
      },
      coreThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
      copingPatterns: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            style: { type: Type.STRING },
            description: { type: Type.STRING },
            effectiveness: { type: Type.STRING },
            contexts: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true }
          }
        }
      },
      triggerPatterns: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            trigger: { type: Type.STRING },
            pattern: { type: Type.STRING },
            severity: { type: Type.STRING },
            interruptSuggestions: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true }
          }
        }
      },
      recommendedPractices: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            practiceId: { type: Type.STRING },
            practiceName: { type: Type.STRING },
            rationale: { type: Type.STRING }
          }
        }
      },
      recommendedMindTools: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            toolId: { type: Type.STRING },
            toolName: { type: Type.STRING },
            rationale: { type: Type.STRING }
          }
        }
      },
      confidence: { type: Type.NUMBER },
      notes: { type: Type.STRING, nullable: true }
    },
    required: ['activeSchemas', 'coreThemes', 'copingPatterns', 'triggerPatterns', 'recommendedPractices', 'recommendedMindTools', 'confidence']
  };

  try {
    const result = await callGrokThenGeminiJson<SchemaUnifiedProfile>(
      'SchemaTherapyService',
      prompt,
      'gemini-2.5-flash',
      responseSchema
    );

    return {
      ...result,
      lastSynthesizedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('[SchemaTherapyService] Synthesis error:', error);
    throw new Error(`Failed to synthesize schema profile: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function buildSchemaSessionExport(session: SchemaSession): string {
  return JSON.stringify({
    ...session,
    exportVersion: '1.0',
    exportedAt: new Date().toISOString()
  }, null, 2);
}
