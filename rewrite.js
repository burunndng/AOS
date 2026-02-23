const fs = require('fs');

const content = fs.readFileSync('components/TabRoutes.tsx', 'utf8');

const replacement = `import { useCallback } from 'react';
import * as aiService from '../services/aiService';

export default function TabRoutes() {
  const { 
    activeTab, 
    setActiveTab, 
    setActiveWizardAndLink,
    setActiveWizard,
  } = useNavigationContext();
  
  const { userId } = useUserContext();
  
  const {
    practiceStack,
    removeFromStack,
    practiceNotes,
    updatePracticeNote,
    addToStack,
    completedToday,
    togglePracticeCompletion,
    dailyNotes,
    updateDailyNote,
    findModuleKey,
    completionHistory,
    setPracticeStack,
  } = usePracticeContext();
  
  const {
    aiLoading,
    intelligentGuidance,
    isGuidanceLoading,
    handleGenerateIntelligentGuidance,
    aqalReport,
    generateAqalReport,
    aiError,
    guidanceError,
    clearGuidanceCache,
  } = useAIContext();

  const {
    integratedInsights,
    markInsightAsAddressedByPractice,
    markInsightAsAddressed,
  } = useInsightsContext();

  const {
    history,
    drafts,
  } = useWizardContext();

  const {
    setIsGuidedPracticeGeneratorOpen,
    setIsCustomPracticeModalOpen,
    setCustomizationModalPractice,
    setIsEnergyWorkGuideOpen,
    setViewingShadowSession,
    setExplanationModal,
  } = useModalContext();

  const allPractices = Object.values(corePractices).flat();

  // Handlers brought from App.tsx
  const applyStarterStack = useCallback((practiceIds: string[]) => {
    const practicesToAdd = allPractices.filter(p => practiceIds.includes(p.id));
    setPracticeStack(prev => {
        const toAdd = practicesToAdd.filter(p => !prev.some(existing => existing.id === p.id));
        return [...prev, ...toAdd];
    });
    setActiveTab('stack');
  }, [allPractices, setPracticeStack, setActiveTab]);

  const handleExplainPractice = useCallback(async (practiceObj: any) => {
    setExplanationModal({ isOpen: true, title: practiceObj.name, explanation: "Aura is thinking..." });
    try {
      const explanation = await aiService.explainPractice(practiceObj);
      setExplanationModal({ isOpen: true, title: practiceObj.name, explanation });
    } catch (e) {
      setExplanationModal({ isOpen: true, title: practiceObj.name, explanation: "Sorry, I couldn't generate an explanation." });
    }
  }, [setExplanationModal]);

  const onStart321 = useCallback(() => {
    drafts.setDraft321(null);
    setActiveWizardAndLink('321');
  }, [drafts, setActiveWizardAndLink]);

  const onResume321 = useCallback((id: string) => {
    setActiveWizardAndLink('321', id);
  }, [setActiveWizardAndLink]);

  const onStartIFS = useCallback(() => {
    drafts.setDraftIFS(null);
    setActiveWizardAndLink('ifs');
  }, [drafts, setActiveWizardAndLink]);

  const onResumeIFS = useCallback((id: string) => {
    setActiveWizardAndLink('ifs', id);
  }, [setActiveWizardAndLink]);

  const onStartMemoryRecon = useCallback(() => {
    drafts.setDraftMemoryRecon(null);
    setActiveWizardAndLink('memory-reconsolidation');
  }, [drafts, setActiveWizardAndLink]);

  const onResumeMemoryRecon = useCallback((id: string) => {
    setActiveWizardAndLink('memory-reconsolidation', id);
  }, [setActiveWizardAndLink]);

  const onStartShadowJournal = useCallback(() => {
    setActiveWizardAndLink('shadow-journaling');
  }, [setActiveWizardAndLink]);

  const onOpenPsychedelicHub = useCallback(() => {
    setActiveWizardAndLink('psychedelic-hub');
  }, [setActiveWizardAndLink]);

  // Dummy functions & static variables to match App.tsx's placeholders
  const highlightPracticeId = undefined;
  const linkedInsightIdForBrowse = undefined;
  const handleSaveAttachmentAssessment = (session: any) => {};
  const openEnergyWorkGuide = () => setIsEnergyWorkGuideOpen(true);
  const logPlanFeedback = () => {};
  const getPlanProgress = () => null;
  const updatePlanStatus = () => {};
  const updateJourneyProgress = () => {};
  const journeyProgress = { visitedRegions: [], completedCards: [], earnedBadges: [] };
  const historyAttachment = history.historyAttachment;
  const attachmentAssessmentHistory = history.historyAttachment;
  const history321 = history.history321;
  const historyIFS = history.historyIFS;
  const memoryReconHistory = history.memoryReconHistory;
  const shadowSessionHistory = history.shadowSessionHistory;
  const draft321 = drafts.draft321;
  const draftIFS = drafts.draftIFS;
  const draftMemoryRecon = drafts.draftMemoryRecon;
  const draftPsychedelicJourney = drafts.draftPsychedelicJourney;
  const setDraft321 = drafts.setDraft321;
  const setDraftIFS = drafts.setDraftIFS;
  const partsLibrary = history.partsLibrary;
  const integralBodyPlans = history.integralBodyPlans;
  const workoutPrograms = history.workoutPrograms;
  const planHistory = history.integralBodyPlanHistory;
  const personalizationSummary = null;
  const handleClearGuidanceCache = clearGuidanceCache;
  const openGuidedPracticeGenerator = () => setIsGuidedPracticeGeneratorOpen(true);
  const openCustomPracticeModal = () => setIsCustomPracticeModalOpen(true);
  const onViewShadowSession = (session: any) => setViewingShadowSession(session);
`;

const startIndex = content.indexOf('interface TabRoutesProps {');
const endIndexStr = '} = props;';
const endIndex = content.indexOf(endIndexStr);

if (startIndex === -1 || endIndex === -1) {
    console.log("Could not find replacement bounds");
    process.exit(1);
}

const newContent = content.slice(0, startIndex) + replacement + content.slice(endIndex + endIndexStr.length);
fs.writeFileSync('components/TabRoutes.tsx', newContent);
console.log("Success");
