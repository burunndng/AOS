// services/translationService.ts
import { getOpenRouterClient } from './apiClientFactory';

// Cache for translations to avoid redundant API calls
const translationCache = new Map<string, string>();

/**
 * Translate text to Spanish using OpenRouter gpt-oss-20b model
 * Includes caching to reduce API calls for repeated translations
 */
export async function translateToSpanish(text: string): Promise<string> {
  // Check cache first
  const cacheKey = `es:${text}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  // Return original if empty
  if (!text || text.trim() === '') {
    return text;
  }

  try {
    const client = getOpenRouterClient();
    
    const response = await client.chat.completions.create({
      model: 'openai/gpt-oss-20b',
      messages: [
        {
          role: 'system',
          content: 'You are a professional translator. Translate the given English text to Spanish. Preserve formatting, maintain technical terms appropriately, and ensure natural, idiomatic Spanish. Return ONLY the translation, nothing else.'
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.3, // Lower temperature for more consistent translations
      max_tokens: 2000,
    });

    const translation = response.choices[0]?.message?.content?.trim() || text;
    
    // Cache the translation
    translationCache.set(cacheKey, translation);
    
    return translation;
  } catch (error) {
    console.error('[Translation] Error translating text:', error);
    // Return original text on error
    return text;
  }
}

/**
 * Clear the translation cache
 */
export function clearTranslationCache(): void {
  translationCache.clear();
}

/**
 * Get cache size for debugging
 */
export function getTranslationCacheSize(): number {
  return translationCache.size;
}
