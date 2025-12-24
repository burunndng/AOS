/**
 * Consolidated Stub Router
 *
 * Provides graceful degradation for disabled endpoints.
 * Returns successful responses without performing actual backend operations,
 * allowing the application to continue functioning while RAG endpoints are unavailable.
 */

import { Router } from 'express';
import type { Request, Response } from 'express';

const router = Router();

// ============================================
// INSIGHTS ENDPOINTS (STUB)
// ============================================

/**
 * POST /api/insights/generate
 *
 * Stub endpoint for generating session insights.
 * Returns a successful response with minimal metadata.
 */
router.post('/insights/generate', (req: Request, res: Response) => {
  try {
    const { userId, sessionData, sessionType } = req.body;

    res.json({
      type: 'insights',
      content: 'Session insights generation is currently unavailable. Your session has been saved successfully.',
      sources: [],
      confidence: 0,
      metadata: {
        sessionId: `session-${Date.now()}`,
        sessionType: sessionType || 'unknown',
        generatedAt: new Date(),
        insights: [],
        isStub: true,
      },
    });
  } catch (error) {
    console.error('[Stub] Error in insights/generate endpoint:', error);
    res.status(500).json({
      error: 'Failed to process insights request',
      isStub: true,
    });
  }
});

/**
 * POST /api/insights/patterns
 *
 * Stub endpoint for pattern insights.
 */
router.post('/insights/patterns', (req: Request, res: Response) => {
  try {
    res.json({
      type: 'patterns',
      content: 'Pattern insights generation is currently unavailable.',
      sources: [],
      confidence: 0,
      metadata: {
        generatedAt: new Date(),
        isStub: true,
      },
    });
  } catch (error) {
    console.error('[Stub] Error in insights/patterns endpoint:', error);
    res.status(500).json({
      error: 'Failed to process patterns request',
      isStub: true,
    });
  }
});

// ============================================
// USER ENDPOINTS (STUB)
// ============================================

/**
 * POST /api/user/sessions
 *
 * Stub endpoint for syncing user sessions.
 * Returns a successful response confirming the session was "synced".
 */
router.post('/user/sessions', (req: Request, res: Response) => {
  try {
    const { userId, sessionData } = req.body;

    res.json({
      success: true,
      syncedAt: new Date(),
      userId: userId || 'unknown',
      sessionId: sessionData?.id || `session-${Date.now()}`,
      metadata: {
        isStub: true,
        message: 'Session sync is currently unavailable. Data saved locally.',
      },
    });
  } catch (error) {
    console.error('[Stub] Error in user/sessions endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to sync session',
      isStub: true,
    });
  }
});

/**
 * GET /api/user/sessions/:userId
 *
 * Stub endpoint for retrieving user sessions.
 */
router.get('/user/sessions/:userId', (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      sessions: [],
      metadata: {
        isStub: true,
        message: 'Session retrieval is currently unavailable.',
      },
    });
  } catch (error) {
    console.error('[Stub] Error in user/sessions retrieval:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve sessions',
      isStub: true,
    });
  }
});

export default router;
