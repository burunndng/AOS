/**
 * Vercel Serverless Function: Gemini Audio Proxy
 *
 * Securely proxies Gemini TTS/audio synthesis calls from the client,
 * keeping the GEMINI_API_KEY server-side and never exposed in the bundle.
 *
 * Endpoint: POST /api/gemini-audio-proxy
 * Request body: {
 *   text: string,           // Text to synthesize
 *   voiceName?: string,     // One of 30 Gemini prebuilt voices (default: "Kore")
 *   model?: string          // Gemini model (default: "gemini-2.5-flash")
 * }
 * Response: { audioData: string } — base64-encoded PCM audio (24kHz, mono)
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';

// Simple in-memory rate limiter (scoped to this specific serverless instance)
// Resets on cold start, but effectively prevents burst abuse from a single attacker
// on the same edge node.
// Note: As pointed out in PR review, this is stateless per-invocation. 
// A robust production solution requires a distributed cache (like Vercel KV, Upstash, or Redis)
// to maintain a centralized rate limit counter across all function instances.
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS_PER_MINUTE = 30;

function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const record = rateLimitMap.get(ip);

    if (!record || now > record.resetAt) {
        rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
        return true;
    }

    if (record.count >= MAX_REQUESTS_PER_MINUTE) {
        return false;
    }

    record.count += 1;
    return true;
}

const RequestSchema = z.object({
    text: z.string().min(1, 'text is required').max(5000, 'text too long'),
    voiceName: z.string().optional(),
    model: z.string().optional(),
});

function setCorsHeaders(res: VercelResponse, origin?: string): void {
    const allowedOrigin = 'https://auraos.space';
    res.setHeader('Access-Control-Allow-Origin', origin === allowedOrigin ? allowedOrigin : allowedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    const origin = req.headers.origin as string | undefined;
    setCorsHeaders(res, origin);

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // Rate Limiting
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
        console.warn(`[gemini-audio-proxy] Rate limit exceeded for IP: ${ip}`);
        return res.status(429).json({ error: 'Too Many Requests', details: 'Rate limit exceeded. Try again later.' });
    }

    // Validate request
    let parsed: z.infer<typeof RequestSchema>;
    try {
        parsed = RequestSchema.parse(req.body);
    } catch (validationErr) {
        const zodErr = validationErr as z.ZodError;
        return res.status(400).json({ error: 'Invalid request', details: zodErr.issues });
    }

    // Server-side API key — never exposed to client bundle
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
        console.error('[gemini-audio-proxy] Missing GEMINI_API_KEY environment variable');
        return res.status(500).json({ error: 'Server configuration error' });
    }

    const model = parsed.model || 'gemini-2.5-flash';
    const voiceName = parsed.voiceName || 'Kore';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`;

    const requestBody = {
        contents: [{ parts: [{ text: parsed.text }] }],
        generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName } },
            },
        },
    };

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error(`[gemini-audio-proxy] Gemini error: ${response.status}`, errorData);
            return res.status(response.status).json({
                error: 'Gemini API error',
                status: response.status,
                details: (errorData as any)?.error?.message || response.statusText,
            });
        }

        const data = await response.json() as any;

        if (data.error) {
            return res.status(500).json({ error: data.error.message });
        }

        // Extract base64 audio from response
        const audioData = data.candidates?.[0]?.content?.parts?.find(
            (part: any) => part.inlineData?.mimeType?.startsWith('audio/')
        )?.inlineData?.data;

        if (!audioData) {
            return res.status(500).json({ error: 'No audio data returned from Gemini' });
        }

        return res.status(200).json({ audioData, mimeType: 'audio/pcm;rate=24000' });
    } catch (err) {
        console.error('[gemini-audio-proxy] Unexpected error:', err);
        return res.status(500).json({ error: 'Internal Server Error', details: String(err) });
    }
}
