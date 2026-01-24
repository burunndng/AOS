import React, { lazy, Suspense } from 'react';
import AXISWizard from './wizards/AXIS/AXISWizard';

// Lazy-loaded components
const ThreeTwoOneWizard = lazy(() => import('./wizards/ThreeTwoOneWizard.tsx'));
const IFSWizard = lazy(() => import('./wizards/IFSWizard.refactored.tsx'));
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
const DecisionWizard = lazy(() => import('./wizards/DecisionWizard.tsx'));
const ExaminingCoreBeliefWizard = lazy(() => import('./wizards/ExaminingCoreBeliefWizard.tsx'));
const SchemaReflectionWizard = lazy(() => import('./wizards/SchemaReflectionWizard/index.tsx'));

interface WizardRoutesProps {
  activeWizard: string | null;
  linkedInsightId?: string;
  navigateBack: () => void;
  getActiveInsightContext: () => any;
  getWizardSequenceContext: (name: string, history: any[], insights: any[], linkedId?: string) => any;
  handlers: { [key: string]: (session: any) => void };
  drafts: { [key: string]: any };
  history: { [key: string]: any[] };
  partsLibrary: any[];
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  userId: string;
  practiceStack: any[];
  completionHistory: Record<string, string[]>;
  addToStack: (practice: any) => void;
  integratedInsights: any[];
  corePractices: Record<string, any[]>;
  currentPersonalizationSummary: any;
}

/**
 * Registry mapping wizard keys to their components and specific prop injectors.
 * Components not in this list (like visualizers) are handled separately.
 */
const WIZARD_REGISTRY: Record<string, { 
  Component: React.ComponentType<any>, 
  getProps?: (p: WizardRoutesProps) => Record<string, any> 
}> = {
  'axis': { Component: AXISWizard },
  'schema-reflection': { Component: SchemaReflectionWizard },
  '321': {
    Component: ThreeTwoOneWizard,
    getProps: (p) => ({
      onSave: p.handlers.handleSave321Session,
      session: p.drafts.draft321,
      sequenceContext: p.getWizardSequenceContext('3-2-1 Reflection', p.history.history321 || [], p.integratedInsights, p.linkedInsightId)
    })
  },
  'ifs': {
    Component: IFSWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveIFSSession, session: p.drafts.draftIFS })
  },
  'bias': {
    Component: BiasDetectiveWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveBiasSession, session: p.drafts.draftBias, setDraft: p.drafts.setDraftBias })
  },
  'biasfinder': {
    Component: BiasFinderWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveBiasFinderSession, session: p.drafts.draftBiasFinder, setDraft: p.drafts.setDraftBiasFinder })
  },
  'so': {
    Component: SubjectObjectWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveSOSession, session: p.drafts.draftSO, setDraft: p.drafts.setDraftSO })
  },
  'ps': {
    Component: PerspectiveShifterWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSavePSSession, session: p.drafts.draftPS, setDraft: p.drafts.setDraftPS })
  },
  'pm': {
    Component: PolarityMapperWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSavePMSession, draft: p.drafts.draftPM, setDraft: p.drafts.setDraftPM })
  },
  'kegan': {
    Component: KeganAssessmentWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveKeganSession, session: p.drafts.draftKegan, setDraft: p.drafts.setDraftKegan })
  },
  'relational': {
    Component: RelationalPatternChatbot,
    getProps: (p) => ({ onSave: p.handlers.handleSaveRelationalSession, session: p.drafts.draftRelational, setDraft: p.drafts.setDraftRelational })
  },
  'jhana': {
    Component: JhanaTracker,
    getProps: (p) => ({ onSave: p.handlers.handleSaveJhanaSession })
  },
  'somatic': {
    Component: SomaticGeneratorWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveSomaticPractice })
  },
  'bioenergetics': {
    Component: BioenergeneticsWizard,
    getProps: (p) => ({ onSessionSave: p.handlers.handleSaveBioenergetics })
  },
  'meditation': {
    Component: MeditationWizard,
    getProps: (p) => ({ onSessionSave: p.handlers.handleSaveMeditationWizard })
  },
  'consciousness-graph': { Component: ConsciousnessGraph },
  'sota-dashboard': { Component: SOTADashboard },
  'role-alignment': {
    Component: RoleAlignmentWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveRoleAlignmentSession, session: p.drafts.draftRoleAlignment, setDraft: p.drafts.setDraftRoleAlignment })
  },
  'eight-zones': {
    Component: EightZonesWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveEightZonesSession, session: p.drafts.draftEightZones, setDraft: p.drafts.setDraftEightZones })
  },
  'adaptive-cycle': {
    Component: AdaptiveCycleWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveAdaptiveCycleSession })
  },
  'big-mind': {
    Component: BigMindProcessWizard,
    getProps: (p) => ({
      onClose: (draft: any) => { p.drafts.setDraftBigMind(draft); p.navigateBack(); },
      onSave: p.handlers.handleSaveBigMindSession,
      session: p.drafts.draftBigMind,
      practiceStack: p.practiceStack.map(ptr => ptr.id),
      completionHistory: p.completionHistory,
      addPracticeToStack: (id: string) => {
        const practice = Object.values(p.corePractices).flat().find(item => item.id === id);
        if (practice && !p.practiceStack.some(ps => ps.id === id)) p.addToStack(practice);
      }
    })
  },
  'memory-reconsolidation': {
    Component: MemoryReconsolidationWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveMemoryReconSession, session: p.drafts.draftMemoryRecon, setDraft: p.drafts.setDraftMemoryRecon })
  },
  'shadow-journaling': {
    Component: ShadowJournalingWizard,
    getProps: (p) => ({ onComplete: p.handlers.handleSaveShadowSession })
  },
  'integral-body-architect': {
    Component: IntegralBodyArchitectWizard,
    getProps: (p) => ({
      onSave: p.handlers.handleSaveIntegralBodyPlan,
      onLaunchYangPractice: p.handlers.handleLaunchYangPractice,
      onLaunchYinPractice: p.handlers.handleLaunchYinPractice,
      personalizationSummary: p.currentPersonalizationSummary
    })
  },
  'dynamic-workout-architect': {
    Component: DynamicWorkoutArchitectWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveWorkoutProgram })
  },
  'schema-detective': {
    Component: SchemaDetectiveWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveSchemaSession, session: p.drafts.draftSchemaSession, setDraft: p.drafts.setDraftSchemaSession })
  },
  'context-ai': {
    Component: ContextAIRootCauseWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveContextAIRootCause })
  },
  'immunity-to-change': {
    Component: ImmunityToChangeWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveImmunityToChange })
  },
  'decision-wizard': {
    Component: DecisionWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveDecisionSession, session: p.drafts.draftDecision })
  },
  'examining-core-belief': {
    Component: ExaminingCoreBeliefWizard,
    getProps: (p) => ({ onSave: p.handlers.handleSaveExaminingCoreBelief, session: p.drafts.draftExaminingCoreBelief })
  }
};

export default React.memo(function WizardRoutes(props: WizardRoutesProps) {
  const { activeWizard, navigateBack, getActiveInsightContext, markInsightAsAddressed, userId } = props;

  if (!activeWizard) return null;

  // Handle the Ouroboros Visualizer (Special UI wrapper)
  if (activeWizard === 'insight-practice-map') {
    return (
      <div className="fixed inset-0 bg-neutral-950 z-50 flex flex-col">
        <div className="border-b border-neutral-800/50 px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-100">Progress of Insight</h1>
          <button onClick={navigateBack} className="text-neutral-600 hover:text-neutral-300 transition-colors">✕</button>
        </div>
        <div className="flex-1 overflow-hidden p-8">
          <Suspense fallback={null}>
            <InsightOuroborosVisualizer />
          </Suspense>
        </div>
      </div>
    );
  }

  const config = WIZARD_REGISTRY[activeWizard];
  if (!config) return null;

  const { Component, getProps } = config;

  // Standard props used by nearly all wizards
  const standardProps = {
    onClose: navigateBack,
    insightContext: getActiveInsightContext(),
    markInsightAsAddressed,
    userId
  };

  // Merge standard props with specific props defined in registry
  const componentProps = {
    ...standardProps,
    ...(getProps ? getProps(props) : {})
  };

  return (
    <Suspense fallback={<div className="fixed inset-0 flex items-center justify-center bg-black/50 text-white">Loading...</div>}>
      <Component {...componentProps} />
    </Suspense>
  );
});
