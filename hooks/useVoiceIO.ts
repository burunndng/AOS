// hooks/useVoiceIO.ts
// Integrated voice IO: mic recording → STT (gemini-3.1-flash-lite via OpenRouter) → text
// TTS: text → geminiAudioService → audio playback

import { useState, useRef, useCallback } from 'react';
import { generateAudioWithGemini } from '../services/geminiAudioService';

const STT_MODEL = 'google/gemini-3.1-flash-lite-preview';
const OPENROUTER_PROXY = '/api/openrouter-proxy';
const SILENCE_THRESHOLD = 0.01; // RMS below this = silence
const SILENCE_DURATION_MS = 1500; // stop recording after 1.5s silence

export type VoiceIOState = 'idle' | 'recording' | 'transcribing' | 'speaking' | 'error';

interface UseVoiceIOOptions {
  onTranscript: (text: string) => void; // called with transcribed text — caller feeds it to sendText()
  onError?: (err: string) => void;
  voiceName?: string; // TTS voice, default 'Kore'
}

export function useVoiceIO({ onTranscript, onError, voiceName = 'Kore' }: UseVoiceIOOptions) {
  const [state, setState] = useState<VoiceIOState>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingRef = useRef(false);

  const stopRecording = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<string> => {
    // Convert blob to base64
    const arrayBuffer = await audioBlob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const base64Audio = btoa(binary);

    // Determine mime type
    const mimeType = audioBlob.type || 'audio/webm';

    // Send to OpenRouter as multimodal message
    // gemini-3.1-flash-lite-preview supports audio input
    const response = await fetch(OPENROUTER_PROXY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: STT_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'input_audio',
                input_audio: { data: base64Audio, format: mimeType.split('/')[1] || 'webm' },
              },
              {
                type: 'text',
                text: 'Transcribe this audio exactly. Return only the transcription, no other text.',
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0,
      }),
    });

    if (!response.ok) throw new Error(`STT proxy error: ${response.status}`);
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content?.trim() || '';
  }, []);

  const speakText = useCallback(async (text: string): Promise<void> => {
    if (!text || isPlayingRef.current) return;
    isPlayingRef.current = true;
    setState('speaking');
    try {
      const pcmData = await generateAudioWithGemini(text, { voiceName });

      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') await ctx.resume();

      // PCM from geminiAudioService is raw 16-bit signed, 24kHz, mono
      const int16 = new Int16Array(pcmData);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

      const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
      audioBuffer.copyToChannel(float32, 0);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => {
        isPlayingRef.current = false;
        setState('idle');
      };
      source.start(0);
    } catch (err) {
      isPlayingRef.current = false;
      setState('idle');
      console.error('[VoiceIO] TTS error:', err);
    }
  }, [voiceName]);

  const startRecording = useCallback(async () => {
    if (state !== 'idle') return;
    chunksRef.current = [];
    setState('recording');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, sampleRate: 16000 },
      });

      // Silence detection via AnalyserNode
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const detectSilence = () => {
        const buf = new Float32Array(analyser.fftSize);
        analyser.getFloatTimeDomainData(buf);
        const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length);
        if (rms < SILENCE_THRESHOLD) {
          if (!silenceTimerRef.current) {
            silenceTimerRef.current = setTimeout(() => {
              stopRecording();
              ctx.close();
            }, SILENCE_DURATION_MS);
          }
        } else {
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
          }
        }
        if (mediaRecorderRef.current?.state === 'recording') requestAnimationFrame(detectSilence);
      };

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        setState('transcribing');
        try {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
          const transcript = await transcribeAudio(blob);
          if (transcript) {
            onTranscript(transcript);
            setState('idle');
          } else {
            setState('idle');
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Transcription failed';
          onError?.(msg);
          setState('error');
          setTimeout(() => setState('idle'), 2000);
        }
      };

      recorder.start(100); // collect chunks every 100ms
      requestAnimationFrame(detectSilence);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Microphone access failed';
      onError?.(msg);
      setState('error');
      setTimeout(() => setState('idle'), 2000);
    }
  }, [state, stopRecording, transcribeAudio, onTranscript, onError]);

  const cancelSpeaking = useCallback(() => {
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    isPlayingRef.current = false;
    setState('idle');
  }, []);

  return { state, startRecording, stopRecording, speakText, cancelSpeaking };
}
