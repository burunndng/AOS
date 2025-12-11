import React from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Practice } from '../../types.ts';
import { AttachmentStyle } from '../../data/attachmentMappings.ts';

interface PracticeChatbotProps {
  practice: Practice;
  attachmentStyle: AttachmentStyle;
  anxietyScore: number;
  avoidanceScore: number;
  onClose: () => void;
  onComplete: (sessionNotes: string) => void;
}

/**
 * Practice Chatbot - TEMPORARILY DISABLED
 *
 * This component used Gemini Live API for voice-based practice coaching.
 * Voice features are currently unavailable due to API migration.
 *
 * Future: Will be migrated to text-based interface with LMNT TTS.
 */
export default function PracticeChatbot({
  practice,
  onClose,
}: PracticeChatbotProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-6 flex items-center justify-between rounded-t-lg">
          <div>
            <h2 className="text-xl font-bold">Practice Voice Coach</h2>
            <p className="text-sm text-cyan-100">{practice.name}</p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-2 rounded-lg transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-yellow-600 mt-0.5 flex-shrink-0" size={20} />
            <div>
              <p className="font-semibold text-yellow-900">Feature Temporarily Unavailable</p>
              <p className="text-yellow-800 text-sm mt-2">
                The voice practice coach is currently being updated with new text-to-speech technology.
              </p>
              <p className="text-yellow-800 text-sm mt-2">
                In the meantime, you can use the IFS Wizard or other text-based tools for guided practice sessions.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Practice:</strong> {practice.name}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {practice.description}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
