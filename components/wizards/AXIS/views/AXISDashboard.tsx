/**
 * AXIS Dashboard
 * Entry point with identity anchor and activity selection
 */

import React, { useState } from 'react';
import { ChevronRight, Edit2 } from 'lucide-react';
import type { AXISAnchor, AXISActivityType, AXISSynthesisBrief } from '../../../../types';
import AXISAnchorEditor from '../components/AXISAnchorEditor';
import AXISActivityPicker from '../components/AXISActivityPicker';

interface AXISDashboardProps {
  anchor: AXISAnchor | null;
  hasAnchor: boolean;
  sessionCount: number;
  openSessionCount: number;
  previousSynthesis?: AXISSynthesisBrief | null;
  onStartFraming: (activityType: AXISActivityType) => void;
  onStartNative?: () => void;
  onViewHistory: () => void;
  onCreateAnchor: (content: string) => void;
  onEditAnchor: (content: string) => void;
}

export default function AXISDashboard({
  anchor,
  hasAnchor,
  sessionCount,
  openSessionCount,
  previousSynthesis,
  onStartFraming,
  onStartNative,
  onViewHistory,
  onCreateAnchor,
  onEditAnchor,
}: AXISDashboardProps) {
  const [isEditingAnchor, setIsEditingAnchor] = useState(!hasAnchor);
  const [selectedActivity, setSelectedActivity] = useState<AXISActivityType | null>(null);

  const handleActivitySelect = (activity: AXISActivityType) => {
    setSelectedActivity(activity);
    if (activity === 'ai-conversation') {
      // Show mode picker for AI conversation
      // (Mode picker UI will be rendered below)
    } else {
      onStartFraming(activity);
    }
  };

  if (isEditingAnchor && !hasAnchor) {
    return (
      <AXISAnchorEditor
        onSave={(content) => {
          onCreateAnchor(content);
          setIsEditingAnchor(false);
        }}
        isCreating={true}
      />
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Your Anchor */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-amber-200 uppercase tracking-wider">Your Anchor</h3>
          {hasAnchor && (
            <button
              onClick={() => setIsEditingAnchor(true)}
              className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-slate-300"
            >
              <Edit2 size={16} />
            </button>
          )}
        </div>

        {isEditingAnchor ? (
          <AXISAnchorEditor
            initialValue={anchor?.content}
            onSave={(content) => {
              onEditAnchor(content);
              setIsEditingAnchor(false);
            }}
            isCreating={false}
          />
        ) : (
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
            <p className="text-slate-300 leading-relaxed mb-3">{anchor?.content}</p>
            {anchor?.updatedAt && (
              <p className="text-xs text-slate-500">
                Last updated: {new Date(anchor.updatedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-slate-700" />

      {/* Activity Selection */}
      <div>
        <h3 className="text-sm font-semibold text-amber-200 mb-4 uppercase tracking-wider">
          What Are You About to Do?
        </h3>
        <AXISActivityPicker onSelect={handleActivitySelect} />

        {/* AI Conversation Mode Picker */}
        {selectedActivity === 'ai-conversation' && (
          <div className="space-y-2 mt-3">
            {onStartNative && (
              <button
                onClick={onStartNative}
                className="w-full px-4 py-3 bg-purple-900/40 border border-purple-700/60 hover:border-purple-500 rounded-lg text-left transition-colors"
              >
                <p className="text-sm font-medium text-purple-200">Chat in AXIS</p>
                <p className="text-xs text-slate-400 mt-0.5">AI-guided session inside the app</p>
              </button>
            )}
            <button
              onClick={() => onStartFraming('ai-conversation')}
              className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700 hover:border-slate-500 rounded-lg text-left transition-colors"
            >
              <p className="text-sm font-medium text-slate-200">Bridge to External AI</p>
              <p className="text-xs text-slate-400 mt-0.5">Copy prompts to Claude, ChatGPT, etc.</p>
            </button>
          </div>
        )}

        {/* Previous Synthesis Card */}
        {selectedActivity === 'ai-conversation' && previousSynthesis && (
          <div className="bg-purple-900/20 border border-purple-800/30 rounded-lg p-3 mt-4">
            <p className="text-xs text-purple-400 uppercase tracking-wider mb-1">Last Session</p>
            <p className="text-sm text-slate-300 leading-relaxed">{previousSynthesis.mainInsight}</p>
            {previousSynthesis.unresolvedThreads[0] && (
              <p className="text-xs text-slate-500 mt-1">Still open: {previousSynthesis.unresolvedThreads[0]}</p>
            )}
          </div>
        )}
      </div>

      {/* Help Text */}
      <div className="bg-slate-900/30 border border-slate-800 rounded-lg p-4">
        <p className="text-sm text-slate-400 leading-relaxed">
          AXIS bookends any reflective experience with intention before and meaning capture after.
          Frame your session, do your thing, and return to harvest what mattered.
        </p>
      </div>

      {/* History Section */}
      {sessionCount > 0 && (
        <>
          <div className="border-t border-slate-700" />
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-amber-200 mb-2 uppercase tracking-wider">
                Sessions
              </h3>
              <p className="text-xs text-slate-500">
                {sessionCount} total {openSessionCount > 0 && `• ${openSessionCount} open`}
              </p>
            </div>
            <button
              onClick={onViewHistory}
              className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
            >
              View History
            </button>
          </div>
        </>
      )}
    </div>
  );
}
