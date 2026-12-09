import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CbmSession } from '../../types';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  readLocal: vi.fn(),
  upsertLocal: vi.fn(),
  isSupabaseUserId: vi.fn(),
}));

vi.mock('../supabaseClient', () => ({
  supabase: { from: mocks.from },
  isSupabaseUserId: mocks.isSupabaseUserId,
}));

vi.mock('../cbmSessionLocalStore', () => ({
  readSessionsForUser: mocks.readLocal,
  upsertLocalSession: mocks.upsertLocal,
}));

import { getRecentSessions, reconcileCbmProfile, saveCbmSession } from '../cbmService';

function chain(result: any): any {
  const c: any = {};
  for (const method of ['select', 'eq', 'order', 'limit', 'upsert', 'insert', 'update']) {
    c[method] = vi.fn(() => c);
  }
  c.single = vi.fn().mockResolvedValue(result);
  c.maybeSingle = vi.fn().mockResolvedValue(result);
  c.then = (resolve: any, reject: any) => Promise.resolve(result).then(resolve, reject);
  return c;
}

const USER_ID = '11111111-1111-4111-8111-111111111111';
const COMPLETION_ID = 'completion-C';

function row(id = 'db-session-1', completionId = COMPLETION_ID): any {
  return {
    id,
    completion_id: completionId,
    user_id: USER_ID,
    session_number: 1,
    phase: 1,
    trials: [],
    accuracy_score: 0.5,
    quadrant_scores: {},
    reflection_text: null,
    created_at: '2026-12-09T10:00:00.000Z',
  };
}

function sessionInput() {
  return {
    userId: USER_ID,
    sessionNumber: 1,
    phase: 1 as const,
    trials: [],
    accuracyScore: 0.5,
    quadrantScores: {} as CbmSession['quadrantScores'],
  };
}

describe('CBM session save idempotency', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isSupabaseUserId.mockReturnValue(true);
    mocks.readLocal.mockResolvedValue([]);
    mocks.upsertLocal.mockResolvedValue(true);
  });

  it('converges repeated saves with the same completion id on one authoritative session', async () => {
    const db = chain({ data: row(), error: null });
    mocks.from.mockReturnValue(db);

    const first = await saveCbmSession(USER_ID, sessionInput(), COMPLETION_ID);
    const second = await saveCbmSession(USER_ID, sessionInput(), COMPLETION_ID);

    expect(db.upsert).toHaveBeenCalledTimes(2);
    expect(db.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: USER_ID, completion_id: COMPLETION_ID }),
      expect.objectContaining({ onConflict: 'user_id,completion_id' }),
    );
    expect(first.id).toBe('db-session-1');
    expect(second.id).toBe('db-session-1');
    expect(mocks.upsertLocal).toHaveBeenCalledTimes(4);
    for (const call of mocks.upsertLocal.mock.calls) expect(call[2]).toBe(COMPLETION_ID);
  });

  it('falls back to select-then-insert when the unique index is missing (42P10)', async () => {
    const db = chain({ data: row(), error: null });
    db.upsert.mockImplementation(() => { throw { code: '42P10' }; });
    mocks.from.mockReturnValue(db);

    const saved = await saveCbmSession(USER_ID, sessionInput(), COMPLETION_ID);

    expect(saved.id).toBe('db-session-1');
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.maybeSingle).toHaveBeenCalled();
  });

  it('merges local and cloud sessions by completion id with cloud winning', async () => {
    mocks.readLocal.mockResolvedValue([{ ...row('local-1'), completionId: COMPLETION_ID }]);
    const db = chain({ data: [row('db-session-1')], error: null });
    mocks.from.mockReturnValue(db);

    const sessions = await getRecentSessions(USER_ID, 10);

    expect(sessions).toHaveLength(1);
    expect(sessions[0].id).toBe('db-session-1');
  });

  it('reconciles a stale profile counter from authoritative sessions', async () => {
    const profileDb = chain({
      data: {
        id: 'profile-1', user_id: USER_ID, bias_fingerprint: {}, current_phase: 1,
        session_count: 0, last_session_at: null, streak: 0, seen_scenario_ids: [],
      },
      error: null,
    });
    const sessionsDb = chain({ data: [row()], error: null });
    mocks.from.mockImplementation((table: string) => table === 'cbm_profiles' ? profileDb : sessionsDb);

    const profile = await reconcileCbmProfile(USER_ID);

    expect(profile?.sessionCount).toBe(1);
    expect(profileDb.update).toHaveBeenCalledWith(
      expect.objectContaining({ session_count: 1 }),
    );
  });
});
