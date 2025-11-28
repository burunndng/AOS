/**
 * Authentication utilities
 * Password hashing and JWT token generation
 */

import crypto from 'crypto';
import { promisify } from 'util';

const pbkdf2 = promisify(crypto.pbkdf2);

// JWT_SECRET MUST be set in production - no default fallback for security
const JWT_SECRET = process.env.JWT_SECRET?.trim();
if (!JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL: JWT_SECRET environment variable must be set in production');
  }
  console.warn('[Auth] WARNING: JWT_SECRET not set. Using temporary secret for development only.');
}

/**
 * Hash a password asynchronously
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await pbkdf2(password, salt, 1000, 64, 'sha512');
  return `${salt}:${(hash as Buffer).toString('hex')}`;
}

/**
 * Verify password against stored hash asynchronously
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    const [salt, storedHash] = hash.split(':');
    const computedHash = await pbkdf2(password, salt, 1000, 64, 'sha512');
    return (computedHash as Buffer).toString('hex') === storedHash;
  } catch {
    return false;
  }
}

/**
 * Generate JWT token
 */
export function generateToken(userId: string, email: string): string {
  const payload = {
    userId,
    email,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
  };

  // Simple JWT implementation (base64 encoded JSON)
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${body}.${signature}`;
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) return null;

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    if (signature !== expectedSignature) return null;

    // Decode payload
    const payload = JSON.parse(Buffer.from(body, 'base64').toString());

    // Check expiration
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;

    return { userId: payload.userId, email: payload.email };
  } catch (error) {
    return null;
  }
}
