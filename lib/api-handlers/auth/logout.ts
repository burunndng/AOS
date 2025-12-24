/**
 * Logout endpoint
 * POST /api/auth/logout
 * 
 * Note: Since we use stateless JWT tokens, logout is primarily client-side.
 * This endpoint exists for:
 * 1. Consistency in API design
 * 2. Future token blacklist implementation
 * 3. Logging/analytics
 */

import type { Request, Response } from 'express';

export async function logout(req: Request, res: Response) {
  try {
    // For stateless JWT, the client removes the token
    // In the future, we could:
    // - Add token to blacklist in database
    // - Invalidate refresh tokens
    // - Log logout event

    console.log('[Auth] User logged out successfully');

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('[Auth] Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Logout failed',
    });
  }
}
