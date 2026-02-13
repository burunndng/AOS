/**
 * Tree of Life Coaching Service
 *
 * Handles AI calls for Kabbalistic coaching across all 11 Sephirot.
 * Uses the archetypal system prompts from treeOfLifePrompts.ts
 * Integrates with OpenRouter for LLM access.
 */

import { generateOpenRouterResponse, OpenRouterMessage } from './openRouterService';
import { buildSystemPrompt, getSephira } from '../constants/treeOfLifePrompts';

interface TreeOfLifeCoachingResponse {
  success: boolean;
  text: string;
  error?: string;
}

/**
 * Post-process Tree of Life coaching response
 * Removes hedging, cleans markdown, enforces length limits
 */
function postProcessResponse(text: string): string {
  // Remove hedging phrases
  let cleaned = text.replace(/^(Well|Ah|Look|So|Hmm),?\s+/i, '');
  cleaned = cleaned.replace(/^(Yeah|Actually|I mean|You know),?\s+/i, '');

  // Remove markdown
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1'); // Bold
  cleaned = cleaned.replace(/\*(.+?)\*/g, '$1'); // Italic
  cleaned = cleaned.replace(/^#+\s+(.+)$/gm, '$1'); // Headers
  cleaned = cleaned.replace(/^\s*[-*+]\s+/gm, ''); // Lists

  // Enforce 200-word limit for coaching responses (allowing more nuance than Scarlett)
  const words = cleaned.split(/\s+/).filter(w => w.length > 0);
  if (words.length > 200) {
    cleaned = words.slice(0, 200).join(' ');
    const lastPeriod = cleaned.lastIndexOf('.');
    if (lastPeriod > cleaned.length - 20) {
      cleaned = cleaned.substring(0, lastPeriod + 1);
    } else {
      cleaned += '...';
    }
  }

  return cleaned.trim();
}

/**
 * Call Tree of Life Coach for a specific Sephira
 * @param sephiraId - The Sephira ID (e.g., 'kether', 'tiferet')
 * @param messages - Conversation history
 * @returns Coaching response with success status
 */
export async function callTreeOfLifeCoach(
  sephiraId: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<TreeOfLifeCoachingResponse> {
  try {
    // Get the Sephira metadata and build complete system prompt
    const sephira = getSephira(sephiraId);
    if (!sephira) {
      return {
        success: false,
        text: '',
        error: `Unknown Sephira: ${sephiraId}`
      };
    }

    const systemPrompt = buildSystemPrompt(sephira);

    // Build OpenRouter message format
    const openRouterMessages: OpenRouterMessage[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map(msg => ({
        role: msg.role === 'user' ? ('user' as const) : ('assistant' as const),
        content: msg.content
      }))
    ];

    // Call Grok via OpenRouter
    const response = await generateOpenRouterResponse(
      openRouterMessages,
      undefined,
      {
        model: 'x-ai/grok-4.1-fast',
        maxTokens: 300, // Allow more tokens for deeper coaching
        temperature: 0.6, // Slightly higher creativity than Scarlett's 0.5
      }
    );

    if (!response.success) {
      return {
        success: false,
        text: '',
        error: response.error || `Failed to get coaching response for ${sephira.name}`
      };
    }

    const processedText = postProcessResponse(response.text);

    return {
      success: true,
      text: processedText
    };
  } catch (error) {
    console.error('[TreeOfLifeCoach] Error:', error);
    return {
      success: false,
      text: '',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
