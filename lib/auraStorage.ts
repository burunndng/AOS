// lib/auraStorage.ts
import { StorageManager } from './storageManager';

const DEBOUNCE_DEFAULT = 250;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function prefixedKey(key: string) {
  return key.startsWith('aura-') ? key : `aura-${key}`;
}

export function readPersisted<T = unknown>(key: string): T | null {
  try {
    const k = prefixedKey(key);
    const value = StorageManager.getUntyped(k);
    return value as T | null;
  } catch (e) {
    console.error('[auraStorage] readPersisted error', e);
    return null;
  }
}

export function writePersisted<T = unknown>(key: string, value: T, debounceMs: number = DEBOUNCE_DEFAULT): Promise<void> {
  const k = prefixedKey(key);

  // If debounceMs <= 0, write immediately
  if (debounceMs <= 0) {
    try {
      StorageManager.setUntyped(k, value);
    } catch (e) {
      console.error('[auraStorage] writePersisted immediate error', e);
    }
    return Promise.resolve();
  }

  // Clear existing timer
  const existing = timers.get(k);
  if (existing) clearTimeout(existing);

  return new Promise((resolve) => {
    const t = setTimeout(() => {
      try {
        StorageManager.setUntyped(k, value);
      } catch (e) {
        console.error('[auraStorage] writePersisted debounced error', e);
      } finally {
        timers.delete(k);
        resolve();
      }
    }, debounceMs);
    timers.set(k, t);
  });
}

export function writePersistedImmediate<T = unknown>(key: string, value: T): void {
  try {
    const k = prefixedKey(key);
    // Cancel any pending timer
    const existing = timers.get(k);
    if (existing) {
      clearTimeout(existing);
      timers.delete(k);
    }
    StorageManager.setUntyped(k, value);
  } catch (e) {
    console.error('[auraStorage] writePersistedImmediate error', e);
  }
}

export function removePersisted(key: string): void {
  try {
    const k = prefixedKey(key);
    StorageManager.delete(k);
  } catch (e) {
    console.error('[auraStorage] removePersisted error', e);
  }
}

export function exportAll(): Record<string, any> {
  try {
    return StorageManager.exportAll();
  } catch (e) {
    console.error('[auraStorage] exportAll error', e);
    return {};
  }
}
