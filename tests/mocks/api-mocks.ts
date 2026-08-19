/**
 * API Mocks
 * Mock data for testing API endpoints and database queries
 */

import { vi } from 'vitest';

/**
 * Mock user data
 */
export const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  passwordHash: 'hashed_password',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

/**
 * Mock session data
 */
export const mockSession = {
  id: 'session-456',
  userId: 'user-123',
  sessionId: 'wizard-session-789',
  type: 'ifs_work',
  content: {
    parts: [
      { name: 'Inner Critic', role: 'manager', feeling: 'anxious' },
    ],
    insights: ['Working with protective parts'],
  },
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date('2024-01-15'),
};

/**
 * Mock practice data
 */
export const mockPractice = {
  id: 'practice-001',
  name: 'Morning Meditation',
  description: 'A simple breathing meditation practice',
  why: 'Builds awareness and calm',
  how: ['Sit comfortably', 'Focus on breath', 'Return when distracted'],
  difficulty: 'beginner',
  roi: 'HIGH',
  duration: 10,
  timePerWeek: 0.17,
  affectsSystem: ['nervous-system', 'cognition'],
  customizationQuestion: 'What time works best for you?',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

/**
 * Mock database client
 */
export const createMockDatabase = () => ({
  user: {
    findUnique: vi.fn().mockResolvedValue(mockUser),
    create: vi.fn().mockResolvedValue(mockUser),
    update: vi.fn().mockResolvedValue(mockUser),
    delete: vi.fn().mockResolvedValue(mockUser),
  },
  session: {
    findMany: vi.fn().mockResolvedValue([mockSession]),
    findUnique: vi.fn().mockResolvedValue(mockSession),
    create: vi.fn().mockResolvedValue(mockSession),
    update: vi.fn().mockResolvedValue(mockSession),
    delete: vi.fn().mockResolvedValue(mockSession),
  },
  practice: {
    findMany: vi.fn().mockResolvedValue([mockPractice]),
    findUnique: vi.fn().mockResolvedValue(mockPractice),
    create: vi.fn().mockResolvedValue(mockPractice),
    update: vi.fn().mockResolvedValue(mockPractice),
  },
  $disconnect: vi.fn().mockResolvedValue(undefined),
});

/**
 * Mock JWT token
 */
export const mockJWTToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImlhdCI6MTYwOTQ1OTIwMCwiZXhwIjoxNjEwMDY0MDAwfQ.mock_signature';

/**
 * Mock Express request
 */
export const createMockRequest = (overrides: any = {}) => ({
  body: {},
  params: {},
  query: {},
  headers: {},
  method: 'GET',
  url: '/',
  ...overrides,
});

/**
 * Mock Express response
 */
export const createMockResponse = () => {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  res.setHeader = vi.fn().mockReturnValue(res);
  return res;
};
