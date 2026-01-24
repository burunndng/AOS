/**
 * useAXISAnchor Hook
 * Manages the persistent identity anchor in localStorage
 */

import { useState, useEffect, useCallback } from 'react';
import type { AXISAnchor } from '../../../../types';

const STORAGE_KEY = 'aura-AXIS-anchor';

export function useAXISAnchor() {
  const [anchor, setAnchor] = useState<AXISAnchor | null>(null);
  const [loading, setLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const data = JSON.parse(raw) as AXISAnchor;
        setAnchor(data);
      } catch (e) {
        console.error('[AXIS] Failed to parse anchor:', e);
      }
    }
    setLoading(false);
  }, []);

  // Save anchor to localStorage
  const saveAnchor = useCallback((content: string) => {
    const newAnchor: AXISAnchor = {
      content,
      updatedAt: new Date().toISOString(),
    };
    setAnchor(newAnchor);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newAnchor));
    } catch (e) {
      console.error('[AXIS] Failed to save anchor:', e);
    }
  }, []);

  // Create initial anchor if none exists
  const createAnchor = useCallback((content: string) => {
    saveAnchor(content);
  }, [saveAnchor]);

  return {
    anchor,
    loading,
    saveAnchor,
    createAnchor,
    hasAnchor: !!anchor?.content,
  };
}
