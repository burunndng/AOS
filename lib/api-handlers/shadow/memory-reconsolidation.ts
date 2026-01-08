/**
 * Shadow Memory Reconsolidation API Endpoints
 * Provides stateless endpoints for implicit belief extraction, contradiction mining,
 * and session completion acknowledgements using Grok 4.1 (primary) and DeepSeek (fallback)
 */

import { GoogleGenAI, Type } from '@google/genai';
import type { ImplicitBelief, ContradictionInsight, SessionCompletionSummary } from '../../lib/shadow-types';

// Initialize OpenRouter client for Grok 4.1
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY,
});

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Call Grok 4.1 via OpenRouter as primary AI provider
 */
async function callGrokPrimary(prompt: string, maxTokens: number = 4000): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured');
  }

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
      'X-Title': 'AOS Shadow Work',
    },
    body: JSON.stringify({
      model: 'x-ai/grok-4.1-fast',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

/**
 * Call DeepSeek as fallback via OpenRouter (JSON parsing)
 */
async function callDeepSeekFallback(prompt: string): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured');
  }

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
      'X-Title': 'AOS Shadow Work',
    },
    body: JSON.stringify({
      model: 'deepseek/deepseek-chat',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

// ============================================
// EXTRACT BELIEFS ENDPOINT
// ============================================

export interface ExtractBeliefsRequest {
  memoryNarrative: string;
  emotionalTone?: string;
  bodySensations?: string;
  baselineIntensity?: number;
  additionalContext?: Record<string, any>;
}

export interface ExtractBeliefsResponse {
  beliefs: ImplicitBelief[];
  summary: string;
}

export async function extractBeliefsFromMemory(
  payload: ExtractBeliefsRequest,
): Promise<ExtractBeliefsResponse> {
  console.log('[Memory Reconsolidation] Extracting implicit beliefs from memory narrative');

  try {
    // Validate required fields
    if (!payload.memoryNarrative || payload.memoryNarrative.trim().length === 0) {
      throw new Error('memoryNarrative is required and cannot be empty');
    }

    const emotionalToneContext = payload.emotionalTone ? `\nEmotional tone: ${payload.emotionalTone}` : '';
    const bodySensationsContext = payload.bodySensations ? `\nBody sensations: ${payload.bodySensations}` : '';
    const baselineIntensityContext = payload.baselineIntensity
      ? `\nBaseline emotional intensity: ${payload.baselineIntensity}/10`
      : '';

    const prompt = `You are an expert shadow work facilitator analyzing a memory narrative for implicit beliefs.

Memory Narrative:
${payload.memoryNarrative}${emotionalToneContext}${bodySensationsContext}${baselineIntensityContext}

Extract implicit beliefs that are embedded in this narrative. For each belief, identify:
1. The core belief statement
2. Emotional charge (1-10 scale where 10 is most charged)
3. Physical location where this belief is held in the body (if mentioned or implied)
4. The origin story or context that established this belief
5. Limiting patterns that result from this belief
6. Depth assessment (surface, moderate, or deep)

Return a JSON object with this exact structure:
{
  "beliefs": [
    {
      "id": "unique-id",
      "belief": "core belief statement",
      "emotionalCharge": 1-10,
      "bodyLocation": "body location or unknown",
      "originStory": "origin story",
      "limitingPatterns": ["pattern1", "pattern2"],
      "depth": "surface|moderate|deep"
    }
  ],
  "summary": "brief summary of extracted beliefs"
}`;

    let result: ExtractBeliefsResponse;

    // Try Grok first
    try {
      console.log('[Memory Reconsolidation] Attempting with Grok 4.1...');
      const grokResponse = await callGrokPrimary(prompt, 4000);

      // Parse JSON manually
      const parsedResponse = JSON.parse(grokResponse);

      // Validate structure
      if (!parsedResponse.beliefs || !Array.isArray(parsedResponse.beliefs)) {
        throw new Error('Invalid response structure from Grok');
      }

      result = parsedResponse as ExtractBeliefsResponse;
      console.log('[Memory Reconsolidation] Successfully used Grok 4.1');
    } catch (grokError) {
      // Fall back to DeepSeek via OpenRouter
      console.log('[Memory Reconsolidation] Grok failed, falling back to DeepSeek:', grokError);

      const deepseekResponse = await callDeepSeekFallback(prompt);

      try {
        const parsedResponse = JSON.parse(deepseekResponse);

        // Validate structure
        if (!parsedResponse.beliefs || !Array.isArray(parsedResponse.beliefs)) {
          throw new Error('Invalid response structure from DeepSeek');
        }

        result = parsedResponse as ExtractBeliefsResponse;
        console.log('[Memory Reconsolidation] Successfully used DeepSeek');
      } catch (parseError) {
        console.error('[Memory Reconsolidation] Failed to parse DeepSeek response:', parseError);
        throw new Error(`DeepSeek response parsing failed: ${parseError}`);
      }

      // Return early to avoid issues with the old schema validation code below
      return result;
    }
  } catch (error) {
    console.error('[Memory Reconsolidation] Error extracting beliefs:', error);
    throw error;
  }
}

// Helper function placeholder - old schema approach
async function callOldGeminiWithSchema(prompt: string, generationConfig: any): Promise<string> {
  throw new Error('Gemini fallback no longer supported. Use DeepSeek via OpenRouter.');
}

export interface ExtractContradictionsRequest {
  beliefs: ImplicitBelief[];
  additionalContext?: Record<string, any>;
}

export interface ExtractContradictionsResponse {
  contradictions: ContradictionInsight[];
  summary: string;
}

export async function extractContradictionsFromBeliefs(
  payload: ExtractContradictionsRequest,
): Promise<ExtractContradictionsResponse> {
  console.log('[Memory Reconsolidation] Extracting contradictions from beliefs');

  try {
    if (!payload.beliefs || payload.beliefs.length === 0) {
      throw new Error('beliefs array is required and cannot be empty');
    }

    const beliefsList = payload.beliefs
      .map((b) => `- "${b.belief}" (emotional charge: ${b.emotionalCharge})`)
      .join('\n');

    const prompt = `You are analyzing implicit beliefs for internal contradictions.

BELIEFS:
${beliefsList}

${payload.additionalContext ? `CONTEXT: ${JSON.stringify(payload.additionalContext)}` : ''}

Find contradictions where beliefs conflict with each other or with common values. For each contradiction:
1. Name the contradiction
2. Identify which beliefs are in conflict
3. Suggest integration approach

Return ONLY valid JSON:
{
  "contradictions": [
    {
      "contradiction": "brief contradiction title",
      "believingAssertion": "first belief",
      "contradictingBelief": "second belief",
      "integration": "how to integrate these beliefs"
    }
  ],
  "summary": "brief summary of contradictions found"
}`;

    let result: ExtractContradictionsResponse;

    // Try Grok first
    try {
      console.log('[Memory Reconsolidation] Attempting with Grok 4.1...');
      const grokResponse = await callGrokPrimary(prompt, 4000);

      // Parse JSON manually
      const parsedResponse = JSON.parse(grokResponse);

      // Validate structure
      if (!parsedResponse.contradictions || !Array.isArray(parsedResponse.contradictions)) {
        throw new Error('Invalid response structure from Grok');
      }

      result = parsedResponse as ExtractContradictionsResponse;
      console.log('[Memory Reconsolidation] Successfully used Grok 4.1');
    } catch (grokError) {
      // Fall back to DeepSeek via OpenRouter
      console.log('[Memory Reconsolidation] Grok failed, falling back to DeepSeek:', grokError);

      const deepseekResponse = await callDeepSeekFallback(prompt);

      try {
        const parsedResponse = JSON.parse(deepseekResponse);

        // Validate structure
        if (!parsedResponse.contradictions || !Array.isArray(parsedResponse.contradictions)) {
          throw new Error('Invalid response structure from DeepSeek');
        }

        result = parsedResponse as ExtractContradictionsResponse;
        console.log('[Memory Reconsolidation] Successfully used DeepSeek');
      } catch (parseError) {
        console.error('[Memory Reconsolidation] Failed to parse DeepSeek response:', parseError);
        throw new Error(`DeepSeek response parsing failed: ${parseError}`);
      }

      return result;
    }

    return result;
  } catch (error) {
    console.error('[Memory Reconsolidation] Error extracting contradictions:', error);
    throw error;
  }
}

// ============================================
// MINE CONTRADICTIONS ENDPOINT
// ============================================

export interface MineContradictionsRequest {
  beliefIds: string[];
  beliefs: Array<{ id: string; belief: string }>;
  contradictionSeeds?: string[];
  userSuppliedResources?: string[];
}

export interface MineContradictionsResponse {
  contradictions: ContradictionInsight[];
  juxtapositionCyclePrompts: string[];
  integrationGuidance: string;
}

export async function mineContradictions(
  payload: MineContradictionsRequest,
): Promise<MineContradictionsResponse> {
  console.log('[Memory Reconsolidation] Mining contradictions for belief set');

  try {
    // Validate required fields
    if (!payload.beliefs || payload.beliefs.length === 0) {
      throw new Error('beliefs array is required and cannot be empty');
    }

    if (!payload.beliefIds || payload.beliefIds.length === 0) {
      throw new Error('beliefIds array is required and cannot be empty');
    }

    const beliefContext = payload.beliefs.map((b) => `- ID: ${b.id}, Belief: ${b.belief}`).join('\n');
    const seedsContext = payload.contradictionSeeds
      ? `\nContradiction seeds to explore:\n${payload.contradictionSeeds.map((s) => `- ${s}`).join('\n')}`
      : '';
    const resourcesContext = payload.userSuppliedResources
      ? `\nUser-supplied counter-evidence/resources:\n${payload.userSuppliedResources.map((r) => `- ${r}`).join('\n')}`
      : '';

    const prompt = `You are an expert in shadow work contradiction mining and belief reconsolidation.

Your task is to identify contradictions, counter-evidence, and alternative perspectives for these core beliefs:
${beliefContext}${seedsContext}${resourcesContext}

For each belief, provide:
1. Anchors: Grounding points, counter-evidence, or moments when the belief was not true
2. New truths: Alternative perspectives or reframes that contradict the limiting belief
3. Regulation cues: Somatic (body-based) and cognitive resources that support the new truth
4. Juxtaposition prompts: Prompts designed to juxtapose the old belief with new evidence

Return a JSON object with this exact structure:
{
  "contradictions": [
    {
      "beliefId": "belief-id",
      "anchors": ["anchor1", "anchor2"],
      "newTruths": ["truth1", "truth2"],
      "regulationCues": ["cue1", "cue2"],
      "juxtapositionPrompts": ["prompt1", "prompt2"]
    }
  ],
  "juxtapositionCyclePrompts": ["full prompt 1", "full prompt 2"],
  "integrationGuidance": "guidance on embodying and integrating these new truths"
}`;

    let result: MineContradictionsResponse;

    // Try Grok first
    try {
      console.log('[Memory Reconsolidation] Attempting with Grok 4.1...');
      const grokResponse = await callGrokPrimary(prompt, 5000);

      // Parse JSON manually
      const parsedResponse = JSON.parse(grokResponse);

      // Validate structure
      if (!parsedResponse.contradictions || !Array.isArray(parsedResponse.contradictions)) {
        throw new Error('Invalid response structure from Grok');
      }

      result = parsedResponse as MineContradictionsResponse;
      console.log('[Memory Reconsolidation] Successfully used Grok 4.1');
    } catch (grokError) {
      // Fall back to DeepSeek via OpenRouter
      console.log('[Memory Reconsolidation] Grok failed, falling back to DeepSeek:', grokError);

      const deepseekResponse = await callDeepSeekFallback(prompt);

      try {
        const parsedResponse = JSON.parse(deepseekResponse);

        // Validate structure
        if (!parsedResponse.contradictions || !Array.isArray(parsedResponse.contradictions)) {
          throw new Error('Invalid response structure from DeepSeek');
        }

        result = parsedResponse as MineContradictionsResponse;
        console.log('[Memory Reconsolidation] Successfully used DeepSeek');
      } catch (parseError) {
        console.error('[Memory Reconsolidation] Failed to parse DeepSeek response:', parseError);
        throw new Error(`DeepSeek response parsing failed: ${parseError}`);
      }

      return result;
    }

    return result;
  } catch (error) {
    console.error('[Memory Reconsolidation] Error mining contradictions:', error);
    throw error;
  }
}

// OLD SCHEMA VALIDATION CODE - REMOVED (was using Gemini)
// ========================================================
// The following schema validation code has been removed as it relied on Gemini
// The new approach uses DeepSeek with manual JSON parsing
/*
OLD SCHEMA (for reference only):
      const geminiResponse = await callGeminiFallback(prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            contradictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  beliefId: { type: Type.STRING },
                  anchors: { type: Type.ARRAY, items: { type: Type.STRING } },
                  newTruths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  regulationCues: { type: Type.ARRAY, items: { type: Type.STRING } },
                  juxtapositionPrompts: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['beliefId', 'anchors', 'newTruths', 'regulationCues', 'juxtapositionPrompts'],
              },
            },
            juxtapositionCyclePrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            integrationGuidance: { type: Type.STRING },
          },
          required: ['contradictions', 'juxtapositionCyclePrompts', 'integrationGuidance'],
        },
      });
*/

// ============================================
// COMPLETE SESSION ENDPOINT
// ============================================

export interface CompleteSessionRequest {
  intensityShift: number;
  integrationChoice: string;
  notes?: string;
  sessionContext?: string;
}

export interface CompleteSessionResponse {
  acknowledgement: string;
  closingPrompt: string;
  integrationReminder: string;
}

export async function completeSession(
  payload: CompleteSessionRequest,
): Promise<CompleteSessionResponse> {
  console.log('[Memory Reconsolidation] Processing session completion');

  try {
    // Validate required fields
    if (payload.intensityShift === undefined || payload.intensityShift === null) {
      throw new Error('intensityShift is required');
    }
    if (!payload.integrationChoice || payload.integrationChoice.trim().length === 0) {
      throw new Error('integrationChoice is required');
    }

    const notesContext = payload.notes ? `\nUser notes: ${payload.notes}` : '';
    const sessionContext = payload.sessionContext ? `\nSession context: ${payload.sessionContext}` : '';

    const prompt = `You are a compassionate shadow work facilitator creating a closure statement for a reconsolidation session.

Session completion data:
- Intensity shift: ${payload.intensityShift} points
- Integration choice: ${payload.integrationChoice}${notesContext}${sessionContext}

Create a JSON response with this exact structure:
{
  "acknowledgement": "A compassionate acknowledgement of the work done (2-3 sentences)",
  "closingPrompt": "A final grounding or integration prompt (1-2 sentences)",
  "integrationReminder": "A brief reminder for how to carry this work forward (1-2 sentences)"
}

Make the response warm, affirming, and genuinely supportive.`;

    let result: CompleteSessionResponse;

    // Try Grok first
    try {
      console.log('[Memory Reconsolidation] Attempting with Grok 4.1...');
      const grokResponse = await callGrokPrimary(prompt, 2000);

      // Parse JSON manually
      const parsedResponse = JSON.parse(grokResponse);

      // Validate structure
      if (!parsedResponse.acknowledgement || !parsedResponse.closingPrompt || !parsedResponse.integrationReminder) {
        throw new Error('Invalid response structure from Grok');
      }

      result = parsedResponse as CompleteSessionResponse;
      console.log('[Memory Reconsolidation] Successfully used Grok 4.1');
    } catch (grokError) {
      // Fall back to DeepSeek via OpenRouter
      console.log('[Memory Reconsolidation] Grok failed, falling back to DeepSeek:', grokError);

      const deepseekResponse = await callDeepSeekFallback(prompt);

      try {
        const parsedResponse = JSON.parse(deepseekResponse);

        // Validate structure
        if (!parsedResponse.acknowledgement || !parsedResponse.closingPrompt || !parsedResponse.integrationReminder) {
          throw new Error('Invalid response structure from DeepSeek');
        }

        result = parsedResponse as CompleteSessionResponse;
        console.log('[Memory Reconsolidation] Successfully used DeepSeek');
      } catch (parseError) {
        console.error('[Memory Reconsolidation] Failed to parse DeepSeek response:', parseError);
        throw new Error(`DeepSeek response parsing failed: ${parseError}`);
      }
    }

    // Validate response
    if (!result.acknowledgement || !result.closingPrompt || !result.integrationReminder) {
      throw new Error('Response missing required fields');
    }

    console.log('[Memory Reconsolidation] Session completion processed successfully');
    return result;
  } catch (error) {
    console.error('[Memory Reconsolidation] Error completing session:', error);
    throw error;
  }
}

// ============================================
// HEALTH CHECK
// ============================================

export async function healthCheck(): Promise<{ status: 'ok' | 'error'; message?: string }> {
  try {
    // Verify Gemini API key is configured
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) {
      return {
        status: 'error',
        message: 'Gemini API key not configured',
      };
    }

    return { status: 'ok' };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
