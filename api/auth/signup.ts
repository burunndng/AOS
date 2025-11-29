/**
 * Signup endpoint
 * POST /api/auth/signup
 * Body: { email, password, name? }
 * Returns: { userId, email, token }
 */

import type { Request, Response } from 'express';
import { prisma } from '../../lib/db.js';
import { hashPassword, generateToken } from '../../lib/auth.js';

export async function signup(req: Request, res: Response) {
  try {
    console.log('[Signup] Received signup request');
    const { email, password, name } = req.body;
    console.log('[Signup] Email:', email ? 'provided' : 'missing');

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters',
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'Email already in use',
      });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name || email.split('@')[0],
      },
    });

    // Generate token
    const token = generateToken(user.id, user.email);

    res.status(201).json({
      success: true,
      data: {
        userId: user.id,
        email: user.email,
        name: user.name,
        token,
      },
    });
  } catch (error) {
    console.error('[Auth] Signup error:', error);
    console.error('[Auth] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    const message = error instanceof Error ? error.message : 'Signup failed';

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
