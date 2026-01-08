import React, { useState, useEffect } from 'react';
import { X, MicOff } from 'lucide-react';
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

export default function PracticeChatbot({
  practice,
  attachmentStyle,
  onClose,
}: PracticeChatbotProps) {
  useEffect(() => {
    // Scroll to top and prevent body scroll
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto backdrop-blur-sm">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-lg max-w-3xl w-full h-[50vh] flex flex-col my-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-slate-500" />
            <div>
              <h2 className="text-xl font-bold text-slate-100">{practice.name}</h2>
              <p className="text-sm text-slate-400">
                {attachmentStyle.charAt(0).toUpperCase() + attachmentStyle.slice(1)} Attachment • Voice Session
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition p-2 hover:bg-slate-800 rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-8 bg-slate-900">
          <div className="text-center space-y-6">
            <div className="bg-slate-800 p-6 rounded-full inline-block">
              <MicOff size={48} className="text-slate-500" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-100 mb-3">Voice Session Unavailable</h3>
              <p className="text-slate-400 mb-2">
                Voice features are currently being migrated to a new provider.
              </p>
              <p className="text-sm text-slate-500">
                Please check back later or use the text-based practice modes.
              </p>
            </div>
            <button
              onClick={onClose}
              className="btn-luminous px-8 py-3 rounded-lg font-bold hover:scale-105 transition-transform"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
