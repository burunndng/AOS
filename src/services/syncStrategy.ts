/**
 * Sync Strategy
 * Manages syncing local RAG data to Prisma-backed server
 * Handles network detection, batch syncing, conflict resolution
 */

import * as localRAG from './localRAGService';
import type { SyncPayload, SyncResponse } from '../api/lib/types';

// ============================================
// SYNC CONFIGURATION
// ============================================

const SYNC_CONFIG = {
  AUTO_SYNC_INTERVAL: 5 * 60 * 1000, // 5 minutes
  BATCH_SIZE: 10,
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second
  SYNC_TIMEOUT: 30 * 1000, // 30 seconds
};

// ============================================
// SYNC STATE
// ============================================

let syncInProgress = false;
let autoSyncInterval: NodeJS.Timeout | null = null;
let pendingSyncQueue: SyncPayload[] = [];

// ============================================
// NETWORK DETECTION
// ============================================

/**
 * Check if user is online
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine;
}

/**
 * Listen for online/offline events
 */
export function initializeNetworkListener(onStatusChange?: (online: boolean) => void): () => void {
  const handleOnline = () => {
    console.log('[SyncStrategy] Network restored');
    if (onStatusChange) onStatusChange(true);
    triggerSync();
  };

  const handleOffline = () => {
    console.log('[SyncStrategy] Network lost');
    if (onStatusChange) onStatusChange(false);
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

// ============================================
// AUTO SYNC
// ============================================

/**
 * Start automatic sync process
 */
export function startAutoSync(userId: string): void {
  if (autoSyncInterval) {
    console.log('[SyncStrategy] Auto sync already running');
    return;
  }

  console.log('[SyncStrategy] Starting auto sync');

  autoSyncInterval = setInterval(() => {
    if (isOnline()) {
      triggerSync();
    }
  }, SYNC_CONFIG.AUTO_SYNC_INTERVAL);
}

/**
 * Stop automatic sync process
 */
export function stopAutoSync(): void {
  if (autoSyncInterval) {
    clearInterval(autoSyncInterval);
    autoSyncInterval = null;
    console.log('[SyncStrategy] Auto sync stopped');
  }
}

// ============================================
// MANUAL SYNC
// ============================================

/**
 * Trigger sync immediately
 */
export async function triggerSync(): Promise<SyncResponse[]> {
  if (syncInProgress) {
    console.log('[SyncStrategy] Sync already in progress');
    return [];
  }

  if (!isOnline()) {
    console.log('[SyncStrategy] Offline, queuing for later sync');
    return [];
  }

  return performSync();
}

/**
 * Perform the actual sync
 */
async function performSync(): Promise<SyncResponse[]> {
  syncInProgress = true;
  console.log('[SyncStrategy] Starting sync');

  try {
    // Get unsync'd sessions from local storage
    const unsyncedSessions = localRAG.getUnsyncedSessions();

    if (unsyncedSessions.length === 0) {
      console.log('[SyncStrategy] No sessions to sync');
      localRAG.updateSyncTimestamp();
      return [];
    }

    console.log('[SyncStrategy] Found', unsyncedSessions.length, 'unsync\'d sessions');

    // Batch sync sessions
    const results = await batchSyncSessions(unsyncedSessions);

    // Mark synced sessions
    for (const session of unsyncedSessions) {
      localRAG.markSessionAsSynced(session.sessionId);
    }

    localRAG.updateSyncTimestamp();

    return results;
  } catch (error) {
    console.error('[SyncStrategy] Sync failed:', error);
    return [];
  } finally {
    syncInProgress = false;
  }
}

/**
 * Batch sync multiple sessions
 */
async function batchSyncSessions(sessions: any[]): Promise<SyncResponse[]> {
  const results: SyncResponse[] = [];
  const batches = Math.ceil(sessions.length / SYNC_CONFIG.BATCH_SIZE);

  for (let i = 0; i < batches; i++) {
    const start = i * SYNC_CONFIG.BATCH_SIZE;
    const end = Math.min(start + SYNC_CONFIG.BATCH_SIZE, sessions.length);
    const batch = sessions.slice(start, end);

    console.log(`[SyncStrategy] Syncing batch ${i + 1}/${batches}`);

    const batchResults = await Promise.all(
      batch.map((session) => syncSessionWithRetry(session)),
    );

    results.push(...batchResults);
  }

  return results;
}

/**
 * Sync single session with retry logic
 */
async function syncSessionWithRetry(session: any, attempt = 0): Promise<SyncResponse> {
  try {
    console.log(`[SyncStrategy] Syncing session ${session.sessionId} (attempt ${attempt + 1})`);

    const payload: SyncPayload = {
      userId: session.userId,
      sessionData: {
        id: session.sessionId,
        type: session.type,
        content: session.content,
        insights: session.metadata?.insights || [],
        completedAt: new Date(session.createdAt),
      },
      userPreferences: undefined,
      timestamp: new Date(),
    };

    const response = await syncSessionToServer(payload);

    console.log(`[SyncStrategy] Successfully synced ${session.sessionId}`);
    return response;
  } catch (error) {
    if (attempt < SYNC_CONFIG.MAX_RETRIES) {
      console.log(`[SyncStrategy] Retry ${attempt + 1}/${SYNC_CONFIG.MAX_RETRIES}`);
      await delay(SYNC_CONFIG.RETRY_DELAY * Math.pow(2, attempt));
      return syncSessionWithRetry(session, attempt + 1);
    }

    console.error(`[SyncStrategy] Failed to sync ${session.sessionId} after ${SYNC_CONFIG.MAX_RETRIES} retries`);
    return {
      success: false,
      message: `Failed to sync session after ${SYNC_CONFIG.MAX_RETRIES} retries`,
    };
  }
}

/**
 * Send session to server
 */
async function syncSessionToServer(payload: SyncPayload): Promise<SyncResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SYNC_CONFIG.SYNC_TIMEOUT);

  try {
    const response = await fetch('/api/user/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Sync API error: ${response.status}`);
    }

    return response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

// ============================================
// CONFLICT RESOLUTION
// ============================================

/**
 * Check if local data conflicts with server
 */
export async function checkForConflicts(userId: string): Promise<boolean> {
  try {
    const localStats = localRAG.getLocalRAGStats();
    const lastSync = localStats.lastSync;

    if (!lastSync) {
      return false;
    }

    // Check server for updates since last sync
    const response = await fetch(`/api/user/sync-status?userId=${userId}`, {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`,
      },
    });

    if (!response.ok) {
      return false;
    }

    const serverStatus = await response.json();

    // If server has newer data, conflict detected
    return serverStatus.lastSyncDate && new Date(serverStatus.lastSyncDate) > lastSync;
  } catch (error) {
    console.error('[SyncStrategy] Error checking conflicts:', error);
    return false;
  }
}

/**
 * Resolve conflicts by preferring server data
 */
export async function resolveConflicts(userId: string): Promise<void> {
  console.log('[SyncStrategy] Resolving conflicts (preferring server)');

  try {
    // Clear local data
    localRAG.clearAllLocalRAGData();

    // Re-sync from server
    await triggerSync();
  } catch (error) {
    console.error('[SyncStrategy] Error resolving conflicts:', error);
  }
}

// ============================================
// QUEUE MANAGEMENT
// ============================================

/**
 * Add session to pending sync queue
 */
export function queueSessionForSync(session: any): void {
  pendingSyncQueue.push(session);
  console.log('[SyncStrategy] Queued session for sync, queue size:', pendingSyncQueue.length);

  // Trigger sync if online
  if (isOnline()) {
    triggerSync();
  }
}

/**
 * Get pending sync queue
 */
export function getPendingSyncQueue(): SyncPayload[] {
  return pendingSyncQueue;
}

/**
 * Clear pending sync queue
 */
export function clearPendingSyncQueue(): void {
  pendingSyncQueue = [];
}

// ============================================
// SYNC STATUS
// ============================================

/**
 * Get sync status
 */
export function getSyncStatus(): {
  online: boolean;
  syncInProgress: boolean;
  pendingSessions: number;
  lastSyncTime: Date | null;
} {
  return {
    online: isOnline(),
    syncInProgress,
    pendingSessions: localRAG.getUnsyncedSessions().length,
    lastSyncTime: localRAG.getLastSyncTime(),
  };
}

/**
 * Get detailed sync stats
 */
export function getSyncStats(): {
  online: boolean;
  syncInProgress: boolean;
  embeddingsCount: number;
  practicesCount: number;
  sessionsCount: number;
  unsyncedSessions: number;
  lastSync: Date | null;
  pendingQueueSize: number;
} {
  const localStats = localRAG.getLocalRAGStats();

  return {
    online: isOnline(),
    syncInProgress,
    embeddingsCount: localStats.embeddingsCount,
    practicesCount: localStats.practicesCount,
    sessionsCount: localStats.sessionsCount,
    unsyncedSessions: localRAG.getUnsyncedSessions().length,
    lastSync: localStats.lastSync,
    pendingQueueSize: pendingSyncQueue.length,
  };
}

// ============================================
// UTILITIES
// ============================================

/**
 * Delay utility
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get auth token (implement based on your auth system)
 */
function getAuthToken(): string {
  // TODO: Get from your auth system (localStorage, cookie, etc.)
  return localStorage.getItem('authToken') || '';
}

/**
 * Initialize sync on app startup
 */
export function initializeSync(userId: string): () => void {
  console.log('[SyncStrategy] Initializing sync for user:', userId);

  // Start auto sync
  startAutoSync(userId);

  // Listen for network changes
  const unlistenNetwork = initializeNetworkListener();

  // Check for conflicts on startup
  checkForConflicts(userId);

  // Return cleanup function
  return () => {
    stopAutoSync();
    unlistenNetwork();
  };
}
