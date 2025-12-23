// components/shared/TranslatedText.tsx
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../lib/LanguageContext';

interface TranslatedTextProps {
  text: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  [key: string]: any; // Allow other props
}

/**
 * Component that automatically translates text based on current language
 * Falls back to original text while loading or on error
 */
export function TranslatedText({ text, as: Component = 'span', className, ...props }: TranslatedTextProps) {
  const { language, t } = useLanguage();
  const [translatedText, setTranslatedText] = useState(text);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (language === 'en') {
      setTranslatedText(text);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    t(text).then(translated => {
      if (isMounted) {
        setTranslatedText(translated);
        setIsLoading(false);
      }
    }).catch(error => {
      console.error('[TranslatedText] Translation error:', error);
      if (isMounted) {
        setTranslatedText(text);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [text, language, t]);

  return React.createElement(
    Component,
    { className: isLoading ? `${className} opacity-70` : className, ...props },
    translatedText
  );
}
