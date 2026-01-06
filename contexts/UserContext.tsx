import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useUserSession } from '../hooks/useUserSession';
import { usePracticeContext } from './PracticeContext';
import { StorageManager } from '../lib/storageManager';
import { STORAGE_KEYS } from '../lib/storageSchemas';

const UserContext = createContext<ReturnType<typeof useUserSession> | undefined>(undefined);

// Additional context for sharing Integrated Insights globally (shared between User and AI)
const InsightsContext = createContext<{
  integratedInsights: any[];
  setIntegratedInsights: React.Dispatch<React.SetStateAction<any[]>>;
} | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const { practiceStack, dailyNotes, completionHistory } = usePracticeContext();

  // Load integratedInsights from storage on mount
  const [integratedInsights, setIntegratedInsightsState] = useState<any[]>(() => {
    console.time('[UserProvider] Loading integratedInsights from storage');
    try {
      const stored = StorageManager.get(STORAGE_KEYS.INTEGRATED_INSIGHTS);
      console.log('[UserProvider] integratedInsights loaded:', stored?.length || 0, 'items');
      console.timeEnd('[UserProvider] Loading integratedInsights from storage');
      return stored || [];
    } catch (err) {
      console.error('[UserProvider] Error loading integratedInsights:', err);
      console.timeEnd('[UserProvider] Loading integratedInsights from storage');
      return [];
    }
  });

  // Wrapper that persists integratedInsights to storage
  const setIntegratedInsights = (value: any[] | ((prev: any[]) => any[])) => {
    setIntegratedInsightsState(prev => {
      const newValue = typeof value === 'function' ? value(prev) : value;
      // Persist to storage (StorageManager will cap to 75)
      StorageManager.set(STORAGE_KEYS.INTEGRATED_INSIGHTS, newValue);
      return newValue;
    });
  };

  // useUserSession expects: integratedInsights, sessionHistory321, practiceStack, historyIFS, memoryReconHistory, dailyNotes, completionHistory
  // We pass empty arrays for histories that aren't available yet to break circular dependency
  // Real history aggregation happens in ContextAggregator or specialized hooks
  const userSession = useUserSession(
    integratedInsights,
    [], // sessionHistory321 - TODO: Wire up from WizardContext
    practiceStack,
    [], // historyIFS
    [], // memoryReconHistory
    dailyNotes,
    completionHistory
  );

  return (
    <InsightsContext.Provider value={{ integratedInsights, setIntegratedInsights }}>
      <UserContext.Provider value={userSession}>
        {children}
      </UserContext.Provider>
    </InsightsContext.Provider>
  );
}

export function useUserContext() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserContext must be used within a UserProvider');
  }
  return context;
}

export function useInsightsContext() {
  const context = useContext(InsightsContext);
  if (context === undefined) {
    throw new Error('useInsightsContext must be used within a UserProvider');
  }
  return context;
}
