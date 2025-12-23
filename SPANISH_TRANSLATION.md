# Spanish Translation Feature

## Overview
The AOS app now supports displaying all text in Spanish using OpenRouter's `gpt-oss-20b` model for translation.

## How It Works

### 1. Language Toggle
Users can switch between English and Spanish by clicking the language button in the navigation sidebar:
- Desktop: Bottom of the left sidebar under "App Settings"
- Mobile: Bottom of the mobile menu drawer

The language preference is automatically saved to `localStorage` with the key `aura-language`.

### 2. Translation Infrastructure

#### Translation Service (`services/translationService.ts`)
- Uses OpenRouter's `gpt-oss-20b` model for high-quality translations
- Implements caching to reduce API calls for repeated text
- Falls back to original English text on errors

#### Language Context (`lib/LanguageContext.tsx`)
- React Context providing language state and translation functions
- Two translation methods:
  - `t(text)` - Async translation (returns Promise)
  - `tSync(text)` - Sync translation (returns cached or English)
- Manages localStorage persistence
- Wraps entire app in `index.tsx`

#### TranslatedText Component (`components/shared/TranslatedText.tsx`)
- Easy-to-use component for translating UI text
- Automatically handles loading states
- Falls back to English during translation

### 3. Usage Examples

#### Using the useLanguage hook:
```tsx
import { useLanguage } from '../../lib/LanguageContext';

function MyComponent() {
  const { language, setLanguage, t, tSync } = useLanguage();
  
  // Get current language
  console.log(language); // 'en' or 'es'
  
  // Switch language
  setLanguage('es');
  
  // Async translation
  const translatedText = await t('Welcome to Aura OS');
  
  // Sync translation (cached or fallback)
  const syncText = tSync('Practice Stack');
  
  return <div>{syncText}</div>;
}
```

#### Using the TranslatedText component:
```tsx
import { TranslatedText } from '../../components/shared/TranslatedText';

function MyComponent() {
  return (
    <div>
      <TranslatedText 
        text="Welcome to your practice journey"
        as="h1"
        className="text-2xl font-bold"
      />
      
      <TranslatedText 
        text="Get started by selecting a practice"
        as="p"
        className="text-gray-600"
      />
    </div>
  );
}
```

## Technical Details

### Storage
- **Key**: `aura-language`
- **Values**: `'en'` | `'es'`
- **Default**: `'en'`

### Translation Cache
- In-memory cache prevents redundant API calls
- Cleared when switching back to English
- Can be manually cleared with `clearTranslationCache()`

### Type Definitions
```typescript
// types.ts
export type Language = 'en' | 'es';

export interface UIPreferences {
  language: Language;
}
```

## Future Enhancements

Potential improvements for the translation system:

1. **Batch Translation**: Translate multiple strings in one API call
2. **Persistent Cache**: Save translations to localStorage
3. **Progressive Translation**: Translate visible content first
4. **Additional Languages**: Extend beyond Spanish
5. **Context-Aware Translation**: Pass page context for better translations
6. **Translation Management**: Admin interface to review/edit translations
7. **Offline Mode**: Pre-translate common strings

## Notes

- Translation happens on-demand when language is set to Spanish
- Original English text always displays first, then updates when translation completes
- API calls are minimized through aggressive caching
- Falls back gracefully to English on any errors
- Compatible with all existing components without requiring changes
