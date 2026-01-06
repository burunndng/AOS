import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { StorageManager } from '../lib/storageManager';
import { STORAGE_KEYS } from '../lib/storageSchemas';
import { IntegratedInsight } from '../types';

interface InsightsContextValue {
  integratedInsights: IntegratedInsight[];
  setIntegratedInsights: React.Dispatch<React.SetStateAction<IntegratedInsight[]>>;
  isLoading: boolean;
}

const InsightsContext = createContext<InsightsContextValue | undefined>(undefined);

export function InsightsProvider({ children }: { children: ReactNode }) {
  const [integratedInsights, setIntegratedInsightsState] = useState<IntegratedInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load integratedInsights AFTER initial render (non-blocking)
  useEffect(() => {
    // Defer to next tick to avoid blocking initial render
    const timer = setTimeout(() => {
      console.time('[InsightsProvider] Loading integratedInsights');
      try {
        const stored = StorageManager.get(STORAGE_KEYS.INTEGRATED_INSIGHTS);
        console.log('[InsightsProvider] Loaded', stored?.length || 0, 'insights');
        setIntegratedInsightsState(stored || []);
      } catch (err) {
        console.error('[InsightsProvider] Error loading insights:', err);
      } finally {
        console.timeEnd('[InsightsProvider] Loading integratedInsights');
        setIsLoading(false);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Wrapper that persists integratedInsights to storage
  const setIntegratedInsights = (value: IntegratedInsight[] | ((prev: IntegratedInsight[]) => IntegratedInsight[])) => {
    setIntegratedInsightsState(prev => {
      const newValue = typeof value === 'function' ? value(prev) : value;
      // Persist to storage (StorageManager will cap to 75)
      StorageManager.set(STORAGE_KEYS.INTEGRATED_INSIGHTS, newValue);
      return newValue;
    });
  };

  return (
    <InsightsContext.Provider value={{ integratedInsights, setIntegratedInsights, isLoading }}>
      {children}
    </InsightsContext.Provider>
  );
}

export function useInsightsContext() {
  const context = useContext(InsightsContext);
  if (context === undefined) {
    throw new Error('useInsightsContext must be used within an InsightsProvider');
  }
  return context;
}
