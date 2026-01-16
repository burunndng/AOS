/**
 * Bot Setup Service
 *
 * Handles initialization of the AI Coach bot user with proper metadata.
 * Calls the Supabase Edge Function: update-bot-metadata
 *
 * This service runs once during app initialization to ensure the bot user
 * has the correct metadata for identification as an AI system user.
 */

/**
 * Initialize bot metadata via Edge Function
 * Sets is_bot and bot_type in user_metadata
 *
 * @param botUserId - UUID of the bot user
 * @param functionKey - SUPABASE_FUNCTION_KEY (from env)
 * @returns true if metadata update successful or already set
 */
export const initializeBotMetadata = async (
  botUserId: string,
  functionKey: string
): Promise<boolean> => {
  try {
    if (!botUserId || !functionKey) {
      console.warn('[botSetupService] Missing botUserId or functionKey');
      return false;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      console.warn('[botSetupService] Missing VITE_SUPABASE_URL');
      return false;
    }

    const functionUrl = `${supabaseUrl.replace(/\/+$/, '')}/functions/v1/update-bot-metadata`;

    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': functionKey,
      },
      body: JSON.stringify({
        user_id: botUserId,
        metadata: {
          is_bot: true,
          bot_type: 'ai_coach',
          display_name: 'AI Coach',
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.warn(
        `[botSetupService] Failed to update bot metadata: ${response.status}`,
        text
      );
      return false;
    }

    console.log('[botSetupService] Bot metadata initialized successfully');
    return true;
  } catch (err) {
    console.error('[botSetupService] Error initializing bot metadata:', err);
    return false;
  }
};
