// lib/LanguageContext.tsx
import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Language } from '../types';
import { translateToSpanish } from '../services/translationService';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => Promise<string>;
  tSync: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'aura-language';

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  // Initialize from localStorage or default to English
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return (stored === 'es' ? 'es' : 'en') as Language;
    } catch {
      return 'en';
    }
  });

  // Track translations for synchronous access
  const [translations, setTranslations] = useState<Map<string, string>>(new Map());

  // Save to localStorage when language changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
      console.error('[LanguageContext] Error saving language preference:', error);
    }
  }, [language]);

  // Clear translations when switching back to English
  useEffect(() => {
    if (language === 'en') {
      setTranslations(new Map());
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  // Async translation function
  const t = useCallback(async (text: string): Promise<string> => {
    if (language === 'en' || !text) {
      return text;
    }

    // Check if already translated
    if (translations.has(text)) {
      return translations.get(text)!;
    }

    try {
      const translated = await translateToSpanish(text);
      // Cache the translation
      setTranslations(prev => new Map(prev).set(text, translated));
      return translated;
    } catch (error) {
      console.error('[LanguageContext] Translation error:', error);
      return text;
    }
  }, [language, translations]);

  // Synchronous translation function (returns English or cached translation)
  const tSync = useCallback((text: string): string => {
    if (language === 'en' || !text) {
      return text;
    }

    // Return cached translation if available, otherwise return English
    return translations.get(text) || text;
  }, [language, translations]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
    tSync,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
