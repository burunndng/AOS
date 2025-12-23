/**
 * StorageManager - Centralized wrapper around localStorage
 * Provides type-safe access to browser storage with error handling
 */

export class StorageManager {
  /**
   * Get an item from storage (untyped)
   */
  static getUntyped(key: string): any {
    if (typeof window === 'undefined') return null;
    try {
      const item = localStorage.getItem(key);
      if (item === null) return null;
      return JSON.parse(item);
    } catch (e) {
      console.error(`[StorageManager] Error reading key "${key}":`, e);
      return null;
    }
  }

  /**
   * Set an item in storage (untyped)
   */
  static setUntyped(key: string, value: any): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`[StorageManager] Error writing key "${key}":`, e);
      throw e;
    }
  }

  /**
   * Delete an item from storage
   */
  static delete(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`[StorageManager] Error deleting key "${key}":`, e);
    }
  }

  /**
   * Export all items from storage
   */
  static exportAll(): Record<string, any> {
    if (typeof window === 'undefined') return {};
    try {
      const result: Record<string, any> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = this.getUntyped(key);
          result[key] = value;
        }
      }
      return result;
    } catch (e) {
      console.error('[StorageManager] Error exporting all:', e);
      return {};
    }
  }
}
