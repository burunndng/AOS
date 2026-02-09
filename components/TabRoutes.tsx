import React, { lazy } from 'react';
import { ActiveTab, Practice, AttachmentAssessmentSession, IntegratedInsight } from '../types.ts';
import { ModuleKey, AllPractice } from '../types.ts';

// Tab components
const DashboardTab = lazy(() => import('./tabs/DashboardTab.tsx'));
const PracticeHubTab = lazy(() => import('./tabs/PracticeHubTab.tsx'));
const StackTab = lazy(() => import('./tabs/StackTab.tsx'));
const BrowseTab = lazy(() => import('./tabs/BrowseTab.tsx'));
const TrackerTab = lazy(() => import('./tabs/TrackerTab.tsx'));
const StreaksTab = lazy(() => import('./tabs/StreaksTab.tsx'));
const InsightsHubTab = lazy(() => import('./tabs/InsightsHubTab.tsx'));
const RecommendationsTab = lazy(() => import('./tabs/RecommendationsTab.tsx'));
const AqalTab = lazy(() => import('./tabs/AqalTab.tsx'));
const AQALLearningTab = lazy(() => import('./tabs/AQALLearningTab.tsx'));
const IntegralTheoryTab = lazy(() => import('../src/components/learning/IntegralTheory.tsx'));
const IntegralHistoryTab = lazy(() => import('../src/components/learning/IntegralHistory.tsx'));
const MetamodernBridgeBuilder = lazy(() => import('../src/components/learning/MetamodernBridgeBuilder.tsx'));
const PracticeEcologyMap = lazy(() => import('../src/components/learning/PracticeEcologyMap.tsx'));
const SensemakingLab = lazy(() => import('../src/components/learning/SensemakingLab.tsx'));
const FrameworkEncyclopedia = lazy(() => import('../src/components/learning/FrameworkEncyclopedia.tsx'));
const LearnHubTab = lazy(() => import('./tabs/LearnHubTab.tsx'));
const ToolsHubTab = lazy(() => import('./tabs/ToolsHubTab.tsx'));
const ToolGuideTab = lazy(() => import('./tabs/ToolGuideTab.tsx'));
const MindToolsTab = lazy(() => import('./tabs/MindToolsTab.tsx'));
const ShadowToolsTab = lazy(() => import('./tabs/ShadowToolsTab.tsx'));
const BodyToolsTab = lazy(() => import('./tabs/BodyToolsTab.tsx'));
const SpiritToolsTab = lazy(() => import('./tabs/SpiritToolsTab.tsx'));
const LibraryTab = lazy(() => import('./tabs/LibraryTab.tsx'));
const OutroTab = lazy(() => import('./tabs/OutroTab.tsx'));
const JourneyTab = lazy(() => import('./tabs/JourneyTab.tsx'));
const PrintReportTab = lazy(() => import('./tabs/PrintReportTab.tsx'));
const MyInsightsTab = lazy(() => import('./tabs/MyInsightsTab.tsx'));
const ForumTab = lazy(() => import('./tabs/ForumTab.tsx'));
const ILPGraphQuiz = lazy(() => import('./visualizations/ILPGraphQuiz.tsx').then(module => ({ default: module.ILPGraphQuiz })));

interface TabRoutesProps {
  activeTab: ActiveTab;
  // Dashboard
  openGuidedPracticeGenerator: () => void;
  setActiveTab: (tab: ActiveTab) => void;
  // Stack
  practiceStack: AllPractice[];
  removeFromStack: (id: string) => void;
  practiceNotes: Record<string, string>;
  updatePracticeNote: (id: string, note: string) => void;
  openCustomPracticeModal: () => void;
  // Browse
  addToStack: (practice: Practice) => void;
  handleExplainPractice: (practice: Practice) => void;
  setCustomizationModalPractice: (practice: Practice | null) => void;
  highlightPracticeId?: string;
  linkedInsightIdForBrowse?: string;
  markInsightAsAddressedByPractice: (insightId: string, practiceId: string, practiceName: string) => void;
  attachmentAssessmentHistory: AttachmentAssessmentSession[];
  // Tracker
  completedToday: Record<string, boolean>;
  togglePracticeCompletion: (id: string) => void;
  dailyNotes: Record<string, string>;
  updateDailyNote: (practiceId: string, note: string) => void;
  findModuleKey: (practiceId: string) => ModuleKey | null;
  // Streaks
  completionHistory: Record<string, string[]>;
  // Recommendations
  starterStacks: Record<string, any>;
  applyStarterStack: (stack: any[]) => void;
  aiLoading: boolean;
  aiError: string | null;
  intelligentGuidance: any;
  isGuidanceLoading: boolean;
  guidanceError: string | null;
  handleGenerateIntelligentGuidance: () => void;
  handleClearGuidanceCache: () => void;
  integratedInsights: IntegratedInsight[];
  allPractices: AllPractice[];
  personalizationSummary: any;
  // Aqal
  aqalReport: any;
  generateAqalReport: () => void;
  // Mind Tools
  setActiveWizardAndLink: (wizardName: string, linkedInsightId?: string) => void;
  historyAttachment: AttachmentAssessmentSession[];
  handleSaveAttachmentAssessment: (session: AttachmentAssessmentSession) => void;
  userId: string;
  // Shadow Tools
  onStart321: () => void;
  onResume321: (id: string) => void;
  onStartIFS: () => void;
  onResumeIFS: (id: string) => void;
  onStartMemoryRecon: () => void;
  onResumeMemoryRecon: (id: string) => void;
  onStartShadowJournal: () => void;
  onStartPsychedelicPrep: () => void;
  onResumePsychedelicPrep: (id: string) => void;
  onStartPsychedelicIntegration: () => void;
  onResumePsychedelicIntegration: (id: string) => void;
  onViewShadowSession: (session: any) => void;
  history321: any[];
  historyIFS: any[];
  memoryReconHistory: any[];
  shadowSessionHistory: any[];
  draft321: any;
  draftIFS: any;
  draftMemoryRecon: any;
  draftPsychedelicJourney: any;
  setDraft321: (session: any) => void;
  setDraftIFS: (session: any) => void;
  partsLibrary: any[];
  markInsightAsAddressed: (insightId: string, shadowToolType: string, shadowSessionId: string) => void;
  openEnergyWorkGuide: () => void;
  // Body Tools
  integralBodyPlans: any[];
  workoutPrograms: any[];
  planHistory: any[];
  logPlanFeedback: (planId: string, feedback: any) => void;
  getPlanProgress: (planId: string) => any;
  updatePlanStatus: (planId: string, status: string) => void;
  // Journey
  journeyProgress: any;
  updateJourneyProgress: (progress: any) => void;
}

export default function TabRoutes(props: TabRoutesProps) {
  const {
    activeTab,
    openGuidedPracticeGenerator,
    setActiveTab,
    practiceStack,
    removeFromStack,
    practiceNotes,
    updatePracticeNote,
    openCustomPracticeModal,
    addToStack,
    handleExplainPractice,
    setCustomizationModalPractice,
    highlightPracticeId,
    linkedInsightIdForBrowse,
    markInsightAsAddressedByPractice,
    attachmentAssessmentHistory,
    completedToday,
    togglePracticeCompletion,
    dailyNotes,
    updateDailyNote,
    findModuleKey,
    completionHistory,
    starterStacks,
    applyStarterStack,
    aiLoading,
    aiError,
    intelligentGuidance,
    isGuidanceLoading,
    guidanceError,
    handleGenerateIntelligentGuidance,
    handleClearGuidanceCache,
    integratedInsights,
    allPractices,
    personalizationSummary,
    aqalReport,
    generateAqalReport,
    setActiveWizardAndLink,
    historyAttachment,
    handleSaveAttachmentAssessment,
    userId,
    onStart321,
    onResume321,
    onStartIFS,
    onResumeIFS,
    onStartMemoryRecon,
    onResumeMemoryRecon,
    onStartShadowJournal,
    onStartPsychedelicPrep,
    onResumePsychedelicPrep,
    onStartPsychedelicIntegration,
    onResumePsychedelicIntegration,
    onViewShadowSession,
    history321,
    historyIFS,
    memoryReconHistory,
    shadowSessionHistory,
    draft321,
    draftIFS,
    draftMemoryRecon,
    draftPsychedelicJourney,
    setDraft321,
    setDraftIFS,
    partsLibrary,
    markInsightAsAddressed,
    openEnergyWorkGuide,
    integralBodyPlans,
    workoutPrograms,
    planHistory,
    logPlanFeedback,
    getPlanProgress,
    updatePlanStatus,
    journeyProgress,
    updateJourneyProgress,
  } = props;

  switch (activeTab) {
    case 'dashboard':
      return <DashboardTab openGuidedPracticeGenerator={openGuidedPracticeGenerator} setActiveTab={setActiveTab} />;
    case 'practice-hub':
      return <PracticeHubTab setActiveTab={setActiveTab} />;
    case 'stack':
      return <StackTab practiceStack={practiceStack} removeFromStack={removeFromStack} practiceNotes={practiceNotes} updatePracticeNote={updatePracticeNote} openCustomPracticeModal={openCustomPracticeModal} openGuidedPracticeGenerator={openGuidedPracticeGenerator} starterStacks={starterStacks} applyStarterStack={applyStarterStack} />;
    case 'browse':
      return <BrowseTab practiceStack={practiceStack} addToStack={addToStack} onExplainClick={handleExplainPractice} onPersonalizeClick={setCustomizationModalPractice} highlightPracticeId={highlightPracticeId} linkedInsightId={linkedInsightIdForBrowse} markInsightAsAddressedByPractice={markInsightAsAddressedByPractice} attachmentAssessment={attachmentAssessmentHistory.length > 0 ? attachmentAssessmentHistory[attachmentAssessmentHistory.length - 1] : undefined} />;
    case 'tracker':
      return <TrackerTab practiceStack={practiceStack} completedPractices={completedToday} togglePracticeCompletion={togglePracticeCompletion} dailyNotes={dailyNotes} updateDailyNote={updateDailyNote} findModuleKey={findModuleKey} />;
    case 'streaks':
      return <StreaksTab practiceStack={practiceStack} completionHistory={completionHistory} findModuleKey={findModuleKey} />;
    case 'insights-hub':
      return <InsightsHubTab setActiveTab={setActiveTab} />;
    case 'my-insights':
      return <MyInsightsTab integratedInsights={integratedInsights} userId={userId} allPractices={allPractices} />;
    case 'recommendations':
      return <RecommendationsTab userId={userId} starterStacks={starterStacks} applyStarterStack={applyStarterStack} isLoading={aiLoading} error={aiError} intelligentGuidance={intelligentGuidance} isGuidanceLoading={isGuidanceLoading} guidanceError={guidanceError} onGenerateGuidance={handleGenerateIntelligentGuidance} onClearGuidanceCache={handleClearGuidanceCache} integratedInsights={integratedInsights} allPractices={allPractices} addToStack={addToStack} personalizationSummary={personalizationSummary} setActiveTab={setActiveTab} />;
    case 'aqal':
      return <AqalTab report={aqalReport} isLoading={aiLoading} error={aiError} onGenerate={generateAqalReport} />;
    case 'aqal-learning':
      return <AQALLearningTab />;
    case 'learn-hub':
      return <LearnHubTab setActiveTab={setActiveTab} />;
    case 'integral-theory':
      return <IntegralTheoryTab onNavigateToBrowse={() => setActiveTab('browse')} />;
    case 'integral-history':
      return <IntegralHistoryTab />;
    case 'metamodern-bridge':
      return <MetamodernBridgeBuilder />;
    case 'practice-ecology':
      return <PracticeEcologyMap />;
    case 'framework-encyclopedia':
      return <FrameworkEncyclopedia />;
    case 'sensemaking-lab':
      return <SensemakingLab onLaunchEightZonesWizard={() => setActiveWizardAndLink('eight-zones')} />;
    case 'tools':
      return <ToolsHubTab setActiveTab={setActiveTab} />;
    case 'tool-guide':
      return <ToolGuideTab setActiveWizard={setActiveWizardAndLink} />;
    case 'mind-tools':
      return <MindToolsTab setActiveWizard={setActiveWizardAndLink} attachmentAssessment={historyAttachment.length > 0 ? historyAttachment[historyAttachment.length - 1] : undefined} onCompleteAttachmentAssessment={handleSaveAttachmentAssessment} addToStack={addToStack} practiceStack={practiceStack} userId={userId} />;
    case 'shadow-tools':
      return (
        <ShadowToolsTab
          onStart321={onStart321}
          onResume321={onResume321}
          onStartIFS={onStartIFS}
          onResumeIFS={onResumeIFS}
          onStartMemoryRecon={onStartMemoryRecon}
          onResumeMemoryRecon={onResumeMemoryRecon}
          onStartShadowJournal={onStartShadowJournal}
          onStartPsychedelicPrep={onStartPsychedelicPrep}
          onResumePsychedelicPrep={onResumePsychedelicPrep}
          onStartPsychedelicIntegration={onStartPsychedelicIntegration}
          onResumePsychedelicIntegration={onResumePsychedelicIntegration}
          onViewShadowSession={onViewShadowSession}
          setActiveWizard={setActiveWizardAndLink}
          sessionHistory321={history321}
          sessionHistoryIFS={historyIFS}
          memoryReconHistory={memoryReconHistory}
          shadowSessionHistory={shadowSessionHistory}
          draft321Session={draft321}
          draftIFSSession={draftIFS}
          draftMemoryRecon={draftMemoryRecon}
          draftPsychedelicJourney={draftPsychedelicJourney}
          setDraft321Session={setDraft321}
          setDraftIFS={setDraftIFS}
          partsLibrary={partsLibrary}
          markInsightAsAddressed={markInsightAsAddressed}
          onOpenEnergyWorkGuide={openEnergyWorkGuide}
        />
      );
    case 'body-tools':
      return <BodyToolsTab setActiveWizard={setActiveWizardAndLink} integralBodyPlans={integralBodyPlans} workoutPrograms={workoutPrograms} planHistory={planHistory} onLogPlanFeedback={logPlanFeedback} getPlanProgress={getPlanProgress} onUpdatePlanStatus={updatePlanStatus} />;
    case 'spirit-tools':
      return <SpiritToolsTab setActiveWizard={setActiveWizardAndLink} historyBigMind={[]} />;
    case 'library':
      return <LibraryTab />;
    case 'outro':
      return <OutroTab />;
    case 'quiz':
      return <ILPGraphQuiz />;
    case 'journey':
      return <JourneyTab journeyProgress={journeyProgress} updateJourneyProgress={updateJourneyProgress} />;
    case 'forum':
      return <ForumTab setActiveTab={setActiveTab} />;
    case 'print-report':
      return <PrintReportTab />;
    default:
      return <DashboardTab openGuidedPracticeGenerator={openGuidedPracticeGenerator} setActiveTab={setActiveTab} />;
  }
}
