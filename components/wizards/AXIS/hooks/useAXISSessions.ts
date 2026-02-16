/**
 * useAXISSessions Hook
 * Manages AXIS session lifecycle in localStorage
 */

import { useState, useEffect, useCallback } from 'react';
import type { AXISSession, AXISActivityType } from '../../../../types';
import { StorageManager } from '../../../../.claude/lib/storageManager.ts';

const STORAGE_KEY = 'aura-AXIS-sessions';

// Helper for generating IDs without external dependencies
const generateId = () => 
  typeof crypto !== 'undefined' && crypto.randomUUID 
    ? crypto.randomUUID() 
    : Math.random().toString(36).substring(2, 11);

export function useAXISSessions() {
  const [sessions, setSessions] = useState<AXISSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const raw = StorageManager.getUntyped(STORAGE_KEY);
    if (raw) {
      try {
        const data = raw as AXISSession[];
        setSessions(data);
      } catch (e) {
        console.error('[AXIS] Failed to parse sessions:', e);
      }
    }
    setLoading(false);
  }, []);

  // Persist to localStorage
  const persistSessions = useCallback((updatedSessions: AXISSession[]) => {
    try {
      StorageManager.setUntyped(STORAGE_KEY, updatedSessions);
    } catch (e) {
      console.error('[AXIS] Failed to save sessions:', e);
    }
  }, []);

  // Create new session
  const createSession = useCallback(
    (activityType: AXISActivityType, title: string, intention: string, successCriteria?: string) => {
      const newSession: AXISSession = {
        id: generateId(),
        activityType,
        title,
        intention,
        successCriteria,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      const updated = [...sessions, newSession];
      setSessions(updated);
      persistSessions(updated);
      return newSession;
    },
    [sessions, persistSessions]
  );

  // Update session status
  const updateSessionStatus = useCallback(
    (sessionId: string, status: AXISSession['status']) => {
      const updated = sessions.map(s =>
        s.id === sessionId
          ? { ...s, status, closedAt: status === 'closed' ? new Date().toISOString() : s.closedAt }
          : s
      );
      setSessions(updated);
      persistSessions(updated);
    },
    [sessions, persistSessions]
  );

  // Link insight to session
  const linkInsight = useCallback(
    (sessionId: string, insightId: string) => {
      const updated = sessions.map(s =>
        s.id === sessionId ? { ...s, insightId } : s
      );
      setSessions(updated);
      persistSessions(updated);
    },
    [sessions, persistSessions]
  );

  return {
    sessions: sessions || [], // Guarantee an array
    loading,
    openSessions: (sessions || []).filter(s => s.status !== 'closed'),
    createSession,
    updateSessionStatus,
    linkInsight,
  };
}
