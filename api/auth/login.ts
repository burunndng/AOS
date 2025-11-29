/**
 * Login endpoint
 * POST /api/auth/login
 * Body: { email, password }
 * Returns: { userId, email, token }
 */

import type { Request, Response } from 'express';
import { prisma } from '../../lib/db.js';
import { verifyPassword, generateToken } from '../../lib/auth.js';

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password required',
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Generate token
    const token = generateToken(user.id, user.email);

    res.json({
      success: true,
      data: {
        userId: user.id,
        email: user.email,
        name: user.name,
        token,
      },
    });
  } catch (error) {
    console.error('[Auth] Login error:', error);
    const message = error instanceof Error ? error.message : 'Login failed';

    // Check for database connection errors
    if (message.includes('ECONNREFUSED') || message.includes('connect ECONNREFUSED') || message.includes('ENOENT')) {
      return res.status(503).json({
        success: false,
        error: 'Database connection failed. Ensure DATABASE_URL is set and the database is running.',
      });
    }

    res.status(500).json({
      success: false,
      error: message,
    });
  }
}
