import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Loader2, X } from 'lucide-react';
import { generateAudioWithGemini } from '../../services/geminiAudioService';
import SynapseNetworkIcon from '../visualizations/SacredGeometryIcons/SynapseNetworkIcon';

interface PracticeAIButtonProps {
  aiPrompt: string;
  practiceName: string;
}

export const PracticeAIButton: React.FC<PracticeAIButtonProps> = ({ aiPrompt, practiceName }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.stop();
        } catch (e) {
          // Ignore if already stopped
        }
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handleStop = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch (e) {
        // Ignore if already stopped
      }
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
    pauseTimeRef.current = 0;
  };

  const handlePlay = async () => {
    // If playing, stop it
    if (isPlaying) {
      handleStop();
      return;
    }

    // If we have a cached buffer, play from the beginning
    if (audioBufferRef.current && audioContextRef.current) {
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.connect(audioContextRef.current.destination);

      source.onended = () => {
        setIsPlaying(false);
        sourceNodeRef.current = null;
      };

      source.start(0);
      sourceNodeRef.current = source;
      setIsPlaying(true);
      startTimeRef.current = audioContextRef.current.currentTime;
      return;
    }

    // Generate new audio
    setIsLoading(true);
    setError(null);

    try {
      const audioBuffer = await generateAudioWithGemini(aiPrompt, { voiceName: 'Kore' });

      // Create or reuse AudioContext
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }

      const audioBufferData = await audioContextRef.current.decodeAudioData(audioBuffer);
      audioBufferRef.current = audioBufferData;

      // Create and play source
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBufferData;
      source.connect(audioContextRef.current.destination);

      source.onended = () => {
        setIsPlaying(false);
        sourceNodeRef.current = null;
      };

      source.start(0);
      sourceNodeRef.current = source;
      setIsPlaying(true);
      startTimeRef.current = audioContextRef.current.currentTime;
    } catch (err) {
      console.error('[PracticeAIButton] Error generating audio:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate audio');
    } finally {
      setIsLoading(false);
    }
  };

  if (error) {
    return (
      <div className="text-xs text-red-400 bg-red-400/10 px-3 py-1.5 rounded-full border border-red-400/20 flex items-center gap-1.5">
        <span>Audio unavailable</span>
        <button
          onClick={() => setError(null)}
          className="hover:text-red-300"
          title="Dismiss error"
        >
          <X size={12} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handlePlay}
      disabled={isLoading}
      className="text-xs font-bold text-teal-400 bg-teal-400/10 hover:bg-teal-400/20 hover:shadow-lg hover:shadow-teal-500/20 active:scale-95 transition-all flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-teal-400/20 disabled:opacity-50 disabled:cursor-not-allowed"
      title={`AI voice-guided ${practiceName}`}
    >
      {isLoading ? (
        <>
          <Loader2 size={14} className="animate-spin" />
          <span>Loading...</span>
        </>
      ) : isPlaying ? (
        <>
          <Pause size={14} />
          <span>Stop</span>
        </>
      ) : (
        <>
          <SynapseNetworkIcon size={14} className="text-teal-400" />
          <span>Practice with AI</span>
        </>
      )}
    </button>
  );
};
