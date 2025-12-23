import { readPersisted, writePersistedImmediate } from '../lib/auraStorage';
import { BioenergeneticsSession } from '../types.ts';

const STORAGE_KEY = 'bioenergeneticsSessions';

export async function saveBioenergeneticsSession(session: BioenergeneticsSession): Promise<void> {
  try {
    const existing = (readPersisted<BioenergeneticsSession[]>(STORAGE_KEY) || []) as BioenergeneticsSession[];
    existing.push(session);
    // Persist immediately for session saves
    writePersistedImmediate(STORAGE_KEY, existing);
    console.log('Bioenergetics session saved:', session.id);
  } catch (error) {
    console.error('Failed to save bioenergetics session:', error);
    throw new Error('Failed to save session');
  }
}

export function getBioenergeneticsSessionsByUser(userId: string): BioenergeneticsSession[] {
  try {
    const sessions = readPersisted<BioenergeneticsSession[]>(STORAGE_KEY) || [];
    return sessions.filter((s) => s.userId === userId);
  } catch (error) {
    console.error('Failed to get bioenergetics sessions:', error);
    return [];
  }
}

export function getAllBioenergeneticsSessions(): BioenergeneticsSession[] {
  try {
    return readPersisted<BioenergeneticsSession[]>(STORAGE_KEY) || [];
  } catch (error) {
    console.error('Failed to get bioenergetics sessions:', error);
    return [];
  }
}

export function getBioenergeneticsSessionById(id: string): BioenergeneticsSession | null {
  try {
    const sessions = readPersisted<BioenergeneticsSession[]>(STORAGE_KEY) || [];
    return sessions.find((s) => s.id === id) || null;
  } catch (error) {
    console.error('Failed to get bioenergetics session:', error);
    return null;
  }
}

export function deleteBioenergeneticsSession(id: string): void {
  try {
    const sessions = readPersisted<BioenergeneticsSession[]>(STORAGE_KEY) || [];
    const filtered = sessions.filter((s) => s.id !== id);
    writePersistedImmediate(STORAGE_KEY, filtered);
    console.log('Bioenergetics session deleted:', id);
  } catch (error) {
    console.error('Failed to delete bioenergetics session:', error);
  }
}

export function getBioenergeneticsStats(userId: string) {
  const sessions = getBioenergeneticsSessionsByUser(userId);

  if (sessions.length === 0) {
    return {
      totalSessions: 0,
      totalMinutes: 0,
      favoritepractices: [],
      averageSudsReduction: 0
    };
  }

  const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

  const practiceCount: Record<string, number> = {};
  sessions.forEach((s) => {
    const key = s.practiceId || 'unknown';
    practiceCount[key] = (practiceCount[key] || 0) + 1;
  });

  const favoritepractices = Object.entries(practiceCount)
    .sort((a, b) => b[1] - a[1])
    .map((p) => p[0]);

  return {
    totalSessions: sessions.length,
    totalMinutes,
    favoritepractices,
    averageSudsReduction: sessions.reduce((sum, s) => sum + (s.sudsReduction || 0), 0) / sessions.length
  };
}
