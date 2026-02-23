import { useCallback, useEffect, useTransition } from 'react';
import { useStorage as useLocalStorage } from './useStorage';
import * as coreTypes from '../types';
import { practices as corePractices } from '../constants';
import { generateInsightFromSession } from '../services/insightGenerator';
import { syncUserSession } from '../services/ragService';
import { getIntelligentGuidance } from '../services/intelligenceHub';
import { aggregateUserContext } from '../utils/contextAggregator';
import { logPlanDayFeedback, calculatePlanAggregates } from '../utils/planHistoryUtils';
import { wizardSessionService } from '../services/wizardSessionService';
import { useWizardState } from './wizards/useWizardState';
import { useWizardSync } from './wizards/useWizardSync';
import { useWizardHandlers } from './wizards/useWizardHandlers';

export function useWizardSessions(
  userId: string,
  practiceStack: coreTypes.AllPractice[],
  practiceNotes: Record<string, string>,
  completedToday: Record<string, boolean>,
  userProfile: any,
  setIntelligentGuidance: (guidance: any) => void,
  setIntegratedInsights: React.Dispatch<React.SetStateAction<coreTypes.IntegratedInsight[]>>,
  integratedInsights: coreTypes.IntegratedInsight[],
  navigateBack: () => void,
  setActiveTab: (tab: coreTypes.ActiveTab) => void,
  setActiveWizard: (wizard: string | null) => void
) {
  const [isPending, startTransition] = useTransition();

  // --- Helper: Insight Refresh ---
  const generateInsightAndRefreshGuidance = useCallback(async (
    input: Parameters<typeof generateInsightFromSession>[0]
  ): Promise<coreTypes.IntegratedInsight | null> => {
    try {
      const insight = await generateInsightFromSession(input);

      // Refresh guidance in a transition to avoid blocking UI
      startTransition(() => {
        (async () => {
          try {
            const context = aggregateUserContext(
              practiceStack,
              practiceNotes,
              [...integratedInsights, insight],
              completedToday
            );
            const guidance = await getIntelligentGuidance(userId, context, userProfile);
            setIntelligentGuidance(guidance);
          } catch (err) {
            console.warn('[Wizard Integration] Failed to refresh Intelligence Hub:', err);
          }
        })();
      });

      return insight;
    } catch (err: any) {
      // Check if this is a policy skip error
      if (err?.message?.startsWith('POLICY_SKIP')) {
        console.log('[generateInsightAndRefreshGuidance] Insight generation skipped by policy:', err.message);
        return null;
      }
      console.error('[generateInsightAndRefreshGuidance] Error:', err);
      throw err;
    }
  }, [practiceStack, practiceNotes, integratedInsights, completedToday, userProfile, setIntelligentGuidance]);


  const { drafts, history, setters } = useWizardState();

  useWizardSync(userId, history, setters);

  const handlers = useWizardHandlers(
    userId,
    userProfile,
    generateInsightAndRefreshGuidance,
    navigateBack,
    setActiveTab,
    setIntegratedInsights,
    history,
    setters
  );

  return {
    drafts,
    history,
    setters,
    handlers
  };
}
