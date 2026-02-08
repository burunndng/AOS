// services/geminiAudioService.ts
// Gemini 2.5 Flash audio synthesis service for text-to-speech
// Uses Google's Gemini API with audio response modality

interface GeminiVoiceConfig {
  voiceName?: string; // One of 30 prebuilt voices (default: "Kore")
}

interface GeminiAudioRequest {
  contents: Array<{
    parts: Array<{
      text: string;
    }>;
  }>;
  generationConfig: {
    responseModalities: ['AUDIO'];
    speechConfig: {
      voiceConfig: {
        prebuiltVoiceConfig: {
          voiceName: string;
        };
      };
    };
  };
}

interface GeminiAudioResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        inlineData?: {
          mimeType: string;
          data: string; // base64 encoded PCM audio (24kHz, mono)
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
 * Generate audio using Gemini 2.5 Flash with audio response modality
 * @param text The text to synthesize
 * @param voiceConfig Optional voice configuration (voiceName)
 * @returns ArrayBuffer containing the PCM audio data (24kHz, mono)
 */
export async function generateAudioWithGemini(
  text: string,
  voiceConfig?: GeminiVoiceConfig
): Promise<ArrayBuffer> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_GEMINI_API_KEY not set. Add it to your environment variables.');
  }

  // Available voices: Zephyr, Puck, Charon, Kore, Fenrir, Leda, Orus, Aoede, Callirrhoe,
  // Autonoe, Enceladus, Iapetus, Umbriel, Algieba, Despina, Erinome, Algenib, Rasalgethi,
  // Laomedeia, Achernar, Alnilam, Schedar, Gacrux, Pulcherrima, Achird, Zubenelgenubi,
  // Vindemiatrix, Sadachbia, Sadaltager, Sulafat
  const voiceName = voiceConfig?.voiceName || 'Kore'; // Default: calm, therapeutic voice

  const requestBody: GeminiAudioRequest = {
    contents: [
      {
        parts: [
          {
            text: text
          }
        ]
      }
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: voiceName
          }
        }
      }
    }
  };

  // Model: gemini-2.5-flash with audio response modality
  const model = 'gemini-2.5-flash';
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
        `Gemini audio synthesis request failed: ${response.status} ${response.statusText}. ${
          errorData.error?.message || 'Check that VITE_GEMINI_API_KEY is valid and audio output is enabled.'
        }`
      );
    }

    const data: GeminiAudioResponse = await response.json();

    if (data.error) {
      throw new Error(`Gemini audio synthesis error: ${data.error.message}`);
    }

    // Extract audio from response (PCM audio at 24kHz, mono)
    const audioData = data.candidates?.[0]?.content?.parts?.find(
      (part) => part.inlineData?.mimeType.startsWith('audio/')
    )?.inlineData?.data;

    if (!audioData) {
      throw new Error('No audio data returned from Gemini audio synthesis. The response may not contain audio output.');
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
    throw new Error('Failed to synthesize audio with Gemini. Please check your API key and try again.');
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
