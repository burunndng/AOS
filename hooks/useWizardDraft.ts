import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useWizardDraft - Auto-save wizard state to localStorage
 *
 * Usage:
 * const [draft, updateDraft, saveDraft, clearDraft, isDirty] = useWizardDraft('wizardName', initialData);
 *
 * Features:
 * - Auto-saves to localStorage every 30 seconds (configurable)
 * - Manual save via saveDraft() callback
 * - Resume unfinished wizards on page reload
 * - Tracks dirty state (has unsaved changes)
 * - Clears draft on completion
 */

interface UseWizardDraftOptions {
  autoSaveInterval?: number; // milliseconds, default 30000
  storageKeyPrefix?: string; // default 'aura-wizard-draft'
}

export function useWizardDraft<T>(
  wizardId: string,
  initialData: T | null = null,
  options: UseWizardDraftOptions = {}
): [T | null, (data: T) => void, (data: T) => void, () => void, boolean] {
  const { autoSaveInterval = 30000, storageKeyPrefix = 'aura-wizard-draft' } = options;

  const storageKey = `${storageKeyPrefix}-${wizardId}`;
  const [draft, setDraft] = useState<T | null>(() => {
    // Attempt to load from localStorage on mount
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        return JSON.parse(stored) as T;
      }
    } catch (error) {
      console.warn(`Failed to load draft for ${wizardId}:`, error);
    }
    return initialData || null;
  });

  const [isDirty, setIsDirty] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();

  /**
   * Save draft to localStorage
   */
  const saveDraft = useCallback(
    (data: T) => {
      try {
        setDraft(data);
        setIsDirty(false);
        localStorage.setItem(storageKey, JSON.stringify(data));
      } catch (error) {
        console.error(`Failed to save draft for ${wizardId}:`, error);
      }
    },
    [wizardId, storageKey]
  );

  /**
   * Clear draft from localStorage (call on completion)
   */
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
      setDraft(null);
      setIsDirty(false);
    } catch (error) {
      console.error(`Failed to clear draft for ${wizardId}:`, error);
    }
  }, [wizardId, storageKey]);

  /**
   * Auto-save effect
   * Saves draft periodically and on window beforeunload
   */
  useEffect(() => {
    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Set new auto-save timeout
    if (draft && isDirty) {
      autoSaveTimeoutRef.current = setTimeout(() => {
        try {
          localStorage.setItem(storageKey, JSON.stringify(draft));
          setIsDirty(false);
        } catch (error) {
          console.warn(`Auto-save failed for ${wizardId}:`, error);
        }
      }, autoSaveInterval);
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [draft, isDirty, autoSaveInterval, wizardId, storageKey]);

  /**
   * Save on window close/tab close
   */
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (draft && isDirty) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(draft));
        } catch (error) {
          console.warn(`Failed to save draft on unload:`, error);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [draft, isDirty, storageKey]);

  /**
   * Update draft and mark as dirty
   */
  const updateDraft = useCallback((data: T) => {
    setDraft(data);
    setIsDirty(true);
  }, []);

  return [draft, updateDraft, saveDraft, clearDraft, isDirty] as const;
}

export type UseWizardDraftReturn<T> = ReturnType<typeof useWizardDraft<T>>;
