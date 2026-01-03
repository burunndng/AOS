/**
 * Database Abstraction Layer (Stubbed)
 *
 * NOTE: As per CLAUDE.md, this project has moved to localStorage-only persistence.
 * This file serves as a compatibility layer for existing API handlers that expect
 * a database interface, but it performs no actual database operations.
 */

import type {
  PracticeDocument,
  FrameworkDocument,
  UserSessionDocument,
} from './types.js';

export class Database {
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    console.log('[DB] Database initialization skipped (localStorage-only mode)');
    this.initialized = true;
  }

  // ============================================
  // PRACTICE COLLECTION OPERATIONS
  // ============================================

  async addPractice(practice: PracticeDocument): Promise<string> {
    console.log(`[DB Stub] addPractice called for ${practice.id}`);
    return practice.id;
  }

  async addPractices(practices: PracticeDocument[]): Promise<string[]> {
    console.log(`[DB Stub] addPractices called for ${practices.length} items`);
    return practices.map((p) => p.id);
  }

  async getPractice(id: string): Promise<PracticeDocument | null> {
    console.log(`[DB Stub] getPractice called for ${id}`);
    return null;
  }

  async getPractices(filter?: Record<string, any>): Promise<PracticeDocument[]> {
    console.log(`[DB Stub] getPractices called with filter`, filter);
    return [];
  }

  async updatePractice(id: string, updates: Partial<PracticeDocument>): Promise<void> {
    console.log(`[DB Stub] updatePractice called for ${id}`);
  }

  // ============================================
  // FRAMEWORK COLLECTION OPERATIONS
  // ============================================

  async addFramework(framework: FrameworkDocument): Promise<string> {
    console.log(`[DB Stub] addFramework called for ${framework.id}`);
    return framework.id;
  }

  async addFrameworks(frameworks: FrameworkDocument[]): Promise<string[]> {
    console.log(`[DB Stub] addFrameworks called for ${frameworks.length} items`);
    return frameworks.map((f) => f.id);
  }

  async getFramework(id: string): Promise<FrameworkDocument | null> {
    return null;
  }

  async getFrameworks(filter?: Record<string, any>): Promise<FrameworkDocument[]> {
    return [];
  }

  async updateFramework(id: string, updates: Partial<FrameworkDocument>): Promise<void> {
    console.log(`[DB Stub] updateFramework called for ${id}`);
  }

  // ============================================
  // USER SESSION COLLECTION OPERATIONS
  // ============================================

  async addUserSession(session: UserSessionDocument): Promise<string> {
    console.log(`[DB Stub] addUserSession called for ${session.sessionId}`);
    return 'stub-session-id';
  }

  async getUserSessions(userId: string): Promise<UserSessionDocument[]> {
    console.log(`[DB Stub] getUserSessions called for ${userId}`);
    return [];
  }

  async getUserSession(sessionId: string): Promise<UserSessionDocument | null> {
    console.log(`[DB Stub] getUserSession called for ${sessionId}`);
    return null;
  }

  async updateUserSession(sessionId: string, updates: Partial<UserSessionDocument>): Promise<void> {
    console.log(`[DB Stub] updateUserSession called for ${sessionId}`);
  }

  // ============================================
  // USER PROFILE OPERATIONS
  // ============================================

  async getUserProfile(userId: string): Promise<Record<string, any> | null> {
    console.log(`[DB Stub] getUserProfile called for ${userId}`);
    return null;
  }

  // ============================================
  // EMBEDDING OPERATIONS
  // ============================================

  async addEmbedding(
    userId: string,
    vector: number[],
    text: string,
    metadata?: Record<string, any>,
  ): Promise<string> {
    console.log(`[DB Stub] addEmbedding called for ${userId}`);
    return 'stub-embedding-id';
  }

  async getEmbeddings(userId: string): Promise<Array<{ id: string; vector: number[]; text: string; metadata?: Record<string, any>; createdAt: Date }>> {
    console.log(`[DB Stub] getEmbeddings called for ${userId}`);
    return [];
  }

  async getEmbeddingCount(userId: string): Promise<number> {
    return 0;
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  async deleteUserData(userId: string): Promise<void> {
    console.log(`[DB Stub] deleteUserData called for ${userId}`);
  }

  async getStats(): Promise<Record<string, number>> {
    return {
      practicesCount: 0,
      userSessionsCount: 0,
      embeddingsCount: 0,
    };
  }

  async health(): Promise<{ status: 'ok' | 'error'; message: string }> {
    return { status: 'ok', message: 'Database stub is healthy (localStorage mode)' };
  }
}

// Singleton instance
let dbInstance: Database | null = null;

export async function initializeDatabase(): Promise<Database> {
  if (!dbInstance) {
    dbInstance = new Database();
    await dbInstance.initialize();
  }
  return dbInstance;
}

export function getDatabase(): Database {
  if (!dbInstance) {
    // Auto-initialize if requested before explicit init
    dbInstance = new Database();
    dbInstance.initialize().catch(console.error);
  }
  return dbInstance;
}

// Export mock prisma object for backward compatibility if imports exist
export const prisma = new Proxy({}, {
  get: () => {
    throw new Error('Prisma is disabled. Use Database class abstraction.');
  }
});