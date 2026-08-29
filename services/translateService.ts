/**
 * translateService
 * ----------------
 * DOM-level machine translation using Google's public translate_a endpoints.
 *
 * Why not the official element.js widget? The widget relies on the googtrans
 * cookie + banner iframe machinery, which is unreliable inside Capacitor
 * webviews (the app is served from https://localhost, and the widget
 * frequently never initializes there). This engine does the same job — walk
 * text nodes, translate, watch for DOM changes — with plain fetch calls that
 * work identically on web, Android, and iOS.
 *
 * Design notes:
 * - Translations are cached per-language in localStorage (survives reloads,
 *   works offline for previously-seen strings).
 * - A MutationObserver re-translates text React renders after the initial
 *   sweep, so SPA navigation keeps working.
 * - Original text is kept in a WeakMap keyed by Text node; restore is driven
 *   by a separate Set of registered nodes (WeakMaps aren't enumerable).
 */

const T_ENDPOINT = 'https://translate.googleapis.com/translate_a/t';
const SINGLE_ENDPOINT = 'https://translate.googleapis.com/translate_a/single';
const CACHE_KEY = 'gt-dom-cache-v1';
export const LANG_STORAGE_KEY = 'aura-language';

const SKIP_SELECTOR =
  'script,style,noscript,textarea,code,pre,[contenteditable="true"],.notranslate,[translate="no"]';

const MAX_CACHE_PER_LANG = 800;
const CHUNK_SEGMENTS = 8;      // q params per batch request
const CHUNK_CHARS = 900;       // max total source chars per batch request
const FLUSH_DELAY_MS = 250;    // debounce for queue → network
const REQUEST_CONCURRENCY = 3; // parallel batch requests

interface TranslationCache {
  [lang: string]: Record<string, string>;
}

let cache: TranslationCache = loadCache();
let targetLang = '';
let observer: MutationObserver | null = null;
let started = false;

/** Queued nodes awaiting translation: node → trimmed source text */
const pending = new Map<Text, string>();
let flushTimer: number | null = null;

/** Original (English) text per translated node — WeakMap, not enumerable */
const originalText = new WeakMap<Text, string>();
/** The last value WE wrote to a node — used to ignore our own mutations */
const lastApplied = new WeakMap<Text, string>();
/** Strong registry of translated nodes, for restore-to-English sweeps */
const registeredNodes = new Set<Text>();

// ---------------------------------------------------------------------------
// Cache
// ---------------------------------------------------------------------------

function loadCache(): TranslationCache {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as TranslationCache) : {};
  } catch {
    return {};
  }
}

function persistCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Quota exceeded — drop the oldest language bucket and retry once
    const langs = Object.keys(cache);
    if (langs.length > 1) {
      delete cache[langs[0]];
      persistCache();
    } else {
      cache = {};
    }
  }
}

function setCached(lang: string, src: string, translated: string) {
  const bucket = cache[lang] ?? (cache[lang] = {});
  bucket[src] = translated;
  const keys = Object.keys(bucket);
  if (keys.length > MAX_CACHE_PER_LANG) delete bucket[keys[0]];
}

// ---------------------------------------------------------------------------
// DOM traversal
// ---------------------------------------------------------------------------

function isSkippable(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent) return true;
  if (parent.closest(SKIP_SELECTOR)) return true;
  return false;
}

function collectTextNodes(root: Node): Text[] {
  const out: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node: Node): number => {
      const text = node as Text;
      if (!text.nodeValue || !text.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      if (isSkippable(text)) return NodeFilter.FILTER_REJECT;
      // Skip pure numbers/punctuation/dates — nothing to translate
      if (!/[A-Za-z]/.test(text.nodeValue)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let current = walker.nextNode();
  while (current) {
    out.push(current as Text);
    current = walker.nextNode();
  }
  return out;
}

function sweepAll() {
  // Prune disconnected nodes from the registry while we're at it
  for (const node of registeredNodes) {
    if (!node.isConnected) {
      registeredNodes.delete(node);
      lastApplied.delete(node);
      originalText.delete(node);
    }
  }
  collectTextNodes(document.body).forEach(queueNode);
}

// ---------------------------------------------------------------------------
// Apply / restore
// ---------------------------------------------------------------------------

function applyTranslation(node: Text, rawOriginal: string, translated: string) {
  if (!originalText.has(node)) originalText.set(node, rawOriginal);
  const lead = rawOriginal.slice(0, rawOriginal.length - rawOriginal.trimStart().length);
  const trail = rawOriginal.slice(rawOriginal.trimEnd().length);
  const next = lead + translated + trail;
  lastApplied.set(node, next);
  registeredNodes.add(node);
  if (node.nodeValue !== next) node.nodeValue = next;
}

function restoreEnglish() {
  for (const node of registeredNodes) {
    const orig = originalText.get(node);
    const applied = lastApplied.get(node);
    // Only restore if the node still shows OUR translation — if React
    // rewrote it (re-render), React's own text is already correct English.
    if (node.isConnected && orig !== undefined && applied !== undefined && node.nodeValue === applied) {
      node.nodeValue = orig;
    }
    registeredNodes.delete(node);
    lastApplied.delete(node);
    originalText.delete(node);
  }
}

// ---------------------------------------------------------------------------
// Queue & network
// ---------------------------------------------------------------------------

function queueNode(node: Text) {
  if (targetLang === '') return;
  if (!node.isConnected) return;
  if (isSkippable(node)) return;
  const raw = node.nodeValue ?? '';
  const trimmed = raw.trim();
  if (!trimmed || !/[A-Za-z]/.test(trimmed)) return;

  // Ignore our own writes (mutation observer may route them back here)
  const applied = lastApplied.get(node);
  if (applied !== undefined && trimmed === applied.trim()) return;

  // Cache hit — apply immediately, no network
  const cached = cache[targetLang]?.[trimmed];
  if (cached !== undefined) {
    applyTranslation(node, raw, cached);
    return;
  }

  pending.set(node, trimmed);
  scheduleFlush();
}

function scheduleFlush() {
  if (flushTimer !== null) return;
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    void flushPending();
  }, FLUSH_DELAY_MS);
}

async function flushPending() {
  if (targetLang === '' || pending.size === 0) return;
  const lang = targetLang;
  const entries = Array.from(pending.entries());
  pending.clear();

  // Dedupe identical strings across the DOM — one network hit per unique text
  const sources = Array.from(new Set(entries.map(e => e[1])));
  const groups = chunkSources(sources);

  await runPool(groups, REQUEST_CONCURRENCY, async group => {
    const translations = await translateBatch(group, lang);
    if (!translations) return; // leave English on failure
    group.forEach((src, i) => setCached(lang, src, translations[i]));
    for (const [node, src] of entries) {
      const idx = group.indexOf(src);
      if (idx === -1) continue;
      const current = (node.nodeValue ?? '').trim();
      if (current === src) {
        applyTranslation(node, node.nodeValue ?? '', translations[idx]);
      } else if (current && node.isConnected) {
        // React changed the text between queue and flush — re-queue
        pending.set(node, current);
        scheduleFlush();
      }
    }
  });

  persistCache();
}

function chunkSources(sources: string[]): string[][] {
  const groups: string[][] = [];
  let current: string[] = [];
  let chars = 0;
  for (const s of sources) {
    if (current.length >= CHUNK_SEGMENTS || chars + s.length > CHUNK_CHARS) {
      if (current.length) groups.push(current);
      current = [];
      chars = 0;
    }
    current.push(s);
    chars += s.length;
  }
  if (current.length) groups.push(current);
  return groups;
}

async function runPool<T>(items: T[], concurrency: number, worker: (item: T) => Promise<void>): Promise<void> {
  let i = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      await worker(items[idx]);
    }
  });
  await Promise.all(runners);
}

/**
 * Batch endpoint. translate_a/t accepts multiple q params and returns one
 * translation per q, in order — either ["a","b"] or [["a","src"],...].
 */
async function translateBatch(sources: string[], lang: string): Promise<string[] | null> {
  const params = new URLSearchParams();
  params.set('client', 'gtx');
  params.set('sl', 'en');
  params.set('tl', lang);
  params.set('ie', 'UTF-8');
  params.set('oe', 'UTF-8');
  for (const s of sources) params.append('q', s);
  try {
    const res = await fetch(`${T_ENDPOINT}?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let text = await res.text();
    if (text.startsWith(")]}'")) text = text.slice(text.indexOf('\n') + 1);
    const data: unknown = JSON.parse(text);
    const normalized = normalizeTResponse(data);
    if (normalized && normalized.length === sources.length) return normalized;
    return await translateEach(sources, lang);
  } catch {
    return await translateEach(sources, lang);
  }
}

function normalizeTResponse(data: unknown): string[] | null {
  if (!Array.isArray(data) || data.length === 0) return null;
  if (typeof data[0] === 'string') return data as string[];
  if (Array.isArray(data[0])) {
    const out = (data as unknown[][]).map(seg =>
      Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : null
    );
    if (out.every(s => typeof s === 'string')) return out as string[];
  }
  return null;
}

/** Fallback: one request per source via the classic single endpoint. */
async function translateEach(sources: string[], lang: string): Promise<string[] | null> {
  const results = await Promise.all(
    sources.map(async (source): Promise<string | null> => {
      try {
        const params = new URLSearchParams({
          client: 'gtx',
          sl: 'en',
          tl: lang,
          dt: 't',
          ie: 'UTF-8',
          oe: 'UTF-8',
          q: source,
        });
        const res = await fetch(`${SINGLE_ENDPOINT}?${params.toString()}`);
        if (!res.ok) return null;
        const data: unknown = await res.json();
        const segments = Array.isArray(data) && Array.isArray(data[0]) ? data[0] : null;
        if (!segments) return null;
        return (segments as unknown[][])
          .map(seg => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
          .join('');
      } catch {
        return null;
      }
    })
  );
  return results.every(r => r !== null) ? (results as string[]) : null;
}

// ---------------------------------------------------------------------------
// MutationObserver — keep translations alive across React re-renders
// ---------------------------------------------------------------------------

function handleMutations(records: MutationRecord[]) {
  if (targetLang === '') return;
  for (const record of records) {
    if (record.type === 'characterData') {
      const node = record.target as Text;
      const applied = lastApplied.get(node);
      const trimmed = (node.nodeValue ?? '').trim();
      if (applied !== undefined && trimmed === applied.trim()) continue; // our own write
      // React rewrote this node in English — forget stale state, re-queue
      originalText.delete(node);
      lastApplied.delete(node);
      registeredNodes.delete(node);
      queueNode(node);
    } else if (record.type === 'childList') {
      record.addedNodes.forEach(added => {
        if (added.nodeType === Node.TEXT_NODE) {
          queueNode(added as Text);
        } else if (added.nodeType === Node.ELEMENT_NODE) {
          collectTextNodes(added).forEach(queueNode);
        }
      });
    }
  }
}

function ensureObserver() {
  if (observer || !document.body) return;
  observer = new MutationObserver(handleMutations);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Apply a language ("" or "en" = English / turn off translation). */
export async function setLanguage(code: string): Promise<void> {
  localStorage.setItem(LANG_STORAGE_KEY, code);
  pending.clear();
  if (flushTimer !== null) {
    window.clearTimeout(flushTimer);
    flushTimer = null;
  }

  if (code === '' || code === 'en') {
    targetLang = '';
    restoreEnglish();
    observer?.disconnect();
    observer = null;
    return;
  }

  // Reset any previous translation first (handles e.g. es → fr switches)
  restoreEnglish();
  targetLang = code;
  ensureObserver();
  sweepAll();
  scheduleFlush();
}

/** Restore a saved language on app boot. Call once from App mount. */
export function initTranslation(): void {
  if (started) return;
  started = true;
  const saved = localStorage.getItem(LANG_STORAGE_KEY) ?? '';
  if (saved && saved !== 'en') {
    // Let the initial render settle before the first full sweep
    window.setTimeout(() => {
      const now = localStorage.getItem(LANG_STORAGE_KEY) ?? '';
      if (now === saved) void setLanguage(saved);
    }, 300);
  }
}

export function getCurrentLanguage(): string {
  return targetLang;
}
