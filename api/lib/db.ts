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
      // Test connection
      await prisma.$queryRaw`SELECT 1`;
      this.initialized = true;
      console.log('[DB] Prisma connected successfully');
    } catch (error) {
      console.error('[DB] Failed to initialize database:', error);
      throw error;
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

  async getEmbeddings(userId: string): Promise<{ id: string; vector: number[]; text: string; metadata?: any; createdAt: Date }[]> {
    const embeddings = await prisma.embedding.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return embeddings.map((e) => ({
      id: e.id,
      vector: e.vector as number[],
      text: e.text,
      metadata: e.metadata as any,
      createdAt: e.createdAt,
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

  // ============================================
  // SIMILARITY SEARCH (replaces Upstash)
  // ============================================

  /**
   * Search embeddings by cosine similarity
   * Uses local Prisma database instead of external vector store
   */
  async searchEmbeddingsBySimilarity(
    queryVector: number[],
    topK: number = 5,
    filter?: { type?: string; userId?: string }
  ): Promise<Array<{ id: string; text: string; similarity: number; metadata: any }>> {
    try {
      const embeddings = await this.getEmbeddings(filter?.userId || '');

      if (embeddings.length === 0) {
        return [];
      }

      // Calculate cosine similarity for all embeddings
      const similarities = embeddings.map((emb) => {
        const similarity = this.cosineSimilarity(queryVector, emb.vector);
        return {
          id: emb.id,
          text: emb.text,
          similarity,
          metadata: emb.metadata,
        };
      });

      // Filter by type if specified
      let results = similarities;
      if (filter?.type) {
        results = results.filter((r) => r.metadata?.type === filter.type);
      }

      // Sort by similarity descending and take top K
      return results.sort((a, b) => b.similarity - a.similarity).slice(0, topK);
    } catch (error) {
      console.error('[DB] Error searching embeddings:', error);
      return [];
    }
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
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
