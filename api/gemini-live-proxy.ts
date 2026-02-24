/**
 * Vercel Serverless Function: Gemini Live API Key Proxy
 *
 * Securely vends the Gemini Live API key server-side so the client never
 * needs VITE_GEMINI_LIVE_API_KEY in its bundle.
 *
 * Note on WebSocket proxying: The Gemini Live API uses a persistent
 * bidirectional WebSocket (BidiGenerateContent). Vercel serverless functions
 * do not support long-lived WebSocket connections, so full WS proxying is not
 * feasible here. Instead, this endpoint returns the key on demand so the
 * client can open the WS directly — the key is no longer baked into the
 * static bundle at build time.
 *
 * A proper zero-trust fix (Phase 2.5) would require a persistent WS-capable
 * server (e.g. Fly.io or Deno Deploy) that forwards the connection server-side
 * and never sends the raw key to the browser at all.
 *
 * Endpoint: POST /api/gemini-live-proxy
 * Request body: { action: 'get_key' }
 * Response: { apiKey: string }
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
const MAX_REQUESTS_PER_MINUTE = 10; // lower limit — key vending is sensitive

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
    action: z.literal('get_key'),
});

function setCorsHeaders(res: VercelResponse, origin?: string): void {
    const allowedOrigin = 'https://auraos.space';
    const isDev = process.env.NODE_ENV === 'development' && origin?.includes('localhost');
    const responseOrigin = (origin === allowedOrigin || isDev) ? origin! : allowedOrigin;
    res.setHeader('Access-Control-Allow-Origin', responseOrigin);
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
    const forwarded = req.headers['x-forwarded-for'];
    const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || 'unknown';
    if (!checkRateLimit(ip)) {
        console.warn(`[gemini-live-proxy] Rate limit exceeded for IP: ${ip}`);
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

    if (parsed.action !== 'get_key') {
        return res.status(400).json({ error: 'Unknown action' });
    }

    // Server-side API key — never exposed to client bundle
    const geminiLiveApiKey = process.env.GEMINI_LIVE_API_KEY;
    if (!geminiLiveApiKey) {
        console.error('[gemini-live-proxy] Missing GEMINI_LIVE_API_KEY environment variable');
        return res.status(500).json({ error: 'Server configuration error' });
    }

    // Return key with a short cache hint so the client can reuse it briefly
    // without hammering this endpoint on every reconnect.
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ apiKey: geminiLiveApiKey });
}
