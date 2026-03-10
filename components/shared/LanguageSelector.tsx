import React, { useState, useEffect, useRef } from 'react';
import AstralCompassIcon from '../visualizations/SacredGeometryIcons/AstralCompassIcon';

const LANGUAGES = [
  { code: '', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
  { code: 'it', label: 'Italiano' },
  { code: 'ja', label: '日本語' },
  { code: 'zh-CN', label: '中文' },
  { code: 'ar', label: 'العربية' },
];

const LS_KEY = 'aura-language';

function getCurrentLang(): string {
  // Check googtrans cookie
  const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
  return match ? match[1] : '';
}

function applyLanguage(code: string) {
  if (code === '') {
    // Reset: remove cookie and reload
    document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=/en/en; path=/`;
    const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (select) {
      select.value = 'en';
      select.dispatchEvent(new Event('change'));
    }
    return;
  }
  document.cookie = `googtrans=/en/${code}; path=/`;
  const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
  if (select) {
    select.value = code;
    select.dispatchEvent(new Event('change'));
  }
}

export default function LanguageSelector() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>(() => localStorage.getItem(LS_KEY) ?? '');
  const ref = useRef<HTMLDivElement>(null);

  // On mount, restore saved preference
  useEffect(() => {
    const saved = localStorage.getItem(LS_KEY) ?? '';
    if (saved && saved !== getCurrentLang()) {
      applyLanguage(saved);
    }
  }, []);

  // Close on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  function select(code: string) {
    setCurrent(code);
    localStorage.setItem(LS_KEY, code);
    applyLanguage(code);
    setOpen(false);
  }

  const currentLabel = LANGUAGES.find(l => l.code === current)?.label ?? 'English';

  return (
    <div ref={ref} className="relative w-full">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium font-sans text-neutral-400 hover:text-teal-300 hover:bg-teal-900/20 hover:border hover:border-teal-500/40 transition-all duration-500 group shadow-sm hover:shadow-md touch-target"
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15), inset 0 1px 2px rgba(255,255,255,0.03)', backdropFilter: 'blur(8px)' }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <AstralCompassIcon size={16} className="flex-shrink-0 group-hover:scale-110 transition-transform duration-500 text-neutral-400 group-hover:text-teal-300" />
        <span className="flex-1 text-left">{currentLabel}</span>
        <span className={`text-neutral-600 text-xs transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute bottom-full left-0 mb-1 w-full rounded-lg overflow-hidden z-50"
          style={{
            background: 'rgba(15,12,20,0.97)',
            border: '1px solid rgba(94,234,212,0.2)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            backdropFilter: 'blur(16px)',
          }}
        >
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              role="option"
              aria-selected={current === lang.code}
              onClick={() => select(lang.code)}
              className={`w-full text-left px-4 py-2.5 text-xs font-sans transition-colors duration-150 ${
                current === lang.code
                  ? 'text-teal-300 bg-teal-900/30'
                  : 'text-neutral-400 hover:text-teal-200 hover:bg-teal-900/20'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
