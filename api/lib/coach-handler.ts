/**
 * Coach handler shared between serverless entrypoint and Express server
 */

import type { Request as ExpressRequest, Response as ExpressResponse } from 'express';
import type { VercelRequest, VercelResponse } from '@vercel/node';

interface CoachRequest {
  userId: string;
  message: string;
  practiceStack: Array<{
    id: string;
    name: string;
    module?: string;
  }>;
  completedCount: number;
  completionRate: number;
  timeCommitment: number;
  timeIndicator: string;
  modules: Record<string, { name: string; count: number }>;
  practiceNotes: Record<string, string>;
  dailyNotes: Record<string, string>;
  userProfile?: {
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
    preferredIntensity: 'low' | 'moderate' | 'high' | 'variable';
    recurringPatterns?: string[];
    commonBlockers?: string[];
    practiceComplianceRate?: number;
  };
}

type AnyRequest = ExpressRequest | VercelRequest;
type AnyResponse = ExpressResponse | VercelResponse;

export default async function coachHandler(
  req: AnyRequest,
  res: AnyResponse,
): Promise<void> {
  const request = req as VercelRequest;
  const response = res as VercelResponse;

  // Handle CORS
  response.setHeader('Access-Control-Allow-Credentials', 'true');
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  response.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (request.method === 'OPTIONS') {
    response.status(200).end();
    return;
  }

  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    console.log('[Coach API] Received request');

    const {
      userId,
      message,
      practiceStack,
      completedCount,
      completionRate,
      timeCommitment,
      timeIndicator,
      modules,
      practiceNotes,
      dailyNotes,
      userProfile,
    } = request.body as CoachRequest;

    if (!userId || !message) {
      console.error('[Coach API] Missing required fields');
      response.status(400).json({ error: 'Missing required fields: userId, message' });
      return;
    }

    console.log(`[Coach API] Processing request for user ${userId}: "${message}"`);

    // Build rich context about the user's current state
    const today = new Date().toISOString().split('T')[0];
    const stackContext = practiceStack.length > 0
      ? `Current practice stack:\n${practiceStack
          .map((p) => {
            const generalNote = practiceNotes[p.id]
              ? ` (General note: "${practiceNotes[p.id]}")`
              : '';
            const dailyNoteKey = `${p.id}-${today}`;
            const todayNote = dailyNotes[dailyNoteKey]
              ? ` (Today's note: "${dailyNotes[dailyNoteKey]}")`
              : '';
            return `- ${p.name}${generalNote}${todayNote}`;
          })
          .join('\n')}`
      : 'User has not selected any practices yet.';

    const moduleBreakdown = Object.entries(modules)
      .map(([key, mod]) => (mod.count > 0 ? `${mod.name}: ${mod.count}` : null))
      .filter(Boolean)
      .join(', ');

    const completionContext = practiceStack.length > 0
      ? `Completion status today: ${completedCount}/${practiceStack.length} practices marked complete (${completionRate}%).`
      : '';

    const timeContext = `Total weekly commitment: ${timeCommitment.toFixed(1)} hours (${timeIndicator}).`;

    // Build user profile context if available
    let profileContext = '';
    if (userProfile) {
      profileContext = `
User profile:
- Experience: ${userProfile.experienceLevel}
- Intensity preference: ${userProfile.preferredIntensity}
- Compliance: ${(userProfile.practiceComplianceRate ?? 0 * 100).toFixed(0)}%${
        userProfile.recurringPatterns && userProfile.recurringPatterns.length > 0
          ? `\n- Recurring patterns: ${userProfile.recurringPatterns.slice(0, 2).join(', ')}`
          : ''
      }${
        userProfile.commonBlockers && userProfile.commonBlockers.length > 0
          ? `\n- Blockers to address: ${userProfile.commonBlockers.slice(0, 2).join(', ')}`
          : ''
      }`;
    }

    // Build the complete prompt with strict word limit enforcement
    const fullPrompt = `You are a concise ILP (Integrative Life Practices) coach helping someone with transformative practices.

User's context:
- ${stackContext}
- Modules: ${moduleBreakdown || 'None selected'}
- ${completionContext}
- ${timeContext}${profileContext}

User asked: "${message}"

CRITICAL: Respond in 30-40 words MAX. Be direct, warm, and grounded.
- Reference their profile/patterns when relevant
- Suggest smaller changes if struggling, bigger if motivated
- Be authentic and conversational`;

    console.log('[Coach API] Building prompt with word limit constraint (30-40 words max)');

    // Set up streaming response
    response.setHeader('Content-Type', 'text/event-stream');
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader('Connection', 'keep-alive');

    console.log('[Coach API] Calling OpenRouter API with streaming...');

    // Helper function to call OpenRouter with a specific model
    async function callOpenRouter(model: string, apiKey: string) {
      console.log(`[Coach API] Attempting with model: ${model}`);

      const fetchResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://ilp.coach',
          'X-Title': 'ILP Coach',
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: 'user',
              content: fullPrompt,
            },
          ],
          stream: true,
          temperature: 0.5,
          max_tokens: 120,
        }),
      });

      console.log(`[Coach API] OpenRouter response status (${model}):`, fetchResponse.status);

      if (!fetchResponse.ok) {
        const errorText = await fetchResponse.text();
        console.error(`[Coach API] OpenRouter error response (${model}):`, errorText);
        let errorMessage = fetchResponse.statusText;
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error?.message || errorMessage;
        } catch (e) {
          // If it's not JSON, use the text as is
        }
        throw new Error(`OpenRouter API error (${fetchResponse.status}): ${errorMessage}`);
      }

      return fetchResponse;
    }

    try {
      const apiKey = process.env.OPENROUTER_API_KEY;
      if (!apiKey) {
        console.error('[Coach API] OPENROUTER_API_KEY is not set!');
        console.error('[Coach API] Available env vars:', Object.keys(process.env).filter(k => k.includes('API') || k.includes('KEY')).join(', '));
        throw new Error('OPENROUTER_API_KEY environment variable is not set');
      }

      // Try primary model first, fallback to grok-4.1-fast if it fails
      let openrouterResponse: Response;
      try {
        openrouterResponse = await callOpenRouter('deepseek/deepseek-v3.2-exp', apiKey);
      } catch (primaryError) {
        console.warn('[Coach API] Primary model failed, trying fallback:', primaryError);
        console.log('[Coach API] Falling back to grok-4.1-fast');
        openrouterResponse = await callOpenRouter('grok-4.1-fast', apiKey);
      }

      if (!openrouterResponse.body) {
        throw new Error('No response body from OpenRouter API');
      }

      const reader = openrouterResponse.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);

              if (data === '[DONE]') {
                // End of stream
                response.write(`data: ${JSON.stringify({ chunk: '', done: true, fullResponse })}\n\n`);
                continue;
              }

              try {
                const json = JSON.parse(data);
                const chunkText = json.choices?.[0]?.delta?.content || '';

                if (chunkText) {
                  fullResponse += chunkText;
                  // Send Server-Sent Event
                  response.write(`data: ${JSON.stringify({ chunk: chunkText, done: false })}\n\n`);
                }
              } catch (parseError) {
                console.debug('[Coach API] Parse error for line:', data, parseError);
              }
            }
          }
        }

        // Ensure final event is sent
        if (!fullResponse) {
          response.write(`data: ${JSON.stringify({ chunk: '', done: true, fullResponse: 'I apologize, I was unable to generate a response. Please try again.' })}\n\n`);
        }
      } finally {
        reader.releaseLock();
      }

      response.end();
      console.log(`[Coach API] Successfully generated response for user ${userId}`);
    } catch (streamError) {
      console.error('[Coach API] Streaming error:', streamError);
      response.write(`data: ${JSON.stringify({ error: streamError instanceof Error ? streamError.message : 'Streaming failed', done: true })}\n\n`);
      response.end();
    }
  } catch (error) {
    console.error('[Coach API] Error:', error);

    // If headers not sent, send JSON error
    if (!response.headersSent) {
      response.status(500).json({
        error: 'Failed to generate coach response',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    } else {
      // If streaming started, send error event
      response.write(`data: ${JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error', done: true })}\n\n`);
      response.end();
    }
  }
}
