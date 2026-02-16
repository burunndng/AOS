/**
 * useAXISAnchor Hook
 * Manages the persistent identity anchor in localStorage
 */

import { useState, useEffect, useCallback } from 'react';
import type { AXISAnchor } from '../../../../types';
import { StorageManager } from '../../../../.claude/lib/storageManager.ts';

const STORAGE_KEY = 'aura-AXIS-anchor';

export function useAXISAnchor() {
  const [anchor, setAnchor] = useState<AXISAnchor | null>(null);
  const [loading, setLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const raw = StorageManager.getUntyped(STORAGE_KEY);
    if (raw) {
      try {
        const data = raw as any;
        if (data && typeof data === 'object' && 'content' in data) {
          setAnchor(data as AXISAnchor);
        } else {
          console.error('[AXIS] Invalid anchor data found in storage:', raw);
        }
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
      StorageManager.setUntyped(STORAGE_KEY, newAnchor);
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
