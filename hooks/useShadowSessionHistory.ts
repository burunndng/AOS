import { useState, useEffect } from 'react';
import { wizardSessionService } from '../services/wizardSessionService';
import { getWizardSessionTypes, WIZARD_REGISTRY } from '../data/wizardRegistry';

export interface WizardSessionSummary {
  lastPracticed: string | null;  // ISO date string
  sessionCount: number;
}

/** Shadow definitions are derived from the same registry used by routing. */
const SHADOW_WIZARD_DEFINITIONS = WIZARD_REGISTRY.filter((definition) => definition.module === 'shadow');

const LS_KEY = 'aura-shadow-session-history';

/**
 * Fetches per-wizard session counts and last-practiced dates for all shadow wizards.
 * Uses Supabase for authenticated users, localStorage fallback for anonymous.
 */
export function useShadowSessionHistory(userId?: string): Map<string, WizardSessionSummary> {
  const [history, setHistory] = useState<Map<string, WizardSessionSummary>>(new Map());

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const result = new Map<string, WizardSessionSummary>();

      if (userId) {
        // Authenticated: fetch from Supabase
        try {
          const results = await Promise.all(
            SHADOW_WIZARD_DEFINITIONS.map(async (definition) => {
              const sessionsByType = await Promise.all(
                getWizardSessionTypes(definition.id).map((type) =>
                  wizardSessionService.getSessionsByType(userId, type)
                )
              );
              const sessions = new Map(sessionsByType.flat().map((session) => [session.id, session]));
              return {
                wizardId: definition.id,
                sessionCount: sessions.size,
                lastPracticed: sessions.size > 0
                  ? [...sessions.values()].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())[0]?.date || null
                  : null,
              };
            })
          );

          if (cancelled) return;

          for (const r of results) {
            if (r.sessionCount > 0) {
              result.set(r.wizardId, {
                lastPracticed: r.lastPracticed,
                sessionCount: r.sessionCount,
              });
            }
          }
        } catch (err) {
          console.warn('[useShadowSessionHistory] Supabase fetch failed, falling back to localStorage', err);
          loadFromLocalStorage(result);
        }
      } else {
        // Anonymous: localStorage only
        loadFromLocalStorage(result);
      }

      if (!cancelled) setHistory(result);
    }

    load();
    return () => { cancelled = true; };
  }, [userId]);

  return history;
}

function loadFromLocalStorage(result: Map<string, WizardSessionSummary>): void {
  try {
    for (const definition of SHADOW_WIZARD_DEFINITIONS) {
      const historyKeys = [definition.id, ...definition.aliases].map((id) => `aura-${id}-history`);
      for (const key of historyKeys) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const sessions = JSON.parse(raw);
          if (Array.isArray(sessions) && sessions.length > 0) {
            // Newest first (most localStorage arrays are ordered newest-first)
            const newest = sessions[0]?.date || sessions[0]?.created_at || null;
            result.set(definition.id, {
              lastPracticed: newest,
              sessionCount: sessions.length,
            });
            break;
          }
        }
      }
    }
  } catch {
    // Silently fail
  }
}
