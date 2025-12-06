import { useState, useCallback } from 'react';
import { StorageManager, StorageOptions } from '../lib/storage/manager';

export function useStorage<T>(
  key: string,
  initialValue: T,
  version: number = 1,
  validate?: (data: any) => data is T
): [T, (value: T | ((val: T) => T)) => void] {
  
  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState<T>(() => {
    const options: StorageOptions<T> = { key, version, validate };
    return StorageManager.get(options, initialValue);
  });

  // Return a wrapped version of useState's setter function that ...
  // ... persists the new value to localStorage.
  const setValue = useCallback((value: T | ((val: T) => T)) => {
    setStoredValue((current) => {
      const valueToStore = value instanceof Function ? value(current) : value;
      
      // Save to local storage
      const options: StorageOptions<T> = { key, version, validate };
      StorageManager.set(options, valueToStore);
      
      return valueToStore;
    });
  }, [key, version, validate]);

  return [storedValue, setValue];
}
