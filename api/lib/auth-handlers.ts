/**
 * Auth handlers
 * Consolidated authentication endpoints
 */

import type { Request, Response } from 'express';
import { prisma } from './db.js';
import { hashPassword, verifyPassword, generateToken } from './auth.js';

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

export async function logout(req: Request, res: Response) {
  try {
    // Since we're using stateless JWT, logout is handled client-side by removing the token
    // This endpoint exists for API consistency and potential future session tracking

    console.log('[Auth] Logout request received');

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('[Auth] Logout error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Logout failed',
    });
  }
}
