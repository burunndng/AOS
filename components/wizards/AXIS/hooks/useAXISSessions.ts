/**
 * useAXISSessions Hook
 * Manages AXIS session lifecycle in localStorage
 */

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { AXISSession, AXISActivityType } from '../../../../types';

const STORAGE_KEY = 'aura-AXIS-sessions';

export function useAXISSessions() {
  const [sessions, setSessions] = useState<AXISSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const data = JSON.parse(raw) as AXISSession[];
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
    } catch (e) {
      console.error('[AXIS] Failed to save sessions:', e);
    }
  }, []);

  // Create new session
  const createSession = useCallback(
    (activityType: AXISActivityType, title: string, intention: string, successCriteria?: string) => {
      const newSession: AXISSession = {
        id: uuidv4(),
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

  // Get open sessions
  const openSessions = sessions.filter(s => s.status !== 'closed');

  // Get sessions by status
  const getSessionsByStatus = useCallback(
    (status: AXISSession['status']) => sessions.filter(s => s.status === status),
    [sessions]
  );

  return {
    sessions,
    loading,
    openSessions,
    createSession,
    updateSessionStatus,
    linkInsight,
    getSessionsByStatus,
  };
}
