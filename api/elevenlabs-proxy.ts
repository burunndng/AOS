/**
 * Vercel Serverless Function: ElevenLabs API Proxy
 *
 * Proxies both STT and TTS calls to ElevenLabs, keeping ELEVENLABS_API_KEY server-side.
 *
 * Endpoint: POST /api/elevenlabs-proxy
 * Actions:
 *   { action: 'tts', text: string, voiceId?: string, outputFormat?: string }
 *     → returns { audioData: base64, mimeType: string }
 *   { action: 'stt', audioData: base64, mimeType: string }
 *     → returns { transcript: string }
 */

import { VercelRequest, VercelResponse } from '@vercel/node';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS_PER_MINUTE = 30;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (record.count >= MAX_REQUESTS_PER_MINUTE) return false;
  record.count += 1;
  return true;
}

const DEFAULT_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL'; // Sarah — mature, reassuring
const DEFAULT_OUTPUT_FORMAT = 'mp3_44100_128';
const ALLOWED_OUTPUT_FORMATS = new Set(['mp3_44100_128', 'mp3_44100_64', 'pcm_16000', 'pcm_22050', 'pcm_24000', 'ulaw_8000']);
const ALLOWED_MIME_TYPES = new Set(['audio/webm', 'audio/ogg', 'audio/wav', 'audio/mp4', 'audio/mpeg', 'audio/webm;codecs=opus']);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin || '';
  const allowedOrigin = origin.endsWith('.vercel.app') || origin === 'https://auraos.space' ? origin : 'https://auraos.space';
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) return res.status(429).json({ error: 'Rate limit exceeded' });

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Server configuration error' });

  const { action } = req.body as { action?: string };

  // --- TTS ---
  if (action === 'tts') {
    const { text, voiceId, outputFormat } = req.body as {
      text?: string;
      voiceId?: string;
      outputFormat?: string;
    };

    if (!text || text.trim().length === 0) return res.status(400).json({ error: 'text is required' });
    if (text.length > 5000) return res.status(400).json({ error: 'text too long (max 5000 chars)' });

    const vid = voiceId || DEFAULT_VOICE_ID;
    const fmt = outputFormat || DEFAULT_OUTPUT_FORMAT;

    if (!/^[a-zA-Z0-9]+$/.test(vid)) return res.status(400).json({ error: 'Invalid voiceId' });
    if (!ALLOWED_OUTPUT_FORMATS.has(fmt)) return res.status(400).json({ error: 'Invalid outputFormat' });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
      const upstream = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${vid}?${new URLSearchParams({ output_format: fmt }).toString()}`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: { stability: 0.5, similarity_boost: 0.8 },
          }),
          signal: controller.signal,
        }
      );

      if (!upstream.ok) {
        const err = await upstream.text();
        return res.status(upstream.status).json({ error: 'ElevenLabs TTS error', details: err });
      }

      const arrayBuffer = await upstream.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      return res.status(200).json({ audioData: base64, mimeType: 'audio/mpeg' });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError')
        return res.status(504).json({ error: 'Gateway Timeout' });
      return res.status(500).json({ error: String(err) });
    } finally {
      clearTimeout(timeout);
    }
  }

  // --- STT ---
  if (action === 'stt') {
    const { audioData, mimeType } = req.body as { audioData?: string; mimeType?: string };
    if (!audioData) return res.status(400).json({ error: 'audioData is required' });

    const safeMime = (mimeType && ALLOWED_MIME_TYPES.has(mimeType)) ? mimeType : 'audio/webm';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);

    try {
      const audioBuffer = Buffer.from(audioData, 'base64');
      const ext = safeMime.split('/')[1]?.split(';')[0] || 'webm';
      const filename = `audio.${ext}`;

      // Build multipart/form-data manually (Node doesn't have FormData natively in older runtimes)
      const boundary = `----ELBoundary${Date.now()}`;
      const parts: Buffer[] = [];

      // model_id field
      parts.push(Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="model_id"\r\n\r\nscribe_v1\r\n`
      ));

      // file field
      parts.push(Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${safeMime}\r\n\r\n`
      ));
      parts.push(audioBuffer);
      parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));

      const body = Buffer.concat(parts);

      const upstream = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': String(body.length),
        },
        body,
        signal: controller.signal,
      });

      if (!upstream.ok) {
        const err = await upstream.text();
        return res.status(upstream.status).json({ error: 'ElevenLabs STT error', details: err });
      }

      const data = await upstream.json() as { text?: string };
      return res.status(200).json({ transcript: data.text || '' });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError')
        return res.status(504).json({ error: 'Gateway Timeout' });
      return res.status(500).json({ error: String(err) });
    } finally {
      clearTimeout(timeout);
    }
  }

  return res.status(400).json({ error: 'Unknown action. Use "tts" or "stt".' });
}
