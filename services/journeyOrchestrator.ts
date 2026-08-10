import type { AllPractice, CrisisLevel, IntegratedInsight, ModuleKey } from '../types';
import { practices as corePractices } from '../constants';

/**
 * Journey Orchestrator — pure, deterministic daily action selection.
 *
 * No React, no I/O, no AI. The AI (if ever attached) may explain a decision,
 * never select it. Every function is side-effect free and unit-testable.
 */

export const JOURNEY_WINDOW_DAYS = 7;
export const ADVERSE_LOOKBACK_DAYS = 2;
export const JOURNEY_STATE_VERSION = 1 as const;

export type SafetyMode = 'normal' | 'grounding' | 'rest';
export type ActionSource = 'safety' | 'unresolved-insight' | 'balance' | 'completion' | 'fallback';

export interface JourneyReflection {
  id: string;
  date: string; // ISO date YYYY-MM-DD
  source: string; // e.g. 'tracker' | 'IFS Session'
  note?: string;
  adverse?: boolean; // true → consultable adverse-outcome record
  affect?: number; // post-session affect (1-5) for wizard post-checks
  practiceId?: string;
}

export interface JourneyDecision {
  practiceId: string | null; // null → rest (no practice today)
  practiceName: string;
  module: ModuleKey;
  reason: string; // deterministic explanation
  source: ActionSource;
  safetyMode: SafetyMode;
  score: number;
  timeEstimate?: string;
  date: string; // the day this decision is for
}

export interface JourneyDay {
  date: string;
  decision?: JourneyDecision;
  plan?: JourneyDecision; // next-day plan (continuity hint)
  completedActionId?: string | null;
  reflections: JourneyReflection[];
  adverseCount: number;
}

export interface JourneyState {
  version: typeof JOURNEY_STATE_VERSION;
  days: JourneyDay[]; // sorted desc by date, trimmed to JOURNEY_WINDOW_DAYS
}

export interface JourneyInputs {
  practiceStack: AllPractice[];
  integratedInsights: IntegratedInsight[];
  completionHistory: Record<string, string[]>; // practiceId → ISO dates
  crisisLevel?: CrisisLevel;
  recentAdverseCount?: number; // adverse reflections within ADVERSE_LOOKBACK_DAYS
  capacity?: number; // 1-5 self-reported capacity; low → gentler practice
  yesterdayActionId?: string | null;
  today?: string; // injectable for tests; defaults to real today
}

export const EMPTY_JOURNEY: JourneyState = { version: JOURNEY_STATE_VERSION, days: [] };

export function isoDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

export function isoToday(): string {
  return isoDate(new Date());
}

export function isoAddDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return isoDate(d);
}

export function daysBetween(a: string, b: string): number {
  const aMs = new Date(`${a}T00:00:00Z`).getTime();
  const bMs = new Date(`${b}T00:00:00Z`).getTime();
  return Math.round((aMs - bMs) / 86_400_000);
}

export function withinWindow(dateStr: string, today: string, days: number): boolean {
  const diff = daysBetween(today, dateStr);
  return diff >= 0 && diff < days;
}

export function moduleOfPractice(
  practice: AllPractice,
  stack: AllPractice[]
): ModuleKey {
  if ('isCustom' in practice && practice.isCustom && practice.module) {
    return practice.module;
  }
  for (const key of ['body', 'mind', 'spirit', 'shadow'] as ModuleKey[]) {
    if ((corePractices[key] || []).some((p: AllPractice) => p.id === practice.id)) {
      return key;
    }
  }
  return 'mind';
}

const MODULE_LABEL: Record<ModuleKey, string> = {
  body: 'Body',
  mind: 'Mind',
  shadow: 'Shadow',
  spirit: 'Spirit',
};

// ---------------------------------------------------------------------------
// Safety constraints (hard — evaluated before any scoring)
// ---------------------------------------------------------------------------

export function resolveSafetyMode(inputs: JourneyInputs): {
  mode: SafetyMode;
  reason: string;
  source: ActionSource;
} {
  const crisis = inputs.crisisLevel ?? 'none';
  const adverse = inputs.recentAdverseCount ?? 0;

  if (crisis === 'high' || adverse > 0) {
    return {
      mode: 'rest',
      reason: 'A day of rest and ground. The practice can wait — tending the nervous system comes first.',
      source: 'safety',
    };
  }
  if (crisis === 'concern') {
    return {
      mode: 'grounding',
      reason: 'A gentler turn today. The path favors restoration over depth.',
      source: 'safety',
    };
  }
  return { mode: 'normal', reason: '', source: 'completion' };
}

// ---------------------------------------------------------------------------
// Scoring (deterministic — no randomness, stable tie-breaks)
// ---------------------------------------------------------------------------

interface Candidate {
  practice: AllPractice;
  score: number;
  module: ModuleKey;
  reasons: string[];
  insightPattern?: string;
}

export function scoreCandidates(inputs: JourneyInputs, pool: AllPractice[]): Candidate[] {
  const today = inputs.today ?? isoToday();

  // Unresolved insight → practice map (highest-value signal)
  const insightMap = new Map<string, string>();
  for (const insight of inputs.integratedInsights) {
    if (insight.status !== 'pending') continue;
    const recommendations = [...(insight.suggestedShadowWork || []), ...(insight.suggestedNextSteps || [])];
    for (const rec of recommendations) {
      if (!insightMap.has(rec.practiceId)) {
        insightMap.set(rec.practiceId, insight.detectedPattern || insight.mindToolShortSummary || '');
      }
    }
  }

  // Module completion volume over the last 7 days (for balance signal)
  const moduleCompletions: Record<ModuleKey, number> = { body: 0, mind: 0, spirit: 0, shadow: 0 };
  for (const practice of inputs.practiceStack) {
    const module = moduleOfPractice(practice, inputs.practiceStack);
    const dates = inputs.completionHistory[practice.id] || [];
    moduleCompletions[module] += dates.filter(d => withinWindow(d, today, JOURNEY_WINDOW_DAYS)).length;
  }

  return pool.map(practice => {
    const module = moduleOfPractice(practice, inputs.practiceStack);
    let score = 0;
    const reasons: string[] = [];

    const doneToday = (inputs.completionHistory[practice.id] || []).includes(today);
    if (doneToday) {
      score -= 50;
    } else {
      score += 20;
      reasons.push('completion');
    }

    const pattern = insightMap.get(practice.id);
    if (pattern !== undefined) {
      score += 40;
      reasons.push('insight');
    }

    const moduleScore = Math.max(0, 30 - moduleCompletions[module] * 6);
    score += moduleScore;
    if (moduleScore === 30) reasons.push('balance');

    if (inputs.capacity !== undefined && inputs.capacity <= 2) {
      score += (practice.timePerWeek ?? 60) <= 45 ? 15 : -10;
      reasons.push('capacity');
    }

    if (inputs.yesterdayActionId === practice.id) {
      score -= 25;
    }

    return {
      practice,
      score,
      module,
      reasons,
      insightPattern: pattern,
    };
  });
}

function pickBest(candidates: Candidate[]): Candidate | null {
  if (candidates.length === 0) return null;
  // Stable deterministic sort: score desc, then id asc.
  return [...candidates].sort((a, b) =>
    b.score - a.score || a.practice.id.localeCompare(b.practice.id)
  )[0];
}

export function buildReason(candidate: Candidate, doneToday: boolean, safetyMode: SafetyMode): string {
  if (candidate.insightPattern) {
    const pattern = candidate.insightPattern.length > 60
      ? `${candidate.insightPattern.substring(0, 60)}…`
      : candidate.insightPattern;
    return `Resonates with an unresolved pattern — "${pattern}"`;
  }
  if (candidate.reasons.includes('balance')) {
    return `Balancing ${MODULE_LABEL[candidate.module]} — the least practiced module this week`;
  }
  if (doneToday === false) {
    return `${candidate.practice.name} has not been practiced today`;
  }
  return `${candidate.practice.name} is the first practice on today's path`;
}

export function restDecision(today: string, reason: string): JourneyDecision {
  return {
    practiceId: null,
    practiceName: 'Rest & Ground',
    module: 'body',
    reason,
    source: 'safety',
    safetyMode: 'rest',
    score: -Infinity,
    date: today,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function selectDailyAction(inputs: JourneyInputs): JourneyDecision {
  const today = inputs.today ?? isoToday();
  const safety = resolveSafetyMode(inputs);

  if (safety.mode === 'rest') {
    return restDecision(today, safety.reason);
  }

  const pool = inputs.practiceStack.filter(p => p.hidden !== true);

  if (pool.length === 0) {
    return restDecision(today, 'No practices in your stack yet — add one from the Browse tab to begin today.');
  }

  // Grounding mode: only restorative Body/Spirit practices, gentler emphasis.
  let candidates = scoreCandidates(inputs, pool);
  if (safety.mode === 'grounding') {
    const restorative = candidates.filter(c => c.module === 'body' || c.module === 'spirit');
    if (restorative.length === 0) {
      return restDecision(today, 'Only restorative practices are advised today, and none are in your stack. Rest is the action.');
    }
    candidates = restorative;
  }

  // In grounding mode prefer the gentlest practice unless an insight points elsewhere.
  if (safety.mode === 'grounding') {
    candidates = candidates.map(c => ({
      ...c,
      score: c.score + (c.reasons.includes('insight') ? 10 : (c.practice.timePerWeek ?? 60) <= 30 ? 8 : 0),
    }));
  }

  const best = pickBest(candidates);
  if (!best) {
    return restDecision(today, "Nothing suitable remains on today's path. Rest is the action.");
  }

  const doneToday = (inputs.completionHistory[best.practice.id] || []).includes(today);
  const source: ActionSource = safety.mode === 'grounding'
    ? 'safety'
    : best.insightPattern
      ? 'unresolved-insight'
      : best.reasons.includes('balance')
        ? 'balance'
        : doneToday
          ? 'fallback'
          : 'completion';

  return {
    practiceId: best.practice.id,
    practiceName: best.practice.name,
    module: best.module,
    reason: buildReason(best, doneToday, safety.mode),
    source,
    safetyMode: safety.mode,
    score: best.score,
    timeEstimate: best.practice.timePerWeek !== undefined
      ? `${best.practice.timePerWeek} min/week`
      : undefined,
    date: today,
  };
}

export function buildNextDayPlan(inputs: JourneyInputs): JourneyDecision {
  const today = inputs.today ?? isoToday();
  const tomorrow = isoAddDays(today, 1);
  return selectDailyAction({ ...inputs, today: tomorrow });
}

// ---------------------------------------------------------------------------
// State normalization (corrupt/missing journey state → safe default)
// ---------------------------------------------------------------------------

export function normalizeJourneyState(raw: unknown, today: string = isoToday()): JourneyState {
  if (!raw || typeof raw !== 'object') return EMPTY_JOURNEY;
  const obj = raw as { days?: unknown };
  if (!Array.isArray(obj.days)) return EMPTY_JOURNEY;

  const cutoff = isoAddDays(today, -(JOURNEY_WINDOW_DAYS - 1));
  const isIsoDate = (value: unknown): value is string =>
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

  const days: JourneyDay[] = obj.days
    .filter((d): d is Record<string, unknown> =>
      !!d && typeof d === 'object' && isIsoDate((d as any).date))
    .map(d => {
      const reflections = Array.isArray(d.reflections)
        ? (d.reflections as unknown[]).filter((r): r is JourneyReflection =>
            !!r && typeof r === 'object' && typeof (r as any).id === 'string' && typeof (r as any).date === 'string')
        : [];
      return {
        date: (d as any).date as string,
        decision: (d as any).decision && typeof (d as any).decision === 'object' ? (d as any).decision : undefined,
        plan: (d as any).plan && typeof (d as any).plan === 'object' ? (d as any).plan : undefined,
        completedActionId: typeof (d as any).completedActionId === 'string' ? (d as any).completedActionId : null,
        reflections,
        adverseCount: reflections.filter(r => r.adverse === true).length,
      };
    })
    .filter(d => d.date >= cutoff)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, JOURNEY_WINDOW_DAYS);

  return { version: JOURNEY_STATE_VERSION, days };
}

/**
 * Recomputes derived fields (adverseCount, day ordering/trimming) after edits.
 * Accepts unknown so callers can safely normalize arbitrary persisted input.
 */
export function refreshJourneyState(state: unknown, today: string = isoToday()): JourneyState {
  return normalizeJourneyState(state, today);
}
