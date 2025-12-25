import React, { lazy } from 'react';

// Wizard components
const ThreeTwoOneWizard = lazy(() => import('./wizards/ThreeTwoOneWizard.tsx'));
const IFSWizard = lazy(() => import('./wizards/IFSWizard.tsx'));
const BiasDetectiveWizard = lazy(() => import('./wizards/BiasDetectiveWizard.tsx'));
const BiasFinderWizard = lazy(() => import('./wizards/BiasFinderWizard.tsx'));
const SubjectObjectWizard = lazy(() => import('./wizards/SubjectObjectWizard.tsx'));
const PerspectiveShifterWizard = lazy(() => import('./wizards/PerspectiveShifterWizard.tsx'));
const PolarityMapperWizard = lazy(() => import('./wizards/PolarityMapperWizard.tsx'));
const KeganAssessmentWizard = lazy(() => import('./wizards/KeganAssessmentWizard.tsx'));
const RelationalPatternChatbot = lazy(() => import('./wizards/RelationalPatternChatbot.tsx'));
const JhanaTracker = lazy(() => import('./wizards/JhanaTracker.tsx'));
const SomaticGeneratorWizard = lazy(() => import('./wizards/SomaticGeneratorWizard.tsx'));
const BioenergeneticsWizard = lazy(() => import('./wizards/BioenergeneticsWizard.tsx'));
const MeditationWizard = lazy(() => import('./wizards/MeditationWizard.tsx'));
const ConsciousnessGraph = lazy(() => import('./visualizations/ConsciousnessGraph.tsx'));
const SOTADashboard = lazy(() => import('./shared/SOTADashboard.tsx'));
const RoleAlignmentWizard = lazy(() => import('./wizards/RoleAlignmentWizard.tsx'));
const EightZonesWizard = lazy(() => import('./wizards/EightZonesWizard.tsx'));
const AdaptiveCycleWizard = lazy(() => import('./wizards/AdaptiveCycleWizard.tsx'));
const BigMindProcessWizard = lazy(() => import('./wizards/BigMindProcessWizard.tsx'));
const MemoryReconsolidationWizard = lazy(() => import('./wizards/MemoryReconsolidationWizard.tsx'));
const ShadowJournalingWizard = lazy(() => import('./wizards/ShadowJournalingWizard.tsx'));
const IntegralBodyArchitectWizard = lazy(() => import('./wizards/IntegralBodyArchitectWizard.tsx'));
const DynamicWorkoutArchitectWizard = lazy(() => import('./wizards/DynamicWorkoutArchitectWizard.tsx'));
const InsightOuroborosVisualizer = lazy(() => import('./visualizations/InsightOuroborosVisualizer.tsx'));
const SchemaDetectiveWizard = lazy(() => import('./wizards/SchemaDetectiveWizard.tsx'));
const ContextAIRootCauseWizard = lazy(() => import('./wizards/ContextAIRootCauseWizard.tsx'));
const ImmunityToChangeWizard = lazy(() => import('./wizards/ImmunityToChangeWizard.tsx'));

interface WizardRoutesProps {
  activeWizard: string | null;
  linkedInsightId?: string;
  navigateBack: () => void;
  getActiveInsightContext: () => any;
  getWizardSequenceContext: (name: string, history: any[], insights: any[], linkedId?: string) => any;
  // Save handlers
  handleSave321Session: (session: any) => void;
  handleSaveIFSSession: (session: any) => void;
  handleSaveBiasSession: (session: any) => void;
  handleSaveBiasFinderSession: (session: any) => void;
  handleSaveSOSession: (session: any) => void;
  handleSavePSSession: (session: any) => void;
  handleSavePMSession: (session: any) => void;
  handleSaveKeganSession: (session: any) => void;
  handleSaveRelationalSession: (session: any) => void;
  handleSaveJhanaSession: (session: any) => void;
  handleSaveSomaticPractice: (practice: any) => void;
  handleSaveRoleAlignmentSession: (session: any) => void;
  handleSaveEightZonesSession: (session: any) => void;
  handleSaveAdaptiveCycleSession: (session: any) => void;
  handleSaveBigMindSession: (session: any) => void;
  handleSaveMemoryReconSession: (session: any) => void;
  handleSaveShadowSession: (session: any) => void;
  handleSaveIntegralBodyPlan: (plan: any) => void;
  handleSaveWorkoutProgram: (program: any) => void;
  handleLaunchYangPractice: (practice: any) => void;
  handleLaunchYinPractice: (practice: any) => void;
  handleSaveSchemaSession: (session: any) => void;
  // State and data
  draft321: any;
  draftIFS: any;
  draftBias: any;
  draftBiasFinder: any;
  draftSO: any;
  draftPS: any;
  draftPM: any;
  draftKegan: any;
  draftRelational: any;
  draftRoleAlignment: any;
  draftEightZones: any;
  draftBigMind: any;
  draftMemoryRecon: any;
  draftSchemaSession: any;
  setDraft321: (session: any) => void;
  setDraftIFS: (session: any) => void;
  setDraftBias: (session: any) => void;
  setDraftBiasFinder: (session: any) => void;
  setDraftSO: (session: any) => void;
  setDraftPS: (session: any) => void;
  setDraftPM: (session: any) => void;
  setDraftKegan: (session: any) => void;
  setDraftRelational: (session: any) => void;
  setDraftRoleAlignment: (session: any) => void;
  setDraftEightZones: (session: any) => void;
  setDraftBigMind: (session: any) => void;
  setDraftMemoryRecon: (session: any) => void;
  setDraftSchemaSession: (session: any) => void;
  partsLibrary: any[];
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  userId: string;
  practiceStack: any[];
  completionHistory: Record<string, string[]>;
  addToStack: (practice: any) => void;
  integratedInsights: any[];
  corePractices: Record<string, any[]>;
  currentPersonalizationSummary: any;
  history321: any[];
}

export default React.memo(function WizardRoutes(props: WizardRoutesProps) {
  const {
    activeWizard,
    linkedInsightId,
    navigateBack,
    getActiveInsightContext,
    getWizardSequenceContext,
    handleSave321Session,
    handleSaveIFSSession,
    draft321,
    draftIFS,
    setDraftIFS,
    partsLibrary,
    markInsightAsAddressed,
    userId,
    handleSaveBiasSession,
    handleSaveBiasFinderSession,
    handleSaveSOSession,
    handleSavePSSession,
    handleSavePMSession,
    handleSaveKeganSession,
    handleSaveRelationalSession,
    handleSaveJhanaSession,
    handleSaveSomaticPractice,
    handleSaveRoleAlignmentSession,
    handleSaveEightZonesSession,
    handleSaveAdaptiveCycleSession,
    handleSaveBigMindSession,
    handleSaveMemoryReconSession,
    handleSaveShadowSession,
    handleSaveIntegralBodyPlan,
    handleSaveWorkoutProgram,
    handleLaunchYangPractice,
    handleLaunchYinPractice,
    draftBias,
    draftBiasFinder,
    draftSO,
    draftPS,
    draftPM,
    draftKegan,
    draftRelational,
    draftRoleAlignment,
    draftEightZones,
    draftBigMind,
    draftMemoryRecon,
    setDraftBias,
    setDraftBiasFinder,
    setDraftSO,
    setDraftPS,
    setDraftPM,
    setDraftKegan,
    setDraftRelational,
    setDraftRoleAlignment,
    setDraftEightZones,
    setDraftBigMind,
    setDraftMemoryRecon,
    handleSaveSchemaSession,
    draftSchemaSession,
    setDraftSchemaSession,
    practiceStack,
    completionHistory,
    addToStack,
    integratedInsights,
    corePractices,
    currentPersonalizationSummary,
    history321,
  } = props;

  if (!activeWizard) return null;

  const insightContext = getActiveInsightContext();

  let sequenceContext = null;
  if (activeWizard === '321') {
    sequenceContext = getWizardSequenceContext(
      '3-2-1 Reflection',
      history321,
      integratedInsights,
      linkedInsightId
    );
  }

  switch (activeWizard) {
    case '321':
      return (
        <ThreeTwoOneWizard
          onClose={() => navigateBack()}
          onSave={handleSave321Session}
          session={draft321}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
          sequenceContext={sequenceContext}
        />
      );
    case 'ifs':
      return (
        <IFSWizard
          isOpen={true}
          onClose={(draft) => { setDraftIFS(draft); navigateBack(); }}
          onSaveSession={handleSaveIFSSession}
          draft={draftIFS}
          partsLibrary={partsLibrary}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
          userId={userId}
        />
      );
    case 'bias':
      return (
        <BiasDetectiveWizard
          userId={userId}
          onClose={() => navigateBack()}
          onSave={handleSaveBiasSession}
          session={draftBias}
          setDraft={setDraftBias}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'biasfinder':
      return (
        <BiasFinderWizard
          onClose={() => navigateBack()}
          onSave={handleSaveBiasFinderSession}
          session={draftBiasFinder}
          setDraft={setDraftBiasFinder}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'so':
      return (
        <SubjectObjectWizard
          onClose={() => navigateBack()}
          onSave={handleSaveSOSession}
          session={draftSO}
          setDraft={setDraftSO}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'ps':
      return (
        <PerspectiveShifterWizard
          onClose={() => navigateBack()}
          onSave={handleSavePSSession}
          session={draftPS}
          setDraft={setDraftPS}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'pm':
      return (
        <PolarityMapperWizard
          onClose={() => navigateBack()}
          onSave={handleSavePMSession}
          draft={draftPM}
          setDraft={setDraftPM}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'kegan':
      return (
        <KeganAssessmentWizard
          onClose={() => navigateBack()}
          onSave={handleSaveKeganSession}
          session={draftKegan}
          setDraft={setDraftKegan}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'relational':
      return (
        <RelationalPatternChatbot
          onClose={() => navigateBack()}
          onSave={handleSaveRelationalSession}
          session={draftRelational}
          setDraft={setDraftRelational}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'jhana':
      return (
        <JhanaTracker
          onClose={() => navigateBack()}
          onSave={handleSaveJhanaSession}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'somatic':
      return (
        <SomaticGeneratorWizard
          onClose={() => navigateBack()}
          onSave={handleSaveSomaticPractice}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'bioenergetics':
      return (
        <BioenergeneticsWizard
          onClose={() => navigateBack()}
          onSessionSave={(session) => {
            try {
              const existing = localStorage.getItem('bioenergeneticsSessions');
              const sessions: any[] = existing ? JSON.parse(existing) : [];
              sessions.push(session);
              localStorage.setItem('bioenergeneticsSessions', JSON.stringify(sessions));
            } catch (error) {
              console.error('Failed to save bioenergetics session:', error);
            }
          }}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'meditation':
      return (
        <MeditationWizard
          onClose={() => navigateBack()}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'consciousness-graph':
      return (
        <ConsciousnessGraph
          onClose={() => navigateBack()}
        />
      );
    case 'sota-dashboard':
      return (
        <SOTADashboard
          onClose={() => navigateBack()}
        />
      );
    case 'role-alignment':
      return (
        <RoleAlignmentWizard
          onClose={() => navigateBack()}
          onSave={handleSaveRoleAlignmentSession}
          session={draftRoleAlignment}
          setDraft={setDraftRoleAlignment}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'eight-zones':
      return (
        <EightZonesWizard
          onClose={() => navigateBack()}
          onSave={handleSaveEightZonesSession}
          session={draftEightZones}
          setDraft={setDraftEightZones}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'adaptive-cycle':
      return (
        <AdaptiveCycleWizard
          onClose={() => navigateBack()}
          onSave={handleSaveAdaptiveCycleSession}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'big-mind':
      return (
        <BigMindProcessWizard
          onClose={(draft) => { setDraftBigMind(draft); navigateBack(); }}
          onSave={handleSaveBigMindSession}
          session={draftBigMind}
          practiceStack={practiceStack.map(p => p.id)}
          completionHistory={completionHistory}
          addPracticeToStack={(practiceId: string) => {
            const practice = Object.values(corePractices).flat().find(p => p.id === practiceId);
            if (practice && !practiceStack.some(p => p.id === practiceId)) {
              addToStack(practice);
            }
          }}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'memory-reconsolidation':
      return (
        <MemoryReconsolidationWizard
          onClose={() => navigateBack()}
          onSave={handleSaveMemoryReconSession}
          session={draftMemoryRecon}
          setDraft={setDraftMemoryRecon}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'shadow-journaling':
      return (
        <ShadowJournalingWizard
          onClose={() => navigateBack()}
          onComplete={handleSaveShadowSession}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'integral-body-architect':
      return (
        <IntegralBodyArchitectWizard
          onClose={() => navigateBack()}
          onSave={handleSaveIntegralBodyPlan}
          onLaunchYangPractice={handleLaunchYangPractice}
          onLaunchYinPractice={handleLaunchYinPractice}
          personalizationSummary={currentPersonalizationSummary}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'dynamic-workout-architect':
      return (
        <DynamicWorkoutArchitectWizard
          onClose={() => navigateBack()}
          onSave={handleSaveWorkoutProgram}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'insight-practice-map':
      return (
        <div className="fixed inset-0 bg-neutral-950 z-50 flex flex-col">
          <div className="border-b border-neutral-800/50 px-8 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-slate-100">Progress of Insight</h1>
            <button
              onClick={() => navigateBack()}
              className="text-neutral-600 hover:text-neutral-300 transition-colors"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-hidden p-8">
            <InsightOuroborosVisualizer />
          </div>
        </div>
      );
    case 'schema-detective':
      return (
        <SchemaDetectiveWizard
          onClose={() => navigateBack()}
          onSave={handleSaveSchemaSession}
          session={draftSchemaSession}
          setDraft={setDraftSchemaSession}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'context-ai':
      return (
        <ContextAIRootCauseWizard
          onClose={() => navigateBack()}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    case 'immunity-to-change':
      return (
        <ImmunityToChangeWizard
          onClose={() => navigateBack()}
          userId={userId}
          insightContext={insightContext}
          markInsightAsAddressed={markInsightAsAddressed}
        />
      );
    default:
      return null;
  }
});
