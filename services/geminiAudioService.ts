// services/geminiAudioService.ts
// Gemini 2.5 Flash Native Audio service for text-to-speech synthesis
// Uses Google's Gemini 2.5 Flash preview with native audio output

interface GeminiVoiceConfig {
  speed?: number;
  pitch?: number;
}

interface GeminiAudioRequest {
  contents: Array<{
    parts: Array<{
      text: string;
    }>;
  }>;
  generationConfig?: {
    temperature?: number;
    topK?: number;
    topP?: number;
  };
}

interface GeminiAudioResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        inlineData?: {
          mimeType: string;
          data: string; // base64 encoded audio
        };
      }>;
    };
  }>;
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

/**
 * Generate audio using Gemini 2.5 Flash Native Audio Preview API
 * @param text The text to synthesize
 * @param voiceConfig Optional voice configuration (speed, pitch)
 * @returns ArrayBuffer containing the audio data
 */
export async function generateAudioWithGemini(
  text: string,
  voiceConfig?: GeminiVoiceConfig
): Promise<ArrayBuffer> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY not set. Add it to your environment variables.');
  }

  // Build the prompt with voice instructions
  let prompt = `Please read this text aloud in a calm, therapeutic voice:\n\n${text}`;

  if (voiceConfig?.speed) {
    const speedDesc = voiceConfig.speed < 1 ? 'slower' : voiceConfig.speed > 1 ? 'faster' : 'normal';
    prompt += `\n\nSpeak at a ${speedDesc} pace.`;
  }

  if (voiceConfig?.pitch) {
    const pitchDesc = voiceConfig.pitch < 1 ? 'lower' : voiceConfig.pitch > 1 ? 'higher' : 'normal';
    prompt += ` Use a ${pitchDesc} pitch.`;
  }

  const requestBody: GeminiAudioRequest = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
    }
  };

  // Model: gemini-2.5-flash-native-audio-preview-12-2025
  const model = 'gemini-2.5-flash-native-audio-preview-12-2025';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Gemini API request failed: ${response.status} ${response.statusText}. ${
          errorData.error?.message || ''
        }`
      );
    }

    const data: GeminiAudioResponse = await response.json();

    if (data.error) {
      throw new Error(`Gemini API error: ${data.error.message}`);
    }

    // Extract audio from response
    const audioData = data.candidates?.[0]?.content?.parts?.find(
      (part) => part.inlineData?.mimeType.startsWith('audio/')
    )?.inlineData?.data;

    if (!audioData) {
      throw new Error('No audio data returned from Gemini API');
    }

    // Decode base64 to ArrayBuffer
    const binaryString = atob(audioData);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    return bytes.buffer;
  } catch (error) {
    console.error('[GeminiAudio] Error generating audio:', error);

    // Provide helpful fallback error
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to generate audio with Gemini. Please try again.');
  }
}

/**
 * Helper function to convert ArrayBuffer to base64 string
 * @param buffer The ArrayBuffer to convert
 * @returns Base64 encoded string
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Helper function to convert base64 string to ArrayBuffer
 * @param base64 The base64 string to convert
 * @returns ArrayBuffer
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}
