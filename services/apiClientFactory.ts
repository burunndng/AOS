/**
 * Centralized API Client Factory
 * Single source of truth for all API client initialization
 *
 * Removes duplication across services and provides:
 * - Consistent error handling
 * - Easy API key validation
 * - Lazy initialization to prevent crashes when keys missing
 */

import OpenAI from 'openai';

// Lazy-initialized clients (singleton pattern)
let openRouterClient: OpenAI | null = null;
let groqClient: OpenAI | null = null;

/**
 * Get or create OpenRouter client (for Grok and other models)
 */
export function getOpenRouterClient(): OpenAI {
  if (!openRouterClient) {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY is not set. Please configure your API key in .env.local as VITE_OPENROUTER_API_KEY.');
    }
    openRouterClient = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      dangerouslyAllowBrowser: true,
      defaultHeaders: {
        "HTTP-Referer": import.meta.env.VITE_SITE_URL || process.env.SITE_URL || "https://auraos.app",
        "X-Title": "Aura OS - Integral Life Practice"
      }
    });
  }
  return openRouterClient;
}

/**
 * Get or create Groq client
 */
export function getGroqClient(): OpenAI {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error('GROQ_API_KEY is not set. Please configure your API key.');
    }
    groqClient = new OpenAI({
      apiKey,
      baseURL: 'https://api.groq.com/openai/v1',
      dangerouslyAllowBrowser: true
    });
  }
  return groqClient;
}

/**
 * Reset clients (useful for testing or re-authentication)
 */
export function resetClients(): void {
  openRouterClient = null;
  groqClient = null;
}
