import { isSupabaseUserId, supabase } from './supabaseClient';
import { readSessionsForUser, upsertLocalSession } from './cbmSessionLocalStore';
import { cbmWeeklyReviewSchema } from './ai/wizardSchemas';
import {
  CbmProfile,
  BiasFingerprint,
  CbmSession,
  WeeklyReviewData,
  ExerciseReviewOutput,
  TrialMetrics,
  QuadrantScores,
  Quadrant,
  CbmBankScenario
} from '../types';

export async function getCbmProfile(userId: string): Promise<CbmProfile | null> {
  const { data, error } = await (supabase as any)
    .from('cbm_profiles' as any)
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // No rows found
    console.error('Error fetching CBM profile:', error);
    return null;
  }

  return {
    id: data.id,
    userId: data.user_id,
    biasFingerprint: data.bias_fingerprint as BiasFingerprint,
    currentPhase: data.current_phase,
    sessionCount: data.session_count,
    lastSessionAt: data.last_session_at,
    streak: data.streak,
    seenScenarioIds: data.seen_scenario_ids
  };
}

export async function createCbmProfile(userId: string, fingerprint: BiasFingerprint): Promise<CbmProfile> {
  const { data, error } = await (supabase as any)
    .from('cbm_profiles' as any)
    .insert({
      user_id: userId,
      bias_fingerprint: fingerprint,
      current_phase: 1,
      session_count: 0,
      streak: 0,
      seen_scenario_ids: []
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    userId: data.user_id,
    biasFingerprint: data.bias_fingerprint as BiasFingerprint,
    currentPhase: data.current_phase,
    sessionCount: data.session_count,
    lastSessionAt: data.last_session_at,
    streak: data.streak,
    seenScenarioIds: data.seen_scenario_ids
  };
}

export async function updateCbmProfile(userId: string, updates: Partial<CbmProfile>): Promise<void> {
  const dbUpdates: any = {};
  if (updates.biasFingerprint) dbUpdates.bias_fingerprint = updates.biasFingerprint;
  if (updates.currentPhase !== undefined) dbUpdates.current_phase = updates.currentPhase;
  if (updates.sessionCount !== undefined) dbUpdates.session_count = updates.sessionCount;
  if (updates.lastSessionAt !== undefined) dbUpdates.last_session_at = updates.lastSessionAt;
  if (updates.streak !== undefined) dbUpdates.streak = updates.streak;
  if (updates.seenScenarioIds) dbUpdates.seen_scenario_ids = updates.seenScenarioIds;
  dbUpdates.updated_at = new Date().toISOString();

  const { error } = await (supabase as any)
    .from('cbm_profiles' as any)
    .update(dbUpdates)
    .eq('user_id', userId);

  if (error) throw error;
}

function mapSession(d: any): CbmSession {
  return {
    id: d.id,
    completionId: d.completion_id ?? undefined,
    userId: d.user_id,
    sessionNumber: d.session_number,
    phase: d.phase,
    trials: d.trials as TrialMetrics[],
    accuracyScore: d.accuracy_score,
    quadrantScores: d.quadrant_scores as QuadrantScores,
    reflectionText: d.reflection_text,
    createdAt: d.created_at
  };
}

export async function saveCbmSession(
  userId: string,
  session: Omit<CbmSession, 'id' | 'createdAt'>,
  completionId: string,
): Promise<CbmSession> {
  const localSession: CbmSession = {
    ...session,
    id: `local-${completionId}`,
    completionId,
    createdAt: new Date().toISOString()
  };
  await upsertLocalSession(userId, localSession, completionId);

  if (!isSupabaseUserId(userId)) return localSession;

  const row = {
    user_id: userId,
    completion_id: completionId,
    session_number: session.sessionNumber,
    phase: session.phase,
    trials: session.trials,
    accuracy_score: session.accuracyScore,
    quadrant_scores: session.quadrantScores,
    reflection_text: session.reflectionText || null
  };

  let result: any;
  try {
    result = await (supabase as any)
      .from('cbm_sessions' as any)
      .upsert(row, { onConflict: 'user_id,completion_id', ignoreDuplicates: false })
      .select()
      .single();
  } catch (err: any) {
    if (err?.code !== '42P10') throw err;
    const { data: existing, error: selectError } = await (supabase as any)
      .from('cbm_sessions' as any)
      .select('*')
      .eq('user_id', userId)
      .eq('completion_id', completionId)
      .maybeSingle();
    if (selectError) throw selectError;
    if (existing) {
      const mapped = mapSession(existing);
      await upsertLocalSession(userId, mapped, completionId);
      return mapped;
    }
    result = await (supabase as any)
      .from('cbm_sessions' as any)
      .insert(row)
      .select()
      .single();
  }

  if (result.error) throw result.error;
  const saved = mapSession(result.data);
  await upsertLocalSession(userId, saved, completionId);
  return saved;
}

export async function getRecentSessions(userId: string, limit: number): Promise<CbmSession[]> {
  const local = await readSessionsForUser(userId);
  let cloud: CbmSession[] = [];

  if (isSupabaseUserId(userId)) {
    const { data, error } = await (supabase as any)
      .from('cbm_sessions' as any)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(Math.max(limit, 50));

    if (error) {
      console.error('Error fetching recent CBM sessions:', error);
    } else {
      cloud = data.map(mapSession);
    }
  }

  const merged = new Map<string, CbmSession>();
  for (const session of local) merged.set(session.completionId ?? session.id, session);
  for (const session of cloud) merged.set(session.completionId ?? session.id, session);

  return [...merged.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function reconcileCbmProfile(userId: string): Promise<CbmProfile | null> {
  if (!isSupabaseUserId(userId)) return null;

  const profile = await getCbmProfile(userId);
  if (!profile) return null;

  const { data, error } = await (supabase as any)
    .from('cbm_sessions' as any)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;

  const sessions = (data as any[]).map(mapSession);
  const sessionCount = sessions.length;
  const lastSessionAt = sessions[sessions.length - 1]?.createdAt ?? null;
  const seenScenarioIds = Array.from(new Set(sessions.flatMap(s => s.trials.map(t => t.scenarioId))));
  const dates = Array.from(new Set(sessions.map(s => s.createdAt.slice(0, 10)))).sort().reverse();

  let streak = 0;
  let cursor = dates[0] ? new Date(`${dates[0]}T00:00:00Z`) : null;
  for (const date of dates) {
    if (!cursor || date !== cursor.toISOString().slice(0, 10)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  const reconciled = { ...profile, sessionCount, lastSessionAt, streak, seenScenarioIds };
  const unchanged = profile.sessionCount === sessionCount
    && profile.lastSessionAt === lastSessionAt
    && profile.streak === streak
    && profile.seenScenarioIds.length === seenScenarioIds.length;
  if (unchanged) return profile;

  await updateCbmProfile(userId, { sessionCount, lastSessionAt, streak, seenScenarioIds });
  return reconciled;
}

export async function saveWeeklyReview(userId: string, data: WeeklyReviewData, aiReview: ExerciseReviewOutput, sessionIds: string[]): Promise<void> {
  const { error } = await (supabase as any)
    .from('cbm_weekly_reviews' as any)
    .insert({
      user_id: userId,
      week_number: data.weekNumber,
      sessions_included: sessionIds,
      review_data: data,
      ai_review: aiReview
    });

  if (error) throw error;
}

export async function getLatestWeeklyReview(userId: string): Promise<ExerciseReviewOutput | null> {
  const { data, error } = await (supabase as any)
    .from('cbm_weekly_reviews' as any)
    .select('ai_review')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    console.error('Error fetching latest CBM weekly review:', error);
    return null;
  }

  const parsed = cbmWeeklyReviewSchema.safeParse(data.ai_review);
  return parsed.success ? parsed.data : null;
}

export function computeAccuracyScore(trials: TrialMetrics[]): number {
  if (trials.length === 0) return 0;
  return trials.reduce((sum, t) => {
    if (t.selectedType === 'growth') return sum + 1;
    if (t.selectedType === 'neutral') return sum + 0.5;
    return sum;
  }, 0) / trials.length;
}

export function computeQuadrantScores(trials: TrialMetrics[]): QuadrantScores {
  const scores: QuadrantScores = {
    UL: { flexScore: 0, trialCount: 0 },
    UR: { flexScore: 0, trialCount: 0 },
    LL: { flexScore: 0, trialCount: 0 },
    LR: { flexScore: 0, trialCount: 0 }
  };

  trials.forEach(t => {
    scores[t.quadrant].trialCount += 1;
    if (t.selectedType === 'growth') scores[t.quadrant].flexScore += 1;
    else if (t.selectedType === 'neutral') scores[t.quadrant].flexScore += 0.5;
  });

  // Normalize scores
  (['UL', 'UR', 'LL', 'LR'] as Quadrant[]).forEach(q => {
    if (scores[q].trialCount > 0) {
      scores[q].flexScore = scores[q].flexScore / scores[q].trialCount;
    }
  });

  return scores;
}

export function computeChoiceCounts(sessions: CbmSession[]): { threat: number; neutral: number; growth: number } {
  return sessions.reduce((counts, session) => {
    for (const trial of session.trials) counts[trial.selectedType] += 1;
    return counts;
  }, { threat: 0, neutral: 0, growth: 0 });
}

// Trends are only meaningful with enough sessions to compare two halves.
// A change here describes which options were selected, not a trait or skill.
export function computeReviewTrend(sessions: CbmSession[]): 'up' | 'stable' | 'down' | undefined {
  if (sessions.length < 8) return undefined;
  const midpoint = Math.floor(sessions.length / 2);
  const mean = (slice: CbmSession[]) => slice.reduce((sum, s) => sum + s.accuracyScore, 0) / slice.length;
  const delta = mean(sessions.slice(midpoint)) - mean(sessions.slice(0, midpoint));
  if (delta > 0.05) return 'up';
  if (delta < -0.05) return 'down';
  return 'stable';
}

export function computeQuadrantReviewTrend(sessions: CbmSession[], quadrant: Quadrant): 'up' | 'stable' | 'down' | undefined {
  if (sessions.length < 8) return undefined;
  const midpoint = Math.floor(sessions.length / 2);
  const mean = (slice: CbmSession[]) => slice.reduce((sum, s) => sum + s.quadrantScores[quadrant].flexScore, 0) / slice.length;
  const delta = mean(sessions.slice(midpoint)) - mean(sessions.slice(0, midpoint));
  if (delta > 0.05) return 'up';
  if (delta < -0.05) return 'down';
  return 'stable';
}

export function shouldTriggerWeeklyReview(sessionCount: number): boolean {
  return sessionCount > 0 && sessionCount % 4 === 0;
}

// Descriptive review payload: only what the user actually selected, in neutral
// terms. No trend, mean, quadrant score or "hardest scenario" -- those either
// imply a trait or force the model to invent facts the data does not contain.
export type ExerciseReviewInput = {
  reviewKind: 'four_session_exercise_review';
  sessions: Array<{
    sessionId: string;
    completedAt: string;
    completedScenarioCount: number;
    choiceCounts: { cautious: number; neutral: number; alternative: number };
    optionalReflection?: string;
  }>;
};

export function buildExerciseReviewInput(sessions: CbmSession[]): ExerciseReviewInput {
  return {
    reviewKind: 'four_session_exercise_review',
    sessions: sessions.map(session => {
      const choiceCounts = { cautious: 0, neutral: 0, alternative: 0 };
      for (const trial of session.trials) {
        if (trial.selectedType === 'threat') choiceCounts.cautious += 1;
        else if (trial.selectedType === 'neutral') choiceCounts.neutral += 1;
        else if (trial.selectedType === 'growth') choiceCounts.alternative += 1;
      }
      const reflection = session.reflectionText?.trim();
      return {
        sessionId: session.id,
        completedAt: session.createdAt,
        completedScenarioCount: session.trials.length,
        choiceCounts,
        ...(reflection ? { optionalReflection: session.reflectionText } : {}),
      };
    }),
  };
}

// Heuristic screen for trait/diagnostic claims in generated review text.
// It cannot prove an inference is sound -- see companion section 3.3.
export const REVIEW_OUTPUT_BANNED_PATTERNS: readonly RegExp[] = [
  /\bdiagnos/i,
  /\bdisorder\b/i,
  /\bpersonality\b/i,
  /\byour (?:psychological )?trait\b/i,
  /\byou are (?:a|an)\b/i,
  /\byour (?:psychological )?(?:bias|flexibility|score|results?|personality|profile)\b[^.!?]{0,30}\b(?:reveals?|shows?|indicates?|proves?|means?)\b/i,
  /\bpersistent (?:negative |threat )?bias\b/i,
];

export function isAcceptableReviewOutput(output: ExerciseReviewOutput | null | undefined): output is ExerciseReviewOutput {
  if (!output) return false;
  const texts = [output.summary, output.observation, output.reflectionQuestion]
    .filter((text): text is string => typeof text === 'string');
  if (texts.some(text => text.trim().length === 0)) return false;
  return !texts.some(text => REVIEW_OUTPUT_BANNED_PATTERNS.some(pattern => pattern.test(text)));
}

export function shouldFlagForShadowWork(sessions: CbmSession[], domain: Quadrant): boolean {
  const recentTrials = sessions.slice(-3).flatMap(s => s.trials).filter(t => t.quadrant === domain);
  if (recentTrials.length < 6) return false;
  return (recentTrials.filter(t => t.selectedType === 'threat').length / recentTrials.length) >= 0.7;
}

export function isSessionBlockedToday(lastSessionAt: string | null): boolean {
  if (!lastSessionAt) return false;
  const lastDate = new Date(lastSessionAt);
  const today = new Date();
  return lastDate.getUTCFullYear() === today.getUTCFullYear() &&
         lastDate.getUTCMonth() === today.getUTCMonth() &&
         lastDate.getUTCDate() === today.getUTCDate();
}

export function selectSessionScenarios(
  bank: CbmBankScenario[],
  profile: CbmProfile,
  recentSessionIds: string[][],
): CbmBankScenario[] {
  const recentlyUsed = new Set(recentSessionIds.flat());
  const available = [...bank.filter(s => !recentlyUsed.has(s.id) && s.difficulty === 1)];

  const selected: CbmBankScenario[] = [];
  const QUADRANT_SEQUENCE: Quadrant[] = ['UL', 'LL', 'UR', 'LR'];

  for (let i = 0; i < 14; i++) {
    const quadrant = (i % 5 < 3 && profile.biasFingerprint.highBiasDomains.length > 0)
      ? profile.biasFingerprint.highBiasDomains[i % profile.biasFingerprint.highBiasDomains.length]
      : QUADRANT_SEQUENCE[i % 4];

    const candidates = available.filter(s => s.quadrant === quadrant);
    const pool = candidates.length > 0 ? candidates : available;
    if (pool.length === 0) break;

    const pick = pool[Math.floor(Math.random() * pool.length)];
    selected.push(pick);
    available.splice(available.indexOf(pick), 1);
  }

  return selected;
}
