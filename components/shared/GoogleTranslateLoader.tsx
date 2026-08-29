import { useEffect } from 'react';

/**
 * GoogleTranslateLoader
 * ---------------------
 * Loads the official Google Translate widget (element.js) into a hidden
 * container so the `.goog-te-combo` select exists in the DOM. Without this,
 * the googtrans cookie + combo-poke technique used by LanguageSelector has
 * nothing to talk to and translation silently does nothing.
 *
 * Also exports `waitForGoogleCombo()` which resolves once the combo select
 * is injected and populated, and dispatches `google-translate-ready` on
 * `window` when the widget becomes usable.
 */

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: new (config: Record<string, unknown>, elementId: string) => unknown;
      };
    };
  }
}

export const GOOGLE_TRANSLATE_READY_EVENT = 'google-translate-ready';

const COMBO_POLL_INTERVAL_MS = 100;
const COMBO_TIMEOUT_MS = 10_000;

/**
 * Resolves with the `.goog-te-combo` select element once it exists and has
 * options, or `null` after `timeoutMs` if the widget never materialized
 * (script blocked, offline, etc.).
 */
export function waitForGoogleCombo(timeoutMs = COMBO_TIMEOUT_MS): Promise<HTMLSelectElement | null> {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (combo && combo.options.length > 0) {
        window.clearInterval(timer);
        resolve(combo);
        return;
      }
      if (Date.now() - startedAt > timeoutMs) {
        window.clearInterval(timer);
        resolve(null);
      }
    }, COMBO_POLL_INTERVAL_MS);
  });
}

export default function GoogleTranslateLoader() {
  useEffect(() => {
    // 1. Hidden container for the widget. Positioned off-screen rather than
    //    display:none — some browsers skip populating the combo when the
    //    container is fully hidden at init time.
    let container = document.getElementById('google_translate_element');
    if (!container) {
      container = document.createElement('div');
      container.id = 'google_translate_element';
      container.setAttribute('aria-hidden', 'true');
      container.style.position = 'fixed';
      container.style.top = '-9999px';
      container.style.left = '-9999px';
      container.style.width = '1px';
      container.style.height = '1px';
      container.style.overflow = 'hidden';
      document.body.appendChild(container);
    }

    // 2. Init callback invoked by element.js once it loads.
    window.googleTranslateElementInit = () => {
      try {
        const TranslateElement = window.google?.translate?.TranslateElement;
        if (!TranslateElement) {
          console.warn('[Translate] TranslateElement unavailable');
          return;
        }
        // autoDisplay: false — never auto-show the translate banner;
        // the user drives everything through LanguageSelector.
        new TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
        void waitForGoogleCombo().then((combo) => {
          if (combo) {
            window.dispatchEvent(new CustomEvent(GOOGLE_TRANSLATE_READY_EVENT));
          }
        });
      } catch (err) {
        console.error('[Translate] widget init failed:', err);
      }
    };

    // 3. Load the script once (StrictMode runs effects twice — guard by
    //    data attribute).
    if (!document.querySelector('script[data-google-translate]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.setAttribute('data-google-translate', 'true');
      script.onerror = () => console.warn('[Translate] failed to load element.js — translation unavailable');
      document.body.appendChild(script);
    }

    // No cleanup: the widget lives for the lifetime of the page session.
    // Removing it would tear down the combo mid-translation.
  }, []);

  return null;
}
