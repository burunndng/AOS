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

import {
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
    label: 'Core Schema Assessment',
    shortDescription: 'Identify your primary Early Maladaptive Schemas (EMS)',
    longDescription: 'This assessment helps identify which of the 18 Early Maladaptive Schemas (organized into 5 domains) are most active in your life. Schemas are deeply rooted emotional patterns formed in childhood that continue to influence your perceptions, feelings, and behaviors today.',
    promptFocus: 'Analyze user responses to identify primary schemas from Young\'s 18 EMS framework. Focus on patterns of emotional deprivation, abandonment, mistrust, defectiveness, social isolation, dependence, vulnerability, enmeshment, failure, entitlement, insufficient self-control, subjugation, self-sacrifice, approval-seeking, negativity, emotional inhibition, unrelenting standards, and punitiveness.',
    exampleQuestions: [
      'When do you feel most unsafe or abandoned in relationships?',
      'What are your biggest fears about depending on others?',
      'In what situations do you feel defective or shameful?',
      'When do you put others\' needs before your own, even to your detriment?',
      'What standards or expectations do you hold for yourself that cause suffering?'
    ],
    recommendedOrder: 1,
    estimatedDuration: '15-20 minutes'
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
