/**
 * Prisma Database Connection
 * Real PostgreSQL persistence via Prisma ORM
 */

import { PrismaClient } from '@prisma/client';
import type {
  PracticeDocument,
  FrameworkDocument,
  UserSessionDocument,
} from './types.js';

// Initialize Prisma Client
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['info', 'warn', 'error'] : ['error'],
});

// Ensure connection closes on exit
if (typeof global !== 'undefined') {
  process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

export class Database {
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      console.log('[DB] Initializing Prisma connection...');
      // Database is NOT connected in this environment (per CLAUDE.md)
      // All persistence is localStorage-only
      // Skip actual connection test
      console.log('[DB] Skipping database connection (localStorage-only mode)');
      this.initialized = true;
      console.log('[DB] Database initialization skipped (localStorage-only)');
    } catch (error) {
      console.error('[DB] Failed to initialize database:', error);
      // Don't throw - continue without database
      this.initialized = true;
      console.log('[DB] Continuing without database connection');
    }
  }

  // ============================================
  // PRACTICE COLLECTION OPERATIONS
  // ============================================

  async addPractice(practice: PracticeDocument): Promise<string> {
    const result = await prisma.practice.create({
      data: {
        id: practice.id,
        name: practice.name,
        description: practice.description,
        why: practice.why,
        how: practice.how || [],
        difficulty: practice.difficulty,
        roi: practice.roi,
      },
    });
    console.log(`[DB] Added practice: ${practice.id}`);
    return result.id;
  }

  async addPractices(practices: PracticeDocument[]): Promise<string[]> {
    const results = await prisma.practice.createMany({
      data: practices.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        why: p.why,
        how: p.how || [],
        difficulty: p.difficulty,
        roi: p.roi,
      })),
      skipDuplicates: true,
    });
    console.log(`[DB] Added ${practices.length} practices`);
    return practices.map((p) => p.id);
  }

  async getPractice(id: string): Promise<PracticeDocument | null> {
    const practice = await prisma.practice.findUnique({
      where: { id },
    });
    return practice as any;
  }

  async getPractices(filter?: Record<string, any>): Promise<PracticeDocument[]> {
    const practices = await prisma.practice.findMany({
      where: filter,
    });
    return practices as any[];
  }

  async updatePractice(id: string, updates: Partial<PracticeDocument>): Promise<void> {
    await prisma.practice.update({
      where: { id },
      data: updates,
    });
    console.log(`[DB] Updated practice: ${id}`);
  }

  // ============================================
  // FRAMEWORK COLLECTION OPERATIONS
  // ============================================

  async addFramework(framework: FrameworkDocument): Promise<string> {
    // Frameworks are not in schema yet - return mock
    console.log(`[DB] Framework operation not yet implemented: ${framework.id}`);
    return framework.id;
  }

  async addFrameworks(frameworks: FrameworkDocument[]): Promise<string[]> {
    console.log(`[DB] Framework operation not yet implemented`);
    return frameworks.map((f) => f.id);
  }

  async getFramework(id: string): Promise<FrameworkDocument | null> {
    return null;
  }

  async getFrameworks(filter?: Record<string, any>): Promise<FrameworkDocument[]> {
    return [];
  }

  async updateFramework(id: string, updates: Partial<FrameworkDocument>): Promise<void> {
    console.log(`[DB] Framework operation not yet implemented: ${id}`);
  }

  // ============================================
  // USER SESSION COLLECTION OPERATIONS
  // ============================================

  async addUserSession(session: UserSessionDocument): Promise<string> {
    // For now, use a default userId or extract from session
    const userId = (session as any).userId || 'default-user';

    const result = await prisma.session.create({
      data: {
        sessionId: session.sessionId,
        userId,
        type: session.type,
        content: session.content || {},
      },
    });
    console.log(`[DB] Added user session: ${session.sessionId} for user: ${userId}`);
    return result.id;
  }

  async getUserSessions(userId: string): Promise<UserSessionDocument[]> {
    const sessions = await prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return sessions.map((s) => ({
      sessionId: s.sessionId,
      userId: s.userId,
      type: s.type,
      content: s.content,
      createdAt: s.createdAt,
    })) as any[];
  }

  async getUserSession(sessionId: string): Promise<UserSessionDocument | null> {
    const session = await prisma.session.findUnique({
      where: { sessionId },
    });
    if (!session) return null;
    return {
      sessionId: session.sessionId,
      userId: session.userId,
      type: session.type,
      content: session.content,
      createdAt: session.createdAt,
    } as any;
  }

  async updateUserSession(sessionId: string, updates: Partial<UserSessionDocument>): Promise<void> {
    await prisma.session.update({
      where: { sessionId },
      data: {
        content: (updates as any).content,
        type: updates.type,
      },
    });
    console.log(`[DB] Updated session: ${sessionId}`);
  }

  // ============================================
  // USER PROFILE OPERATIONS
  // ============================================

  async getUserProfile(userId: string): Promise<Record<string, any> | null> {
    const sessions = await this.getUserSessions(userId);
    const embeddings = await prisma.embedding.findMany({
      where: { userId },
    });

    if (sessions.length === 0) {
      return null;
    }

    const sessionTypes = new Map<string, number>();
    for (const session of sessions) {
      sessionTypes.set(session.type, (sessionTypes.get(session.type) || 0) + 1);
    }

    return {
      userId,
      completedPractices: [],
      currentStack: [],
      preferences: {
        preferredDuration: 'medium',
        preferredModalities: [],
        preferredFrameworks: [],
        focusAreas: Array.from(sessionTypes.keys()),
      },
      identifiedBiases: [],
      sessionCount: sessions.length,
      embeddingCount: embeddings.length,
      lastSessionDate: sessions[0]?.createdAt,
    };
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
    const result = await prisma.embedding.create({
      data: {
        userId,
        vector,
        text,
        metadata,
      },
    });
    console.log(`[DB] Added embedding: ${result.id} for user: ${userId}`);
    return result.id;
  }

  async getEmbeddings(userId: string): Promise<Array<{ id: string; vector: number[]; text: string; metadata?: Record<string, any>; createdAt: Date }>> {
    const embeddings = await prisma.embedding.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return embeddings.map((embedding) => ({
      id: embedding.id,
      vector: embedding.vector,
      text: embedding.text,
      metadata: embedding.metadata as Record<string, any>,
      createdAt: embedding.createdAt,
    }));
  }

  async getEmbeddingCount(userId: string): Promise<number> {
    return prisma.embedding.count({
      where: { userId },
    });
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  async deleteUserData(userId: string): Promise<void> {
    await prisma.session.deleteMany({
      where: { userId },
    });
    await prisma.embedding.deleteMany({
      where: { userId },
    });
    console.log(`[DB] Deleted all data for user: ${userId}`);
  }

  async getStats(): Promise<Record<string, number>> {
    const [practiceCount, sessionCount, embeddingCount] = await Promise.all([
      prisma.practice.count(),
      prisma.session.count(),
      prisma.embedding.count(),
    ]);

    return {
      practicesCount: practiceCount,
      userSessionsCount: sessionCount,
      embeddingsCount: embeddingCount,
    };
  }

  async health(): Promise<{ status: 'ok' | 'error'; message: string }> {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', message: 'Database is healthy' };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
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
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return dbInstance;
}

// Export Prisma for direct access if needed
export { prisma };
