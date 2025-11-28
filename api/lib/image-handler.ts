/**
 * Image Generation Handler
 * Stub implementation - image generation is currently disabled
 */

import type { Request, Response } from 'express';

export async function generateImage(req: Request, res: Response): Promise<void> {
  try {
    const { prompt, style } = req.body;

    console.log('[Images] Image generation requested but is currently disabled');
    console.log('[Images] Prompt:', prompt?.substring(0, 100));
    console.log('[Images] Style:', style);

    // Return a friendly error message
    res.status(501).json({
      success: false,
      error: 'Image generation is currently disabled. This feature requires additional API configuration.',
      message: 'Please configure image generation API keys to enable this feature.',
    });
  } catch (error) {
    console.error('[Images] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Image generation service error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

export async function healthCheck(): Promise<{ status: 'ok' | 'error'; message: string }> {
  return {
    status: 'error',
    message: 'Image generation service is currently disabled',
  };
}
