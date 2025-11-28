/**
 * AI Practice Coach Backend API
 * Uses OpenRouter API for conversational coaching
 * Shared handler is located in api/lib/coach-handler.ts
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import coachHandler from '../lib/coach-handler.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  await coachHandler(req, res);
}
