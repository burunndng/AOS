/**
 * Authentication middleware (DISABLED)
 *
 * DEPRECATED: Authentication is not functional in this codebase.
 * This middleware is a no-op pass-through for compatibility with existing routes.
 *
 * To implement auth, you would need:
 * - JWT token generation and verification
 * - User database/session storage
 * - Token refresh logic
 */

import type { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  user?: { userId: string; email: string };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  // Auth is disabled - just pass through
  // In a real implementation, this would verify JWT tokens
  next();
}
