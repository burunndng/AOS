import { useState, useCallback, useEffect } from 'react';
import { useStorage as useLocalStorage } from './useStorage';
import { ActiveTab, NavigationEntry } from '../types';
import { resolveWizardId } from '../data/wizardRegistry';

export function useNavigation() {
  const [activeTab, setActiveTab] = useLocalStorage<ActiveTab>('activeTab', 'dashboard');
  const [activeWizard, _setActiveWizard] = useLocalStorage<string | null>('activeWizard', null);
  const [navigationStack, setNavigationStack] = useState<NavigationEntry[]>([]);
  const [linkedInsightId, setLinkedInsightId] = useState<string | undefined>(undefined);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lastClosedWizard, setLastClosedWizard] = useState<string | null>(null);

  // Capture the last closed wizard when setting activeWizard to null
  const setActiveWizard = useCallback((wizardId: string | null) => {
    if (wizardId === null && activeWizard !== null) {
      setLastClosedWizard(activeWizard);
    }
    // Canonicalize legacy/aliased ids (e.g. '3-2-1' -> '321') before storing;
    // identity for ids that already match a route.
    _setActiveWizard(wizardId === null ? null : resolveWizardId(wizardId) ?? wizardId);
  }, [activeWizard, _setActiveWizard]);

  const navigateTo = useCallback((
    newTab: ActiveTab,
    wizardId?: string | null,
    insightId?: string | null
  ) => {
    // Push current state to navigation stack (max 10 entries)
    const currentEntry: NavigationEntry = {
      tab: activeTab,
      activeWizard: activeWizard,
      linkedInsightId: linkedInsightId,
      timestamp: Date.now(),
    };

    setNavigationStack(prev => {
      const updated = [...prev, currentEntry];
      return updated.slice(-9);
    });

    setActiveTab(newTab);
    setActiveWizard(wizardId ?? null);
    setLinkedInsightId(insightId ?? undefined);
  }, [activeTab, activeWizard, linkedInsightId, setActiveTab, setActiveWizard]);

  const navigateBack = useCallback(() => {
    if (navigationStack.length === 0) {
      setActiveWizard(null);
      return;
    }

    setNavigationStack(prev => {
      const newStack = [...prev];
      const previousEntry = newStack.pop();

      if (previousEntry) {
        setActiveTab(previousEntry.tab);
        setActiveWizard(previousEntry.activeWizard ?? null);
        setLinkedInsightId(previousEntry.linkedInsightId);
      }

      return newStack;
    });
  }, [navigationStack, setActiveTab, setActiveWizard]);

  const setActiveWizardAndLink = useCallback((wizardName: string | null, insightId?: string) => {
    if (wizardName === 'aqal') {
      navigateTo('aqal', null, insightId);
      return;
    }
    navigateTo(activeTab, wizardName, insightId);
  }, [activeTab, navigateTo]);

  const handleTabChange = useCallback((tab: ActiveTab) => {
    navigateTo(tab);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [navigateTo]);

  return {
    activeTab,
    setActiveTab,
    activeWizard,
    setActiveWizard,
    navigationStack,
    linkedInsightId,
    setLinkedInsightId,
    sidebarOpen,
    setSidebarOpen,
    navigateTo,
    navigateBack,
    setActiveWizardAndLink,
    handleTabChange,
    lastClosedWizard,
    setLastClosedWizard,
  };
}
