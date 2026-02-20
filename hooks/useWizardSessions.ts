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

  // --- Draft Sessions ---

  const [draft321, setDraft321] = useLocalStorage<Partial<coreTypes.ThreeTwoOneSession> | null>('draft321', null);
  const [draftIFS, setDraftIFS] = useLocalStorage<coreTypes.IFSSession | null>('draftIFS', null);
  const [draftBias, setDraftBias] = useLocalStorage<coreTypes.BiasDetectiveSession | null>('draftBias', null);
  const [draftBiasFinder, setDraftBiasFinder] = useLocalStorage<coreTypes.BiasFinderSession | null>('draftBiasFinder', null);
  const [draftSO, setDraftSO] = useLocalStorage<coreTypes.SubjectObjectSession | null>('draftSO', null);
  const [draftPS, setDraftPS] = useLocalStorage<coreTypes.PerspectiveShifterSession | null>('draftPS', null);
  const [draftPM, setDraftPM] = useLocalStorage<coreTypes.PolarityMapDraft | null>('draftPM', null);
  const [draftKegan, setDraftKegan] = useLocalStorage<coreTypes.KeganAssessmentSession | null>('draftKegan', null);
  const [draftRelational, setDraftRelational] = useLocalStorage<coreTypes.RelationalPatternSession | null>('draftRelational', null);
  const [draftAttachment, setDraftAttachment] = useLocalStorage<coreTypes.AttachmentAssessmentSession | null>('draftAttachment', null);
  const [draftRoleAlignment, setDraftRoleAlignment] = useLocalStorage<coreTypes.RoleAlignmentSession | null>('draftRoleAlignment', null);
  const [draftBigMind, setDraftBigMind] = useLocalStorage<Partial<coreTypes.BigMindSession> | null>('draftBigMind', null);
  const [draftMemoryRecon, setDraftMemoryRecon] = useLocalStorage<coreTypes.MemoryReconsolidationDraft | null>('memoryReconDraft', null);
  const [draftEightZones, setDraftEightZones] = useLocalStorage<coreTypes.EightZonesDraft | null>('draftEightZones', null);
  const [draftSchemaSession, setDraftSchemaSession] = useLocalStorage<coreTypes.SchemaSession | null>('draftSchemaSession', null);
  const [_draftAdaptiveCycle, setDraftAdaptiveCycle] = useLocalStorage<coreTypes.AdaptiveCycleSession | null>('draftAdaptiveCycle', null);
  const [draftBioenergetics, setDraftBioenergetics] = useLocalStorage<coreTypes.BioenergeneticsSession | null>('draftBioenergetics', null);
  const [draftMeditation, setDraftMeditation] = useLocalStorage<any | null>('draftMeditation', null);
  const [draftDecision, setDraftDecision] = useLocalStorage<coreTypes.DecisionSession | null>('draftDecision', null);
  const [draftExaminingCoreBelief, setDraftExaminingCoreBelief] = useLocalStorage<coreTypes.ExaminingCoreBeliefSession | null>('draftExaminingCoreBelief', null);
  const [draftPsychedelicJourney, setDraftPsychedelicJourney] = useLocalStorage<Partial<coreTypes.PsychedelicJourneySession> | null>('draftPsychedelicJourney', null);
  const [draftCoherenceAudit, setDraftCoherenceAudit] = useLocalStorage<coreTypes.CoherenceAuditSession | null>('draftCoherenceAudit', null);

  // --- Session History ---
  const [history321, setHistory321] = useLocalStorage<coreTypes.ThreeTwoOneSession[]>('history321', []);
  const [historyIFS, setHistoryIFS] = useLocalStorage<coreTypes.IFSSession[]>('historyIFS', []);
  const [historyBias, setHistoryBias] = useLocalStorage<coreTypes.BiasDetectiveSession[]>('historyBias', []);
  const [historyBiasFinder, setHistoryBiasFinder] = useLocalStorage<coreTypes.BiasFinderSession[]>('historyBiasFinder', []);
  const [historySO, setHistorySO] = useLocalStorage<coreTypes.SubjectObjectSession[]>('historySO', []);
  const [historyPS, setHistoryPS] = useLocalStorage<coreTypes.PerspectiveShifterSession[]>('historyPS', []);
  const [historyPM, setHistoryPM] = useLocalStorage<coreTypes.PolarityMap[]>('historyPM', []);
  const [historyKegan, setHistoryKegan] = useLocalStorage<coreTypes.KeganAssessmentSession[]>('historyKegan', []);
  const [historyRelational, setHistoryRelational] = useLocalStorage<coreTypes.RelationalPatternSession[]>('historyRelational', []);
  const [historyRoleAlignment, setHistoryRoleAlignment] = useLocalStorage<coreTypes.RoleAlignmentSession[]>('historyRoleAlignment', []);
  const [historyJhana, setHistoryJhana] = useLocalStorage<coreTypes.JhanaSession[]>('historyJhana', []);
  const [memoryReconHistory, setMemoryReconHistory] = useLocalStorage<coreTypes.MemoryReconsolidationSession[]>('memoryReconHistory', []);
  const [eightZonesHistory, setEightZonesHistory] = useLocalStorage<coreTypes.EightZonesSession[]>('eightZonesHistory', []);
  const [adaptiveCycleHistory, setAdaptiveCycleHistory] = useLocalStorage<coreTypes.AdaptiveCycleSession[]>('adaptiveCycleHistory', []);
  const [somaticPracticeHistory, setSomaticPracticeHistory] = useLocalStorage<coreTypes.SomaticPracticeSession[]>('somaticPracticeHistory', []);
  const [historyAttachment, setHistoryAttachment] = useLocalStorage<coreTypes.AttachmentAssessmentSession[]>('historyAttachment', []);
  const [historyBigMind, setHistoryBigMind] = useLocalStorage<coreTypes.BigMindSession[]>('historyBigMind', []);
  const [shadowSessionHistory, setShadowSessionHistory] = useLocalStorage<coreTypes.ShadowSessionResult[]>('shadowSessions', []);
  const [integralBodyPlans, setIntegralBodyPlans] = useLocalStorage<coreTypes.IntegralBodyPlan[]>('integralBodyPlans', []);
  const [workoutPrograms, setWorkoutPrograms] = useLocalStorage<coreTypes.WorkoutProgram[]>('workoutPrograms', []);
  const [schemaDetectiveSessions, setSchemaDetectiveSessions] = useLocalStorage<coreTypes.SchemaSession[]>('schemaDetectiveSessions', []);
  const [partsLibrary, setPartsLibrary] = useLocalStorage<coreTypes.IFSPart[]>('partsLibrary', []);
  const [integralBodyPlanHistory, setIntegralBodyPlanHistory] = useLocalStorage<coreTypes.PlanHistoryEntry[]>('integralBodyPlanHistory', []);
  const [planProgressByDay, setPlanProgressByDay] = useLocalStorage<coreTypes.PlanProgressByDay>('planProgressByDay', {});
  const [bioenergeneticsHistory, setBioenergeneticsHistory] = useLocalStorage<coreTypes.BioenergeneticsSession[]>('bioenergeneticsHistory', []);
  const [meditationWizardHistory, setMeditationWizardHistory] = useLocalStorage<any[]>('meditationWizardHistory', []);
  const [immunityToChangeHistory, setImmunityToChangeHistory] = useLocalStorage<any[]>('aura-immunity-to-change-sessions', []);
  const [contextAIHistory, setContextAIHistory] = useLocalStorage<any[]>('aura-context-ai-sessions', []);
  const [decisionWizardHistory, setDecisionWizardHistory] = useLocalStorage<coreTypes.DecisionSession[]>('decisionWizardHistory', []);
  const [examiningCoreBeliefHistory, setExaminingCoreBeliefHistory] = useLocalStorage<coreTypes.ExaminingCoreBeliefSession[]>('examiningCoreBeliefHistory', []);
  const [psychedelicJourneyHistory, setPsychedelicJourneyHistory] = useLocalStorage<coreTypes.PsychedelicJourneySession[]>('psychedelicJourneyHistory', []);

  // --- Initial Sync from Supabase ---
  useEffect(() => {
    if (!userId) return;

    const loadHistoryFromSupabase = async () => {
      console.log('[useWizardSessions] Syncing history from Supabase for user:', userId);
      
      const typeMap: Record<string, [any[], (val: any) => void, string]> = {
        'three_two_one': [history321, setHistory321, 'history321'],
        'ifs_session': [historyIFS, setHistoryIFS, 'historyIFS'],
        'bias_detective': [historyBias, setHistoryBias, 'historyBias'],
        'bias_finder': [historyBiasFinder, setHistoryBiasFinder, 'historyBiasFinder'],
        'subject_object_explorer': [historySO, setHistorySO, 'historySO'],
        'perspective_shifter': [historyPS, setHistoryPS, 'historyPS'],
        'polarity_mapper': [historyPM, setHistoryPM, 'historyPM'],
        'kegan_assessment': [historyKegan, setHistoryKegan, 'historyKegan'],
        'relational_pattern': [historyRelational, setHistoryRelational, 'historyRelational'],
        'role_alignment': [historyRoleAlignment, setHistoryRoleAlignment, 'historyRoleAlignment'],
        'memory_reconsolidation': [memoryReconHistory, setMemoryReconHistory, 'memoryReconHistory'],
        'eight_zones': [eightZonesHistory, setEightZonesHistory, 'eightZonesHistory'],
        'adaptive_cycle': [adaptiveCycleHistory, setAdaptiveCycleHistory, 'adaptiveCycleHistory'],
        'somatic_practice': [somaticPracticeHistory, setSomaticPracticeHistory, 'somaticPracticeHistory'],
        'attachment_assessment': [historyAttachment, setHistoryAttachment, 'historyAttachment'],
        'big_mind_process': [historyBigMind, setHistoryBigMind, 'historyBigMind'],
        'shadow_journaling': [shadowSessionHistory, setShadowSessionHistory, 'shadowSessionHistory'],
        'integral_body_plan': [integralBodyPlans, setIntegralBodyPlans, 'integralBodyPlans'],
        'workout_program': [workoutPrograms, setWorkoutPrograms, 'workoutPrograms'],
        'schema_detective': [schemaDetectiveSessions, setSchemaDetectiveSessions, 'schemaDetectiveSessions'],
        'bioenergetics': [bioenergeneticsHistory, setBioenergeneticsHistory, 'bioenergeneticsHistory'],
        'meditation_finder': [meditationWizardHistory, setMeditationWizardHistory, 'meditationWizardHistory'],
        'immunity_to_change': [immunityToChangeHistory, setImmunityToChangeHistory, 'immunityToChangeHistory'],
        'context_ai_root_cause': [contextAIHistory, setContextAIHistory, 'contextAIHistory'],
        'decision_wizard': [decisionWizardHistory, setDecisionWizardHistory, 'decisionWizardHistory'],
        'psychedelic_journey': [psychedelicJourneyHistory, setPsychedelicJourneyHistory, 'psychedelicJourneyHistory'],
      };

      for (const [dbType, [localHistory, setter, name]] of Object.entries(typeMap)) {
        try {
          const dbSessions = await wizardSessionService.getSessionsByType(userId, dbType);
          if (dbSessions && dbSessions.length > 0) {
            // Simple merge: DB is source of truth for history
            setter(dbSessions);
            
            // Initial migration: If local has sessions NOT in DB, upload them
            const dbIds = new Set(dbSessions.map(s => s.id));
            const unsynced = localHistory.filter(s => !dbIds.has(s.id));
            
            if (unsynced.length > 0) {
              console.log(`[useWizardSessions] Migrating ${unsynced.length} ${name} sessions to Supabase`);
              for (const session of unsynced) {
                await wizardSessionService.saveSession({
                  user_id: userId,
                  session_id: session.id || `migrated-${Date.now()}`,
                  type: dbType,
                  content: session,
                  created_at: session.date || new Date().toISOString()
                });
              }
            }
          } else if (localHistory.length > 0) {
            // DB empty but local has data -> upload all
            console.log(`[useWizardSessions] Initial migration of ${localHistory.length} ${name} sessions to Supabase`);
            for (const session of localHistory) {
              await wizardSessionService.saveSession({
                user_id: userId,
                session_id: session.id || `migrated-${Date.now()}`,
                type: dbType,
                content: session,
                created_at: session.date || new Date().toISOString()
              });
            }
          }
        } catch (err) {
          console.warn(`[useWizardSessions] Failed to sync ${dbType}:`, err);
        }
      }
    };

    loadHistoryFromSupabase();
  }, [userId]);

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

  // --- Session Handlers ---
  const handleSaveBiasSession = useCallback(async (session: coreTypes.BiasDetectiveSession) => {
    setHistoryBias(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftBias(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'bias_detective',
        content: session,
        created_at: session.date
      });
    }

    const report = `# Bias Detective: ${session.decisionText}\n- Diagnosis: ${session.diagnosis}\n- Takeaway: ${session.oneThingToRemember}`;
    const summary = `Identified bias in decision: ${session.decisionText}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Bias Detective',
        sessionId: session.id,
        sessionName: 'Bias Detective Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Bias Detective] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryBias, setDraftBias, setIntegratedInsights]);

  const handleSaveBiasFinderSession = useCallback(async (session: coreTypes.BiasFinderSession) => {
    setHistoryBiasFinder(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftBiasFinder(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'bias_finder',
        content: session,
        created_at: session.date
      });
    }

    const biasesSummary = session.hypotheses.filter(h => h.confidence).map(h => `${h.biasName} (${h.confidence}%)`).join(', ');
    const report = `# Bias Finder: ${session.targetDecision}\n- Biases Identified: ${biasesSummary}\n- Recommendations: ${session.diagnosticReport?.recommendations.join('; ') || 'N/A'}`;
    const summary = `Found ${session.hypotheses.filter(h => h.confidence).length} biases in decision`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Bias Finder',
        sessionId: session.id,
        sessionName: 'Bias Finder Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Bias Finder] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryBiasFinder, setDraftBiasFinder, setIntegratedInsights]);

  const handleSaveSOSession = useCallback(async (session: coreTypes.SubjectObjectSession) => {
    setHistorySO(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftSO(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'subject_object_explorer',
        content: session,
        created_at: session.date
      });
    }

    const report = `# S-O Explorer: ${session.pattern}\n- Subject to: ${session.subjectToStatement}\n- Insight: ${session.integrationShift}`;
    const summary = `Pattern identified: ${session.pattern}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Subject-Object Explorer',
        sessionId: session.id,
        sessionName: 'Subject-Object Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Subject-Object Explorer] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistorySO, setDraftSO, setIntegratedInsights]);

  const handleSavePSSession = useCallback(async (session: coreTypes.PerspectiveShifterSession) => {
    setHistoryPS(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftPS(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'perspective_shifter',
        content: session,
        created_at: session.date
      });
    }

    const report = `# P-S Shifter: ${session.stuckSituation}\n- Synthesis: ${session.synthesis}\n- Action Plan: ${session.realityCheckRefinement}`;
    const summary = `Shifted perspective on: ${session.stuckSituation}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Perspective-Shifter',
        sessionId: session.id,
        sessionName: 'Perspective-Shifter Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Perspective-Shifter] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryPS, setDraftPS, setIntegratedInsights]);

  const handleSavePMSession = useCallback(async (map: coreTypes.PolarityMap) => {
    setHistoryPM(prev => [...prev.filter(m => m.id !== map.id), map]);
    setDraftPM(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: map.id,
        type: 'polarity_mapper',
        content: map,
        created_at: map.date
      });
    }

    const report = `# Polarity Map: ${map.dilemma}\n- Pole A: ${map.poleA_name}\n- Pole B: ${map.poleB_name}`;
    const summary = `Mapped dilemma: ${map.dilemma}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Polarity Mapper',
        sessionId: map.id,
        sessionName: 'Polarity Mapper Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Polarity Mapper] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryPM, setDraftPM, setIntegratedInsights]);

  const handleSaveKeganSession = useCallback(async (session: coreTypes.KeganAssessmentSession) => {
    setHistoryKegan(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftKegan(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'kegan_assessment',
        content: session,
        created_at: session.date
      });
    }

    const report = `# Kegan Assessment\n- Stage: ${session.overallInterpretation?.centerOfGravity || 'Pending'}\n- Key Insights: ${JSON.stringify(session.responses).substring(0, 200)}`;
    const summary = `Development stage assessed: ${session.overallInterpretation?.centerOfGravity || 'Assessment completed'}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Kegan Assessment',
        sessionId: session.id,
        sessionName: 'Kegan Assessment Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Kegan Assessment] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryKegan, setDraftKegan, setIntegratedInsights]);

  const handleSaveAttachmentAssessment = useCallback(async (session: coreTypes.AttachmentAssessmentSession) => {
    setHistoryAttachment(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftAttachment(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'attachment_assessment',
        content: session,
        created_at: session.date
      });
    }

    const report = `# Attachment Assessment\n- Style: ${session.style}\n- Anxiety Score: ${session.scores.anxiety}\n- Avoidance Score: ${session.scores.avoidance}\n- Assessment Notes: ${session.notes || session.description}`;
    const summary = `Attachment style assessed: ${session.style} (anxiety: ${session.scores.anxiety}, avoidance: ${session.scores.avoidance})`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Attachment Assessment',
        sessionId: session.id,
        sessionName: 'Attachment Assessment Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Attachment Assessment] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryAttachment, setDraftAttachment, setIntegratedInsights]);

  const handleSaveRelationalSession = useCallback(async (session: coreTypes.RelationalPatternSession) => {
    setHistoryRelational(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftRelational(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'relational_pattern',
        content: session,
        created_at: session.date
      });
    }

    const report = `# Relational Pattern\n- Context: ${session.conversation.slice(-3).map(m => m.text).join(' ')}`;
    const summary = `Relational pattern explored through dialogue`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Relational Pattern',
        sessionId: session.id,
        sessionName: 'Relational Pattern Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Relational Pattern] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryRelational, setDraftRelational, setIntegratedInsights]);

  const handleSaveRoleAlignmentSession = useCallback(async (session: coreTypes.RoleAlignmentSession) => {
    setHistoryRoleAlignment(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftRoleAlignment(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'role_alignment',
        content: session,
        created_at: session.date
      });
    }

    const avgScore = session.roles.filter(r => r.name.trim()).reduce((sum, r) => sum + r.valueScore, 0) / Math.max(1, session.roles.filter(r => r.name.trim()).length);
    const report = `# Role Alignment\n- Roles: ${session.roles.length}\n- Avg Score: ${avgScore.toFixed(1)}`;
    const summary = `Assessed role alignment across ${session.roles.filter(r => r.name.trim()).length} life roles`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Role Alignment',
        sessionId: session.id,
        sessionName: 'Role Alignment Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Role Alignment] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryRoleAlignment, setDraftRoleAlignment, setIntegratedInsights]);

  const handleSaveJhanaSession = useCallback(async (session: coreTypes.JhanaSession) => {
    setHistoryJhana(prev => [...prev.filter(s => s.id !== session.id), session]);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'jhana_tracker',
        content: session,
        created_at: session.date
      });
    }

    const report = `# Jhana Guide: ${session.practice}\n- Jhana Level: ${session.jhanaLevel}`;
    const summary = `Meditated on ${session.practice}, reached ${session.jhanaLevel} jhana`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Jhana Guide',
        sessionId: session.id,
        sessionName: 'Jhana Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Jhana Guide] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryJhana, setIntegratedInsights]);

  const handleSave321Session = useCallback(async (session: coreTypes.ThreeTwoOneSession) => {
    setHistory321(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraft321(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'three_two_one',
        content: session,
        created_at: session.date
      });
    }

    const report = `# 3-2-1 Reflection: ${session.trigger}`;
    const summary = `Reflected on trigger: ${session.trigger}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: '3-2-1 Reflection',
        sessionId: session.id,
        sessionName: '3-2-1 Reflection Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[3-2-1 Reflection] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistory321, setDraft321, setIntegratedInsights]);

  const handleSaveIFSSession = useCallback(async (session: coreTypes.IFSSession) => {
    setHistoryIFS(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftIFS(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'ifs_session',
        content: session,
        created_at: session.date
      });
    }

    if (session.partId && session.partName) {
      setPartsLibrary(prev => {
        const existing = prev.find(p => p.id === session.partId);
        if (existing) return prev.map(p => p.id === session.partId ? { ...p, lastSessionDate: session.date } : p);
        return [...prev, { id: session.partId!, name: session.partName!, role: 'Unknown', fears: '', positiveIntent: '', lastSessionDate: session.date }];
      });
    }

    // Build rich report from session data
    const transcriptSummary = session.transcript.slice(-10).map(t => `${t.role}: ${t.text.substring(0, 200)}`).join('\n');
    const partDetails = session.partRole || session.partFears || session.partPositiveIntent
      ? `\n## Part Profile
- Role: ${session.partRole || 'Not identified'}
- Fears: ${session.partFears || 'Not explored'}
- Positive Intent: ${session.partPositiveIntent || 'Not uncovered'}`
      : '';
    const aiSummarySection = session.summary ? `\n## AI Session Summary\n${session.summary}` : '';
    const indicationsSection = session.aiIndications?.length ? `\n## Key Indications\n${session.aiIndications.map(i => `- ${i}`).join('\n')}` : '';

    const report = `# IFS Session: ${session.partName || 'Unnamed Part'}
## Phase Reached: ${session.currentPhase}${partDetails}

## Recent Dialogue (last 10 exchanges)
${transcriptSummary || 'No dialogue recorded'}${aiSummarySection}${indicationsSection}

## Integration Note
${session.integrationNote || 'No integration note recorded'}`;

    const summary = `IFS session with "${session.partName}" - explored ${session.partRole || 'unknown role'}, phase: ${session.currentPhase}`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'IFS Session',
        sessionId: session.id,
        sessionName: 'IFS Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[IFS Session] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryIFS, setDraftIFS, setPartsLibrary, setIntegratedInsights]);

  const handleSaveSomaticPractice = useCallback(async (session: coreTypes.SomaticPracticeSession) => {
    setSomaticPracticeHistory(prev => [...prev.filter(s => s.id !== session.id), session]);

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'somatic_practice',
        content: session,
        created_at: session.date
      });
    }

    // Enhanced report with somatic findings (cross-modal validation)
    let report = `# Somatic Practice: ${session.title}
## Intention
${session.intention}

## Practice Type
${session.practiceType}

## Duration
${session.duration} minutes

## Focus Area
${session.focusArea || 'Not specified'}`;

    // Include somatic findings if available
    if (session.somaticFindings) {
      if (session.somaticFindings.bodyLocations?.length) {
        report += `\n\n## Body Locations Engaged\n${session.somaticFindings.bodyLocations.map((l, i) => `${i + 1}. ${l}`).join('\n')}`;
      }
      if (session.somaticFindings.sensationQualities?.length) {
        report += `\n\n## Sensation Qualities Experienced\n${session.somaticFindings.sensationQualities.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
      }
      if (session.somaticFindings.emotionalTone?.length) {
        report += `\n\n## Associated Emotions\n${session.somaticFindings.emotionalTone.map((e, i) => `${i + 1}. ${e}`).join('\n')}`;
      }
      if (session.somaticFindings.blockTypes?.length) {
        report += `\n\n## Blocks Detected\n${session.somaticFindings.blockTypes.map((b, i) => `${i + 1}. ${b}`).join('\n')}`;
      }
      if (session.somaticFindings.discoveries?.length) {
        report += `\n\n## Key Discoveries\n${session.somaticFindings.discoveries.map((d, i) => `${i + 1}. ${d}`).join('\n')}`;
      }
    }

    const summary = `Somatic practice "${session.title}" - Focus: ${session.focusArea || 'whole body'}${session.somaticFindings?.discoveries?.length ? ` | Key findings: ${session.somaticFindings.discoveries.slice(0, 2).join('; ')}` : ''}`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Somatic Practice',
        sessionId: session.id,
        sessionName: session.title,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Somatic Generator] Failed to generate insight:', err);
    }
    alert(`Practice "${session.title}" saved!`);
    setActiveTab('library');
  }, [userId, userProfile, generateInsightAndRefreshGuidance, setActiveTab, setSomaticPracticeHistory, setIntegratedInsights]);

  const handleSaveIntegralBodyPlan = useCallback(async (plan: coreTypes.IntegralBodyPlan) => {
    setIntegralBodyPlans(prev => [...prev.filter(p => p.id !== plan.id), plan]);

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: plan.id,
        type: 'integral_body_plan',
        content: plan,
        created_at: plan.date
      });
    }

    setIntegralBodyPlanHistory(prev => {
      const existingEntry = prev.find(entry => entry.planId === plan.id);
      if (existingEntry) return prev;
      return [...prev, { planId: plan.id, planDate: plan.date, weekStartDate: plan.weekStartDate, goalStatement: plan.goalStatement, startedAt: new Date().toISOString(), status: 'active', dailyFeedback: [] }];
    });
    setPlanProgressByDay(prev => ({ ...prev, [plan.id]: prev[plan.id] || {} }));
    const report = `# Integral Body Plan: ${plan.goalStatement}`;
    const summary = `Created embodied development plan`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Integral Body Plan',
        sessionId: plan.id,
        sessionName: plan.goalStatement,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Integral Body Architect] Failed to generate insight:', err);
    }
    alert(`Your Integral Week has been saved!`);
  }, [userId, userProfile, generateInsightAndRefreshGuidance, setIntegralBodyPlans, setIntegralBodyPlanHistory, setPlanProgressByDay, setIntegratedInsights]);

  const handleSaveBigMindSession = useCallback(async (session: coreTypes.BigMindSession) => {
    setHistoryBigMind(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftBigMind(null);
    navigateBack();

    // Build rich report from session data
    const voicesExplored = session.voices.map(v => v.name).join(', ') || 'No voices identified';
    const dialogueSummary = session.messages.slice(-15).map(m =>
      `${m.role === 'user' ? (m.voiceName || 'User') : 'Witness'}: ${m.text.substring(0, 250)}`
    ).join('\n');

    const witnessPerspectiveSection = session.summary?.witnessPerspective
      ? `\n## Witness Perspective\n${session.summary.witnessPerspective}`
      : '';
    const commitmentsSection = session.summary?.integrationCommitments?.length
      ? `\n## Integration Commitments\n${session.summary.integrationCommitments.map(c => `- ${c}`).join('\n')}`
      : '';
    const recommendationsSection = session.summary?.recommendedPractices?.length
      ? `\n## Recommended Practices\n${session.summary.recommendedPractices.map(p => `- ${p.practiceName}: ${p.rationale}`).join('\n')}`
      : '';

    const report = `# Big Mind Process Session
## Stage Reached: ${session.currentStage}
## Voices Explored: ${voicesExplored}

## Dialogue (last 15 exchanges)
${dialogueSummary || 'No dialogue recorded'}${witnessPerspectiveSection}${commitmentsSection}${recommendationsSection}`;

    const primaryVoices = session.summary?.primaryVoices?.join(', ') || voicesExplored;
    const summary = `Big Mind session exploring voices: ${primaryVoices} - reached ${session.currentStage} stage`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Big Mind Process',
        sessionId: session.id,
        sessionName: 'Big Mind Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Big Mind Process] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setHistoryBigMind, setDraftBigMind, setIntegratedInsights]);

  const handleSaveEightZonesSession = useCallback(async (session: coreTypes.EightZonesSession) => {
    setEightZonesHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftEightZones(null);
    navigateBack();
    const report = `# Eight Zones Analysis`;
    const summary = `Analyzed 8 zones of consciousness`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Eight Zones',
        sessionId: session.id,
        sessionName: session.focalQuestion,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('Failed to generate insight for Eight Zones session:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setEightZonesHistory, setDraftEightZones, setIntegratedInsights]);

  const handleSaveAdaptiveCycleSession = useCallback(async (session: coreTypes.AdaptiveCycleSession) => {
    setAdaptiveCycleHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftAdaptiveCycle(null);
    navigateBack();
    const report = `# Adaptive Cycle Map`;
    const summary = `Mapped system to adaptive cycle`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Adaptive Cycle Lens',
        sessionId: session.id,
        sessionName: session.systemToAnalyze,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Adaptive Cycle] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setAdaptiveCycleHistory, setDraftAdaptiveCycle, setIntegratedInsights]);

  const handleSaveWorkoutProgram = useCallback(async (program: coreTypes.WorkoutProgram) => {
    setWorkoutPrograms(prev => [...prev.filter(p => p.id !== program.id), program]);
    navigateBack();
    const report = `# Workout Program: ${program.title}`;
    const summary = `Created personalized workout program`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Workout Program',
        sessionId: program.id,
        sessionName: program.title,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Dynamic Workout Architect] Failed to generate insight:', err);
    }
    alert(`Your personalized workout program has been saved!`);
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setWorkoutPrograms, setIntegratedInsights]);

  const handleSaveMemoryReconSession = useCallback(async (session: coreTypes.MemoryReconsolidationSession) => {
    setMemoryReconHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftMemoryRecon(null);
    navigateBack();
    const report = `# Memory Reconsolidation`;
    const summary = `Reconsolidated belief`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Memory Reconsolidation',
        sessionId: session.id,
        sessionName: 'Memory Reconsolidation Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Memory Reconsolidation] Failed to generate insight:', err);
    }
    alert('Memory Reconsolidation session saved!');
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setMemoryReconHistory, setDraftMemoryRecon, setIntegratedInsights]);

  const handleSaveShadowSession = useCallback(async (session: coreTypes.ShadowSessionResult) => {
    setShadowSessionHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    navigateBack();
    const report = `# Shadow Journaling: ${session.exerciseName}`;
    const summary = `Completed ${session.exerciseName}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Shadow Journaling',
        sessionId: session.id,
        sessionName: session.exerciseName,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Shadow Journaling] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setShadowSessionHistory, setIntegratedInsights]);

  const handleSaveSchemaSession = useCallback(async (session: coreTypes.SchemaSession) => {
    setSchemaDetectiveSessions(prev => [...prev.filter(s => s.sessionId !== session.sessionId), session]);
    setDraftSchemaSession(null);
    navigateBack();
    const report = `# Schema Detective Session`;
    const summary = `Completed schema tests`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Schema Detective',
        sessionId: session.sessionId,
        sessionName: 'Schema Therapy Assessment',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Schema Detective] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setSchemaDetectiveSessions, setDraftSchemaSession, setIntegratedInsights]);

  const handleSaveBioenergetics = useCallback(async (session: coreTypes.BioenergeneticsSession) => {
    setBioenergeneticsHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftBioenergetics(null);
    navigateBack();
    const report = `# Bioenergetic Practice Session\n- Exercise: ${session.practiceName || 'Custom Exercise'}\n- Duration: ${session.durationMinutes || 'Not specified'}`;
    const summary = `Completed bioenergetic practice: ${session.practiceName || 'Custom Exercise'}`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Bioenergetics',
        sessionId: session.id,
        sessionName: `Bioenergetic Practice: ${session.practiceName || 'Custom'}`,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Bioenergetics] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setBioenergeneticsHistory, setDraftBioenergetics, setIntegratedInsights]);

  const handleSaveMeditationWizard = useCallback(async (session: any) => {
    setMeditationWizardHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftMeditation(null);
    navigateBack();
    const meditationType = session.selectedMeditation?.name || 'Meditation Practice';
    const report = `# Meditation Practice Assessment\n- Selected Practice: ${meditationType}\n- Assessment Completed: ${session.date}`;
    const summary = `Selected meditation practice: ${meditationType}`;
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Meditation Finder',
        sessionId: session.id,
        sessionName: `Meditation Practice Selection: ${meditationType}`,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Meditation Finder] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setMeditationWizardHistory, setDraftMeditation, setIntegratedInsights]);

  const handleSaveImmunityToChange = useCallback(async (session: any) => {
    // Store session in history
    setImmunityToChangeHistory(prev => [...prev.filter((s: any) => s.id !== session.id), session]);
    navigateBack();

    const report = `# Immunity to Change Analysis
## Improvement Goal
${session.improvementGoal}

## Behaviors (What I'm Doing Instead)
${session.behaviors.map((b: string, i: number) => `${i + 1}. ${b}`).join('\n')}

## Hidden Competing Commitments
${session.hiddenCommitments.map((c: string, i: number) => `${i + 1}. ${c}`).join('\n')}

## Big Assumptions
${session.bigAssumptions.map((a: string, i: number) => `${i + 1}. ${a}`).join('\n')}`;

    const summary = `Immunity architecture revealed: goal="${session.improvementGoal}" | hidden commitments="${session.hiddenCommitments.join(', ')}"`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Immunity to Change',
        sessionId: session.id,
        sessionName: `Immunity Map: ${session.improvementGoal}`,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Immunity to Change] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setIntegratedInsights]);

  const handleSaveContextAIRootCause = useCallback(async (session: any) => {
    // Store session in history
    setContextAIHistory(prev => [...prev.filter((s: any) => s.id !== session.id), session]);
    navigateBack();

    const quadrantBreakdown = {
      'individual-internal': session.causes.filter((c: any) => c.quadrant === 'individual-internal').map((c: any) => c.text),
      'individual-external': session.causes.filter((c: any) => c.quadrant === 'individual-external').map((c: any) => c.text),
      'collective-internal': session.causes.filter((c: any) => c.quadrant === 'collective-internal').map((c: any) => c.text),
      'collective-external': session.causes.filter((c: any) => c.quadrant === 'collective-external').map((c: any) => c.text),
    };

    const report = `# Context AI Root Cause Analysis (AQAL)
## Problem Statement
${session.problemStatement}

## Individual-Internal (Personal Beliefs, Psychology)
${quadrantBreakdown['individual-internal'].map((c: string, i: number) => `${i + 1}. ${c}`).join('\n') || 'None identified'}

## Individual-External (Personal Actions, Behaviors, Environment)
${quadrantBreakdown['individual-external'].map((c: string, i: number) => `${i + 1}. ${c}`).join('\n') || 'None identified'}

## Collective-Internal (Shared Values, Culture, Worldview)
${quadrantBreakdown['collective-internal'].map((c: string, i: number) => `${i + 1}. ${c}`).join('\n') || 'None identified'}

## Collective-External (Systems, Structures, Processes)
${quadrantBreakdown['collective-external'].map((c: string, i: number) => `${i + 1}. ${c}`).join('\n') || 'None identified'}`;

    const summary = `AQAL Root Cause Analysis: ${session.problemStatement.substring(0, 60)}... | Causes found in ${Object.values(quadrantBreakdown).filter((arr: any) => arr.length > 0).length}/4 quadrants`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Context AI Root Cause',
        sessionId: session.id,
        sessionName: `Context Analysis: ${session.problemStatement.substring(0, 50)}...`,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Context AI Root Cause] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setIntegratedInsights]);

  const handleSaveDecisionSession = useCallback(async (session: coreTypes.DecisionSession) => {
    // Store session in history
    setDecisionWizardHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftDecision(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'decision_wizard',
        content: session,
        created_at: session.date
      });
    }

    // Build report from session
    const report = `# Decision Analysis: ${session.topic}

## Motivations
${session.selectedMotivations.map((m, i) => `${i + 1}. ${m}`).join('\n')}

## Challenges
${session.selectedChallenges.map((c, i) => `${i + 1}. ${c}`).join('\n')}

## Advantages
${session.selectedAdvantages.map((a, i) => `${i + 1}. ${a}`).join('\n')}

## Analysis
${session.analysis ? `
### Synthesis
${session.analysis.synthesis}

### Integral Framing
${session.analysis.integralFraming}

### Key Contemplations
${session.analysis.contemplations.map((c, i) => `${i + 1}. ${c}`).join('\n')}

### Closing
${session.analysis.closing}
` : 'No analysis generated'}`;

    const summary = session.analysis?.synthesis || `Decision analysis for: ${session.topic.substring(0, 60)}...`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Decision Wizard' as any,
        sessionId: session.id,
        sessionName: `Decision: ${session.topic.substring(0, 50)}...`,
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Decision Wizard] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setDecisionWizardHistory, setDraftDecision, setIntegratedInsights]);

  const handleSaveExaminingCoreBelief = useCallback(async (session: coreTypes.ExaminingCoreBeliefSession, insight?: coreTypes.IntegratedInsight) => {
    setExaminingCoreBeliefHistory(prev => [...prev.filter(s => s.id !== session.id), session]);
    setDraftExaminingCoreBelief(null);
    navigateBack();

    if (insight) {
      setIntegratedInsights(prev => [...prev, insight]);
    }

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'examining_core_belief',
        content: session,
        created_at: session.date
      });
    }
  }, [userId, navigateBack, setExaminingCoreBeliefHistory, setDraftExaminingCoreBelief, setIntegratedInsights]);

  const handleSavePsychedelicJourneySession = useCallback(async (session: coreTypes.PsychedelicJourneySession) => {
    // Save to history, clear draft
    setPsychedelicJourneyHistory(prev => [
      ...prev.filter(s => s.id !== session.id),
      session
    ]);
    setDraftPsychedelicJourney(null);
    navigateBack();

    // Supabase sync (if authenticated)
    if (userId) {
      await wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'psychedelic_journey',
        content: session,
        created_at: session.date
      });
    }

    // Build report for IntegratedInsight
    const report = buildPsychedelicJourneyReport(session);
    const summary = `${session.substance} journey - ${session.useRefinedIntention ? session.refinedIntention?.substring(0, 80) : session.rawIntention.substring(0, 80)}...`;

    // Generate IntegratedInsight
    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Psychedelic Journey',
        sessionId: session.id,
        sessionName: 'Psychedelic Journey Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile,
        dataContext: {
          totalSessions: psychedelicJourneyHistory.length,
          sessionsInLastWeek: psychedelicJourneyHistory.filter(
            s => Date.now() - new Date(s.date).getTime() < 7 * 24 * 60 * 60 * 1000
          ).length,
          existingInsights: integratedInsights.filter(
            i => i.mindToolType === 'Psychedelic Journey'
          ).length
        }
      });

      if (insight) {
        setIntegratedInsights(prev => [...prev, insight]);
      }
    } catch (err) {
      console.error('[Psychedelic Journey] Failed to generate insight:', err);
    }
  }, [
    userId,
    userProfile,
    generateInsightAndRefreshGuidance,
    navigateBack,
    setPsychedelicJourneyHistory,
    setDraftPsychedelicJourney,
    setIntegratedInsights,
    psychedelicJourneyHistory,
    integratedInsights
  ]);

  const handleSaveCoherenceAuditSession = useCallback(async (session: coreTypes.CoherenceAuditSession) => {
    setDraftCoherenceAudit(null);
    navigateBack();

    if (userId) {
      wizardSessionService.saveSession({
        user_id: userId,
        session_id: session.id,
        type: 'Coherence Audit',
        content: session,
        created_at: session.date
      });
    }

    const report = `# Coherence Audit\n## Espoused Values\n${session.espousedValues.map(v => `- ${v}`).join('\n')}\n## Operative Values\n${session.behavioralFindings.map(f => `- ${f}`).join('\n')}${session.coherenceAnalysis ? `\n## Analysis\n${session.coherenceAnalysis.loyaltyReframe}` : ''}`;
    const summary = `Values coherence audit: ${session.espousedValues.length} values explored`;

    try {
      const insight = await generateInsightAndRefreshGuidance({
        wizardType: 'Coherence Audit',
        sessionId: session.id,
        sessionName: 'Coherence Audit Session',
        sessionReport: report,
        sessionSummary: summary,
        userId,
        availablePractices: Object.values(corePractices).flat(),
        userProfile
      });
      setIntegratedInsights(prev => [...prev, insight]);
    } catch (err) {
      console.error('[Coherence Audit] Failed to generate insight:', err);
    }
  }, [userId, userProfile, generateInsightAndRefreshGuidance, navigateBack, setDraftCoherenceAudit, setIntegratedInsights]);

  // Helper function to build markdown report
  function buildPsychedelicJourneyReport(session: coreTypes.PsychedelicJourneySession): string {
    return `
# Psychedelic Journey Report

**Substance:** ${session.substance}${session.substanceOther ? ` (${session.substanceOther})` : ''}
**Date:** ${new Date(session.date).toLocaleDateString()}
**Dosage:** ${session.dosageDescription || 'Not specified'}

## Intention
${session.useRefinedIntention ? session.refinedIntention : session.rawIntention}

## Set & Setting
- **Environment:** ${session.environment}
- **Companions:** ${session.companions}${session.companionDetails ? ` - ${session.companionDetails}` : ''}
- **Concerns prior:** ${session.concerns}

## Experience

${session.narrative || 'No narrative provided'}

### Key Moments
${session.keyMoments?.map(m => `- ${m}`).join('\n') || 'None recorded'}

### Peak Experience
${session.peakDescription || 'Not described'}

${session.challengingMoments ? `### Challenging Moments\n${session.challengingMoments}` : ''}

## Integration Insights

### Themes
${session.aiThemes?.map(t => `- ${t}`).join('\n') || 'No themes identified'}

### Quadrant Mapping
- **Body:** ${session.quadrantMapping?.body || 'None noted'}
- **Mind:** ${session.quadrantMapping?.mind || 'None noted'}
- **Spirit:** ${session.quadrantMapping?.spirit || 'None noted'}
- **Shadow:** ${session.quadrantMapping?.shadow || 'None noted'}

### User Insights
${session.userInsights || 'None recorded'}

### Connection to Intention
${session.connectionToIntention || 'Not analyzed'}

## Integration Plan

### Practices
${session.practices?.map(p => `- ${p}`).join('\n') || 'None specified'}

### Concrete Steps
${session.concreteSteps?.map(s => `- ${s}`).join('\n') || 'None committed'}

### AI Synthesis
${session.aiSynthesis || 'Not generated'}

${session.followUpDate ? `**Follow-up scheduled:** ${new Date(session.followUpDate).toLocaleDateString()}` : ''}
    `.trim();
  }

  return {
    drafts: {
      draft321, setDraft321, draftIFS, setDraftIFS, draftBias, setDraftBias,
      draftBiasFinder, setDraftBiasFinder, draftSO, setDraftSO, draftPS, setDraftPS,
      draftPM, setDraftPM, draftKegan, setDraftKegan, draftRelational, setDraftRelational,
      draftAttachment, setDraftAttachment, draftRoleAlignment, setDraftRoleAlignment,
      draftBigMind, setDraftBigMind, draftMemoryRecon, setDraftMemoryRecon,
      draftEightZones, setDraftEightZones, draftSchemaSession, setDraftSchemaSession,
      setDraftAdaptiveCycle, draftBioenergetics, setDraftBioenergetics, draftMeditation, setDraftMeditation,
      draftDecision, setDraftDecision, draftExaminingCoreBelief, setDraftExaminingCoreBelief,
      draftPsychedelicJourney, setDraftPsychedelicJourney, draftCoherenceAudit, setDraftCoherenceAudit
    },
    history: {
      history321, historyIFS, historyBias, historyBiasFinder, historySO, historyPS,
      historyPM, historyKegan, historyRelational, historyRoleAlignment, historyJhana,
      memoryReconHistory, eightZonesHistory, adaptiveCycleHistory, somaticPracticeHistory,
      historyAttachment, historyBigMind, shadowSessionHistory, integralBodyPlans,
      workoutPrograms, schemaDetectiveSessions, partsLibrary, integralBodyPlanHistory,
      planProgressByDay, bioenergeneticsHistory, meditationWizardHistory, decisionWizardHistory,
      examiningCoreBeliefHistory, psychedelicJourneyHistory
    },
    setters: {
      setHistory321, setHistoryIFS, setHistoryBias, setHistoryBiasFinder, setHistorySO,
      setHistoryPS, setHistoryPM, setHistoryKegan, setHistoryRelational, setHistoryRoleAlignment,
      setHistoryJhana, setMemoryReconHistory, setEightZonesHistory, setAdaptiveCycleHistory,
      setSomaticPracticeHistory, setHistoryAttachment, setHistoryBigMind, setShadowSessionHistory,
      setIntegralBodyPlans, setWorkoutPrograms, setSchemaDetectiveSessions, setPartsLibrary,
      setIntegralBodyPlanHistory, setPlanProgressByDay, setDecisionWizardHistory, setExaminingCoreBeliefHistory
    },
    handlers: {
      handleSaveBiasSession,
      handleSaveBiasFinderSession,
      handleSaveSOSession,
      handleSavePSSession,
      handleSavePMSession,
      handleSaveKeganSession,
      handleSaveAttachmentAssessment,
      handleSaveRelationalSession,
      handleSaveRoleAlignmentSession,
      handleSaveJhanaSession,
      handleSave321Session,
      handleSaveIFSSession,
      handleSaveSomaticPractice,
      handleSaveIntegralBodyPlan,
      handleSaveBigMindSession,
      handleSaveEightZonesSession,
      handleSaveAdaptiveCycleSession,
      handleSaveWorkoutProgram,
      handleSaveMemoryReconSession,
      handleSaveShadowSession,
      handleSaveSchemaSession,
      handleSaveBioenergetics,
      handleSaveMeditationWizard,
      handleSaveImmunityToChange,
      handleSaveContextAIRootCause,
      handleSaveDecisionSession,
      handleSaveExaminingCoreBelief,
      handleSavePsychedelicJourneySession,
      handleSaveCoherenceAuditSession
    }
  };
}
