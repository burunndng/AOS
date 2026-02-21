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

  // Persist to localStorage with quota protection:
  // Strip conversation history from sessions older than the 5 most recent to avoid 5MB quota
  const persistSessions = useCallback((updatedSessions: AXISSession[]) => {
    const MAX_FULL_SESSIONS = 5;
    const toSave = updatedSessions.map((session, idx) => {
      const isRecent = idx >= updatedSessions.length - MAX_FULL_SESSIONS;
      if (isRecent) return session;
      // Strip heavy arrays for older sessions, keep metadata + synthesis brief
      const { conversationHistory: _c, preparationHistory: _p, ...rest } = session;
      return rest;
    });
    try {
      StorageManager.setUntyped(STORAGE_KEY, toSave);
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

  // Update refined intention on session
  const updateRefinedIntention = useCallback(
    (sessionId: string, refinedIntention: string) => {
      const updated = sessions.map(s =>
        s.id === sessionId ? { ...s, refinedIntention } : s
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
    updateRefinedIntention,
    linkInsight,
  };
}
