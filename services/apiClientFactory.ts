/**
 * Centralized API Client Factory
 * Single source of truth for all API client initialization
 *
 * Note: OpenRouter calls now route through /api/openrouter-proxy endpoint
 * No direct OpenRouter client needed for browser
 */

import OpenAI from 'openai';

// Lazy-initialized clients (singleton pattern)
let groqClient: OpenAI | null = null;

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
  groqClient = null;
}
