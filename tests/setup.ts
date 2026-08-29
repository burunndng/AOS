/**
 * Vitest Setup File
 * Runs before all tests to configure the testing environment
 */

import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Cleanup after each test case (e.g. clearing jsdom)
afterEach(() => {
  cleanup();
});

// Mock window.matchMedia (used by many UI components)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver (used by lazy loading components)
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
} as any;

// Mock ResizeObserver (used by D3 visualizations)
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
} as any;

// Mock localStorage
//
// Backed by a Proxy so that stored keys are *enumerable* on the object itself,
// matching real browser behaviour. Code that walks storage via
// `Object.keys(localStorage)` (e.g. StorageManager.exportAll) sees nothing at
// all against a plain closure-backed mock, which silently makes such code
// untestable. Also exposes `length` and `key()` from the Storage interface.
const localStorageMock = (() => {
  const store = new Map<string, string>();

  const api = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };

  const isApiMember = (prop: string) =>
    Object.prototype.hasOwnProperty.call(api, prop) || prop === 'length';

  return new Proxy(api as unknown as Storage, {
    get(target, prop, receiver) {
      if (typeof prop === 'string' && !isApiMember(prop) && store.has(prop)) {
        return store.get(prop);
      }
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      if (typeof prop === 'string' && !isApiMember(prop)) {
        store.set(prop, String(value));
        return true;
      }
      return Reflect.set(target, prop, value, receiver);
    },
    deleteProperty(target, prop) {
      if (typeof prop === 'string' && store.has(prop)) {
        store.delete(prop);
        return true;
      }
      return Reflect.deleteProperty(target, prop);
    },
    has(target, prop) {
      if (typeof prop === 'string' && store.has(prop)) return true;
      return Reflect.has(target, prop);
    },
    ownKeys() {
      // Only the stored entries are enumerable, as in the browser.
      return Array.from(store.keys());
    },
    getOwnPropertyDescriptor(target, prop) {
      if (typeof prop === 'string' && store.has(prop)) {
        return {
          value: store.get(prop),
          writable: true,
          enumerable: true,
          configurable: true,
        };
      }
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
  });
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

// Mock console methods to reduce noise in test output (optional)
// Uncomment if you want quieter test runs
// global.console = {
//   ...console,
//   error: vi.fn(),
//   warn: vi.fn(),
// };
