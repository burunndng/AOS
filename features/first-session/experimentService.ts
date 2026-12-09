import { readSessionsForUser, upsertSession } from '../../services/wizardSessionLocalStore';
import { EXPERIMENT_TYPE, experimentSchema, type FirstSessionExperiment } from './model';

export type DeviceSaveResult =
  | { ok: true; experiment: FirstSessionExperiment }
  | { ok: false; reason: 'validation' | 'storage' | 'owner_changed'; message: string };

export async function listExperiments(ownerId: string): Promise<{
  experiments: FirstSessionExperiment[];
  unreadableCount: number;
}> {
  if (!ownerId) return { experiments: [], unreadableCount: 0 };
  const rows = await readSessionsForUser(ownerId, { throwOnError: true });
  const experiments: FirstSessionExperiment[] = [];
  let unreadableCount = 0;
  for (const row of rows) {
    if (!row || row.type !== EXPERIMENT_TYPE) continue;
    const result = experimentSchema.safeParse(row.content);
    if (!result.success || row.user_id !== ownerId || result.data.ownerId !== ownerId || row.session_id !== result.data.id) {
      unreadableCount++;
      continue;
    }
    experiments.push(result.data);
  }
  experiments.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return { experiments, unreadableCount };
}

export async function saveExperiment(ownerId: string, experiment: FirstSessionExperiment): Promise<DeviceSaveResult> {
  if (!ownerId || ownerId !== experiment.ownerId) {
    return { ok: false, reason: 'owner_changed', message: 'Your account changed. Reopen the exercise for your current account.' };
  }
  const result = experimentSchema.safeParse(experiment);
  if (!result.success) {
    return { ok: false, reason: 'validation', message: 'Add a situation and prediction, and keep each answer within 2,000 characters.' };
  }
  const saved = await upsertSession({
    user_id: ownerId,
    session_id: result.data.id,
    type: EXPERIMENT_TYPE,
    content: result.data,
    created_at: result.data.createdAt,
    completed_at: result.data.updatedAt,
  });
  return saved
    ? { ok: true, experiment: result.data }
    : { ok: false, reason: 'storage', message: "We couldn't save this experiment. Your answers are still on this screen; try again." };
}
