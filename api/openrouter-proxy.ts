/**
 * Vercel Serverless Function: OpenRouter API Proxy
 *
 * Securely proxies OpenRouter API calls from the client, keeping the API key server-side.
 * The OPENROUTER_API_KEY is kept server-side only and never exposed to the client.
 *
 * Endpoint: POST /api/openrouter-proxy
 * Request body: {
 *   model: string,
 *   messages: Array<{ role: string, content: string }>,
 *   temperature?: number,
 *   max_tokens?: number,
 *   response_format?: { type: string }
 * }
 * Response: OpenRouter chat completion response
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';

// Request validation schema
const OpenRouterRequestSchema = z.object({
  model: z.string().min(1, 'Model is required'),
  messages: z
    .array(
      z.object({
        role: z.string().min(1),
        content: z.string().min(1),
      })
    )
    .min(1, 'Messages array cannot be empty'),
  temperature: z.number().optional(),
  max_tokens: z.number().optional(),
  response_format: z.object({ type: z.string() }).optional(),
  provider: z.object({
    quantizations: z.array(z.string()).optional(),
    sort: z.string().optional(),
  }).optional(),
});

type OpenRouterRequest = z.infer<typeof OpenRouterRequestSchema>;

// CORS helper
function setCorsHeaders(res: VercelResponse, origin?: string): void {
  const allowedOrigin = 'https://auraos.space';
  const corsOrigin = origin === allowedOrigin ? allowedOrigin : allowedOrigin;

  res.setHeader('Access-Control-Allow-Origin', corsOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin as string | undefined;
  setCorsHeaders(res, origin);

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Validate request body
    let parsed: OpenRouterRequest;
    try {
      parsed = OpenRouterRequestSchema.parse(req.body);
    } catch (validationErr) {
      const zodErr = validationErr as z.ZodError;
      return res.status(400).json({
        error: 'Invalid request',
        details: zodErr.issues,
      });
    }

    // Enforce max_tokens limit
    if (parsed.max_tokens && parsed.max_tokens > 4000) {
      return res.status(400).json({
        error: 'Invalid request',
        details: 'max_tokens cannot exceed 4000',
      });
    }

    // Read server-side API key
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    if (!openRouterApiKey) {
      console.error('[openrouter-proxy] Missing OPENROUTER_API_KEY environment variable');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    // Prepare OpenRouter request
    const openRouterUrl = 'https://openrouter.ai/api/v1/chat/completions';
    const requestBody = {
      model: parsed.model,
      messages: parsed.messages,
      ...(parsed.temperature !== undefined && { temperature: parsed.temperature }),
      ...(parsed.max_tokens && { max_tokens: parsed.max_tokens }),
      ...(parsed.response_format && { response_format: parsed.response_format }),
      ...(parsed.provider && { provider: parsed.provider }),
    };

    // Call OpenRouter API
    const response = await fetch(openRouterUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openRouterApiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    // Handle non-OK responses
    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `[openrouter-proxy] OpenRouter API error: ${response.status}`,
        errorText
      );
      return res.status(response.status).json({
        error: 'OpenRouter API error',
        status: response.status,
        details: errorText,
      });
    }

    // Stream or return response
    const data = await response.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error('[openrouter-proxy] Unexpected error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      details: String(err),
    });
  }
}
