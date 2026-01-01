import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { Menu, X } from 'lucide-react';

// Core Components (always loaded)
import NavSidebar from './components/shared/NavSidebar.tsx';
import LoadingFallback, { TabLoadingFallback, WizardLoadingFallback } from './components/shared/LoadingFallback.tsx';
import { OfflineIndicator } from './components/shared/OfflineIndicator';
import { useVirtualKeyboard } from './hooks/useVirtualKeyboard';
import ErrorBoundary from './components/shared/ErrorBoundary.tsx';
import { ToastProvider } from './components/shared/ToastContext.tsx';
import { StorageQuotaWarning } from './components/shared/StorageQuotaWarning.tsx';
import { StorageManager } from './lib/storageManager';

// Lazy-loaded Core Enhancements
const Coach = lazy(() => import('./components/shared/Coach.tsx'));

// Routing Components
import TabRoutes from './components/TabRoutes.tsx';
import WizardRoutes from './components/WizardRoutes.tsx';
import ModalRoutes from './components/ModalRoutes.tsx';

// Types & Constants
import { practices as corePractices, starterStacks, modules } from './constants.ts';
import { ActiveTab } from './types.ts';

// Services
import * as geminiService from './services/geminiService.ts';
import { getWizardSequenceContext } from './services/wizardSequenceContext.ts';

// Hooks (Refactored)
import { usePracticeManager } from './hooks/usePracticeManager';
import { useNavigation } from './hooks/useNavigation';
import { useWizardSessions } from './hooks/useWizardSessions';
import { useAIServices } from './hooks/useAIServices';
import { useUserSession } from './hooks/useUserSession';
import { useModalManager } from './hooks/useModalManager';

export default function App() {
  useVirtualKeyboard();

  // 1. Practice Management
  const practiceStore = usePracticeManager();
  const { 
    practiceStack, practiceNotes, dailyNotes, completionHistory,
    completedToday, addToStack, removeFromStack, togglePracticeCompletion,
    updatePracticeNote, updateDailyNote, findModuleKey, getStreak,
    handleSaveCustomPractice
  } = practiceStore;

  // 2. Navigation & UI
  const nav = useNavigation();
  const { 
    activeTab, setActiveTab, activeWizard, setActiveWizard,
    navigationStack, linkedInsightId, sidebarOpen, setSidebarOpen,
    navigateBack, setActiveWizardAndLink, handleTabChange
  } = nav;

  // 3. Integrated Insights State
  const [integratedInsights, setIntegratedInsights] = useState([]);

  // 4. AI & User Session
  const user = useUserSession(
    integratedInsights, [], practiceStack, [], [], dailyNotes, completionHistory
  );
  
  const ai = useAIServices(
    practiceStack, integratedInsights, corePractices,
    practiceNotes, completedToday, user.userProfile
  );

  // 5. Wizard Sessions & History
  const wizards = useWizardSessions(
    user.userId, practiceStack, practiceNotes, completedToday, user.userProfile,
    ai.setIntelligentGuidance, setIntegratedInsights, integratedInsights,
    navigateBack, setActiveTab, setActiveWizard
  );

  // 6. Modals & Games
  const modals = useModalManager();

  // Helper for applying starter stacks
  const applyStarterStack = (practiceIds: string[]) => {
    const practicesToAdd = Object.values(corePractices).flat().filter(p => practiceIds.includes(p.id));
    practiceStore.setPracticeStack(practicesToAdd);
    setActiveTab('stack');
  };

  // Helper for practice explanation
  const handleExplainPractice = async (practice: any) => {
    modals.setExplanationModal({ isOpen: true, title: practice.name, explanation: "Aura is thinking..." });
    try {
      const explanation = await geminiService.explainPractice(practice);
      modals.setExplanationModal({ isOpen: true, title: practice.name, explanation });
    } catch (e) {
      modals.setExplanationModal({ isOpen: true, title: practice.name, explanation: "Sorry, I couldn't generate an explanation." });
    }
  };

  const handlePersonalizePractice = async (practiceId: string, personalizedSteps: string[]) => {
    practiceStore.setPracticeStack(prev => prev.map(p => {
      if (p.id === practiceId) {
        return { ...p, how: personalizedSteps, name: `${p.name} (Personalized)` };
      }
      return p;
    }));
    modals.setCustomizationModalPractice(null);
  };

  // Shadow Tool Handlers
  const onStart321 = useCallback(() => {
    wizards.drafts.setDraft321(null);
    setActiveWizardAndLink('321');
  }, [wizards.drafts.setDraft321, setActiveWizardAndLink]);

  const onResume321 = useCallback((id: string) => {
    setActiveWizardAndLink('321', id);
  }, [setActiveWizardAndLink]);

  const onStartIFS = useCallback(() => {
    wizards.drafts.setDraftIFS(null);
    setActiveWizardAndLink('ifs');
  }, [wizards.drafts.setDraftIFS, setActiveWizardAndLink]);

  const onResumeIFS = useCallback((id: string) => {
    setActiveWizardAndLink('ifs', id);
  }, [setActiveWizardAndLink]);

  const onStartMemoryRecon = useCallback(() => {
    wizards.drafts.setDraftMemoryRecon(null);
    setActiveWizardAndLink('memory-reconsolidation');
  }, [wizards.drafts.setDraftMemoryRecon, setActiveWizardAndLink]);

  const onResumeMemoryRecon = useCallback((id: string) => {
    setActiveWizardAndLink('memory-reconsolidation', id);
  }, [setActiveWizardAndLink]);

  const onStartShadowJournal = useCallback(() => {
    setActiveWizardAndLink('shadow-journaling');
  }, [setActiveWizardAndLink]);

  const onViewShadowSession = useCallback((session: any) => {
    modals.setViewingShadowSession(session);
  }, [modals.setViewingShadowSession]);

  const allPractices = Object.values(corePractices).flat();

  // Close mobile sidebar when tab is selected
  const handleMobileTabChange = useCallback((tab: ActiveTab) => {
    handleTabChange(tab);
    setSidebarOpen(false);
  }, [handleTabChange, setSidebarOpen]);

  return (
    <ToastProvider>
      <ErrorBoundary>
      <StorageQuotaWarning />
      <div className="flex h-screen bg-neutral-950 text-neutral-100 font-sans relative overflow-hidden">
      <OfflineIndicator />
      <div className="absolute inset-0 bg-black" />
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 opacity-60" />

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-shrink-0 relative z-20">
        <NavSidebar
          activeTab={activeTab}
          setActiveTab={handleTabChange} 
          onSignIn={() => user.setShowAuthModal(true)} 
          onExport={StorageManager.exportAll} 
          onImport={StorageManager.importAll} 
          onReset={() => { if(window.confirm('Reset all data?')) localStorage.clear(); window.location.reload(); }} 
          onSummonFlabbergaster={modals.onSummonFlabbergaster} 
          hasUnlockedFlabbergaster={modals.hasUnlockedFlabbergaster} 
        />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      <div className="md:hidden fixed top-0 left-0 h-screen w-64 z-40 transform transition-transform duration-300 ease-out" style={{transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)'}}>
        <NavSidebar activeTab={activeTab} setActiveTab={handleMobileTabChange} onSignIn={() => user.setShowAuthModal(true)} onExport={StorageManager.exportAll} onImport={StorageManager.importAll} onReset={() => { if(window.confirm('Reset all data?')) localStorage.clear(); window.location.reload(); }} onSummonFlabbergaster={modals.onSummonFlabbergaster} hasUnlockedFlabbergaster={modals.hasUnlockedFlabbergaster} />
      </div>

      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        <header className="flex items-center justify-between px-4 py-3 border-b border-accent/20 flex-shrink-0 min-h-[56px]">
          <div className="flex items-center gap-2">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 hover:bg-slate-800/50 rounded-lg transition-colors touch-target">
              {sidebarOpen ? <X size={24} className="text-accent" /> : <Menu size={24} className="text-slate-400" />}
            </button>
            <h1 className="md:hidden text-lg font-bold font-mono tracking-tighter bg-gradient-to-r from-accent to-accent-gold bg-clip-text text-transparent">Aura OS</h1>
            {navigationStack.length > 0 && (
              <button onClick={navigateBack} className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800/50 transition-colors text-slate-300 hover:text-accent">
                <span className="text-sm font-medium">Back</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 md:p-8 relative z-10" style={{background: 'linear-gradient(180deg, rgba(10, 10, 10, 0.4) 0%, rgba(10, 10, 10, 0.6) 100%)', backdropFilter: 'blur(4px)'}}>
          <Suspense fallback={<TabLoadingFallback />}>
            <TabRoutes
              activeTab={activeTab}
              practiceStack={practiceStack}
              removeFromStack={removeFromStack}
              practiceNotes={practiceNotes}
              updatePracticeNote={updatePracticeNote}
              addToStack={addToStack}
              handleExplainPractice={handleExplainPractice}
              completedToday={completedToday}
              togglePracticeCompletion={togglePracticeCompletion}
              dailyNotes={dailyNotes}
              updateDailyNote={updateDailyNote}
              findModuleKey={findModuleKey}
              starterStacks={starterStacks}
              applyStarterStack={applyStarterStack}
              aiLoading={ai.aiLoading}
              intelligentGuidance={ai.intelligentGuidance}
              isGuidanceLoading={ai.isGuidanceLoading}
              handleGenerateIntelligentGuidance={ai.handleGenerateIntelligentGuidance}
              integratedInsights={integratedInsights}
              allPractices={allPractices}
              aqalReport={ai.aqalReport}
              generateAqalReport={ai.generateAqalReport}
              setActiveWizardAndLink={setActiveWizardAndLink}
              userId={user.userId}
              attachmentAssessmentHistory={wizards.history.historyAttachment}
              historyAttachment={wizards.history.historyAttachment}
              history321={wizards.history.history321}
              historyIFS={wizards.history.historyIFS}
              memoryReconHistory={wizards.history.memoryReconHistory}
              shadowSessionHistory={wizards.history.shadowSessionHistory}
              draft321={wizards.drafts.draft321}
              draftIFS={wizards.drafts.draftIFS}
              draftMemoryRecon={wizards.drafts.draftMemoryRecon}
              setDraft321={wizards.drafts.setDraft321}
              setDraftIFS={wizards.drafts.setDraftIFS}
              partsLibrary={wizards.history.partsLibrary}
              markInsightAsAddressed={() => {}}
              openEnergyWorkGuide={() => modals.setIsEnergyWorkGuideOpen(true)}
              integralBodyPlans={wizards.history.integralBodyPlans}
              workoutPrograms={wizards.history.workoutPrograms}
              planHistory={wizards.history.integralBodyPlanHistory}
              logPlanFeedback={() => {}}
              getPlanProgress={() => null}
              updatePlanStatus={() => {}}
              journeyProgress={{visitedRegions: [], completedCards: [], earnedBadges: []}}
              updateJourneyProgress={() => {}}
              setHighlightPracticeId={() => {}}
              setLinkedInsightIdForBrowse={() => {}}
              onStart321={onStart321}
              onResume321={onResume321}
              onStartIFS={onStartIFS}
              onResumeIFS={onResumeIFS}
              onStartMemoryRecon={onStartMemoryRecon}
              onResumeMemoryRecon={onResumeMemoryRecon}
              onStartShadowJournal={onStartShadowJournal}
              onViewShadowSession={onViewShadowSession}
            />
          </Suspense>
        </div>
      </main>

      <div className="fixed bottom-0 right-0 z-50 pointer-events-none">
        <div className="pointer-events-auto">
          <Suspense fallback={
            <div className="fixed bottom-6 right-6 w-[56px] h-[56px] rounded-full bg-slate-800/60 backdrop-blur-md border border-slate-700 shadow-2xl flex items-center justify-center animate-pulse">
              <div className="w-6 h-6 bg-slate-600 rounded-full"></div>
            </div>
          }>
            <Coach
                userId={user.userId}
                practiceStack={practiceStack}
                completedCount={Object.values(completedToday).filter(Boolean).length}
                completionRate={practiceStack.length > 0 ? (Object.values(completedToday).filter(Boolean).length / practiceStack.length) * 100 : 0}
                timeCommitment={practiceStack.reduce((sum, p) => sum + p.timePerWeek, 0)}
                timeIndicator={"Balanced"}
                modules={modules}
                getStreak={getStreak}
                practiceNotes={practiceNotes}
                dailyNotes={dailyNotes}
                userProfile={user.userProfile}
            />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={<WizardLoadingFallback />}>
        <WizardRoutes
          activeWizard={activeWizard}
          linkedInsightId={linkedInsightId}
          navigateBack={navigateBack}
          getWizardSequenceContext={getWizardSequenceContext}
          getActiveInsightContext={() => {
            if (!linkedInsightId) return {};
            return integratedInsights.find((insight: any) => insight.id === linkedInsightId) || {};
          }}
          handleSave321Session={wizards.handlers.handleSave321Session}
          handleSaveIFSSession={wizards.handlers.handleSaveIFSSession}
          handleSaveBiasSession={wizards.handlers.handleSaveBiasSession}
          handleSaveBiasFinderSession={wizards.handlers.handleSaveBiasFinderSession}
          handleSaveSOSession={wizards.handlers.handleSaveSOSession}
          handleSavePSSession={wizards.handlers.handleSavePSSession}
          handleSavePMSession={wizards.handlers.handleSavePMSession}
          handleSaveKeganSession={wizards.handlers.handleSaveKeganSession}
          handleSaveRelationalSession={wizards.handlers.handleSaveRelationalSession}
          handleSaveJhanaSession={wizards.handlers.handleSaveJhanaSession}
          handleSaveSomaticPractice={wizards.handlers.handleSaveSomaticPractice}
          handleSaveRoleAlignmentSession={wizards.handlers.handleSaveRoleAlignmentSession}
          handleSaveEightZonesSession={wizards.handlers.handleSaveEightZonesSession}
          handleSaveAdaptiveCycleSession={wizards.handlers.handleSaveAdaptiveCycleSession}
          handleSaveBigMindSession={wizards.handlers.handleSaveBigMindSession}
          handleSaveMemoryReconSession={wizards.handlers.handleSaveMemoryReconSession}
          handleSaveShadowSession={wizards.handlers.handleSaveShadowSession}
          handleSaveIntegralBodyPlan={wizards.handlers.handleSaveIntegralBodyPlan}
          handleSaveWorkoutProgram={wizards.handlers.handleSaveWorkoutProgram}
          handleLaunchYangPractice={wizards.handlers.handleLaunchYangPractice}
          handleLaunchYinPractice={wizards.handlers.handleLaunchYinPractice}
          handleSaveSchemaSession={wizards.handlers.handleSaveSchemaSession}
          handleSaveImmunityToChange={wizards.handlers.handleSaveImmunityToChange}
          handleSaveContextAIRootCause={wizards.handlers.handleSaveContextAIRootCause}
          handleSaveMeditationWizard={wizards.handlers.handleSaveMeditationWizard}
          handleSaveBioenergetics={wizards.handlers.handleSaveBioenergetics}
          
          // Data Props
          draft321={wizards.drafts.draft321}
          draftIFS={wizards.drafts.draftIFS}
          handleSaveBioenergetics={wizards.handlers.handleSaveBioenergetics || (() => {})}
          handleSaveMeditationWizard={wizards.handlers.handleSaveMeditationWizard || (() => {})}
          draft321={wizards.drafts.draft321}
          draftIFS={wizards.drafts.draftIFS}
          draftBias={wizards.drafts.draftBias}
          draftBiasFinder={wizards.drafts.draftBiasFinder}
          draftSO={wizards.drafts.draftSO}
          draftPS={wizards.drafts.draftPS}
          draftPM={wizards.drafts.draftPM}
          draftKegan={wizards.drafts.draftKegan}
          draftRelational={wizards.drafts.draftRelational}
          draftRoleAlignment={wizards.drafts.draftRoleAlignment}
          draftEightZones={wizards.drafts.draftEightZones}
          draftBigMind={wizards.drafts.draftBigMind}
          draftMemoryRecon={wizards.drafts.draftMemoryRecon}
          draftSchemaSession={wizards.drafts.draftSchemaSession}
          setDraft321={wizards.drafts.setDraft321}
          setDraftIFS={wizards.drafts.setDraftIFS}
          setDraftBias={wizards.drafts.setDraftBias}
          setDraftBiasFinder={wizards.drafts.setDraftBiasFinder}
          setDraftSO={wizards.drafts.setDraftSO}
          setDraftPS={wizards.drafts.setDraftPS}
          setDraftPM={wizards.drafts.setDraftPM}
          setDraftKegan={wizards.drafts.setDraftKegan}
          setDraftRelational={wizards.drafts.setDraftRelational}
          setDraftRoleAlignment={wizards.drafts.setDraftRoleAlignment}
          setDraftEightZones={wizards.drafts.setDraftEightZones}
          setDraftBigMind={wizards.drafts.setDraftBigMind}
          setDraftMemoryRecon={wizards.drafts.setDraftMemoryRecon}
          setDraftSchemaSession={wizards.drafts.setDraftSchemaSession}
          partsLibrary={wizards.history.partsLibrary}
          markInsightAsAddressed={() => {}}
          userId={user.userId}
          practiceStack={practiceStack}
          completionHistory={completionHistory}
          addToStack={addToStack}
          integratedInsights={integratedInsights}
          corePractices={corePractices}
          currentPersonalizationSummary={null}
          history321={wizards.history.history321}
        />
      </Suspense>

      <ModalRoutes
        infoModalPractice={modals.infoModalPractice}
        setInfoModalPractice={modals.setInfoModalPractice}
        explanationModal={modals.explanationModal}
        setExplanationModal={modals.setExplanationModal}
        customizationModalPractice={modals.customizationModalPractice}
        setCustomizationModalPractice={modals.setCustomizationModalPractice}
        isCustomPracticeModalOpen={modals.isCustomPracticeModalOpen}
        setIsCustomPracticeModalOpen={modals.setIsCustomPracticeModalOpen}
        isGuidedPracticeGeneratorOpen={modals.isGuidedPracticeGeneratorOpen}
        setIsGuidedPracticeGeneratorOpen={modals.setIsGuidedPracticeGeneratorOpen}
        isEnergyWorkGuideOpen={modals.isEnergyWorkGuideOpen}
        setIsEnergyWorkGuideOpen={modals.setIsEnergyWorkGuideOpen}
        viewingShadowSession={modals.viewingShadowSession}
        setViewingShadowSession={modals.setViewingShadowSession}
        showAuthModal={user.showAuthModal}
        setShowAuthModal={user.setShowAuthModal}
        isFlabbergasterPortalOpen={modals.isFlabbergasterPortalOpen}
        setIsFlabbergasterPortalOpen={modals.setIsFlabbergasterPortalOpen}
        hasUnlockedFlabbergaster={modals.hasUnlockedFlabbergaster}
        onHiddenModeDiscovered={modals.onHiddenModeDiscovered}
        isGeometricGameOpen={modals.isGeometricGameOpen}
        setIsGeometricGameOpen={modals.setIsGeometricGameOpen}
        isVideoGameOpen={modals.isVideoGameOpen}
        setIsVideoGameOpen={modals.setIsVideoGameOpen}
        addToStack={addToStack}
        handleExplainPractice={handleExplainPractice}
        handlePersonalizePractice={handlePersonalizePractice}
        handleSaveCustomPractice={handleSaveCustomPractice}
        userId={user.userId}
        practiceStack={practiceStack}
      />
      </div>
      </ErrorBoundary>
    </ToastProvider>
  );
}