import React, { createContext, useContext, ReactNode } from 'react';
import { useWizardSessions } from '../hooks/useWizardSessions';
import { useUserContext } from './UserContext';
import { useInsightsContext } from './InsightsContext';
import { usePracticeContext } from './PracticeContext';
import { useAIContext } from './AIContext';
import { useNavigationContext } from './NavigationContext';

const WizardContext = createContext<ReturnType<typeof useWizardSessions> | undefined>(undefined);

export function WizardProvider({ children }: { children: ReactNode }) {
  const { userId, userProfile } = useUserContext();
  const { practiceStack, practiceNotes, completedToday } = usePracticeContext();
  const { setIntelligentGuidance } = useAIContext();
  const { integratedInsights, setIntegratedInsights } = useInsightsContext();
  const { navigateBack, setActiveTab, setActiveWizard } = useNavigationContext();

  const wizardSessions = useWizardSessions(
    userId,
    practiceStack,
    practiceNotes,
    completedToday,
    userProfile,
    setIntelligentGuidance,
    setIntegratedInsights,
    integratedInsights,
    navigateBack,
    setActiveTab,
    setActiveWizard
  );

  return (
    <WizardContext.Provider value={wizardSessions}>
      {children}
    </WizardContext.Provider>
  );
}

export function useWizardContext() {
  const context = useContext(WizardContext);
  if (context === undefined) {
    throw new Error('useWizardContext must be used within a WizardProvider');
  }
  return context;
}
