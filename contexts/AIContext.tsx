import React, { createContext, useContext, ReactNode } from 'react';
import { useAIServices } from '../hooks/useAIServices';
import { useIntelligenceGuidance } from '../hooks/useIntelligenceGuidance';
import { usePracticeContext } from './PracticeContext';
import { useUserContext } from './UserContext';
import { useInsightsContext } from './InsightsContext';
import { practices as corePractices } from '../constants';

type AIContextValue = ReturnType<typeof useAIServices> & ReturnType<typeof useIntelligenceGuidance>;

const AIContext = createContext<AIContextValue | undefined>(undefined);

export function AIProvider({ children }: { children: ReactNode }) {
  const { practiceStack, practiceNotes, completedToday } = usePracticeContext();
  const { userProfile, userId } = useUserContext();
  const { integratedInsights } = useInsightsContext();

  const aiServices = useAIServices(
    practiceStack,
    integratedInsights,
    corePractices,
    practiceNotes,
    completedToday,
    userProfile,
    userId
  );
  const guidance = useIntelligenceGuidance(
    userId,
    userProfile,
    practiceStack,
    practiceNotes,
    integratedInsights,
    completedToday
  );

  const value = { ...aiServices, ...guidance };

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
}

export function useAIContext() {
  const context = useContext(AIContext);
  if (context === undefined) {
    throw new Error('useAIContext must be used within an AIProvider');
  }
  return context;
}
