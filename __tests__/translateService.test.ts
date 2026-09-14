import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  chunkSources,
  normalizeTResponse,
  setLanguage,
  getTranslationStatus,
  subscribeTranslationStatus,
  LANG_STORAGE_KEY,
} from '../services/translateService';

/** Poll until `predicate` is true or the timeout elapses (real timers). */
async function waitFor(predicate: () => boolean, timeout = 2000) {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeout) throw new Error('waitFor timed out');
    await new Promise(resolve => setTimeout(resolve, 25));
  }
}

function mockFetchBatch(translationsFor: (q: string[]) => string[]) {
  return vi.fn(async (url: string) => {
    const parsed = new URL(url);
    const qs = parsed.searchParams.getAll('q');
    return {
      ok: true,
      text: async () => JSON.stringify(translationsFor(qs)),
      json: async () => [translationsFor(qs).map((t, i) => [t, qs[i]])],
    } as unknown as Response;
  });
}

describe('translateService helpers', () => {
  describe('chunkSources', () => {
    it('preserves order and caps each group at 8 segments', () => {
      const sources = Array.from({ length: 9 }, (_, i) => `s${i}`);
      const groups = chunkSources(sources);
      expect(groups).toHaveLength(2);
      expect(groups[0]).toEqual(sources.slice(0, 8));
      expect(groups[1]).toEqual(['s8']);
      expect(groups.flat()).toEqual(sources);
    });

    it('splits groups when the character budget would be exceeded', () => {
      const sources = ['a'.repeat(400), 'b'.repeat(400), 'c'.repeat(400), 'd'.repeat(400)];
      const groups = chunkSources(sources);
      // 400+400 fits under 900; adding a third (1200) does not.
      expect(groups).toHaveLength(2);
      expect(groups[0]).toHaveLength(2);
      expect(groups[1]).toHaveLength(2);
    });

    it('keeps an oversized single source in its own group', () => {
      const groups = chunkSources(['x'.repeat(1200), 'short']);
      expect(groups).toHaveLength(2);
      expect(groups[0]).toEqual(['x'.repeat(1200)]);
      expect(groups[1]).toEqual(['short']);
    });

    it('returns no empty groups for an empty input', () => {
      expect(chunkSources([])).toEqual([]);
    });
  });

  describe('normalizeTResponse', () => {
    it('accepts the flat string-array shape', () => {
      expect(normalizeTResponse(['Hola', 'Mundo'])).toEqual(['Hola', 'Mundo']);
    });

    it('accepts the nested [translation, source] shape', () => {
      expect(
        normalizeTResponse([
          ['Hola', 'Hello'],
          ['Mundo', 'World'],
        ]),
      ).toEqual(['Hola', 'Mundo']);
    });

    it('returns null for garbage rather than a partial list', () => {
      expect(normalizeTResponse(null)).toBeNull();
      expect(normalizeTResponse({})).toBeNull();
      expect(normalizeTResponse([])).toBeNull();
      expect(normalizeTResponse([[123, 'x']])).toBeNull();
    });
  });

  describe('status channel', () => {
    beforeEach(() => {
      localStorage.clear();
      document.body.innerHTML = '';
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      void setLanguage('');
    });

    it('reports off for English and syncs the document language', async () => {
      await setLanguage('en');
      expect(getTranslationStatus()).toBe('off');
      // English is stored as an empty value. tests/setup.ts mocks localStorage
      // with `store[key] || null`, which coerces '' to null — hence toBeFalsy.
      expect(localStorage.getItem(LANG_STORAGE_KEY)).toBeFalsy();
      expect(document.documentElement.lang).toBe('en');
    });

    it('goes translating -> ready and applies translations on success', async () => {
      const seen: string[] = [];
      const unsubscribe = subscribeTranslationStatus(s => seen.push(s));
      document.body.innerHTML = '<p>Ready path probe</p>';
      vi.stubGlobal('fetch', mockFetchBatch(() => ['Traducido']));

      await setLanguage('es');
      expect(getTranslationStatus()).toBe('translating');
      expect(document.documentElement.lang).toBe('es');

      await waitFor(() => getTranslationStatus() === 'ready');
      await waitFor(() => document.body.textContent === 'Traducido');
      expect(seen).toContain('translating');
      expect(seen[seen.length - 1]).toBe('ready');

      unsubscribe();
      expect(getTranslationStatus()).toBe('ready');
    });

    it('goes degraded when every network batch fails', async () => {
      document.body.innerHTML = '<p>Failure path probe</p>';
      vi.stubGlobal('fetch', vi.fn(async () => {
        throw new Error('offline');
      }));

      await setLanguage('fr');
      await waitFor(() => getTranslationStatus() === 'degraded');
      // Untranslated text is preserved, not blanked.
      expect(document.body.textContent).toBe('Failure path probe');
    });

    it('unsubscribes cleanly', async () => {
      const listener = vi.fn();
      const unsubscribe = subscribeTranslationStatus(listener);
      unsubscribe();
      await setLanguage('');
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('translatable attributes', () => {
    beforeEach(() => {
      localStorage.clear();
      document.body.innerHTML = '';
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      void setLanguage('');
    });

    it('translates placeholder, title, alt, and aria-label', async () => {
      document.body.innerHTML =
        '<input id="q" placeholder="Search rituals">' +
        '<button id="b" title="Close panel" aria-label="Open settings">x</button>' +
        '<img id="i" alt="Temple diagram">';
      vi.stubGlobal('fetch', mockFetchBatch(qs => qs.map(q => `[${q}]`)));

      await setLanguage('es');
      await waitFor(() => getTranslationStatus() === 'ready');
      await waitFor(
        () =>
          document.getElementById('q')?.getAttribute('placeholder') === '[Search rituals]',
      );

      expect(document.getElementById('b')?.getAttribute('title')).toBe('[Close panel]');
      expect(document.getElementById('b')?.getAttribute('aria-label')).toBe('[Open settings]');
      expect(document.getElementById('i')?.getAttribute('alt')).toBe('[Temple diagram]');
    });

    it('restores attribute originals when returning to English', async () => {
      document.body.innerHTML = '<input id="q" placeholder="Search rituals">';
      vi.stubGlobal('fetch', mockFetchBatch(() => ['Buscar']));

      await setLanguage('es');
      await waitFor(
        () => document.getElementById('q')?.getAttribute('placeholder') === 'Buscar',
      );

      await setLanguage('');
      expect(document.getElementById('q')?.getAttribute('placeholder')).toBe('Search rituals');
      expect(getTranslationStatus()).toBe('off');
    });

    it('skips numeric-only attribute values and leaves them in place', async () => {
      document.body.innerHTML = '<input id="n" placeholder="12345">';
      vi.stubGlobal('fetch', mockFetchBatch(qs => qs.map(q => `[${q}]`)));

      await setLanguage('es');
      await waitFor(() => getTranslationStatus() === 'ready');
      expect(document.getElementById('n')?.getAttribute('placeholder')).toBe('12345');
    });

    it('leaves attributes in English when the network fails', async () => {
      document.body.innerHTML = '<input id="q" placeholder="Search rituals">';
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          throw new Error('offline');
        }),
      );

      await setLanguage('de');
      await waitFor(() => getTranslationStatus() === 'degraded');
      expect(document.getElementById('q')?.getAttribute('placeholder')).toBe('Search rituals');
    });
  });
});
