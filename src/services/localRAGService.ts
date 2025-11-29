/**
 * Local RAG Service
 * Browser-side embeddings and vector search
 * Syncs with server-side Prisma for persistence
 */

import { generateEmbedding, cosineSimilarity, findTopKSimilar } from '../lib/embeddings';
import type { EmbeddingMetadata } from '../api/lib/types';

// ============================================
// LOCAL STORAGE KEYS
// ============================================

const STORAGE_KEYS = {
  EMBEDDINGS: 'aura_embeddings',
  PRACTICES: 'aura_practices',
  SESSIONS: 'aura_sessions',
  USER_PROFILE: 'aura_user_profile',
  SYNC_TIMESTAMP: 'aura_sync_timestamp',
};

// ============================================
// TYPES
// ============================================

interface StoredEmbedding {
  id: string;
  text: string;
  vector: number[];
  metadata: EmbeddingMetadata;
  createdAt: Date;
}

interface StoredPractice {
  id: string;
  name: string;
  description: string;
  embedding?: number[];
  metadata?: Record<string, any>;
}

interface StoredSession {
  sessionId: string;
  userId: string;
  type: string;
  content: Record<string, any>;
  embedding?: number[];
  metadata?: Record<string, any>;
  createdAt: Date;
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize local RAG storage
 * Run once on app startup
 */
export async function initializeLocalRAG(userId: string): Promise<void> {
  console.log('[LocalRAG] Initializing for user:', userId);

  // Check if already initialized
  const syncTimestamp = localStorage.getItem(STORAGE_KEYS.SYNC_TIMESTAMP);
  if (syncTimestamp) {
    console.log('[LocalRAG] Already initialized, last sync:', new Date(syncTimestamp));
    return;
  }

  // Set initialization timestamp
  localStorage.setItem(STORAGE_KEYS.SYNC_TIMESTAMP, new Date().toISOString());
  console.log('[LocalRAG] Initialization complete');
}

// ============================================
// EMBEDDINGS MANAGEMENT
// ============================================

/**
 * Store embedding locally
 */
export async function storeEmbeddingLocally(
  id: string,
  text: string,
  vector: number[],
  metadata: EmbeddingMetadata,
): Promise<void> {
  const embeddings = getStoredEmbeddings();

  const stored: StoredEmbedding = {
    id,
    text,
    vector,
    metadata,
    createdAt: new Date(),
  };

  embeddings.push(stored);
  localStorage.setItem(STORAGE_KEYS.EMBEDDINGS, JSON.stringify(embeddings));
  console.log('[LocalRAG] Stored embedding:', id);
}

/**
 * Get all stored embeddings
 */
export function getStoredEmbeddings(): StoredEmbedding[] {
  const stored = localStorage.getItem(STORAGE_KEYS.EMBEDDINGS);
  return stored ? JSON.parse(stored) : [];
}

/**
 * Clear all embeddings
 */
export function clearStoredEmbeddings(): void {
  localStorage.removeItem(STORAGE_KEYS.EMBEDDINGS);
  console.log('[LocalRAG] Cleared all embeddings');
}

// ============================================
// LOCAL VECTOR SEARCH (INSTANT RAG)
// ============================================

/**
 * Search embeddings locally (instant results)
 */
export async function searchLocalEmbeddings(
  queryText: string,
  topK: number = 5,
  filterByType?: string,
): Promise<Array<{ id: string; similarity: number; metadata: EmbeddingMetadata; text: string }>> {
  console.log('[LocalRAG] Searching for:', queryText);

  // Generate query embedding
  const queryEmbedding = await generateEmbedding(queryText);

  // Get stored embeddings
  const embeddings = getStoredEmbeddings();

  if (embeddings.length === 0) {
    console.log('[LocalRAG] No stored embeddings found');
    return [];
  }

  // Filter by type if specified
  let candidates = embeddings;
  if (filterByType) {
    candidates = embeddings.filter((e) => e.metadata.type === filterByType);
  }

  // Find top K similar
  const results = findTopKSimilar(queryEmbedding, candidates, topK);

  return results.map((result) => {
    const embedding = candidates.find((e) => e.id === result.id)!;
    return {
      id: result.id,
      similarity: result.similarity,
      metadata: result.metadata as EmbeddingMetadata,
      text: embedding.text,
    };
  });
}

/**
 * Get local recommendations instantly
 */
export async function getLocalRecommendations(
  queryText: string,
  topK: number = 5,
): Promise<Array<{ id: string; similarity: number; text: string }>> {
  const results = await searchLocalEmbeddings(queryText, topK, 'practice');
  return results.map((r) => ({
    id: r.id,
    similarity: r.similarity,
    text: r.text,
  }));
}

/**
 * Get local insights
 */
export async function getLocalInsights(sessionText: string): Promise<string[]> {
  const results = await searchLocalEmbeddings(sessionText, 3, 'user_session');

  if (results.length === 0) {
    return ['No similar sessions found locally. Insights will be generated server-side.'];
  }

  return results.map((r) => `Similar to: ${r.text}`);
}

// ============================================
// PRACTICE STORAGE
// ============================================

/**
 * Store practices locally for reference
 */
export async function storePracticesLocally(practices: StoredPractice[]): Promise<void> {
  localStorage.setItem(STORAGE_KEYS.PRACTICES, JSON.stringify(practices));
  console.log('[LocalRAG] Stored', practices.length, 'practices');
}

/**
 * Get stored practices
 */
export function getStoredPractices(): StoredPractice[] {
  const stored = localStorage.getItem(STORAGE_KEYS.PRACTICES);
  return stored ? JSON.parse(stored) : [];
}

/**
 * Search practices locally by name/description
 */
export async function searchPracticesLocally(query: string): Promise<StoredPractice[]> {
  const practices = getStoredPractices();
  const lowerQuery = query.toLowerCase();

  return practices.filter(
    (p) =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery),
  );
}

// ============================================
// SESSION STORAGE
// ============================================

/**
 * Store session locally (before syncing to server)
 */
export async function storeSessionLocally(session: StoredSession): Promise<void> {
  const sessions = getStoredSessions();
  sessions.push(session);
  localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  console.log('[LocalRAG] Stored session:', session.sessionId);
}

/**
 * Get stored sessions
 */
export function getStoredSessions(): StoredSession[] {
  const stored = localStorage.getItem(STORAGE_KEYS.SESSIONS);
  return stored ? JSON.parse(stored) : [];
}

/**
 * Get unsync'd sessions (for batch sync)
 */
export function getUnsyncedSessions(): StoredSession[] {
  const sessions = getStoredSessions();
  return sessions.filter((s) => !s.metadata?.synced);
}

/**
 * Mark session as synced
 */
export function markSessionAsSynced(sessionId: string): void {
  const sessions = getStoredSessions();
  const session = sessions.find((s) => s.sessionId === sessionId);
  if (session) {
    session.metadata = { ...session.metadata, synced: true };
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }
}

// ============================================
// USER PROFILE CACHING
// ============================================

/**
 * Cache user profile locally
 */
export function cacheUserProfile(userId: string, profile: Record<string, any>): void {
  const profileKey = `${STORAGE_KEYS.USER_PROFILE}_${userId}`;
  localStorage.setItem(profileKey, JSON.stringify(profile));
  console.log('[LocalRAG] Cached user profile');
}

/**
 * Get cached user profile
 */
export function getCachedUserProfile(userId: string): Record<string, any> | null {
  const profileKey = `${STORAGE_KEYS.USER_PROFILE}_${userId}`;
  const stored = localStorage.getItem(profileKey);
  return stored ? JSON.parse(stored) : null;
}

// ============================================
// SYNC MANAGEMENT
// ============================================

/**
 * Get last sync timestamp
 */
export function getLastSyncTime(): Date | null {
  const timestamp = localStorage.getItem(STORAGE_KEYS.SYNC_TIMESTAMP);
  return timestamp ? new Date(timestamp) : null;
}

/**
 * Update last sync timestamp
 */
export function updateSyncTimestamp(): void {
  localStorage.setItem(STORAGE_KEYS.SYNC_TIMESTAMP, new Date().toISOString());
  console.log('[LocalRAG] Updated sync timestamp');
}

/**
 * Clear all local RAG data (for logout or reset)
 */
export function clearAllLocalRAGData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
  console.log('[LocalRAG] Cleared all local data');
}

/**
 * Get local RAG stats
 */
export function getLocalRAGStats(): {
  embeddingsCount: number;
  practicesCount: number;
  sessionsCount: number;
  lastSync: Date | null;
} {
  return {
    embeddingsCount: getStoredEmbeddings().length,
    practicesCount: getStoredPractices().length,
    sessionsCount: getStoredSessions().length,
    lastSync: getLastSyncTime(),
  };
}
