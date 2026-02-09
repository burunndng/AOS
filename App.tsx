import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { Menu, X } from 'lucide-react';

// Core Components (always loaded)
import NavSidebar from './components/shared/NavSidebar.tsx';
import BottomNavBar from './components/shared/BottomNavBar.tsx';
import SettingsFloatingButton from './components/shared/SettingsFloatingButton.tsx';
import LoadingFallback, { TabLoadingFallback, WizardLoadingFallback } from './components/shared/LoadingFallback.tsx';
import { OfflineIndicator } from './components/shared/OfflineIndicator';
import { useVirtualKeyboard } from './hooks/useVirtualKeyboard';
import ErrorBoundary from './components/shared/ErrorBoundary.tsx';
import { ToastProvider } from './components/shared/ToastContext.tsx';
import { StorageQuotaWarning } from './components/shared/StorageQuotaWarning.tsx';
import { StorageManager } from './.claude/lib/storageManager';
import AuthCallback from './components/AuthCallback.tsx';

// Lazy-loaded Core Enhancements
const AnimatedMerkabaCoach = lazy(() => import('./components/shared/AnimatedMerkabaCoach.tsx'));

// Routing Components
import TabRoutes from './components/TabRoutes.tsx';
import WizardRoutes from './components/WizardRoutes.tsx';
import ModalRoutes from './components/ModalRoutes.tsx';

// Types & Constants
import { practices as corePractices, starterStacks, modules } from './constants.ts';
import { ActiveTab, CustomPractice, ModuleKey } from './types.ts';

// Services
import * as aiService from './services/aiService.ts';
import { getWizardSequenceContext } from './services/wizardSequenceContext.ts';
import { startForumBot, stopForumBot } from './services/forumBotService.ts';
import { supabase } from './services/supabaseClient.ts';

import {
  PracticeProvider,
  UserProvider,
  InsightsProvider,
  AIProvider,
  WizardProvider,
  NavigationProvider,
  ModalProvider,
  usePracticeContext,
  useNavigationContext,
  useUserContext,
  useInsightsContext,
  useAIContext,
  useWizardContext,
  useModalContext
} from './contexts';
import { AuthProvider } from './contexts/AuthContext';

function AuraApp() {
  // Check if we're handling an auth callback
  const isAuthCallback = window.location.hash.includes('access_token') ||
                         window.location.hash.includes('error=');

  // If handling auth callback, show callback component
  if (isAuthCallback) {
    return <AuthCallback />;
  }

  useVirtualKeyboard();

  // 1. Practice Management
  const practiceStore = usePracticeContext();
  const {
    practiceStack, practiceNotes, dailyNotes, completionHistory,
    completedToday, addToStack, removeFromStack, togglePracticeCompletion,
    updatePracticeNote, updateDailyNote, findModuleKey, getStreak,
    handleSaveCustomPractice
  } = practiceStore;

  // 2. Navigation & UI
  const nav = useNavigationContext();
  const {
    activeTab, setActiveTab, activeWizard, setActiveWizard,
    navigationStack, linkedInsightId, sidebarOpen, setSidebarOpen,
    navigateBack, setActiveWizardAndLink, handleTabChange
  } = nav;

  // 3. Insights (now from context)
  const { integratedInsights } = useInsightsContext();

  // 4. AI & User Session
  const user = useUserContext();
  const ai = useAIContext();

  // 5. Wizard Sessions
  const wizards = useWizardContext();

  // 6. Modals
  const modals = useModalContext();

  // ... (keep helper functions like applyStarterStack, handleExplainPractice, etc.)
  // Note: These helpers might need to be moved or updated if they rely on local state that is now in context.
  // But since we destructured everything, they should largely work if variable names match.

  const applyStarterStack = (practiceIds: string[]) => {
    const practicesToAdd = Object.values(corePractices).flat().filter(p => practiceIds.includes(p.id));
    practiceStore.setPracticeStack(practicesToAdd);
    setActiveTab('stack');
  };

  const handleExplainPractice = async (practice: any) => {
    modals.setExplanationModal({ isOpen: true, title: practice.name, explanation: "Aura is thinking..." });
    try {
      const explanation = await aiService.explainPractice(practice);
      modals.setExplanationModal({ isOpen: true, title: practice.name, explanation });
    } catch (e) {
      modals.setExplanationModal({ isOpen: true, title: practice.name, explanation: "Sorry, I couldn't generate an explanation." });
    }
  };

  const handlePersonalizePractice = (practiceId: string, personalizedSteps: string[]) => {
    practiceStore.savePersonalizedPractice(practiceId, personalizedSteps);
    modals.setCustomizationModalPractice(null);
  };

  const onSaveCustomPractice = (practice: CustomPractice, module: ModuleKey) => {
    practiceStore.handleSaveCustomPractice(practice, module);
    modals.setIsCustomPracticeModalOpen(false);
  };

  const handleExport = useCallback(() => {
    // ... (keep implementation)
    console.log('Exporting data...');
    try {
      const data = StorageManager.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aura-backup-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log('Export complete');
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export data');
    }
  }, []);

  const handleImport = useCallback(() => {
    // ... (keep implementation)
    console.log('Starting import...');
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          StorageManager.importAll(data);
          window.location.reload();
        } catch (err) {
          console.error('Import failed:', err);
          alert('Failed to import data');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, []);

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

  const onStartPsychedelicPrep = useCallback(() => {
    wizards.drafts.setDraftPsychedelicJourney(null);
    setActiveWizardAndLink('psychedelic-prep');
  }, [wizards.drafts.setDraftPsychedelicJourney, setActiveWizardAndLink]);

  const onResumePsychedelicPrep = useCallback((id: string) => {
    setActiveWizardAndLink('psychedelic-prep', id);
  }, [setActiveWizardAndLink]);

  const onStartPsychedelicIntegration = useCallback(() => {
    wizards.drafts.setDraftPsychedelicJourney(null);
    setActiveWizardAndLink('psychedelic-integration');
  }, [wizards.drafts.setDraftPsychedelicJourney, setActiveWizardAndLink]);

  const onResumePsychedelicIntegration = useCallback((id: string) => {
    setActiveWizardAndLink('psychedelic-integration', id);
  }, [setActiveWizardAndLink]);

  const onViewShadowSession = useCallback((session: any) => {
    modals.setViewingShadowSession(session);
  }, [modals.setViewingShadowSession]);

  const allPractices = Object.values(corePractices).flat();

  const handleMobileTabChange = useCallback((tab: ActiveTab) => {
    handleTabChange(tab);
    setSidebarOpen(false);
  }, [handleTabChange, setSidebarOpen]);

  // Start automated forum bot when user is authenticated
  // Feature flag: VITE_ENABLE_FORUM_BOT (defaults to false)
  const forumBotEnabled = import.meta.env.VITE_ENABLE_FORUM_BOT === 'true';

  useEffect(() => {
    if (!forumBotEnabled) {
      console.log('[App] Forum bot is disabled (VITE_ENABLE_FORUM_BOT=false)');
      return;
    }

    // Try to start bot immediately (will skip if not authenticated)
    startForumBot();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        console.log('[App] User signed in, starting forum bot...');
        startForumBot();
      } else if (event === 'SIGNED_OUT') {
        console.log('[App] User signed out, stopping forum bot...');
        stopForumBot();
      }
    });

    return () => {
      stopForumBot();
      authListener?.subscription?.unsubscribe();
    };
  }, [forumBotEnabled]);

  // ... (Rest of JSX is mostly same, just ensuring variables are available)
  return (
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
          onExport={() => modals.setIsExportWizardOpen(true)}
          onImport={handleImport}
          onReset={() => { if (window.confirm('Reset all data?')) localStorage.clear(); window.location.reload(); }}
          onSummonFlabbergaster={modals.onSummonFlabbergaster}
          hasUnlockedFlabbergaster={modals.hasUnlockedFlabbergaster}
        />
      </div>

      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        <header className="flex items-center justify-between px-4 py-3 border-b border-accent/20 flex-shrink-0 min-h-[56px] lg:flex md:flex hidden">
          <div className="flex items-center gap-2">
            {navigationStack.length > 0 && (
              <button onClick={navigateBack} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800/50 transition-colors text-slate-300 hover:text-accent">
                <span className="text-sm font-medium">Back</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 md:p-8 pb-28 lg:pb-8 relative z-10" style={{ background: 'linear-gradient(180deg, rgba(10, 10, 10, 0.4) 0%, rgba(10, 10, 10, 0.6) 100%)', backdropFilter: 'blur(4px)', WebkitOverflowScrolling: 'touch' }}>
          <Suspense fallback={<TabLoadingFallback />}>
            <TabRoutes
              activeTab={activeTab}
              openGuidedPracticeGenerator={() => modals.setIsGuidedPracticeGeneratorOpen(true)}
              setActiveTab={setActiveTab}
              practiceStack={practiceStack}
              removeFromStack={removeFromStack}
              practiceNotes={practiceNotes}
              updatePracticeNote={updatePracticeNote}
              openCustomPracticeModal={() => modals.setIsCustomPracticeModalOpen(true)}
              addToStack={addToStack}
              handleExplainPractice={handleExplainPractice}
              setCustomizationModalPractice={modals.setCustomizationModalPractice}
              highlightPracticeId={undefined}
              linkedInsightIdForBrowse={undefined}
              markInsightAsAddressedByPractice={() => { }}
              attachmentAssessmentHistory={wizards.history.historyAttachment}
              completedToday={completedToday}
              togglePracticeCompletion={togglePracticeCompletion}
              dailyNotes={dailyNotes}
              updateDailyNote={updateDailyNote}
              findModuleKey={findModuleKey}
              completionHistory={completionHistory}
              starterStacks={starterStacks}
              applyStarterStack={applyStarterStack}
              aiLoading={ai.aiLoading}
              aiError={null}
              intelligentGuidance={ai.intelligentGuidance}
              isGuidanceLoading={ai.isGuidanceLoading}
              guidanceError={null}
              handleGenerateIntelligentGuidance={ai.handleGenerateIntelligentGuidance}
              handleClearGuidanceCache={() => { }}
              integratedInsights={integratedInsights}
              allPractices={allPractices}
              personalizationSummary={null}
              aqalReport={ai.aqalReport}
              generateAqalReport={ai.generateAqalReport}
              setActiveWizardAndLink={setActiveWizardAndLink}
              userId={user.userId}
              historyAttachment={wizards.history.historyAttachment}
              handleSaveAttachmentAssessment={(session: any) => { }}
              history321={wizards.history.history321}
              historyIFS={wizards.history.historyIFS}
              memoryReconHistory={wizards.history.memoryReconHistory}
              shadowSessionHistory={wizards.history.shadowSessionHistory}
              draft321={wizards.drafts.draft321}
              draftIFS={wizards.drafts.draftIFS}
              draftMemoryRecon={wizards.drafts.draftMemoryRecon}
              draftPsychedelicJourney={wizards.drafts.draftPsychedelicJourney}
              setDraft321={wizards.drafts.setDraft321}
              setDraftIFS={wizards.drafts.setDraftIFS}
              partsLibrary={wizards.history.partsLibrary}
              markInsightAsAddressed={() => { }}
              openEnergyWorkGuide={() => modals.setIsEnergyWorkGuideOpen(true)}
              integralBodyPlans={wizards.history.integralBodyPlans}
              workoutPrograms={wizards.history.workoutPrograms}
              planHistory={wizards.history.integralBodyPlanHistory}
              logPlanFeedback={() => { }}
              getPlanProgress={() => null}
              updatePlanStatus={() => { }}
              journeyProgress={{ visitedRegions: [], completedCards: [], earnedBadges: [] }}
              updateJourneyProgress={() => { }}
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
            />
          </Suspense>
        </div>
      </main>

      <div className="fixed bottom-24 lg:bottom-6 right-6 z-50 pointer-events-none">
        <div className="pointer-events-auto">
          <Suspense fallback={
            <div className="w-[72px] h-[72px] rounded-full bg-slate-800/60 backdrop-blur-md border border-accent/20 shadow-2xl flex items-center justify-center animate-pulse">
              <div className="w-8 h-8 bg-slate-600 rounded-full"></div>
            </div>
          }>
            <AnimatedMerkabaCoach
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
              currentTab={activeTab}
              onUnlockFlabbergaster={modals.onSummonFlabbergaster}
              onNavigateToTab={handleTabChange}
              onAddPractice={addToStack}
              onOpenWizard={(id) => setActiveWizard(id as any)}
              onShowCelebration={() => {}}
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

          // Structured Data
          handlers={wizards.handlers}
          drafts={wizards.drafts}
          history={wizards.history as any}

          // Additional Context
          partsLibrary={wizards.history.partsLibrary}
          markInsightAsAddressed={() => { }}
          userId={user.userId}
          practiceStack={practiceStack}
          completionHistory={completionHistory}
          addToStack={addToStack}
          integratedInsights={integratedInsights}
          corePractices={corePractices as any}
          currentPersonalizationSummary={null}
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
        isExportWizardOpen={modals.isExportWizardOpen}
        setIsExportWizardOpen={modals.setIsExportWizardOpen}
        addToStack={addToStack}
        handleExplainPractice={handleExplainPractice}
        handlePersonalizePractice={handlePersonalizePractice}
        handleSaveCustomPractice={onSaveCustomPractice}
        userId={user.userId}
        practiceStack={practiceStack}
      />

      {/* Bottom Navigation Bar (Mobile Only) */}
      <BottomNavBar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
      />

      {/* Settings Floating Button (Mobile Only) */}
      <SettingsFloatingButton
        onExport={handleExport}
        onImport={handleImport}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <ErrorBoundary>
        <StorageQuotaWarning />
        <AuthProvider>
          <NavigationProvider>
            <PracticeProvider>
              <UserProvider>
                <InsightsProvider>
                  <AIProvider>
                    <WizardProvider>
                      <ModalProvider>
                        <AuraApp />
                      </ModalProvider>
                    </WizardProvider>
                  </AIProvider>
                </InsightsProvider>
              </UserProvider>
            </PracticeProvider>
          </NavigationProvider>
        </AuthProvider>
      </ErrorBoundary>
    </ToastProvider>
  );
}