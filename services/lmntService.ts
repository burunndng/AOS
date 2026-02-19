/**
 * @deprecated This service is deprecated. TTS functionality has been migrated to Gemini.
 * This file remains because IFSWizard still uses LMNTSession and decodePCMAudio.
 * Remove after IFSWizard TTS is migrated to Gemini.
 */
// services/lmntService.ts
// LMNT WebSocket service for text-to-speech synthesis
// Uses LMNT's ultra-low latency speech session API

export interface LMNTConfig {
  apiKey: string;
  voice: string;
  format?: 'mp3' | 'pcm_s16le' | 'pcm_f32le' | 'ulaw' | 'webm';
  sampleRate?: 24000 | 16000 | 8000;
  language?: string;
  returnExtras?: boolean;
}

export interface LMNTDuration {
  text: string;
  start: number;
  duration: number;
}

export interface LMNTExtras {
  durations?: LMNTDuration[];
  buffer_empty?: boolean;
  warning?: string;
}

export interface LMNTCallbacks {
  onAudio?: (audioData: ArrayBuffer) => void;
  onExtras?: (extras: LMNTExtras) => void;
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (error: Event) => void;
}

/**
 * LMNT WebSocket client for streaming text-to-speech
 */
export class LMNTSession {
  private ws: WebSocket | null = null;
  private config: Required<LMNTConfig>;
  private callbacks: LMNTCallbacks;
  private isInitialized = false;

  constructor(config: LMNTConfig, callbacks: LMNTCallbacks = {}) {
    this.config = {
      apiKey: config.apiKey,
      voice: config.voice,
      format: config.format || 'pcm_s16le',
      sampleRate: config.sampleRate || 24000,
      language: config.language || 'auto',
      returnExtras: config.returnExtras ?? true,
    };
    this.callbacks = callbacks;
  }

  /**
   * Connect to LMNT WebSocket endpoint
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket('wss://api.lmnt.com/v1/ai/speech/stream');

        this.ws.onopen = () => {
          console.log('[LMNT] WebSocket connected');

          // Send initial configuration message
          const initMessage = {
            'X-API-Key': this.config.apiKey,
            voice: this.config.voice,
            format: this.config.format,
            sample_rate: this.config.sampleRate,
            language: this.config.language,
            return_extras: this.config.returnExtras,
          };

          this.ws?.send(JSON.stringify(initMessage));
          this.isInitialized = true;

          if (this.callbacks.onOpen) {
            this.callbacks.onOpen();
          }

          resolve();
        };

        this.ws.onmessage = (event) => {
          if (typeof event.data === 'string') {
            // JSON extras data
            try {
              const extras: LMNTExtras = JSON.parse(event.data);
              if (this.callbacks.onExtras) {
                this.callbacks.onExtras(extras);
              }
            } catch (e) {
              // Check for error message
              try {
                const errorMsg = JSON.parse(event.data);
                if (errorMsg.error) {
                  console.error('[LMNT] Server error:', errorMsg.error);
                }
              } catch {}
            }
          } else if (event.data instanceof Blob) {
            // Audio data
            event.data.arrayBuffer().then((audioData) => {
              if (this.callbacks.onAudio) {
                this.callbacks.onAudio(audioData);
              }
            });
          }
        };

        this.ws.onerror = (error) => {
          console.error('[LMNT] WebSocket error:', error);
          if (this.callbacks.onError) {
            this.callbacks.onError(error);
          }
          reject(error);
        };

        this.ws.onclose = (event) => {
          console.log('[LMNT] WebSocket closed', event.code, event.reason);
          this.isInitialized = false;
          if (this.callbacks.onClose) {
            this.callbacks.onClose(event);
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Send text to synthesize
   */
  sendText(text: string): void {
    if (!this.isInitialized || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('[LMNT] Cannot send text: WebSocket not connected');
      return;
    }

    this.ws.send(JSON.stringify({ text }));
  }

  /**
   * Flush the buffer (trigger synthesis of pending text)
   */
  flush(): void {
    if (!this.isInitialized || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('[LMNT] Cannot flush: WebSocket not connected');
      return;
    }

    this.ws.send(JSON.stringify({ flush: true }));
  }

  /**
   * Signal end of text stream and close connection
   */
  finish(): void {
    if (!this.isInitialized || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('[LMNT] Cannot finish: WebSocket not connected');
      return;
    }

    this.ws.send(JSON.stringify({ eof: true }));
  }

  /**
   * Close the WebSocket connection immediately
   */
  close(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.isInitialized = false;
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.isInitialized && this.ws?.readyState === WebSocket.OPEN;
  }
}

/**
 * Helper function to decode PCM audio data for playback
 */
export async function decodePCMAudio(
  pcmData: ArrayBuffer,
  audioContext: AudioContext,
  sampleRate: number,
  format: 'pcm_s16le' | 'pcm_f32le' = 'pcm_s16le'
): Promise<AudioBuffer> {
  const numChannels = 1; // Mono audio

  if (format === 'pcm_s16le') {
    // 16-bit signed integer PCM
    const dataInt16 = new Int16Array(pcmData);
    const frameCount = dataInt16.length;
    const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);
    const channelData = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i] / 32768.0; // Convert to float [-1, 1]
    }

    return buffer;
  } else {
    // 32-bit float PCM
    const dataFloat32 = new Float32Array(pcmData);
    const frameCount = dataFloat32.length;
    const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);
    const channelData = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataFloat32[i];
    }

    return buffer;
  }
}
