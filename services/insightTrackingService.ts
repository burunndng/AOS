import { supabase } from './supabaseClient';

export interface InsightTracking {
  id: string;
  userId: string;
  insightId: string;
  status: 'pending' | 'addressed' | 'archived';
  createdAt: string;
  updatedAt: string;
}

const LOCAL_TRACKING_PREFIX = 'aura-insight-tracking:';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getLocalTrackingKey(userId: string): string {
  return `${LOCAL_TRACKING_PREFIX}${userId}`;
}

function getLocalTracking(userId: string): Map<string, InsightTracking> {
  try {
    const raw = localStorage.getItem(getLocalTrackingKey(userId));
    if (!raw) return new Map();

    const records = JSON.parse(raw) as InsightTracking[];
    return new Map(records.map(record => [record.insightId, record]));
  } catch (err) {
    console.error('[insightTracking] Error reading local tracking:', err);
    return new Map();
  }
}

function saveLocalTracking(userId: string, tracking: Map<string, InsightTracking>): void {
  try {
    localStorage.setItem(
      getLocalTrackingKey(userId),
      JSON.stringify(Array.from(tracking.values())),
    );
  } catch (err) {
    console.error('[insightTracking] Error saving local tracking:', err);
  }
}

function setLocalStatus(
  userId: string,
  insightId: string,
  status: InsightTracking['status'],
): void {
  const tracking = getLocalTracking(userId);
  const existing = tracking.get(insightId);
  const now = new Date().toISOString();
  tracking.set(insightId, {
    id: existing?.id || (crypto.randomUUID ? crypto.randomUUID() : `${userId}-${insightId}`),
    userId,
    insightId,
    status,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  });
  saveLocalTracking(userId, tracking);
}

export const insightTrackingService = {
  // Get tracking status for all user insights
  async getTracking(userId: string): Promise<Map<string, InsightTracking>> {
    const localTracking = getLocalTracking(userId);

    // Anonymous/offline sessions use the local cache.
    if (!uuidPattern.test(userId)) {
      return localTracking;
    }
    try {
      const { data, error } = await (supabase as any)
        .from('insight_tracking')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('[insightTracking] Error fetching:', error);
        return localTracking;
      }

      // Return as Map for O(1) lookups: insightId → tracking
      const map = new Map(localTracking);
      (data || []).forEach((row: any) => {
        map.set(row.insight_id, {
          id: row.id,
          userId: row.user_id,
          insightId: row.insight_id,
          status: row.status as any,
          createdAt: row.created_at || '',
          updatedAt: row.updated_at || '',
        });
      });
      saveLocalTracking(userId, map);
      return map;
    } catch (err) {
      console.error('[insightTracking] Unexpected error:', err);
      return localTracking;
    }
  },

  // Mark an insight as addressed
  async markAsAddressed(userId: string, insightId: string): Promise<boolean> {
    setLocalStatus(userId, insightId, 'addressed');
    if (!uuidPattern.test(userId)) return true;
    try {
      const { error } = await (supabase as any)
        .from('insight_tracking')
        .upsert({
          user_id: userId,
          insight_id: insightId,
          status: 'addressed',
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,insight_id',
        });

      if (error) {
        console.error('[insightTracking] Error upserting (addressed):',
          (error as any).message, (error as any).code, error);
        return true;
      }
      return true;
    } catch (err) {
      console.error('[insightTracking] Unexpected error:', err);
      return true;
    }
  },

  // Mark as archived (don't show again)
  async archiveInsight(userId: string, insightId: string): Promise<boolean> {
    setLocalStatus(userId, insightId, 'archived');
    if (!uuidPattern.test(userId)) return true;
    try {
      const { error } = await (supabase as any)
        .from('insight_tracking')
        .upsert({
          user_id: userId,
          insight_id: insightId,
          status: 'archived',
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,insight_id',
        });

      if (error) {
        console.error('[insightTracking] Error archiving:', error);
        return true;
      }
      return true;
    } catch (err) {
      console.error('[insightTracking] Unexpected error:', err);
      return true;
    }
  },
};
